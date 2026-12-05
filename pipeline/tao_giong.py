"""Generate local VieNeu narration and the corresponding scene timeline."""

import argparse
import hashlib
from importlib.metadata import version
import json
import os
from pathlib import Path
import re
import sys
from tempfile import NamedTemporaryFile

import numpy as np
import soundfile as sf

RATE = 48_000
GAP = 16_800
EDGE = 3 * RATE
PAD = 4_800
RECIPE = 1


def active_bounds(audio):
    hop = RATE // 100
    padded = np.pad(audio, (0, (-len(audio)) % hop))
    rms = np.sqrt(np.mean(padded.reshape(-1, hop) ** 2, axis=1))
    active = np.flatnonzero(rms >= max(0.001, rms.max(initial=0) * 0.04))
    if active.size:
        return int(active[0]) * hop, min(len(audio), (int(active[-1]) + 1) * hop)
    return 0, 0


def prepare(audio, text):
    audio = np.asarray(audio, dtype=np.float32)
    if audio.ndim != 1 or not audio.size or not np.isfinite(audio).all():
        return None, ["invalid or empty audio"]
    start, end = active_bounds(audio)
    if end - start < RATE * 0.08:
        return None, ["silent or too short"]
    issues = []
    syllables = len(re.findall(r"\w+", re.sub(r"\[[^\]]*\]", "", text)))
    if (end - start) / RATE > max(2.0, 1.1 + 0.65 * syllables):
        issues.append("unusually long for the text")
    if np.count_nonzero(np.abs(audio) >= 0.999) >= max(3, len(audio) * 0.001):
        issues.append("clipping")
    speech = audio[start:end]
    gain = min(0.10 / np.sqrt(np.mean(speech ** 2)), 0.89 / np.max(np.abs(audio)))
    trimmed = audio[max(0, start - PAD):end + PAD] * gain
    return trimmed, issues


def assemble(clips):
    parts = [np.zeros(EDGE, dtype=np.float32)]
    cursor = EDGE
    entries = []
    for index, (line, audio) in enumerate(clips):
        if index:
            parts.append(np.zeros(GAP, dtype=np.float32))
            cursor += GAP
        start = cursor
        parts.append(audio)
        cursor += len(audio)
        entries.append({
            "i": line["i"], "speaker": line["speaker"],
            "start": start / RATE, "end": cursor / RATE,
            "file": f"am_thanh/dong_{line['i']:03d}.wav",
        })
    parts.append(np.zeros(EDGE, dtype=np.float32))
    return np.concatenate(parts), {
        "sample_rate": RATE, "duration": (cursor + EDGE) / RATE,
        "audio": "am_thanh/giong.wav", "lines": entries,
    }


def atomic_write(path, write):
    with NamedTemporaryFile(dir=path.parent, delete=False) as handle:
        temp = Path(handle.name)
    try:
        write(temp)
        temp.replace(path)
    finally:
        temp.unlink(missing_ok=True)


def write_wav(path, audio):
    atomic_write(path, lambda temp: sf.write(temp, audio, RATE, format="WAV", subtype="PCM_24"))


def write_json(path, data):
    atomic_write(path, lambda temp: temp.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    ))


def cache_key(text, voice, model):
    return hashlib.sha256(json.dumps([RECIPE, model, text, voice], ensure_ascii=False).encode()).hexdigest()


def line_audio(path, key, text, infer, force=False):
    metadata = path.with_suffix(".cache.json")
    if not force:
        try:
            cached = json.loads(metadata.read_text(encoding="utf-8"))
            if cached["key"] == key:
                audio, rate = sf.read(path, dtype="float32")
                if rate == RATE and audio.ndim == 1 and np.isfinite(audio).all() and np.any(audio):
                    return audio, cached["issues"], True
        except (OSError, RuntimeError, ValueError, KeyError, TypeError):
            pass

    best = None
    for temperature in (0.8, 0.55, 0.4):
        audio, issues = prepare(infer(text, temperature), text)
        if audio is not None and (best is None or len(issues) < len(best[1])):
            best = (audio, issues)
        if not issues:
            break
    if best is None:
        raise ValueError("no usable audio after three attempts")
    audio, issues = best
    metadata.unlink(missing_ok=True)
    write_wav(path, audio)
    write_json(metadata, {"key": key, "issues": issues})
    # Assemble with the same PCM samples on fresh synthesis and on cache hits.
    return sf.read(path, dtype="float32")[0], issues, False


class OfflineVieNeu:
    def __init__(self):
        self.model = None

    def infer(self, text, temperature, voice):
        if self.model is None:
            os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1",
                              HF_HUB_DISABLE_TELEMETRY="1", DO_NOT_TRACK="1")
            from vieneu import Vieneu
            self.model = Vieneu(mode="v3turbo")
            if self.model.sample_rate != RATE:
                raise RuntimeError(f"Expected {RATE} Hz from VieNeu v3 Turbo")
        if voice[0] == "reference":
            return self.model.infer(text, ref_audio=voice[1], denoise=True, temperature=temperature)
        return self.model.infer(text, voice=self.model.get_preset_voice(voice[1]), temperature=temperature)


def positive_int(value):
    number = int(value)
    if number < 1:
        raise argparse.ArgumentTypeError("expected a positive integer")
    return number


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video_dir", type=Path, help="folder containing kich_ban.json")
    parser.add_argument("--output-dir", type=Path, help="output folder (default: video_dir)")
    parser.add_argument("--limit", type=positive_int, help="only generate the first N lines")
    parser.add_argument("--redo", type=positive_int, action="append", default=[], help="line id to regenerate, repeatable")
    voices = Path(__file__).resolve().parents[1] / "giong"
    for speaker, default in (("quan", str(voices / "quan/quan_mau_1.wav")), ("cuong", "Adam bựa")):
        group = parser.add_mutually_exclusive_group()
        group.add_argument(f"--{speaker}-ref", type=Path)
        group.add_argument(f"--{speaker}-preset")
        parser.set_defaults(**{f"{speaker}_default": default})
    args = parser.parse_args()
    lines = json.loads((args.video_dir / "kich_ban.json").read_text(encoding="utf-8-sig"))["lines"][:args.limit]
    ids = [line["i"] for line in lines]
    if not ids or any(type(i) is not int or i < 1 for i in ids) or len(ids) != len(set(ids)):
        raise ValueError("expected nonempty lines with unique positive integer IDs")
    if set(args.redo) - set(ids):
        raise ValueError("--redo IDs must belong to the selected lines")
    for line in lines:
        if line["speaker"] not in {"quan", "cuong"} or not isinstance(line["text"], str) or not line["text"].strip():
            raise ValueError(f"line {line['i']}: expected a supported speaker and spoken text")
    output = args.output_dir or args.video_dir
    audio_dir = output / "am_thanh"
    audio_dir.mkdir(parents=True, exist_ok=True)
    selected = {}
    for speaker in dict.fromkeys(line["speaker"] for line in lines):
        reference = getattr(args, f"{speaker}_ref")
        preset = getattr(args, f"{speaker}_preset")
        default = getattr(args, f"{speaker}_default")
        if speaker == "quan" and not preset and reference is None:
            reference = Path(default)
        if reference is not None:
            with reference.open("rb") as file:
                digest = hashlib.file_digest(file, "sha256").hexdigest()
            selected[speaker] = (("reference", str(reference.resolve())), ("reference", digest))
        else:
            selected[speaker] = (("preset", preset or default), ("preset", preset or default))

    tts = OfflineVieNeu()
    model = f"v3turbo/{version('vieneu')}"
    clips = []
    for line in lines:
        i, text = line["i"], line["text"]
        voice, signature = selected[line["speaker"]]
        try:
            audio, issues, hit = line_audio(
                audio_dir / f"dong_{i:03d}.wav", cache_key(text, signature, model), text,
                lambda words, temp: tts.infer(words, temp, voice), i in args.redo,
            )
        except (ValueError, OSError, RuntimeError) as error:
            raise RuntimeError(f"line {i}: {error}") from error
        clips.append((line, audio))
        print(f"{i:03d} {line['speaker']} {'cache' if hit else 'TTS'} {len(audio) / RATE:.2f}s", flush=True)
        if issues:
            print(f"WARNING line {i}: {', '.join(issues)}", file=sys.stderr, flush=True)

    audio, timeline = assemble(clips)
    write_wav(audio_dir / "giong.wav", audio)
    write_json(output / "timeline.json", timeline)
    print(f"{len(lines)} lines / {timeline['duration']:.2f}s / {output / 'timeline.json'}")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, RuntimeError) as error:
        sys.exit(str(error))
