# Bộ công cụ

Mọi lệnh chạy từ thư mục gốc dự án. Python dùng `.venv` (3.11, tạo bằng uv).

| Việc | Công cụ | Ghi chú cài đặt |
|---|---|---|
| Chọn chủ đề | vidIQ (MCP), Google Trends | vidIQ cần cấp quyền qua `/mcp` |
| Tìm hiểu, viết kịch bản | Claude Code + skill `viet-kich-ban`, `deep-research` | có sẵn |
| Giọng đọc | VieNeu-TTS v3 Turbo (`vieneu` 3.8.5) + LoRA riêng | torch 2.8.0+cu128, transformers 4.57.6 (khoá phiên bản, không nâng) |
| Fine-tune giọng | `finetune/train_voice.ps1` | đầu ra `finetune/output/<quan|cuong>/merged` |
| Xử lý âm thanh | ffmpeg ≥ 7 (`loudnorm`, `ebur128`, `silenceremove`) | `winget install Gyan.FFmpeg` |
| Nhép môi | Rhubarb Lip Sync 1.13 (`--recognizer phonetic`, `--extendedShapes GHX`) | tải bản Windows từ GitHub DanielSWolf/rhubarb-lip-sync, giải nén vào `tools/rhubarb/` |
| Mốc từng từ | faster-whisper, mô hình `large-v3`, `word_timestamps=True`, `language="vi"` | `uv pip install faster-whisper` |
| Lên cảnh | Claude Code, skill này, gọi tự động bằng `claude -p` | có sẵn |
| Hoạt hình và dựng | Remotion 4 (React + TypeScript), Node.js 20 LTS | `winget install OpenJS.NodeJS.LTS`; dự án Remotion nằm ở `studio/` |
| Biểu đồ | d3-scale, d3-shape (vẽ SVG trong Remotion) | npm |
| Bản đồ | d3-geo + world-atlas (TopoJSON, mã nước ISO) | npm |
| Kiểm tra khuôn dữ liệu | zod (phía Remotion) và JSON Schema (phía Python) | npm / pip |
| Tài nguyên hình | Figma (file "Nhân vật – Quân dấm & Cường tỏy", key `z0NizJT1tRSONfeLUCmVmD`) + Figma REST API để xuất SVG | mã truy cập để trong biến môi trường `FIGMA_TOKEN`, người dùng tự tạo; không ghi vào file, không in ra |
| Font | Be Vietnam Pro | Google Fonts, đóng gói trong `studio/` |
| Nhạc và hiệu ứng âm thanh | Epidemic Sound (trả phí) hoặc YouTube Audio Library (miễn phí) | lưu ở `assets/nhac/`, `assets/sfx/`, kèm `GIAY_PHEP.md` ghi nguồn và giấy phép từng file |
| Xuất video | Remotion CLI (`npx remotion render`) | H.264, CRF 18 |
| Điều phối | CLI Python `ytubi` (gói ở `pipeline/ytubi/`), gọi bằng `python -m ytubi <lệnh>` | xây theo roadmap |

## Lệnh của CLI `ytubi`

| Lệnh | Việc |
|---|---|
| `ytubi tai-nguyen` | đồng bộ SVG từ Figma về `assets/`, cập nhật `assets/index.json` |
| `ytubi giong <id> [--dong i]` | đọc TTS, xử lý âm thanh, tạo `timeline.json` |
| `ytubi nhep-moi <id>` | chạy Rhubarb cho từng dòng |
| `ytubi tu <id>` | mốc từng từ bằng faster-whisper |
| `ytubi canh-kiem <id>` | kiểm tra `scenes.json` |
| `ytubi nhap <id>` | bản nháp 720p và contact sheet |
| `ytubi xuat <id>` | bản cuối, phụ đề, thumbnail, kiểm tra cuối |
| `ytubi build <id>` | chạy liền từ giọng tới bản nháp, dừng ở cổng duyệt 2 |

## Phần cứng

- RTX 3050 laptop: đủ cho TTS (đỉnh khoảng 2,3 GB VRAM khi fine-tune) và faster-whisper large-v3 (chạy float16 hoặc int8_float16).
- Xuất bằng Remotion dùng CPU: video 10 phút ở 1440p mất khoảng 20–40 phút.
