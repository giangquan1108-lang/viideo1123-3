# Định dạng `kich_ban.md`

Kịch bản là **kịch bản phân cảnh**: mỗi dòng thoại đi kèm khung hình của nó. File vừa để người đọc, vừa để máy tách dòng cho TTS và dựng cảnh. `scripts/kiem_tra.py` báo lỗi nếu viết lệch.

## Ngữ pháp

```
# <Tiêu đề video>

@vai: <id> | <tên> | <ngoại hình, món nhận diện, đạo cụ thường cầm>
@canh: <id> | <tên> | <mô tả bối cảnh: không gian, đồ vật cố định, màu chủ đạo>

## <Tên chương> | <thẻ tựa hiện trên màn hình, tuỳ chọn>
Q: <lời Quân>
  > cảnh: <id bối cảnh>
  > hình: <khung hình: ai ở đâu, làm gì, đạo cụ nào, phản ứng gì>
C(nghi ngờ): <lời Cường, kèm biểu cảm>
  > hình: ...
  > chữ: <chữ nằm trong cảnh: biển hiệu, bảng LED, nhãn>
  > máy: cận
  > nguồn: F3, C1
  > phụ đề: <dạng viết của lời thoại, khi lời có số hoặc phiên âm>
```

### Phần đầu: dàn diễn viên và bối cảnh
- `@vai:` khai báo nhân vật phụ của video, ví dụ ông Fed, ngân hàng trung ương, người mua vàng, đồng đô la. Quân (`quan`) và Cường (`cuong`) là mặc định, không cần khai báo.
- `@canh:` khai báo các bối cảnh. Mỗi video có **5–8 bối cảnh** và dùng lại chúng.
- `id` viết thường, không dấu, nối bằng gạch ngang, ví dụ `tiem-vang`.

### Chương
- `## Tên chương | Thẻ tựa`. Thẻ tựa là chữ hiện to khi vào chương, ví dụ `Thứ Năm, 29/01/2026` hay câu hỏi trung tâm. Phần `| thẻ tựa` là tuỳ chọn.

### Dòng thoại
- Bắt đầu bằng `Q` hoặc `C`, có thể kèm `(biểu cảm)`, rồi dấu `:`.
  - Biểu cảm của Q: `dẫn chuyện`, `vui`, `ngạc nhiên`, `nghiêm túc`.
  - Biểu cảm của C: `cười khẩy`, `cười lớn`, `nghi ngờ`, `bực bội`.
  - Không ghi thì giữ biểu cảm lần trước của người đó.
- Dòng phụ bắt đầu bằng `>` (được thụt lề), gắn vào dòng thoại ngay trên. Mỗi loại tối đa một dòng:

| Dòng phụ | Bắt buộc? | Nội dung |
|---|---|---|
| `hình` | **mọi dòng** | Khung hình cụ thể: nhân vật nào (kể cả Quân, Cường đang đóng vai gì), làm gì, đạo cụ nào, phản ứng nào. Hai dòng liền nhau không được trùng khung hình. |
| `cảnh` | dòng đầu mỗi chương, và khi đổi bối cảnh | `id` đã khai báo bằng `@canh:`; giữ nguyên cho tới lần đổi sau |
| `chữ` | khi cần | Chữ nằm trong cảnh, ngắn (tối đa khoảng 6 từ), được dùng số và ký hiệu |
| `máy` | khi cần | `toàn`, `trung`, `cận`, `đẩy vào`, `kéo ra`, `lia trái`, `lia phải`, `rung` |
| `nguồn` | dòng có số liệu hoặc nhận định dữ kiện | mã `F..` (dữ kiện) và `C..` (phép tính) trong `nghien_cuu.md` |
| `phụ đề` | khi lời thoại có số, phiên âm hay thẻ âm thanh | Câu hiện làm phụ đề, **dạng viết**: số và ký hiệu (`9,5%`, `16/9`, `5.600 USD`), tên gốc (`Fed`, `Kevin Warsh`, `SJC`), bỏ thẻ `[cười]`. Nội dung phải trùng ý từng chữ với lời đọc. Không ghi thì phụ đề lấy chính lời thoại. |

- Dòng trống được phép. Ghi chú cho người làm dùng `<!-- ... -->` trên một dòng riêng.

## Viết lời thoại cho TTS (VieNeu-TTS)

Lời thoại là thứ máy **đọc thành tiếng**, nên viết đúng như cách nói:

| Loại | Viết thế này | Không viết |
|---|---|---|
| Số | hai mươi lăm phần trăm, ba nghìn tỉ đô la | 25%, 3.000 tỉ USD |
| Năm | năm hai nghìn không trăm hai mươi lăm | 2025 |
| Viết tắt | Quỹ Tiền tệ Quốc tế; hoặc đọc chữ: "ai-em-ép" | IMF |
| Đơn vị | ki-lô-mét, ki-lô-gam | km, kg |
| Tên nước ngoài | phiên âm theo cách đọc: Đô-nan Trăm | Donald Trump |
| Ký hiệu | và, đô la, phần trăm | &, $, % |

- **Câu ngắn:** phần lớn dòng 6–20 âm tiết, tức 2–6 giây. Trên 25 âm tiết là bị cảnh báo; tách thành hai dòng, mỗi dòng một khung hình.
- Thẻ âm thanh chỉ dùng `[cười]` và `[thở dài]`, tối đa một thẻ mỗi dòng.
- Tránh ngoặc đơn và gạch ngang trong lời thoại.

## Ví dụ

```
# Vì sao giá cà phê tăng gấp đôi?

@vai: nong-dan | Bác nông dân | nón lá, áo nâu, gánh hai thúng cà phê
@canh: quan-ca-phe | Quán cà phê vỉa hè | ghế nhựa đỏ, bảng giá phấn trắng, ly phin nhỏ giọt
@canh: san-london | Sàn giao dịch Luân Đôn | bảng điện tử khổng lồ, đám thương nhân mặc vest

## Mở đầu
Q: Ly cà phê sáng nay của các bạn đắt hơn năm ngoái bao nhiêu?
  > cảnh: quan-ca-phe
  > hình: Quân ngồi ghế nhựa, nhìn bảng giá; ai đó lau chữ "25k" viết lại thành "35k"
  > chữ: Bảng giá: 35k
C(cười khẩy): Đắt đến mức tôi chuyển sang uống trà đá.
  > hình: Cường ôm ly trà đá to gấp đôi người, cái ví trong túi đang khóc
  > máy: cận

## Tua lại | Thứ Hai, 03/02/2025
Q(nghiêm túc): Trên sàn Luân Đôn, giá rô-bút-ta vượt năm nghìn đô một tấn.
  > cảnh: san-london
  > hình: bảng điện tử nhảy số, thương nhân đánh rơi cốc cà phê
  > chữ: ROBUSTA 5.000 USD/tấn
  > máy: đẩy vào
  > nguồn: F2
```

## Đầu ra JSON (`--json`)

```json
{"title": "...",
 "cast": [{"id": "nong-dan", "name": "Bác nông dân", "desc": "..."}],
 "sets": [{"id": "quan-ca-phe", "name": "...", "desc": "..."}],
 "lines": [
  {"i": 1, "scene": "Mở đầu", "title_card": null, "set": "quan-ca-phe", "speaker": "quan",
   "expression": "dẫn chuyện", "text": "...", "sub": null, "visual": "...", "onscreen": "...",
   "camera": null, "sources": []}
 ]}
```

`set` và `expression` đã được điền tiếp từ dòng trước. `speaker` là `quan` hoặc `cuong`, khớp tên giọng ở bước TTS.
