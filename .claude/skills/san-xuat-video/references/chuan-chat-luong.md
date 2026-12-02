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
