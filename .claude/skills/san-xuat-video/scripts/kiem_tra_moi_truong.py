"""Kiểm tra môi trường sản xuất video và (tuỳ chọn) tiến độ một video.

    python kiem_tra_moi_truong.py [<id>]

Chỉ kiểm tra sự tồn tại, không chạy gì nặng và không in giá trị bí mật.
"""
from __future__ import annotations

import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
SITE = ROOT / ".venv" / "Lib" / "site-packages"

# (tên, hàm kiểm tra -> (ok, ghi chú), giai đoạn roadmap xây/cung cấp nó, bước dùng nó)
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


def _pkg(name: str) -> tuple[bool, str]:
    hits = list(SITE.glob(f"{name}-*.dist-info")) if SITE.exists() else []
    return bool(hits), hits[0].name.removesuffix(".dist-info") if hits else "chưa cài trong .venv"


def _env(name: str) -> tuple[bool, str]:
    return bool(os.environ.get(name)), "đã đặt" if os.environ.get(name) else "chưa đặt"


def _remotion() -> tuple[bool, str]:
    pj = ROOT / "studio" / "package.json"
    if not pj.exists():
        return False, "chưa có studio/package.json"
    return ("remotion" in pj.read_text(encoding="utf-8")), "studio/"


CHECKS = [
    ("Python .venv",            lambda: _path(ROOT / ".venv" / "Scripts" / "python.exe"), "có sẵn", 1),
    ("vieneu (TTS)",            lambda: _pkg("vieneu"), "có sẵn", 2),
    ("Giọng LoRA quan",         lambda: _path(ROOT / "finetune/output/quan/merged"), "thu Bộ B + train_voice.ps1", 2),
    ("Giọng LoRA cuong",        lambda: _path(ROOT / "finetune/output/cuong/merged"), "thu Bộ B + train_voice.ps1", 2),
    ("ffmpeg",                  lambda: _cmd("ffmpeg", ["-version"]), "GĐ1 (cài)", 2),
    ("ffprobe",                 lambda: _cmd("ffprobe", ["-version"]), "GĐ1 (cài)", 2),
    ("CLI ytubi",               lambda: _path(ROOT / "pipeline/ytubi/__main__.py"), "GĐ1", 2),
    ("Rhubarb Lip Sync",        lambda: _path(ROOT / "tools/rhubarb/rhubarb.exe"), "GĐ2 (cài)", 3),
    ("faster-whisper",          lambda: _pkg("faster_whisper"), "GĐ1 (cài)", 3),
    ("Node.js",                 lambda: _cmd("node", ["--version"]), "GĐ2 (cài)", 5),
    ("Dự án Remotion",          _remotion, "GĐ2", 5),
    ("FIGMA_TOKEN",             lambda: _env("FIGMA_TOKEN"), "người dùng tự tạo", 5),
    ("assets/index.json",       lambda: _path(ROOT / "assets/index.json"), "GĐ2 (ytubi tai-nguyen)", 5),
    ("Mẫu cảnh",                lambda: _path(ROOT / "studio/src/canh"), "GĐ3", 5),
    # Chỉ cần cho `ytubi build` tự chạy Bước 4; thiếu thì làm Bước 4 ngay trong phiên Claude.
    ("Claude Code CLI",         lambda: _cmd("claude", ["--version"]), "GĐ4 (npm i -g @anthropic-ai/claude-code)", 99),
]

STEPS = [  # (bước, tên, file đầu ra phải có)
    (1, "Kịch bản", ["kich_ban.md", "kich_ban.json", "mo_ta.md"]),
    (2, "Giọng đọc", ["am_thanh/giong.wav", "timeline.json"]),
    (3, "Nhép môi + mốc từ", ["lipsync", "words.json"]),
    (4, "Lên cảnh", ["scenes.json"]),
    (5, "Bản nháp", ["review/nhap.mp4", "review/contact_sheet.png"]),
    (6, "Xuất bản cuối", ["xuat/video.mp4", "xuat/phu_de.srt", "xuat/thumbnail.png"]),
]


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    missing_by_step: dict[int, list[str]] = {}
    print("MÔI TRƯỜNG")
    for name, fn, phase, step in CHECKS:
        ok, note = fn()
        print(f"  {'✓' if ok else '✗'} {name:<20} {note}" + ("" if ok else f"   → {phase}"))
        if not ok:
            missing_by_step.setdefault(step, []).append(name)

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
            print(f"  {'✓' if done else '·'} Bước {n} {title:<20} {len(have)}/{len(outs)}")
            if not done and next_step is None:
                next_step = n
        if next_step is None:
            print("  → Đã xuất xong, còn Bước 7: bàn giao")
        else:
            blockers = [m for s, ms in missing_by_step.items() if s <= next_step for m in ms]
            print(f"  → Bước tiếp theo: {next_step}"
                  + (f" (đang thiếu: {', '.join(blockers)})" if blockers else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
