# Lên cảnh (`scenes.json` v2)

Dịch `visual`, `set`, `camera` và `onscreen` của từng dòng thành các shot. Dùng `cast` và `sets` ở đầu `kich_ban.json` để chọn vai và bối cảnh. Lấy số liệu và cách ghi từ `onscreen` hoặc nguồn tương ứng trong `nghien_cuu.md`. Khuôn, ví dụ JSON và lệnh CLI nằm ở [cau-truc-du-lieu.md](cau-truc-du-lieu.md).

## Nhịp dựng

1. Viết ít nhất một shot cho mỗi dòng theo thứ tự của `kich_ban.json`. Với dòng trên 5 giây, chia hai shot bằng `weight` và tạo một thay đổi rõ về góc máy, tình huống hoặc hành động. Dùng `timeline.json` nếu có để ước lượng chỗ chia, còn lại dựa vào thời lượng lời thoại.
2. Đặt chuyển động ngay shot mở đầu, chẳng hạn `action: "di"` với `pos` và `to` khác nhau. Đổi dáng có chủ đích, theo nhịp lời.
3. Đặt chữ trong cảnh vào đạo cụ qua `text`. Với thẻ chương, dùng nguyên văn `title_card` của kịch bản ở shot đầu của dòng.
4. Khi cần đổi bối cảnh giữa hai shot của cùng dòng, khai riêng `set` của từng shot. Khi cần đồng thời hai bối cảnh, dùng khung chính bên trái và `split` bên phải. Ví dụ ở dòng 91, đặt `kho-vang` bên trái và `tiem-vang` trong `split.set`.
5. Giữ id instance khi cùng một diễn viên hoặc đạo cụ tiếp tục qua các shot. Dùng `focus` để đẩy máy vào một chi tiết, như id bảng LED hoặc tọa độ điểm trên bảng. Đặt thời điểm hoạt ảnh bằng tỷ lệ shot trong `animation.start` và `animation.end`.
6. Khi thiếu đạo cụ, chọn `icon` có nghĩa gần nhất hoặc giữ `type` mong muốn và khai `fallback` là chữ sẽ hiện trong khung. Kiểm cảnh báo `check:scenes` và ghi lại shot, loại, hình hoặc nhãn đã thay trong báo cáo. Có thể ghi tài nguyên cần vẽ tiếp trong `thieu_tai_nguyen`.
7. Kết cảnh bằng một hành động trong bối cảnh, chẳng hạn kéo băng rôn đăng ký kênh, rồi để hành động kết thúc trong khung.

## Bối cảnh và diễn viên

- Chọn `set` đã khai trong kịch bản. Các preset vàng `tiem-vang`, `san-giao-dich`, `kho-vang`, `phong-fed`, `eo-bien`, `cay-xang`, `ngan-hang` giữ artwork hiện có. Với id mới, ghi công thức vào `set_presets` để dùng lại hoặc `layout` trong khung cần biến thể. Chọn `frame`, đặt đường đứng `floor` rồi xếp `blocks` từ xa đến gần. `trai`, `giua`, `phai` cùng nằm trên đường đứng.
- Vai chính là `quan` và `cuong`. Các vai phụ lấy id từ `cast`, dùng một id instance riêng cho mỗi diễn viên trong khung. Hai người nói lấy theo `speaker` của dòng.
- Dáng: `dung` (mặc định), `moi` (tay mở mời xem), `chi`, `chong-hong`, `nhun-vai`, `om-mat`, `khoanh-tay`, `gio-tay`, `cam-kinh-lup` (dành cho Cường), `vo-tay`. Để Quân cầm kính lúp, dùng `hold` trên đạo cụ `kinh-lup` và trỏ đến id của Quân. `hold.target` đặt tay vào điểm đích trong khung xương.
- Hành động: `dung`, `vao`, `ra`, `di`, `nhay`, `nga`, `run`. Dùng `scale` để đổi quy mô và `muscle` trong 0–1 để đổi độ cơ bắp giữa các shot, như ở đoạn Ông Đô La.

## Thư viện chung

- Vai phụ dùng `cast_presets` theo id trong `cast`. Chọn mũ, áo, tạp dề, áo phản quang hoặc gùi để người xem nhận ra nghề từ hình dáng. `hand` là đồ cầm mặc định. Dùng `hold` để gắn và đặt tay cho đạo cụ của shot. Giữ cùng id qua các shot liên tiếp.
- Đặt đáy đạo cụ mới lên sàn hoặc mặt bàn, kệ, băng chuyền. Đặt `support.kind` là `floor` hoặc `surface` và ghi `y` của mặt đỡ với loại thứ hai. Dùng `air` cho vật đang bay, `float` cho vật nổi, `graphic` cho đồ họa. Đạo cụ có `hold` bám tay qua rig.
- Dùng `bieu-do` cho đường, cột và tròn. `duong-net-dut` nhận các cặp tọa độ và đưa chấm, hộp hoặc tàu chạy dọc tuyến. `xe` có biến thể tải, tàu và xe máy. `hoi` có dạng lượn, tròn hoặc trái tim. Xem đầy đủ kiểu và tham số ở [danh mục studio](../../../../studio/src/scenes/catalog.ts).
- Xem `BlockCatalog`, `PropLibraryCatalog`, `CastLibraryCatalog` trong Remotion Studio để chọn hình và đối chiếu nét.

## Danh mục đạo cụ vàng

| `type` | Dùng cho | Khóa `params` |
|---|---|---|
| `bang-led` | Bảng số hoặc chữ LED | `dinh_dang`: chuỗi có `{n}` chèn số, ví dụ `"SJC ~{n} TRIỆU/LƯỢNG"` |
| `bang-dien-tu` | Màn hình có biểu đồ đường | `diem`: dãy số theo thứ tự, ví dụ `[10, 12, 8]`. `mau`: `xanh` hoặc `do`. `nhan`: chuỗi |
| `bien-hieu`, `bang-ron` | Biển hoặc băng rôn có `text` | `mau`: chuỗi màu nền |
| `thoi-vang` | Vàng thỏi và các trạng thái | `trang_thai`: `thuong`, `ngu`, `kinh-ram`, `mu-cuu-ho`. `nhan`: dãy chuỗi, ví dụ `["NỖI SỢ","LÃI THẤP"]` |
| `dam-may` | Mây lo âu | `nhan`: chuỗi |
| `van-dong-ho` | Van có kim đo | `kim`: 0–1 khi kim đứng yên |
| `bong-bay` | Bóng bay có `text` | `co`: số chỉ cỡ khi đứng yên |
| `domino` | Hàng domino | `nhan`: dãy chuỗi, ví dụ `["DẦU","XĂNG"]`. `da_do`: số quân đã đổ |
| `so-tiet-kiem` | Sổ mọc tiền | `tien`: số tờ khi đứng yên |
| `ket-sat` | Két sắt | `mo`: boolean |
| `pallet` | Pallet chở vàng | `co`: chuỗi nhãn cờ. `cao`: số tầng |
| `tru-xang` | Trụ bơm có bảng giá | `dinh_dang`: chuỗi chứa `{n}` |
| `nga-ba` | Ngã ba có hai biển | `trai`, `phai`: chữ trên mỗi biển, ví dụ `{"trai":"LÃI CAO","phai":"HẠ LÃI"}` |
| `to-giay`, `coc`, `xe-nang`, `tau-dau`, `phao-chan`, `suong-mu`, `tram-thu-phi`, `xe-may`, `vong`, `lich`, `kinh-lup`, `thuoc-day` | Các vật cùng tên, dùng `text` khi cần chữ | Có thể bỏ qua `params` |

Danh mục dùng chung cho CLI và registry ở [studio/src/scenes/catalog.ts](../../../../studio/src/scenes/catalog.ts).

## Hoạt ảnh đạo cụ

`kind` nhận `dem-so`, `ve-bieu-do`, `do`, `quay-kim`, `phong`, `xep`, `roi`, `bay`, `moc`, `mo`, `dong`, `truot`, `rung`.

- Bảng số tăng: `{"kind":"dem-so","from":180,"to":190,"end":0.8}`. Bảng số giảm dùng `from` lớn hơn `to`. Giữ `text` làm nhãn tĩnh.
- Vẽ từng phần của đường giá trong `bang-dien-tu`: `{"kind":"ve-bieu-do"}` với dãy giá ở `params.diem`.
- Domino đổ: `{"kind":"do"}`, theo thứ tự `params.nhan`.
- Kim quay một đoạn thang đo: `{"kind":"quay-kim","from":0.3,"to":0.8}`.
- Bóng hoặc thỏi vàng phồng/xẹp: dùng `phong` hoặc `xep`, dùng `from` và `to` làm hệ số cỡ. Để ba bóng xẹp lần lượt, khai ba instance với ba cửa sổ `start`–`end` liên tiếp.
- Dùng `pos` và `to` của đạo cụ với `roi`, `bay` hoặc `truot` để đặt đường di chuyển trong khung. Với chuyển động nhiều nhịp, chia dòng thành vài shot.

Kiểm cặp file từ `studio/` bằng `npm run check:scenes -- <kich_ban.json> <scenes.json>`. Dùng [cảnh mẫu](../../../../studio/fixtures/scenes.json) để đối chiếu cách viết shot đi bộ, thẻ chương, máy quay đẩy vào, domino và khung chia đôi.

## Chuyển động, máy quay và nhịp dựng

- Dùng `di`, `vao` hoặc `ra` cùng đích phù hợp. Nhịp bước theo quãng đường, kể cả khi thay thời lượng shot. Soát chân trụ và tay đánh đối chiều bằng ảnh tĩnh.
- Dùng `hold` cho kính lúp, tờ giấy, cốc và điện thoại. Chọn tay phía hình vẽ trước khi lật hướng nhân vật. Đặt tay sao cho đạo cụ rõ hình và tránh mặt.
- `bat-ra` cho đạo cụ vừa xuất hiện. Đặt khoảng `start`–`end` ngắn để độ nảy đọc rõ, kể cả với shot dài. Nét vẽ rung nhẹ theo frame và id của đối tượng.
- `snap-zoom` nhấn vào chi tiết đột ngột, `pull-back` hé lộ bố cục, `handheld` tạo dao động nhẹ, `dutch-tilt` cho nhịp lệch, `freeze-frame` dừng hình có nhãn, `crab-track` lia ngang. Dùng `delay_frames` để cú zoom xảy ra sau chuyển cảnh nhanh.
- `whip` cho cắt nhanh theo hướng kéo, `zoom-through` cho chuyển qua chi tiết, `stamp-cut` cho nhịp đóng dấu, `page-turn` cho lật sang mục mới. Kiểm tra các frame trước, giữa và cuối hiệu ứng. Phụ đề neo vào khung xuất.
