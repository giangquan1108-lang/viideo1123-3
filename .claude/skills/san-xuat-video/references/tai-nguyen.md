# Tài nguyên cho video

> **Trạng thái 06/12/2026:** tài liệu này mô tả đồng bộ tài nguyên từ Figma ở PHASE-004, chưa làm. Hiện mọi hình (nhân vật, bối cảnh ghép từ khối, đạo cụ tham số, icon Tabler) nằm trong thư viện code `studio/`; xem `dung-canh.md`. Thiết kế Quân/Cường trong code phải khớp Figma (Quân: đầu tròn, kính tròn, nơ bướm hổ phách `figma/quan_no.svg`, cổ ngắn).

Figma quản lý tài nguyên vẽ riêng. `ytubi tai-nguyen` xuất mọi node có tên đúng mẫu `<nhóm>/<loại>/<tên>` thành `assets/<nhóm>/<loại>/<tên>.svg`, rồi cập nhật `assets/index.json`. Node đặt tên sai mẫu sẽ bị bỏ qua và bị báo lại.

## Thư viện SVG của studio

Dựng bối cảnh bằng khung và khối khai trong `set_presets` hoặc `layout`. Đặt trang phục vai phụ qua `cast_presets`. Dùng [danh mục dựng cảnh](dung-canh.md) để chọn đạo cụ tham số, mốc đứng và điểm tựa. Bảy bối cảnh và năm vai vàng có preset dựng sẵn.

Đạo cụ `icon` dùng chín hình Tabler outline gồm `bolt`, `clock`, `droplet`, `leaf`, `map-pin`, `package`, `sparkles`, `star`, `world`. Màu, nét và nền có thể đổi qua `params`. Các SVG và bản quyền MIT nằm cùng [thư viện](../../../../studio/third_party/tabler/README.md). Khi thay bằng icon hoặc nhãn, ghi tài nguyên gốc và phương án thay vào báo cáo dựng.

## Nhân vật (`quan/...`, `cuong/...`)

Mọi phần của một nhân vật dùng chung khung 400×600 và cùng gốc toạ độ như component "Dáng chuẩn" hiện có.

| Loại | Tên | Số lượng | Ghi chú |
|---|---|---|---|
| `dau` | `chuan` | 1 | đầu, không có mặt. Quân: đầu tròn, tóc, kính. Cường: củ tỏi, cổ tỏi, cọng lá |
| `mat` | `dan-chuyen`, `vui`, `ngac-nhien`, `nghiem-tuc` (Quân); `cuoi-khay`, `cuoi-lon`, `nghi-ngo`, `buc-boi` (Cường) | 4 mỗi người | **chỉ lông mày và mắt** (cả dấu ??? và dấu gân giận) |
| `mieng-im` | cùng tên với `mat` | 4 mỗi người | miệng khi không nói của từng biểu cảm |
| `mieng` | `A` `B` `C` `D` `E` `F` `G` `H` `X` | 9 mỗi người | hình miệng khi nói, theo bộ Rhubarb (bảng dưới) |
| `phu-kien` | `no` (Quân); `khan`, `kinh-lup` (Cường) | | |
| `chan-tay` | `thong-so.json` | 1 | không vẽ: ghi độ dày nét (6), toạ độ vai, hông, độ dài cánh tay, cẳng tay, đùi, cẳng chân để code dựng tay chân |

Hình miệng theo Rhubarb:

| | Âm | Hình |
|---|---|---|
| A | M, B, P | môi khép |
| B | phần lớn phụ âm, K, S, T | miệng hé, thấy răng |
| C | E, A ngắn | mở vừa |
| D | A dài | mở to |
| E | O, Ơ | tròn, hơi mở |
| F | U, Ô, W | chu môi |
| G | F, V | răng trên chạm môi dưới |
| H | L | lưỡi chạm răng trên |
| X | nghỉ | như `mieng-im` của biểu cảm mặc định |

Khi dựng: lúc nhân vật đang nói thì dùng `mat/<biểu cảm>` + `mieng/<hình Rhubarb>`; lúc im thì dùng `mat/<biểu cảm>` + `mieng-im/<biểu cảm>`. Riêng Cường `cuoi-lon` khi im giữ miệng há to.

## Biểu tượng (`icon/<chủ-đề>/<tên>`)

Nét đen 6px trên khung 200×200, tối đa 2 màu nhấn trong bảng màu kênh. Bộ khởi đầu khoảng 50 cái:
- **kinh-te:** tien, do-la, vang, bieu-do-len, bieu-do-xuong, ngan-hang, nha-may, container, tau-hang, gio-hang, the-tin-dung, nha-dat
- **cong-nghe:** chip, dien-thoai, may-tinh, ai-robot, may-chu, ve-tinh, pin, khoa-bao-mat
- **khoa-hoc:** kinh-hien-vi, ten-lua, trai-dat, mat-troi, phan-tu, ong-nghiem, nhiet-ke
- **quoc-te:** qua-dia-cau, co-trang, bat-tay, toa-nha-chinh-phu, bau-cu, xe-tang, hoa-binh
- **doi-song:** ca-phe, tra-da, xang, bat-com, xe-may, nha-tro, vi-tien, hoa-don
- **cam-xuc:** dau-cham-hoi, dau-cham-than, bong-den, lua, tim, tia-chop

## Nền (`nen/<tên>`)

Khung 2560×1440, có tiền cảnh, hậu cảnh và đồ vật cố định, theo các `@canh` mà kịch bản khai báo. Ví dụ: `tiem-vang`, `kho-tien`, `san-giao-dich`, `cho`, `phong-hop-fed`, `cay-xang`. Nền dùng lại giữa các video càng nhiều càng tốt. Mỗi nền nên chừa các "điểm gắn" để đặt biển hiệu, bảng LED và vị trí đứng của nhân vật.

## Nhân vật phụ (`vai/<tên>`)

Người que cùng nét với Quân và Cường. Mỗi vai có một món nhận diện cố định: `fed` (ông già đeo kính, vest xám), `ngan-hang-trung-uong`, `nha-dau-tu`, `dam-dong` (3–5 biến thể đám đông). Dùng chung bộ khung xương và bộ dáng với Quân, Cường.

## Đạo cụ (`dao-cu/<tên>`)

Các vật ẩn dụ do kịch bản đặt ra: `van-lai-suat`, `bang-led`, `can`, `dong-ho-do`, `heo-dat`, `thoi-vang`, `domino`… Mỗi đạo cụ có trạng thái nếu cần, ví dụ `bang-led` hiện số động, `domino` đổ.

## Âm thanh (`assets/nhac/`, `assets/sfx/`)

- **Nhạc nền:** 3–5 bài nhẹ, không lời, theo kiểu hài-tin tức. Mỗi file có một dòng trong `GIAY_PHEP.md`, ghi nguồn, giấy phép và ngày tải.
- **Âm nhấn:** `ding`, `whoosh`, `pop`, `record-scratch`, `cash`, `boing`.
