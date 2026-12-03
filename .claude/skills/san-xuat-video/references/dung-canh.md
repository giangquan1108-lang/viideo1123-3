# Lên cảnh (`scenes.json` v2)

Dịch `visual`, `set`, `camera` và `onscreen` của từng dòng thành các shot. Dùng `cast` và `sets` ở đầu `kich_ban.json` để chọn vai và bối cảnh. Lấy số liệu và cách ghi từ `onscreen` hoặc nguồn tương ứng trong `nghien_cuu.md`. Khuôn, ví dụ JSON và lệnh CLI nằm ở [cau-truc-du-lieu.md](cau-truc-du-lieu.md).

## Nhịp dựng

1. Viết ít nhất một shot cho mỗi dòng theo thứ tự của `kich_ban.json`. Với dòng trên 5 giây, chia hai shot bằng `weight` và tạo một thay đổi rõ về góc máy, tình huống hoặc hành động. Dùng `timeline.json` nếu có để ước lượng chỗ chia, còn lại dựa vào thời lượng lời thoại.
2. Đặt chuyển động ngay shot mở đầu, chẳng hạn `action: "di"` với `pos` và `to` khác nhau. Đổi dáng có chủ đích, theo nhịp lời.
3. Đặt chữ trong cảnh vào đạo cụ qua `text`. Với thẻ chương, dùng nguyên văn `title_card` của kịch bản ở shot đầu của dòng.
4. Khi cần đổi bối cảnh giữa hai shot của cùng dòng, khai riêng `set` của từng shot. Khi cần đồng thời hai bối cảnh, dùng khung chính bên trái và `split` bên phải. Ví dụ ở dòng 91, đặt `kho-vang` bên trái và `tiem-vang` trong `split.set`.
5. Giữ id instance khi cùng một diễn viên hoặc đạo cụ tiếp tục qua các shot. Dùng `focus` để đẩy máy vào một chi tiết, như id bảng LED hoặc tọa độ điểm trên bảng. Đặt thời điểm hoạt ảnh bằng tỷ lệ shot trong `animation.start` và `animation.end`.
6. Ghi chi tiết chưa có trong `thieu_tai_nguyen`, ví dụ `{"loai":"dao-cu","ten":"dien-thoai","mo_ta":"điện thoại Cường dùng để chụp ảnh","dong":5}`. Để bản bàn giao qua CLI, dùng loại đã đăng ký có hình gần nhất hoặc bỏ chi tiết phụ đang chờ tài nguyên. Khi làm bản preview cần khung thay thế, bộ nạp có thể giữ id loại lạ và báo thiếu.
7. Kết cảnh bằng một hành động trong bối cảnh, chẳng hạn kéo băng rôn đăng ký kênh, rồi để hành động kết thúc trong khung.

## Bối cảnh và diễn viên

- Bối cảnh: `tiem-vang`, `san-giao-dich`, `kho-vang`, `phong-fed`, `eo-bien`, `cay-xang`, `ngan-hang`. Chọn set đã khai trong kịch bản. Mỗi set có mốc `trai`, `giua`, `phai` để đặt vị trí.
- Vai chính là `quan` và `cuong`. Các vai phụ lấy id từ `cast`, dùng một id instance riêng cho mỗi diễn viên trong khung. Hai người nói lấy theo `speaker` của dòng.
- Dáng: `dung` (mặc định), `moi` (tay mở mời xem), `chi`, `chong-hong`, `nhun-vai`, `om-mat`, `khoanh-tay`, `gio-tay`, `cam-kinh-lup` (dành cho Cường), `vo-tay`. Để Quân cầm kính lúp ở dòng 118, đặt đạo cụ `kinh-lup` cạnh tay Quân với dáng `chi`.
- Hành động: `dung`, `vao`, `ra`, `di`, `nhay`, `nga`, `run`. Dùng `scale` để đổi quy mô và `muscle` trong 0–1 để đổi độ cơ bắp giữa các shot, như ở đoạn Ông Đô La.

## Danh mục đạo cụ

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
