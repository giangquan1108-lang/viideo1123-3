"""Kiểm tra môi trường sản xuất video và (tuỳ chọn) tiến độ một video.

    python kiem_tra_moi_truong.py [<id> | <đường dẫn thư mục video>]

Chỉ kiểm tra sự tồn tại, không chạy gì nặng và không in giá trị bí mật.
"""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
STUDIO = ROOT / "studio"
AUDIO_EXT = {".mp3", ".wav", ".m4a", ".ogg", ".flac", ".aac"}


def _cmd(name: str, args: list[str]) -> tuple[bool, str]:
    exe = shutil.which(name)
    if not exe:
        return False, "không có trên PATH"
    try:
        out = subprocess.run([exe, *args], capture_output=True, text=True, timeout=20)
        line = (out.stdout or out.stderr).strip().splitlines()
        return True, line[0][:60] if line else exe
    except Exception as e:  # noqa: BLE001
        return False, f"lỗi khi chạy: {e}"


def _path(p: Path, note: str = "") -> tuple[bool, str]:
    return p.exists(), (note or str(p.relative_to(ROOT)))


def _npm_script(name: str) -> tuple[bool, str]:
    pj = STUDIO / "package.json"
    if not pj.exists():
        return False, "chưa có studio/package.json"
    scripts = json.loads(pj.read_text(encoding="utf-8")).get("scripts", {})
    return name in scripts, f"npm run {name}"


def _music() -> tuple[bool, str]:
    d = ROOT / "assets" / "nhac"
    files = [p.name for p in d.glob("*") if p.suffix.lower() in AUDIO_EXT] if d.exists() else []
    return bool(files), (", ".join(files[:3]) if files else "trống, sẽ dùng nền nhạc mặc định")


# (tên, hàm kiểm tra, cách khắc phục, bắt buộc?)
CHECKS = [
    ("Python .venv",        lambda: _path(ROOT / ".venv" / "Scripts" / "python.exe"), "uv venv", True),
    ("Node.js",             lambda: _cmd("node", ["--version"]), "winget install OpenJS.NodeJS.LTS", True),
    ("ffmpeg",              lambda: _cmd("ffmpeg", ["-version"]), "winget install Gyan.FFmpeg", True),
    ("ffprobe",             lambda: _cmd("ffprobe", ["-version"]), "đi kèm ffmpeg", True),
    ("studio/node_modules", lambda: _path(STUDIO / "node_modules"), "npm install trong studio/", True),
    ("render:scenes",       lambda: _npm_script("render:scenes"), "thư viện studio chưa merge", True),
    ("check:scenes",        lambda: _npm_script("check:scenes"), "thư viện studio chưa merge", True),
    ("audio-lib",           lambda: _path(STUDIO / "audio-lib"), "thư viện studio chưa merge", True),
    ("Nhạc trong assets/nhac", _music, "tuỳ chọn: người dùng chọn bài", False),
    # Dự kiến, chưa dùng trong quy trình hiện tại:
    ("[dự kiến] Giọng LoRA quan",  lambda: _path(ROOT / "finetune/output/quan/merged"), "PHASE-002b", False),
    ("[dự kiến] Giọng LoRA cuong", lambda: _path(ROOT / "finetune/output/cuong/merged"), "PHASE-002b", False),
    ("[dự kiến] FIGMA_TOKEN",      lambda: (False, "PHASE-004"), "PHASE-004", False),
]

STEPS = [  # (bước, tên, file đầu ra phải có)
    (1, "Kịch bản", ["nghien_cuu.md", "dan_y.md", "kich_ban.md", "kich_ban.json", "mo_ta.md"]),
    (2, "Dàn cảnh", ["scenes.json"]),
    (4, "Render", ["xuat/video.mp4"]),
]


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    blocking = []
    print("MÔI TRƯỜNG")
    for name, fn, fix, required in CHECKS:
        ok, note = fn()
        mark = "✓" if ok else ("✗" if required else "·")
        print(f"  {mark} {name:<28} {note}" + ("" if ok else f"   → {fix}"))
        if required and not ok:
            blocking.append(name)

    if len(sys.argv) > 1:
        arg = sys.argv[1].strip()
        if Path(arg).is_absolute():
            d, vid = Path(arg), Path(arg).name
        else:
            vid = arg.strip("/\\").removeprefix("kich_ban/").removeprefix("kich_ban\\")
            d = ROOT / "kich_ban" / vid
        print(f"\nVIDEO {vid}")
        if not d.exists():
            print(f"  ✗ chưa có thư mục kich_ban/{vid}, bắt đầu từ Bước 1")
            return 0
        next_step = None
        for n, title, outs in STEPS:
            have = [o for o in outs if (d / o).exists()]
            done = len(have) == len(outs)
            print(f"  {'✓' if done else '·'} Bước {n} {title:<10} {len(have)}/{len(outs)}"
                  + ("" if done else f"  thiếu: {', '.join(o for o in outs if o not in have)}"))
            if not done and next_step is None:
                next_step = n
        if next_step is None:
            print("  → Đã render. Bước 5 (kiểm tra, cổng duyệt 3) rồi Bước 6 (bàn giao)")
        else:
            hint = " (Bước 3 chọn nhạc trước khi render)" if next_step == 4 else ""
            print(f"  → Bước tiếp theo: {next_step}{hint}"
                  + (f"; môi trường đang thiếu: {', '.join(blocking)}" if blocking else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
