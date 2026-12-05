# Bộ công cụ

Python dùng `.venv` (3.11, tạo bằng uv) ở gốc dự án. Lệnh `npm` chạy trong `studio/`.

## Đang dùng

| Việc | Công cụ | Ghi chú |
|---|---|---|
| Chọn chủ đề | vidIQ (MCP), Google Trends | vidIQ cần cấp quyền kết nối |
| Nghiên cứu, viết kịch bản | Claude Code + skill `viet-kich-ban` (`scripts/kiem_tra.py` kiểm và xuất `kich_ban.json`) | có sẵn |
| Dàn cảnh | Claude viết `scenes.json` theo `dung-canh.md` | tay; tự sinh ở PHASE-003 |
| Kiểm `scenes.json` | `npm run check:scenes -- <kich_ban.json> <scenes.json>` | khuôn zod, đối chiếu dòng, điểm tựa đạo cụ |
| Still để chấm QA | `node scripts/qa-stills.mjs <kich_ban.json> <scenes.json> <thư mục> <shot-id>...` | 4 mốc mỗi shot + `frames.json` |
| Giọng đọc | `pipeline/tao_giong.py` với VieNeu-TTS v3 Turbo (`vieneu` 3.8.5) | chạy từ cache model cục bộ |
| Dựng và xuất | `npm run render:scenes -- <kich_ban.json> <scenes.json> <out.mp4> [--nhac <file>] [--timeline=<file>] [--frames=a-b] [--concurrency=n] [--gl=swangle]` | Remotion 4.0.548, React 19.1, TypeScript strict. 720p30 H.264 + AAC. Ghi RMS giọng, nhạc và hiệu ứng vào `<out>.cues.json` khi có giọng. |
| Hiệu ứng âm thanh và nền nhạc mặc định | `studio/audio-lib/` (79 hiệu ứng, nền nhạc; từ papercut-explainer, MIT) | render offline bằng Chrome của Remotion |
| Icon | Tabler (MIT), tập con trong `studio/third_party/tabler/` | |
| Nhạc file | người dùng đặt trong `assets/nhac/` | không vào git; người dùng tự đảm bảo giấy phép |
| Đo âm lượng, thông số | ffmpeg / ffprobe ≥ 7 (`ebur128`) | `winget install Gyan.FFmpeg` |
| Kiểm code studio | `npx tsc -p .`, `npx vitest run` | |
| Thiết kế nhân vật | Figma, file key `z0NizJT1tRSONfeLUCmVmD` (component Quân `1:2`, Cường `1:31`) | sửa qua trình duyệt tích hợp khi Figma MCP hết lượt; thiết kế trong code ở `studio/src/nhan-vat.tsx` phải khớp |

## Tạo giọng đọc

Chạy từ gốc dự án. Khi dùng worktree, dùng Python và mẫu giọng từ repo nguồn nếu worktree thiếu các file cục bộ đó.

```powershell
& ./.venv/Scripts/python.exe pipeline/tao_giong.py "kich_ban/<id>"
```

Mặc định, `quan` clone zero-shot từ `giong/quan/quan_mau_1.wav` và `cuong` dùng preset `Adam bựa`. Mỗi vai có tùy chọn `--<vai>-ref <wav>` hoặc `--<vai>-preset <tên>`, với `<vai>` là `quan` hoặc `cuong`. Tool gửi nguyên `text` cùng các thẻ biểu cảm vào model. WAV và cache nằm trong `am_thanh/`. Dùng `--redo <i>` (lặp được) để bỏ cache cho dòng chỉ định. Dùng `--limit <n>` với `--output-dir <thư mục thử>` để kiểm tra vài dòng đầu. Timeline thử chỉ khớp với bản sao kịch bản và cảnh gồm cùng các dòng.

## Dự kiến (chưa có, không tự làm tạm)

| Việc | Công cụ dự kiến | Giai đoạn |
|---|---|---|
| Nhép môi | Rhubarb Lip Sync 1.13 (`--recognizer phonetic`, `--extendedShapes GHX`) | PHASE-002b |
| Mốc từng từ, cue theo từ | faster-whisper `large-v3`, `word_timestamps=True`, `language="vi"` | PHASE-002b |
| Tự sinh `scenes.json`, 1440p, `.srt`, thumbnail, kiểm tra cuối tự động | `claude -p` + script xuất | PHASE-003 |
| Đồng bộ SVG từ Figma | Figma REST API, mã trong biến môi trường `FIGMA_TOKEN` (người dùng tự tạo, không ghi file, không in ra) | PHASE-004 |

## Repo tham khảo

`vendor/tham-khao/` (không vào git): papercut-explainer, claude-stickman-shorts, weilanx-claude-videos, stix (MIT) và đánh giá ở `DANH_GIA.md`. Chỉ đọc để học kỹ thuật; không chạy script trong đó; không chép code GPL.

## Phần cứng

- RTX 3050 laptop: đủ cho TTS và faster-whisper large-v3 (float16 hoặc int8_float16).
- Render 720p bằng CPU: video 8 phút mất khoảng 6–7 phút (concurrency 6).
