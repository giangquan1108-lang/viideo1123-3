"""Kiểm tra kich_ban.md (kịch bản phân cảnh) theo ngữ pháp trong references/dinh-dang.md.

    python kiem_tra.py kich_ban.md [--json kich_ban.json]

In lỗi (sai ngữ pháp, thiếu hình/cảnh, thoát mã 1) và cảnh báo (TTS dễ đọc sai, câu dài,
hình trùng, nhịp chậm...), rồi in thống kê.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

SPEAKERS = {"Q": "quan", "C": "cuong"}
EXPRESSIONS = {
    "Q": ["dẫn chuyện", "vui", "ngạc nhiên", "nghiêm túc"],
    "C": ["cười khẩy", "cười lớn", "nghi ngờ", "bực bội"],
}
TAGS = {"[cười]", "[thở dài]"}
ATTACH_KEYS = {"hình": "visual", "chữ": "onscreen", "nguồn": "sources", "cảnh": "set", "máy": "camera",
               "phụ đề": "sub"}
# Từ cho thấy lời thoại đang viết theo cách đọc (số, tên riêng phiên âm): nên có "> phụ đề:" dạng viết.
RE_SPOKEN = re.compile(r"phẩy|phần trăm|nghìn|trăm|triệu|Phét|\b\w+-\w+\b|\[[^\]]*\]")
CAMERAS = {"toàn", "trung", "cận", "đẩy vào", "kéo ra", "lia trái", "lia phải", "rung"}
SYLLABLES_PER_MIN = 200
GAP_SEC = 0.35
WARN_SYLLABLES = 25
MAX_SYLLABLES = 40
MAX_RUN = 3
SETS_MIN, SETS_MAX = 5, 8

RE_TITLE = re.compile(r"^#\s+(.+)$")
RE_CHAPTER = re.compile(r"^##\s+(.+)$")
RE_DECL = re.compile(r"^@(vai|canh):\s*(.+)$")
RE_LINE = re.compile(r"^([QC])(?:\(([^)]*)\))?:\s*(.*)$")
RE_ATTACH = re.compile(r"^\s*>\s*([^:]+):\s*(.*)$")
RE_COMMENT = re.compile(r"^\s*<!--.*-->\s*$")
RE_SOURCE = re.compile(r"^[FC]\d+$")  # F = dữ kiện, C = phép tính trong nghien_cuu.md
RE_ID = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def syllables(text: str) -> int:
    for t in TAGS:
        text = text.replace(t, " ")
    return len([w for w in re.split(r"[\s\-]+", re.sub(r"[^\w\s\-]", " ", text)) if w])


def tts_warnings(text: str) -> list[str]:
    w = []
    if re.search(r"\d", text):
        w.append("có chữ số, nên viết số bằng chữ")
    acr = re.findall(r"\b[A-Z]{2,}\b", text)
    if acr:
        w.append(f"viết tắt {', '.join(sorted(set(acr)))}, nên viết theo cách đọc")
    sym = sorted(set(re.findall(r"[%$&@#/+=*€£¥]", text)))
    if sym:
        w.append(f"ký hiệu {' '.join(sym)}, nên viết bằng chữ")
    if re.search(r"[()–—]", text):
        w.append("có ngoặc đơn hoặc gạch ngang, TTS ngắt hơi khó đoán")
    for tag in re.findall(r"\[[^\]]*\]", text):
        if tag not in TAGS:
            w.append(f"thẻ {tag} không có trong dữ liệu thu âm (chỉ dùng [cười], [thở dài])")
    if sum(text.count(t) for t in TAGS) > 1:
        w.append("nhiều hơn một thẻ âm thanh")
    n = syllables(text)
    if WARN_SYLLABLES < n <= MAX_SYLLABLES:
        w.append(f"dài {n} âm tiết (> {WARN_SYLLABLES}), nên tách thành hai dòng, hai khung hình")
    return w


def parse(path: Path):
    errors, warnings = [], []
    title, chapter, card = None, None, None
    cast, sets = {}, {}
    lines = []
    last_expr = {"Q": EXPRESSIONS["Q"][0], "C": EXPRESSIONS["C"][0]}
    cur_set = None
    chapter_first = False
    for no, raw in enumerate(path.read_text(encoding="utf-8-sig").splitlines(), 1):
        s = raw.rstrip()
        if not s.strip() or RE_COMMENT.match(s):
            continue
        if m := RE_DECL.match(s):
            kind, body = m.group(1), m.group(2)
            parts = [p.strip() for p in body.split("|")]
            if len(parts) != 3 or not all(parts):
                errors.append(f"dòng {no}: @{kind} cần đúng 3 phần 'id | tên | mô tả'")
                continue
            if not RE_ID.match(parts[0]):
                errors.append(f"dòng {no}: id '{parts[0]}' phải viết thường, không dấu, nối bằng gạch ngang")
            target = cast if kind == "vai" else sets
            if parts[0] in target:
                errors.append(f"dòng {no}: @{kind} '{parts[0]}' khai báo hai lần")
            target[parts[0]] = {"id": parts[0], "name": parts[1], "desc": parts[2]}
            continue
        if m := RE_CHAPTER.match(s):
            head = [p.strip() for p in m.group(1).split("|", 1)]
            chapter, card = head[0], (head[1] if len(head) > 1 and head[1] else None)
            chapter_first = True
            continue
        if m := RE_TITLE.match(s):
            if title is not None:
                errors.append(f"dòng {no}: tiêu đề '# ' xuất hiện lần thứ hai")
            title = m.group(1).strip()
            continue
        if m := RE_LINE.match(s):
            who, expr, text = m.group(1), m.group(2), m.group(3).strip()
            if chapter is None:
                errors.append(f"dòng {no}: lời thoại nằm ngoài chương (thiếu '## ')")
            if not text:
                errors.append(f"dòng {no}: lời thoại trống")
            if expr is not None:
                expr = expr.strip()
                if expr not in EXPRESSIONS[who]:
                    errors.append(f"dòng {no}: biểu cảm '{expr}' không có cho {who} "
                                  f"(chỉ: {', '.join(EXPRESSIONS[who])})")
                else:
                    last_expr[who] = expr
            n = syllables(text)
            if n > MAX_SYLLABLES:
                errors.append(f"dòng {no}: dài {n} âm tiết (> {MAX_SYLLABLES}), bắt buộc tách")
            for w in tts_warnings(text):
                warnings.append(f"dòng {no} ({who}): {w}")
            lines.append({"i": len(lines) + 1, "scene": chapter, "title_card": card if chapter_first else None,
                          "set": cur_set, "speaker": SPEAKERS[who], "expression": last_expr[who],
                          "text": text, "sub": None, "visual": None, "onscreen": None, "camera": None, "sources": [],
                          "_no": no, "_who": who, "_first": chapter_first})
            chapter_first = False
            continue
        if m := RE_ATTACH.match(s):
            key, val = m.group(1).strip(), m.group(2).strip()
            if not lines:
                errors.append(f"dòng {no}: dòng phụ '>' không đứng sau dòng thoại nào")
                continue
            if key not in ATTACH_KEYS:
                errors.append(f"dòng {no}: dòng phụ '{key}' không hợp lệ (chỉ: {', '.join(ATTACH_KEYS)})")
                continue
            field = ATTACH_KEYS[key]
            cur = lines[-1]
            if cur.get(f"_set_{field}"):
                errors.append(f"dòng {no}: '{key}' bị lặp cho cùng một dòng thoại")
            cur[f"_set_{field}"] = True
            if field == "sources":
                ids = [x.strip() for x in val.split(",") if x.strip()]
                bad = [x for x in ids if not RE_SOURCE.match(x)]
                if bad:
                    errors.append(f"dòng {no}: mã nguồn sai dạng {bad} (dạng đúng: F1, C2)")
                cur[field] = ids
            elif field == "set":
                if val not in sets:
                    errors.append(f"dòng {no}: bối cảnh '{val}' chưa khai báo bằng @canh")
                cur_set = val
                cur["set"] = val
            elif field == "camera":
                if val not in CAMERAS:
                    warnings.append(f"dòng {no}: máy '{val}' không thuộc danh sách ({', '.join(sorted(CAMERAS))})")
                cur[field] = val
            else:
                cur[field] = val
            continue
        errors.append(f"dòng {no}: không đúng ngữ pháp: {s[:60]}")

    if title is None:
        errors.append("thiếu tiêu đề '# '")
    if not lines:
        errors.append("không có dòng thoại nào")

    prev_visual = None
    run_who, run_len, run_start = None, 0, 0
    for ln in lines:
        if not ln["visual"]:
            errors.append(f"dòng {ln['_no']}: thiếu '> hình:' (mọi dòng thoại đều cần một khung hình)")
        if ln["_first"] and not ln.get("_set_set"):
            errors.append(f"dòng {ln['_no']}: dòng đầu chương '{ln['scene']}' thiếu '> cảnh:'")
        if ln["visual"] and ln["visual"] == prev_visual:
            warnings.append(f"dòng {ln['_no']}: khung hình trùng dòng trước")
        prev_visual = ln["visual"]
        if not ln["sub"] and RE_SPOKEN.search(ln["text"]):
            warnings.append(f"dòng {ln['_no']}: lời viết theo cách đọc (số, phiên âm, thẻ), nên thêm '> phụ đề:' dạng viết")
        if ln["_who"] == run_who:
            run_len += 1
        else:
            run_who, run_len, run_start = ln["_who"], 1, ln["_no"]
        if run_len == MAX_RUN + 1:
            warnings.append(f"dòng {run_start}: {run_who} nói hơn {MAX_RUN} dòng liền")
    # set được điền tiếp ở dòng sau khi đã gắn (dòng phụ đứng sau dòng thoại)
    cur = None
    for ln in lines:
        if ln.get("_set_set"):
            cur = ln["set"]
        ln["set"] = cur
    used = {ln["set"] for ln in lines if ln["set"]}
    unused = sorted(set(sets) - used)
    if unused:
        warnings.append(f"bối cảnh khai báo nhưng không dùng: {', '.join(unused)}")
    if sets and not (SETS_MIN <= len(used) <= SETS_MAX):
        warnings.append(f"dùng {len(used)} bối cảnh, nên trong khoảng {SETS_MIN}–{SETS_MAX}")
    return title, cast, sets, lines, errors, warnings


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("file", type=Path)
    ap.add_argument("--json", type=Path, help="ghi kịch bản ra JSON cho bước TTS và dựng cảnh")
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")

    title, cast, sets, lines, errors, warnings = parse(args.file)
    for e in errors:
        print(f"LỖI     {e}")
    for w in warnings:
        print(f"CẢNH BÁO {w}")

    syl = {"Q": 0, "C": 0}
    for ln in lines:
        syl[ln["_who"]] += syllables(ln["text"])
    total = syl["Q"] + syl["C"]
    secs = total / SYLLABLES_PER_MIN * 60 + GAP_SEC * max(len(lines) - 1, 0)
    chapters = len({ln["scene"] for ln in lines})
    q_pct = round(100 * syl["Q"] / total) if total else 0
    avg = secs / len(lines) if lines else 0
    print(f"\nTiêu đề: {title}")
    print(f"Chương: {chapters} | Bối cảnh: {len({ln['set'] for ln in lines if ln['set']})} | "
          f"Vai phụ: {len(cast)} | Dòng thoại: {len(lines)} | Âm tiết: {total}")
    print(f"Quân/Cường: {q_pct}% / {100 - q_pct if total else 0}% (nhắm khoảng 40/60)")
    print(f"Thời lượng ước tính: {int(secs // 60)} phút {int(secs % 60)} giây | "
          f"Trung bình {avg:.1f} giây mỗi khung hình (nhắm 2–5)")
    print(f"Lỗi: {len(errors)} | Cảnh báo: {len(warnings)}")

    if args.json and not errors:
        out = [{k: v for k, v in ln.items() if not k.startswith("_")} for ln in lines]
        data = {"title": title, "cast": list(cast.values()), "sets": list(sets.values()), "lines": out}
        args.json.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"Đã ghi {args.json}")
    elif args.json:
        print("Chưa ghi JSON vì còn lỗi.")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
