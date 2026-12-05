---
name: san-xuat-video
description: Quy trình sản xuất trọn vẹn một video của kênh Quân dấm & Cường tỏy, từ chủ đề tới file MP4, phụ đề, thumbnail và mô tả sẵn sàng đăng YouTube. Dùng khi người dùng bảo "làm video về <chủ đề>", "sản xuất video", "chạy quy trình", "tiếp tục video <id>", hoặc hỏi một video đang ở bước nào.
---

# Sản xuất video Quân dấm & Cường tỏy

Một video là một thư mục `kich_ban/<yyyy-mm-dd>-<slug>/`, gọi tắt là `<id>`. Bước nào đã tạo xong file đầu ra thì không làm lại. Quy trình luôn chạy tiếp từ bước đầu tiên còn thiếu.

Tài liệu đi kèm (đọc khi tới bước cần):
- [references/cong-cu.md](references/cong-cu.md): công cụ, phiên bản, cách cài.
- [references/cau-truc-du-lieu.md](references/cau-truc-du-lieu.md): thư mục dự án và định dạng từng file trung gian.
- [references/dung-canh.md](references/dung-canh.md): cách lên cảnh (`scenes.json`), danh mục mẫu cảnh, dáng tay.
- [references/tai-nguyen.md](references/tai-nguyen.md): những gì phải vẽ trong Figma và cách đặt tên.
- [references/chuan-chat-luong.md](references/chuan-chat-luong.md): ngưỡng chất lượng mà mỗi bước phải đạt.

## Bước 0: Kiểm tra môi trường và xác định điểm bắt đầu

```powershell
.venv\Scripts\python.exe .claude\skills\san-xuat-video\scripts\kiem_tra_moi_truong.py [<id>]
```

Script in ra từng thành phần là có hay thiếu, kèm giai đoạn roadmap sẽ xây nó. Nếu có `<id>` thì in thêm các file đã có của video đó và bước tiếp theo.

- **Thiếu thành phần cho bước sắp làm:** dừng ở bước đó. Báo người dùng thiếu gì, thuộc giai đoạn nào của roadmap, và các bước trước đã xong tới đâu. **Không** tự viết công cụ tạm để chạy cho qua. Công cụ của quy trình là code sản phẩm, phải xây theo roadmap qua lane đầy đủ (Codex) như CLAUDE.md quy định.
- **Người dùng đưa chủ đề mới:** bắt đầu từ Bước 1.
- **Người dùng đưa `<id>`:** bắt đầu từ bước mà script chỉ ra.

## Bước 1: Kịch bản, có cổng duyệt 1

Dùng skill `viet-kich-ban`. Đầu ra: `nghien_cuu.md`, `dan_y.md`, `kich_ban.md`, `kich_ban.json`, `mo_ta.md`.

**Cổng duyệt 1:** người dùng duyệt dàn ý trước khi viết kịch bản đầy đủ. Bước này nằm trong skill `viet-kich-ban`.

Đạt khi bộ kiểm tra kịch bản không còn lỗi và thời lượng ước tính nằm trong khoảng yêu cầu.

## Bước 2: Giọng đọc

```powershell
.venv\Scripts\python.exe -m ytubi giong <id>
```

VieNeu-TTS đọc từng dòng trong `kich_ban.json` bằng giọng LoRA của `quan` hoặc `cuong`. Sau đó:
- cắt khoảng lặng đầu và cuối mỗi dòng;
- ghép các dòng với khoảng nghỉ 0,35 giây;
- chuẩn hoá âm lượng.

Đầu ra: `am_thanh/dong_###.wav`, `am_thanh/giong.wav`, `timeline.json`.

Đạt khi đủ các ngưỡng "Âm thanh" trong chuan-chat-luong.md. Gửi người dùng 2–3 dòng mẫu, gồm một dòng của mỗi người và dòng dài nhất, để nghe nhanh. Dòng nào đọc sai thì sửa cách viết trong `kich_ban.md` rồi chạy lại riêng dòng đó bằng `--dong <i>`.

## Bước 3: Nhép môi và mốc từng từ

```powershell
.venv\Scripts\python.exe -m ytubi nhep-moi <id>
.venv\Scripts\python.exe -m ytubi tu <id>
```

- Rhubarb Lip Sync (chế độ phonetic) tạo `lipsync/dong_###.json`.
- faster-whisper large-v3 tạo `words.json`, chứa mốc thời gian từng từ, khớp với chữ trong kịch bản.

## Bước 4: Lên cảnh

Làm theo [references/dung-canh.md](references/dung-canh.md) để viết `scenes.json` từ `kich_ban.json`, `timeline.json`, `words.json` và `nghien_cuu.md`. Sau đó kiểm tra:

```powershell
.venv\Scripts\python.exe -m ytubi canh-kiem <id>
```

Lệnh này soát khuôn dữ liệu, độ phủ thời gian, nhịp hình, tài nguyên có tồn tại không và mã nguồn của số liệu. Sửa tới khi không còn lỗi. Tài nguyên còn thiếu ghi vào `thieu_tai_nguyen` của `scenes.json`, không tự bịa.

### Dựng chủ đề mới bằng thư viện chung

Ánh xạ mỗi `@canh` sang một `set_presets` trong `scenes.json`, chọn khung, khối và đường đứng. Khai nhận diện cho mỗi `@vai` trong `cast_presets`. Dàn shot theo từng dòng, dùng đạo cụ tham số và `icon` từ [danh mục](references/dung-canh.md). Đặt điểm tựa hoặc tay cầm, ghi các nhãn đã dùng thay thế, rồi chạy `npm run check:scenes -- <kich_ban.json> <scenes.json>` và `npm run render:scenes -- <kich_ban.json> <scenes.json> out/video.mp4` từ `studio/`. Kiểm các shot mẫu theo [chuẩn chất lượng](references/chuan-chat-luong.md).

## Bước 5: Bản nháp, có cổng duyệt 2

```powershell
.venv\Scripts\python.exe -m ytubi nhap <id>
```

Lệnh này xuất `review/nhap.mp4` ở 720p cho nhanh, và `review/contact_sheet.png` gồm một ảnh mỗi 5 giây có ghi mốc thời gian.

**Cổng duyệt 2:** gửi contact sheet và bản nháp cho người dùng (SendUserFile). Sửa theo góp ý: dòng nào sai thì sửa ở bước tạo ra nó, rồi chạy lại từ bước đó.

## Bước 6: Xuất bản cuối

```powershell
.venv\Scripts\python.exe -m ytubi xuat <id>
```

Đầu ra: `xuat/video.mp4` (2560×1440, 30fps), `xuat/phu_de.srt`, `xuat/thumbnail.png`. Lệnh tự chạy kiểm tra cuối gồm thông số video, độ to, độ dài và phụ đề. Lỗi nào cũng phải sửa trước khi bàn giao.

## Bước 7: Bàn giao

Gửi người dùng: `video.mp4`, `thumbnail.png`, `phu_de.srt`, và `mo_ta.md` gồm tiêu đề, mô tả, mốc thời gian theo `timeline.json` thật, cùng danh sách nguồn. **Không tự đăng lên YouTube.** Người dùng tự đăng.

## Chạy liền một mạch

```powershell
.venv\Scripts\python.exe -m ytubi build <id>
```

Lệnh chạy từ Bước 2 tới Bước 6 và tự dừng ở cổng duyệt 2. Bước 4 gọi Claude Code không tương tác (`claude -p`) theo dung-canh.md. Chỉ dùng khi kịch bản đã qua cổng duyệt 1.
