# Chuẩn chất lượng

Mỗi ngưỡng có cách kiểm tra. Ngưỡng nào có lệnh kiểm tự động thì lệnh đó phải trả về lỗi khi không đạt.

## Nội dung
| Ngưỡng | Kiểm bằng |
|---|---|
| Mọi con số và nhận định dữ kiện đều có mã nguồn F.. trong `nghien_cuu.md` | `viet-kich-ban/scripts/kiem_tra.py` + soát tay ở bước 1 |
| Số trên màn hình trùng với kịch bản hoặc nguồn | `ytubi canh-kiem` |
| Cảnh có số liệu hiện dòng "Nguồn: …" | `ytubi canh-kiem` |
| Đúng ranh giới nội dung trong `viet-kich-ban/references/giong-van.md` | cổng duyệt 1 và 2 |

## Âm thanh
| Ngưỡng | Kiểm bằng |
|---|---|
| Giọng: −14 LUFS tích hợp (sai lệch ±1), đỉnh thật ≤ −1 dBTP | ffmpeg `ebur128` trong `ytubi giong` và `ytubi xuat` |
| Không dòng nào bị cắt chữ đầu hoặc cuối; khoảng lặng đầu và cuối mỗi dòng ≤ 0,15 giây | `ytubi giong` |
| Nghỉ giữa hai dòng 0,35 giây; giữa hai cảnh 0,6 giây | `timeline.json` |
| Nhạc nền nằm dưới giọng khoảng 18 dB khi có người nói, tự nâng lên giữa các cảnh | `ytubi xuat` |
| Âm thanh 48 kHz, AAC 320 kbps | ffprobe trong `ytubi xuat` |

## Hình
| Ngưỡng | Kiểm bằng |
|---|---|
| 2560×1440, 30 fps, H.264, yuv420p, CRF 18 | ffprobe trong `ytubi xuat` |
| Nhép môi lệch tối đa 1 khung hình (33 ms) | Rhubarb + soát ở cổng duyệt 2 |
| Không khung hình nào đứng yên quá 10 giây; trung bình có một thay đổi mỗi 5–8 giây | `ytubi canh-kiem` |
| Nét nhân vật và biểu tượng đồng nhất 6px (theo khung gốc); chỉ dùng màu trong bảng màu kênh | `ytubi tai-nguyen` soát màu và nét |
| Lề an toàn 5% mỗi cạnh; không chữ hay hình quan trọng nào nằm ở góc dưới phải (nơi YouTube đặt thẻ cuối) | mẫu cảnh trong `studio/` |
| Font Be Vietnam Pro, chữ trên màn hình tối thiểu 48px ở 1440p | mẫu cảnh |

## Phụ đề và thumbnail
| Ngưỡng | Kiểm bằng |
|---|---|
| Phụ đề tối đa 2 dòng, 42 ký tự mỗi dòng, hiện 1–6 giây, chữ trùng kịch bản (kể cả tên riêng viết đúng chính tả gốc) | `ytubi xuat` |
| Thumbnail 1280×720, dưới 2 MB, tối đa 4 chữ, có mặt nhân vật biểu cảm mạnh | `ytubi xuat` |

## Cổng duyệt của người dùng
1. **Dàn ý:** đúng chủ đề, góc nhìn hay, đúng ranh giới nội dung.
2. **Bản nháp:** xem contact sheet và nghe cả bài. Chỉ khi người dùng đồng ý mới xuất bản cuối.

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
