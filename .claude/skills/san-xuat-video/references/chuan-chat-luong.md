# Chuẩn chất lượng

Mỗi ngưỡng ghi rõ cách kiểm **hiện tại**. Dòng đánh dấu *(dự kiến)* là ngưỡng cho giai đoạn sau, chưa có công cụ: chưa áp dụng, không tự làm công cụ tạm.

## Nội dung
| Ngưỡng | Kiểm bằng |
|---|---|
| Mọi con số và nhận định dữ kiện đều có mã nguồn F../C.. trong `nghien_cuu.md` | `viet-kich-ban/scripts/kiem_tra.py` + soát tay ở bước 1 |
| Số trên màn hình (chữ trong cảnh, đạo cụ, phụ đề) trùng với kịch bản và nguồn | soát tay `scenes.json` + still ở bước 2 |
| Dòng có số hoặc phiên âm có `> phụ đề:` dạng viết | `kiem_tra.py` (cảnh báo) |
| Đúng ranh giới nội dung trong `viet-kich-ban/references/giong-van.md` | cổng duyệt 1 và 2 |

## Âm thanh
| Ngưỡng | Kiểm bằng |
|---|---|
| Mix cuối −14 LUFS tích hợp (±1), true peak ≤ −1 dBTP | `ffmpeg -i video.mp4 -af ebur128=peak=true -f null -` ở bước 5 |
| AAC 48 kHz stereo | `ffprobe` ở bước 5 |
| Video không có giọng giữ nhạc file thấp hơn hiệu ứng 26 dB RMS trên cửa sổ có cue | `music` trong `<out>.cues.json` |
| Hiệu ứng tối đa 3 cue trong 300 ms | `<out>.cues.json` và nghe thử ở cổng duyệt 3 |
| Hiệu ứng hợp nghĩa, không lặp một tiếng tới mức gây mệt (xem số cue theo loại trong `<out>.cues.json`) | soát `cues.json` + nghe thử |
| Giọng: lời nguyên vẹn, khoảng lặng đầu/cuối WAV dòng ≤ 0,15 s, chèn nghỉ 0,35 s giữa các WAV, 3 s ở đầu và cuối bản ghép | nghe lại dòng cảnh báo về âm thanh rỗng, dài bất thường hoặc clipping |
| Khi có giọng, nhạc thấp hơn RMS giọng 22–27 dB ở phần có lời và 16–20 dB ở phần không lời. Chuyển mức êm qua khoảng nghỉ 0,35 s | So `speech.music` với `speech.voiceRmsDbfs` trong `<out>.cues.json` và nghe thử |
| Hiệu ứng trong cửa sổ có cue và không lời thấp hơn RMS giọng 6–11 dB. Trong phần có lời, duck hiệu ứng tối đa 5 dB và giữ nghe rõ lời | `speech.effects` trong `<out>.cues.json` và nghe thử |

## Hình
| Ngưỡng | Kiểm bằng |
|---|---|
| 1280×720, 30 fps, H.264 | `ffprobe` ở bước 5 |
| Không khung hình đứng yên quá 10 giây; thay đổi hình mỗi khoảng 2–5 giây | đọc `scenes.json` + `kiem_tra.py` (giây mỗi khung) |
| Đạo cụ đứng trên sàn/đế/tay hoặc khai rõ là bay/nổi | `check:scenes` + bảng chấm dưới |
| Nét đồng nhất, chỉ dùng màu bảng màu kênh, không logo thương hiệu, không vẽ người thật | thư viện studio + still ở bước 2 |
| Lề an toàn 5% mỗi cạnh; không chữ hay hình quan trọng ở góc dưới phải (thẻ cuối YouTube) | still ở bước 2 và 5 |
| *(dự kiến)* 2560×1440, CRF 18; nhép môi lệch ≤ 1 khung hình | PHASE-003 / PHASE-002b |

## Phụ đề và thumbnail
| Ngưỡng | Kiểm bằng |
|---|---|
| Phụ đề in trên hình: tối đa 2 dòng, khoảng 42 ký tự mỗi dòng, chữ trùng `sub` (hoặc `text`), tô từ khoá, không đè thẻ chương | still ở bước 2 và 5 |
| *(dự kiến)* File `.srt`; thumbnail 1280×720, dưới 2 MB, tối đa 4 chữ, mặt nhân vật biểu cảm mạnh | PHASE-003 |

## Cổng duyệt của người dùng
1. **Dàn ý:** đúng chủ đề, góc kể hay, đúng ranh giới nội dung.
2. **Kịch bản:** lời thoại, khung hình, phụ đề dạng viết.
3. **Video:** xem và nghe trọn bản render. Chỉ coi là xong khi người dùng đồng ý.
## Bảng chấm shot SceneVideo 720p

Tham khảo stix, `references/qc-rubric.md`. Chấm từng shot bằng bốn mốc 0%, 33%, 67% và 100%. Khi hành động hoặc chuyển cảnh nằm giữa các mốc, xem thêm frame ở giữa nhịp đó hoặc đoạn MP4. Mỗi tiêu chí chấm ĐẠT hoặc TRƯỢT. Một shot đạt khi mọi tiêu chí áp dụng đều đạt.

| Tiêu chí | ĐẠT | TRƯỢT |
| --- | --- | --- |
| Chuyển động | Chân trụ bám sàn, chân bước đổi pha, tay rảnh đánh đối chiều. Pose đổi mượt. Cảnh có diễn tiến hoặc giữ hình có chủ đích. | Chân trượt hoặc nổi, hoạt ảnh đứt nhịp hay đứng hình ngoài chủ đích. |
| Tay và đạo cụ | Điểm cầm bám vào tay qua các tư thế. Đạo cụ nảy đúng lúc và nằm ở lớp phù hợp. | Đạo cụ lơ lửng khỏi tay, che mặt hoặc xuyên hình khác ngoài chủ đích. |
| Đạo cụ lơ lửng không chủ đích | Vật chạm sàn, mặt đỡ hoặc tay. Vật bay, vật nổi và lớp đồ họa có chủ đích rõ trong shot. | Có khoảng hở vô cớ giữa đáy vật và mặt đỡ, hoặc tọa độ/đích lệch mốc đỡ. |
| Bố cục và nét | Sàn và chi tiết chính dễ đọc, nét đồng nhất và boil nhẹ. Chữ và phụ đề nằm trong vùng đọc được, kể cả lúc máy nghiêng. | Chi tiết cần đọc bị cắt, nền lộ mép, nét nhấp mạnh hoặc chữ mất tương phản. |
| Liên tục và nhịp | Chuyển cảnh và thay đổi vị trí có lý do theo nội dung. Diễn viên hoặc đạo cụ cần nối tiếp giữ vị trí và trạng thái hợp lý. | Nhân vật hay đạo cụ nhảy vị trí giữa các shot nối tiếp, nhãn hoặc chuyển cảnh đến sai nhịp. |

Chạy `npm run check:scenes -- <kich_ban.json> <scenes.json>` để kiểm khai báo điểm tựa và tọa độ neo của đạo cụ trên cảnh ghép. Dùng các mốc hình để soi độ chạm thực tế của nét SVG, vùng nước và mặt đỡ. Chạy từ `studio/` để xuất bốn ảnh mỗi shot. Kết quả gồm `frames.json` ghi frame cục bộ và frame toàn video. Có thể thêm `:frame,frame,...` vào id để kiểm nhịp ngắn.

~~~powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/qa-stills.mjs <kich_ban.json> <scenes.json> out/qa shot-id
~~~
