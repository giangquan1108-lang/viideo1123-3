Trong file này, đưa nhân vật Quân dấm về thiết kế cũ: đầu tròn, tóc đen chải lệch, kính tròn. Bỏ thiết kế đầu chai giấm.

KHÔNG ĐƯỢC ĐỤNG VÀO:
- Lớp "Cà vạt" trong component "Quân dấm / Dáng chuẩn": giữ nguyên hình, vị trí và thứ tự lớp.
- Thân, hai tay, hai chân của Quân và toàn bộ nhân vật Cường tỏy.

VIỆC CẦN LÀM:

1. Trong component "Quân dấm / Dáng chuẩn", thay lớp "Đầu" bằng vector tạo từ SVG dưới đây. Đặt tên lớp là "Đầu", vị trí x=0, y=0, kích thước 400×600, giữ đúng thứ tự lớp cũ. Xoá lớp "Đầu" cũ, kể cả chữ "Nhãn GIẤM" nằm bên trong.

<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="200" cy="140" r="70" fill="#fff" stroke="#1A1A1A" stroke-width="6"/><path d="M131 132 Q128 66 200 66 Q270 66 269 128 Q250 100 212 96 Q222 108 214 116 Q190 96 150 108 Q138 116 131 132 Z" fill="#1A1A1A" stroke="#1A1A1A" stroke-width="4"/><circle cx="174" cy="146" r="17" fill="#fff" stroke="#1A1A1A" stroke-width="4"/><circle cx="226" cy="146" r="17" fill="#fff" stroke="#1A1A1A" stroke-width="4"/><path d="M191 146 Q200 140 209 146" stroke="#1A1A1A" stroke-width="4"/><path d="M157 143 L133 137" stroke="#1A1A1A" stroke-width="4"/><path d="M243 143 L267 137" stroke="#1A1A1A" stroke-width="4"/></svg>

2. Cũng trong component đó, thay lớp "Mặt" bằng vector tạo từ SVG dưới đây. Đặt tên lớp là "Mặt", vị trí x=0, y=0, kích thước 400×600, và để lớp này nằm trên cùng.

<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M160 121 Q174 115 188 120" stroke="#1A1A1A" stroke-width="5"/><path d="M212 120 Q226 115 240 121" stroke="#1A1A1A" stroke-width="5"/><circle cx="174" cy="148" r="5.5" fill="#1A1A1A"/><circle cx="226" cy="148" r="5.5" fill="#1A1A1A"/><path d="M182 180 Q200 194 218 180" stroke="#1A1A1A" stroke-width="5"/></svg>

3. Ở hàng "Biểu cảm Quân dấm" có 4 ô: Dẫn chuyện, Vui, Ngạc nhiên, Nghiêm túc. Trong mỗi ô, thay lớp "Đầu + mặt" (hiện đang là chai giấm) bằng đầu tròn có tóc và kính như ở bước 1, kèm biểu cảm tương ứng:
   - Dẫn chuyện: lông mày cong nhẹ, mắt chấm, miệng cười nhẹ.
   - Vui: mắt cong hình ^ ^, miệng cười há tô đen.
   - Ngạc nhiên: lông mày nhướng cao, mắt chấm to, miệng tròn chữ O tô đen.
   - Nghiêm túc: lông mày xếch vào trong, mắt chấm, miệng là một đường thẳng.
   Kích thước 160×184, giữ lớp này là con đầu tiên của ô.

4. Trong thẻ "Thẻ Quân dấm":
   - Đổi đoạn mô tả thành: Điềm tĩnh, gọn gàng. Tóc chải lệch, kính tròn, cà vạt màu dấm. Tay phải mở ra kiểu "mời xem" để dẫn vào chủ đề.
   - Trong "Bảng màu", xoá hai ô màu "Giấm" và "Nắp". Chỉ giữ "Hổ phách" và "Nét".
