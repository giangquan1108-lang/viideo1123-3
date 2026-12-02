---
name: viet-kich-ban
description: Tìm hiểu chủ đề và viết kịch bản chi tiết cho một video của kênh Quân dấm & Cường tỏy (giải thích tin quốc tế, kinh tế, công nghệ, khoa học bằng hai nhân vật người que). Dùng khi người dùng muốn làm video về một chủ đề, nhờ viết/sửa kịch bản, lập dàn ý, hoặc kiểm chứng số liệu cho kịch bản của kênh.
---

# Viết kịch bản Quân dấm & Cường tỏy

Đầu ra là một thư mục `kich_ban/<yyyy-mm-dd>-<slug>/` trong dự án. File `kich_ban.md` viết theo đúng ngữ pháp trong [references/dinh-dang.md](references/dinh-dang.md), vì bước giọng đọc (TTS) và bước dựng cảnh đọc thẳng file này.

Kịch bản là **kịch bản phân cảnh**: mỗi câu thoại đi kèm một khung hình cụ thể. Video thu hút hay không được quyết định ngay ở bước này, không phải ở khâu dựng.

Trước khi viết, đọc:
- [references/giong-van.md](references/giong-van.md): vai, giọng, xưng hô, khung chương, quy tắc hình và lời, ranh giới nội dung.
- [references/dinh-dang.md](references/dinh-dang.md): ngữ pháp file kịch bản và quy tắc viết cho TTS.
- [references/hoc-tu-paper-billions.md](references/hoc-tu-paper-billions.md): cách kể bằng hình học từ Paper Billions.

## Quy trình

### 1. Chốt đầu bài
Cần ba thứ: **chủ đề**, **độ dài** (mặc định 8–10 phút) và **góc nhìn** (câu hỏi trung tâm mà video trả lời). Thiếu thì tự chọn mặc định hợp lý và nói rõ đã chọn gì, chỉ hỏi khi chủ đề quá mơ hồ để bắt đầu. Kiểm tra ranh giới nội dung trong giong-van.md ngay từ bước này. Chủ đề rơi vào vùng tránh thì báo người dùng trước khi làm.

### 2. Tìm hiểu → `nghien_cuu.md`
- Chủ đề lớn, nhiều phía, cần nhiều nguồn: dùng kỹ năng `deep-research` nếu có. Chủ đề hẹp: WebSearch/WebFetch trực tiếp.
- Tối thiểu 5 nguồn đáng tin. Ưu tiên nguồn gốc: số liệu chính thức, IMF/World Bank/OECD, bài báo khoa học, thông cáo gốc, Reuters/AP/AFP/BBC; báo Việt Nam uy tín cho góc trong nước.
- Ghi mỗi dữ kiện thành một dòng có mã: `F1. <dữ kiện> — <nguồn, ngày> — <URL>`. Số liệu luôn kèm thời điểm. Chỗ các nguồn mâu thuẫn ghi `(tranh cãi)` kèm cả hai phía.
- Cuối file có mục **Góc nhìn và tranh luận** (các phe nghĩ gì) và **Chất liệu cà khịa** (chỗ vô lý, nghịch lý, so sánh đời thường để Cường khai thác).

### 3. Dàn ý → `dan_y.md`, rồi dừng lại cho người dùng duyệt
Theo khung chương trong giong-van.md. Dàn ý gồm:
- **Sự kiện mồi:** sự kiện có thật nào, ngày nào, dựng thành cảnh gì.
- **Câu hỏi trung tâm:** chính là thẻ tựa.
- **Dàn diễn viên** (`@vai`): nhân vật phụ nhân hoá, mỗi vai một món nhận diện.
- **Bối cảnh** (`@canh`): 5–8 set, mỗi set dùng ở chương nào.
- **Bảng ẩn dụ:** khái niệm → đạo cụ. Ví dụ: lãi suất → cái van.
- **Từng chương:** câu chốt, mã dữ kiện, set, và ít nhất một gag hình.

Trình dàn ý cho người dùng và **đợi họ đồng ý**, trừ khi họ đã bảo viết luôn.

### 4. Viết `kich_ban.md`
- Đúng ngữ pháp dinh-dang.md: khai báo `@vai`, `@canh` ở đầu file; mỗi dòng thoại có `> hình:`; dòng đầu mỗi chương có `> cảnh:`.
- Câu ngắn, mỗi câu một khung hình. Viết `> hình:` cụ thể tới mức người vẽ không phải đoán: ai, ở đâu, làm gì, đạo cụ nào, phản ứng nào.
- Dòng nào có số liệu hoặc nhận định dữ kiện thì gắn `> nguồn: F..`.
- Gắn biểu cảm khi cảm xúc đổi, gắn `> máy:` ở những câu sốc hoặc chuyển ý.

### 5. Soát
Chạy bộ kiểm tra:

```powershell
.venv\Scripts\python.exe .claude\skills\viet-kich-ban\scripts\kiem_tra.py kich_ban\<thư mục>\kich_ban.md --json kich_ban\<thư mục>\kich_ban.json
```

Sửa hết lỗi, xử lý hoặc giải thích từng cảnh báo. Sau đó tự đọc lại một lượt với ba câu hỏi:
1. **Kiểm chứng:** mọi con số và nhận định đều có mã dữ kiện, và câu nói khớp đúng nguồn (không làm tròn sai, không đổi nghĩa).
2. **Đọc thành tiếng:** đọc to có vấp không; tên nước ngoài, viết tắt, đơn vị đã viết theo cách đọc chưa.
3. **Nhịp:** có đoạn nào Quân hoặc Cường nói một mình quá 3 dòng liền không; mỗi phút có ít nhất một câu cà khịa hoặc một hình ảnh so sánh không.
4. **Hình:** đọc riêng các dòng `> hình:` từ đầu tới cuối, như xem phim câm. Có hiểu được câu chuyện không? Có đoạn nào hai nhân vật chỉ đứng nói không? Mỗi 20–30 giây có một gag hình không?

### 6. Mô tả video → `mo_ta.md`
Gồm tiêu đề (2–3 phương án), mô tả 2–3 câu, mốc thời gian theo các cảnh (ước lượng) và danh sách nguồn (URL) lấy từ nghien_cuu.md.

### 7. Báo lại
Báo ngắn gọn: thời lượng ước tính, số dòng và tỉ lệ thoại Quân/Cường mà bộ kiểm tra in ra, các cảnh báo còn để lại có chủ ý, và những chỗ nguồn còn yếu cần người dùng quyết.
