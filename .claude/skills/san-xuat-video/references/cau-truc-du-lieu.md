# Cấu trúc dự án và định dạng dữ liệu

## Thư mục

```
Ytubi/
  kich_ban/<id>/                 một video
    nghien_cuu.md  dan_y.md  kich_ban.md  kich_ban.json  mo_ta.md    (bước 1)
    am_thanh/dong_###.wav  am_thanh/giong.wav  timeline.json          (bước 2)
    lipsync/dong_###.json  words.json                                 (bước 3)
    scenes.json                                                       (bước 4)
    review/nhap.mp4  review/contact_sheet.png                         (bước 5)
    xuat/video.mp4  xuat/phu_de.srt  xuat/thumbnail.png               (bước 6)
  assets/                        SVG xuất từ Figma + nhạc + sfx, có index.json
  studio/                        dự án Remotion
  pipeline/ytubi/                CLI Python
  finetune/                      dữ liệu và kết quả fine-tune giọng
  giong/                         bản thu gốc của hai người
  tools/rhubarb/                 Rhubarb Lip Sync
```

`<id>` có dạng `yyyy-mm-dd-slug`, slug viết thường, không dấu, nối bằng gạch ngang. Ví dụ: `2026-12-05-gia-vang`.

## `kich_ban.json` (bước 1)

Do `viet-kich-ban/scripts/kiem_tra.py --json` tạo ra. Mỗi dòng có các trường: `i`, `scene`, `speaker` (`quan` hoặc `cuong`), `expression`, `text`, `visual`, `onscreen`, `sources`.

## `timeline.json` (bước 2)

```json
{"sample_rate": 48000, "duration": 612.4, "audio": "am_thanh/giong.wav",
 "lines": [{"i": 1, "speaker": "quan", "start": 0.0, "end": 4.21, "file": "am_thanh/dong_001.wav"}]}
```

Thời gian tính bằng giây trong `giong.wav`. Các dòng không chồng lên nhau và giữ đúng thứ tự `i`.

## `lipsync/dong_###.json` (bước 3)

Là đầu ra JSON gốc của Rhubarb: `mouthCues: [{start, end, value}]`, với `value` thuộc A–H hoặc X. Thời gian tính theo từng dòng. Khi dựng, cộng thêm `start` của dòng đó trong timeline.

## `words.json` (bước 3)

```json
{"words": [{"i": 1, "word": "vàng", "start": 2.10, "end": 2.38}]}
```

Thời gian tuyệt đối trong `giong.wav`. Chữ phải khớp chữ trong `kich_ban.json`: lấy chữ từ kịch bản, chỉ lấy mốc thời gian từ whisper.

## `scenes.json` (bước 4)

```json
{
  "id": "2026-12-05-gia-vang",
  "fps": 30,
  "scenes": [
    {
      "id": "s01",
      "lines": [1, 3],
      "template": "hoi-thoai",
      "params": {},
      "cast": {
        "quan":  {"pos": "trai", "poses": [{"line": 1, "pose": "moi"}]},
        "cuong": {"pos": "phai", "poses": [{"line": 2, "pose": "chong-hong", "at_word": "ví"}]}
      },
      "camera": {"focus": "speaker", "zoom": 1.0},
      "sfx": [{"at_word": "gấp đôi", "line": 3, "sound": "ding"}],
      "sources": ["F2"]
    }
  ],
  "thieu_tai_nguyen": []
}
```

- `lines` là khoảng `[đầu, cuối]` tính theo số `i` của dòng. Các cảnh nối liền nhau, phủ hết mọi dòng, không chồng nhau.
- `params` tuỳ theo mẫu cảnh (xem dung-canh.md).
- `poses[].at_word` là tuỳ chọn: dáng tay đổi đúng lúc từ đó được nói. Nếu không có `at_word` thì đổi ở đầu dòng.
- Biểu cảm lấy từ `kich_ban.json`, không lặp lại ở đây.
