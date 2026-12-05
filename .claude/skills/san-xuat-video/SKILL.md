---
name: san-xuat-video
description: Quy trình sản xuất trọn vẹn một video của kênh Quân dấm & Cường tỏy, từ chủ đề tới file MP4 có nhạc, hiệu ứng âm thanh, phụ đề và mô tả sẵn sàng đăng YouTube. Dùng khi người dùng bảo "làm video về <chủ đề>", "sản xuất video", "chạy quy trình", "tiếp tục video <id>", "render lại video <id>", hoặc hỏi một video đang ở bước nào.
---

# Sản xuất video Quân dấm & Cường tỏy

Một video là một thư mục `kich_ban/<yyyy-mm-dd>-<slug>/`, gọi tắt là `<id>`. Bước nào đã có file đầu ra thì không làm lại; quy trình chạy tiếp từ bước đầu tiên còn thiếu.

Dựng hình và tiếng do **thư viện studio** đảm nhận (`studio/`: Remotion, con rối, bối cảnh ghép từ khối, đạo cụ tham số, icon, máy quay, chuyển cảnh, âm thanh, phụ đề). Mỗi video **chỉ là dữ liệu**: `kich_ban.json` + `scenes.json`. Không viết code riêng cho từng video. Thiếu năng lực thật sự (đạo cụ, kiểu máy, công cụ) thì ghi lại và đề xuất bổ sung vào thư viện qua lane Codex theo CLAUDE.md, không tự vá tạm.

Tài liệu đi kèm (đọc khi tới bước cần):
- [references/dung-canh.md](references/dung-canh.md): cách viết `scenes.json`, danh mục khung/khối bối cảnh, đạo cụ, icon, dáng, máy quay, chuyển cảnh.
- [references/cau-truc-du-lieu.md](references/cau-truc-du-lieu.md): khuôn `kich_ban.json`, `scenes.json`, `timeline.json`, cách dùng lệnh render.
- [references/chuan-chat-luong.md](references/chuan-chat-luong.md): ngưỡng chất lượng và bảng chấm ĐẠT/TRƯỢT.
- [references/cong-cu.md](references/cong-cu.md): công cụ đang có và công cụ dự kiến.
- [references/tai-nguyen.md](references/tai-nguyen.md): tài nguyên vẽ trong Figma (đồng bộ ở giai đoạn sau).

## Bước 0: Kiểm tra môi trường và điểm bắt đầu

```powershell
.venv\Scripts\python.exe .claude\skills\san-xuat-video\scripts\kiem_tra_moi_truong.py [<id>]
```

Script báo thành phần có/thiếu và, nếu có `<id>`, các file đã có cùng bước tiếp theo. Chủ đề mới thì bắt đầu từ Bước 1. Nếu `studio/node_modules` chưa có, chạy `npm install` trong `studio/`.

## Bước 1: Nghiên cứu, dàn ý, kịch bản (cổng duyệt 1 và 2)

Dùng skill `viet-kich-ban`. Đầu ra: `nghien_cuu.md`, `dan_y.md`, `kich_ban.md`, `kich_ban.json`, `mo_ta.md`.

- **Cổng duyệt 1:** người dùng duyệt góc kể và dàn ý trước khi viết kịch bản đầy đủ.
- **Cổng duyệt 2:** người dùng đọc kịch bản phân cảnh. Dòng có số hoặc phiên âm phải có `> phụ đề:` dạng viết.

Đạt khi `kiem_tra.py` báo 0 lỗi và thời lượng ước tính đúng yêu cầu.

## Bước 2: Dàn cảnh (`scenes.json`)

Claude viết `kich_ban/<id>/scenes.json` từ `kich_ban.json` theo [dung-canh.md](references/dung-canh.md), chỉ dùng thư viện chung:

1. Mỗi `@canh` ánh xạ sang một `set_presets` (khung + khối + mốc đứng), hoặc dùng preset có sẵn nếu hợp.
2. Mỗi `@vai` khai nhận diện trong `cast_presets` (mũ, áo, tạp dề, đồ cầm tay, nhãn).
3. Mỗi dòng ít nhất một shot; dòng dài trên khoảng 5 giây thì chia shot. Biến `> hình:` thành diễn viên, dáng, đạo cụ tham số hoặc `icon`, máy quay, chuyển cảnh. Đạo cụ phải đứng trên sàn hoặc đế, hoặc khai rõ là bay hay nổi.
4. Nhịp: thay đổi hình mỗi khoảng 2–5 giây; dùng máy quay mạnh (snap-zoom, freeze-frame có nhãn) cho nhịp gây cười, không lạm dụng.
5. Đạo cụ không có trong thư viện: dùng icon hoặc nhãn dự phòng và ghi vào `thieu_tai_nguyen`. Không bịa.

Kiểm tra từ `studio/`:

```powershell
npm run check:scenes -- ../kich_ban/<id>/kich_ban.json ../kich_ban/<id>/scenes.json
node scripts/qa-stills.mjs ../kich_ban/<id>/kich_ban.json ../kich_ban/<id>/scenes.json ../kich_ban/<id>/review <shot-id> [<shot-id> ...]
```

Xem still của ít nhất 5 shot đại diện (mở đầu, thẻ chương, một nhịp gây cười, một shot số liệu, kết) và chấm theo bảng trong chuan-chat-luong.md. Sửa tới khi không còn lỗi và không còn TRƯỢT.

## Bước 3: Nhạc nền

Hỏi người dùng muốn dùng bài nào. Bài nhạc là file trong `assets/nhac/` (không vào git; giấy phép do người dùng tự đảm bảo, nhắc ghi nguồn nếu thư viện nhạc yêu cầu). Không có file thì dùng nền nhạc tự tổng hợp mặc định của studio.

## Bước 4: Render

Tạo giọng đọc từ thư mục video bằng `pipeline/tao_giong.py` với Python trong `.venv`. VieNeu chạy cục bộ, mặc định dùng mẫu Quân và preset Adam bựa cho Cường. Nghe lại các dòng được cảnh báo và dùng `--redo <i>` để tạo lại dòng cần sửa. Xem [lệnh và tùy chọn tạo giọng](references/cong-cu.md).

Chạy nền từ `studio/` (8 phút video mất khoảng 6–7 phút):

```powershell
npm run render:scenes -- ../kich_ban/<id>/kich_ban.json ../kich_ban/<id>/scenes.json ../kich_ban/<id>/xuat/video.mp4 "--timeline=../kich_ban/<id>/timeline.json" --nhac "../assets/nhac/<file>"
```

Dùng `--frames=<a>-<b>` và `--concurrency=3` để render thử một đoạn. Thêm `--gl=swangle` để dùng đồ họa phần mềm. Nhạc file tự lặp có fade chéo. Khi có giọng, mixer lấy RMS giọng làm mốc cho nhạc và hiệu ứng. Video không có giọng giữ mức nhạc file thấp hơn hiệu ứng 26 dB.

## Bước 5: Kiểm tra và cổng duyệt 3

Claude tự kiểm trước khi gửi:
- `ffprobe`: 1280×720, 30 fps, có luồng AAC 48 kHz stereo, thời lượng khớp ước tính.
- Âm lượng `ffmpeg -af ebur128`: −14 LUFS ±1, true peak ≤ −1 dBTP.
- Bản có giọng và nhạc file cần đạt `speech.voiceOverMusicDb` ≥ 18 trong `<out>.cues.json`. Nghe lại phát âm, mức giọng và hiệu ứng.
- Trích 4–6 khung ở các mốc khác nhau để soát phụ đề, chữ trong cảnh, đạo cụ lơ lửng.

**Cổng duyệt 3:** đưa người dùng đường dẫn `kich_ban/<id>/xuat/video.mp4` (file trên 30 MB chỉ mở được trong app desktop). Sửa theo góp ý ở đúng nơi sinh ra lỗi (kịch bản → Bước 1, hình → `scenes.json`, nhạc → Bước 3) rồi render lại.

## Bước 6: Bàn giao

Cập nhật `mo_ta.md`: tiêu đề, mô tả, mốc chương (lấy theo thời điểm bắt đầu dòng đầu mỗi chương theo thời gian studio dùng khi render), danh sách nguồn, ghi nguồn nhạc nếu cần. Đưa người dùng `video.mp4` và `mo_ta.md`. **Không tự đăng lên YouTube.**

## Chưa có (không tự làm tạm)

| Thiếu | Hiện làm thế nào | Giai đoạn roadmap |
|---|---|---|
| Nhép môi theo giọng và mốc từng từ | Phụ đề và hiệu ứng bám mốc từng dòng trong timeline | PHASE-002b (phần sau) |
| Tự sinh `scenes.json` từ `> hình:` | Claude viết tay ở Bước 2 | PHASE-003 |
| Xuất 1440p, file phụ đề `.srt`, thumbnail, kiểm tra cuối tự động | 720p, phụ đề in trên hình, kiểm tra tay ở Bước 5 | PHASE-003 |
| Tài nguyên vẽ từ Figma | Thư viện vẽ bằng code | PHASE-004 |
