# Lên cảnh (`scenes.json`)

Ý tưởng hình đã được quyết ở kịch bản: mỗi dòng có `visual` (khung hình), `set` (bối cảnh), `camera`, `onscreen` (chữ trong cảnh), cùng danh sách `cast` và `sets` ở đầu `kich_ban.json`. Việc của bước này là **dịch từng khung hình đó thành mẫu cảnh, đạo cụ, dáng và chuyển động** có sẵn trong `studio/` và `assets/index.json`. Không sáng tác lại câu chuyện bằng hình.

- Mỗi `set` trong kịch bản phải map tới một nền trong `assets/nen/`. Mỗi vai trong `cast` map tới một nhân vật phụ trong `assets/vai/`. Thiếu thì ghi vào `thieu_tai_nguyen`.
- Mỗi dòng thoại là ít nhất một khung hình. Dòng dài hơn 5 giây thì chia thành 2 khung (đổi góc máy hoặc thêm hành động).
- `onscreen` đặt vào vật thể trong cảnh (biển hiệu, bảng LED, nhãn), không dùng thẻ nổi, trừ `title_card` của chương.

## Đầu vào
- `kich_ban.json`: lời thoại, biểu cảm, các dòng phụ `visual`, `onscreen`, `sources`.
- `timeline.json` và `words.json`: biết mỗi dòng dài bao lâu, từng từ rơi vào lúc nào.
- `nghien_cuu.md`: lấy số liệu đầy đủ cho biểu đồ (chuỗi số, đơn vị, năm).
- `assets/index.json`: danh sách biểu tượng, dáng, nền đang có.

## Danh mục mẫu cảnh

| `template` | Dùng khi | `params` chính |
|---|---|---|
| `hoi-thoai` | hai người nói qua lại, không có số liệu | `nen` |
| `mot-nguoi` | một người giải thích, bên cạnh là bảng | `nguoi`, `bang: {tieu_de, dong[]}` hoặc `bieu_tuong` |
| `chu-lon` | một con số hoặc một câu cần đập vào mắt | `chu`, `phu` (dòng nhỏ), `hieu_ung`: `dem-so` hoặc `go-chu` hoặc `dap` |
| `bieu-do-cot` | so sánh vài giá trị | `tieu_de`, `don_vi`, `cot: [{nhan, gia_tri}]`, `nhan_manh` |
| `bieu-do-duong` | xu hướng theo thời gian | `tieu_de`, `don_vi`, `diem: [{x, y}]`, `moc: [{x, nhan}]` |
| `ban-do` | địa điểm, quan hệ giữa các nước | `nuoc: [ISO3]`, `mui_ten: [{tu, den, nhan}]`, `khung` |
| `so-sanh` | A với B | `trai: {tieu_de, bieu_tuong, y[]}`, `phai: {...}` |
| `danh-sach` | 2–5 ý hiện dần | `tieu_de`, `y: [{chu, at_word}]` |
| `dong-thoi-gian` | chuỗi sự kiện | `su_kien: [{nam, chu}]` |
| `bieu-tuong` | minh hoạ một ý bằng hình | `bieu_tuong: [ten]`, `chu` |
| `trich-dan` | trích một phát biểu công khai | `noi_dung`, `nguoi`, `nguon` |

Mẫu nào có số liệu (`chu-lon` chứa số, `bieu-do-*`, `so-sanh` chứa số) thì phải có `sources`. Màn hình sẽ tự hiện dòng "Nguồn: …" lấy từ `nghien_cuu.md`.

## Dáng nhân vật (`pose`)

Tay và chân được dựng bằng code nên chuyển dáng mượt. Có các dáng:
- `dung` (mặc định)
- `moi` (một tay mở ra, mời xem)
- `chi` (chỉ vào bảng hoặc biểu đồ)
- `chong-hong`
- `nhun-vai`
- `om-mat`
- `khoanh-tay`
- `gio-tay` (hỏi hoặc giơ ý)
- `cam-kinh-lup` (chỉ Cường)
- `vo-tay`

Dáng đổi nhiều nhất một lần mỗi dòng. Không đổi liên tục.

## Quy tắc chọn cảnh

1. **Ưu tiên ý của kịch bản:** dòng có `visual` hoặc `onscreen` thì dựng đúng ý đó bằng mẫu gần nhất.
2. **Nhịp:** cứ 5–8 giây phải có một thay đổi đáng kể, như đổi cảnh, đổi dáng, hiện chữ hay hiện biểu tượng. Không khung hình nào đứng yên quá 10 giây.
3. Mỗi cảnh phủ 1–4 dòng. Không dùng `hoi-thoai` quá 3 cảnh liền.
4. **Con số trên màn hình** phải trùng với `onscreen` hoặc với dữ kiện có mã trong `nghien_cuu.md`. Không tự làm tròn khác đi.
5. **Hiệu ứng theo từ:** dùng `at_word` để chữ, số và dáng tay rơi đúng lúc từ đó được nói.
6. **Âm thanh nhấn** (`ding`, `whoosh`, `pop`, `record-scratch`, `cash`) dùng tối đa một lần mỗi 15 giây, đặt ở câu cà khịa hoặc con số sốc.
7. **Thiếu tài nguyên:** biểu tượng hay dáng nào chưa có trong `assets/index.json` thì ghi vào `thieu_tai_nguyen` dạng `{"loai": "bieu_tuong", "ten": "gia-vang", "mo_ta": "thỏi vàng có mũi tên lên", "dong": 12}`, và tạm dùng mẫu khác không cần nó.
8. **Cảnh mở đầu:** 2 giây đầu phải có chuyển động mạnh, như nhân vật bước vào hoặc chữ đập vào. **Cảnh kết:** dùng `hoi-thoai` kèm thẻ đăng ký kênh. Biểu cảm của Cường lúc này (`cười lớn` hoặc `cười khẩy`) đã được đặt trong kịch bản.

## Chạy tự động

`ytubi build` gọi Claude Code không tương tác, đại ý:

```
claude -p "Dùng skill san-xuat-video, làm Bước 4 cho kich_ban/<id>, rồi chạy ytubi canh-kiem tới khi sạch lỗi."
```
