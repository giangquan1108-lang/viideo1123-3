# Cấu trúc dự án và định dạng dữ liệu

## Thư mục

```
Ytubi/
  kich_ban/<id>/                 một video
    nghien_cuu.md  dan_y.md  kich_ban.md  kich_ban.json  mo_ta.md    (bước 1)
    am_thanh/dong_###.wav  am_thanh/giong.wav  timeline.json          (bước 2)
    lipsync/dong_###.json  words.json                                 (bước 3)
    scenes.json                                                       (bước 4)
    review/nhap.mp4  review/contact_sheet.png                         (bước 5)
    xuat/video.mp4  xuat/phu_de.srt  xuat/thumbnail.png               (bước 6)
  assets/                        SVG xuất từ Figma + nhạc + sfx, có index.json
  studio/                        dự án Remotion
  pipeline/ytubi/                CLI Python
  finetune/                      dữ liệu và kết quả fine-tune giọng
  giong/                         bản thu gốc của hai người
  tools/rhubarb/                 Rhubarb Lip Sync
```

`<id>` có dạng `yyyy-mm-dd-slug`, slug viết thường, không dấu, nối bằng gạch ngang. Ví dụ: `2026-12-05-gia-vang`.

## `kich_ban.json` (bước 1)

Do `viet-kich-ban/scripts/kiem_tra.py --json` tạo ra. Đầu file có `title`, `cast` (vai phụ), `sets` (bối cảnh) và `lines`. Mỗi dòng có `i`, `scene`, `title_card`, `set`, `speaker` (`quan` hoặc `cuong`), `expression`, `text`, `visual`, `onscreen`, `camera` và `sources`.

## `timeline.json` (bước 2)

```json
{"sample_rate": 48000, "duration": 612.4, "audio": "am_thanh/giong.wav",
 "lines": [{"i": 1, "speaker": "quan", "start": 0.0, "end": 4.21, "file": "am_thanh/dong_001.wav"}]}
```

Thời gian tính bằng giây trong `giong.wav`. Các dòng không chồng lên nhau và giữ đúng thứ tự `i`.

## `lipsync/dong_###.json` (bước 3)

Là đầu ra JSON gốc của Rhubarb: `mouthCues: [{start, end, value}]`, với `value` thuộc A–H hoặc X. Thời gian tính theo từng dòng. Khi dựng, cộng thêm `start` của dòng đó trong timeline.

## `words.json` (bước 3)

```json
{"words": [{"i": 1, "word": "vàng", "start": 2.10, "end": 2.38}]}
```

Thời gian tuyệt đối trong `giong.wav`. Chữ phải khớp chữ trong `kich_ban.json`: lấy chữ từ kịch bản, chỉ lấy mốc thời gian từ whisper.

## `scenes.json` v2 (bước 4)

Khuôn Zod dùng chung nằm ở [studio/src/scenes/schema.ts](../../../../studio/src/scenes/schema.ts). Cặp mẫu kiểm được bằng CLI nằm ở [kich_ban.json](../../../../studio/fixtures/kich_ban.json) và [scenes.json](../../../../studio/fixtures/scenes.json). Ví dụ gọn sau lấy shot dòng 2 từ cặp mẫu. Khi kiểm riêng ví dụ này, file kịch bản đầu vào chỉ giữ dòng `i: 2` và vẫn khai báo set `tiem-vang`.

```json
{
  "version": 2,
  "id": "mau-vang",
  "fps": 30,
  "shots": [
    {
      "id": "bang-gia",
      "line": 2,
      "set": "tiem-vang",
      "actors": [{"id": "q", "role": "quan", "pos": "giua", "pose": "chi"}],
      "props": [{
        "id": "gia",
        "type": "bang-led",
        "pos": {"x": 0.68, "y": 0.32},
        "text": "SJC ~190 TRIỆU/LƯỢNG",
        "params": {"dinh_dang": "SJC ~{n} TRIỆU/LƯỢNG"},
        "animation": {"kind": "dem-so", "from": 180, "to": 190, "end": 0.8}
      }],
      "camera": "day-vao",
      "focus": "gia"
    }
  ]
}
```

| Trường | Quy ước |
|---|---|
| `version`, `id`, `fps`, `shots` | Bắt buộc. `version` là `2`, `fps` là `30`, id có ít nhất một ký tự khác khoảng trắng, danh sách có ít nhất một shot. |
| `shots[].id`, `line` | Bắt buộc. Id shot duy nhất. `line` là số nguyên dương ứng với `lines[].i` của kịch bản. Phủ hết các dòng theo thứ tự kịch bản. Các shot của cùng dòng nằm liền nhau. |
| `weight` | Số hữu hạn dương, mặc định `1`. Chia khung hình của dòng theo tỷ trọng. Hai shot có trọng số `2` và `1` nhận xấp xỉ 2/3 và 1/3 dòng. |
| `set`, `actors`, `props` | Bắt buộc cho mỗi khung. Set có trong kịch bản và danh mục. Hai danh sách có thể rỗng. Id diễn viên và đạo cụ dùng chung phạm vi, duy nhất trong mỗi khung. |
| `split` | Tùy chọn. Shot là nửa trái. Nửa phải khai riêng `{set, actors, props}` và có hệ tọa độ cùng phạm vi id riêng. |
| `camera` | `toan` (mặc định), `trung`, `can`, `day-vao`, `keo-ra`, `lia-trai`, `lia-phai`, `rung`. |
| `focus` | Tùy chọn. Id diễn viên/đạo cụ hoặc điểm `{x,y}` trong khung chính (nửa trái nếu có `split`). Nếu bỏ qua, dùng tâm khung. |
| `transition` | `cat` (mặc định), `quet`, `mo`, `den`. Áp dụng ở đầu shot. |
| `title_card` | Tùy chọn. Nếu dùng, chép nguyên văn `title_card` và đặt ở shot đầu của dòng tương ứng. |
| `sfx` | Tùy chọn. `{"mode":"add","cues":[{"kind":"ting","start":0.25}]}` thêm cue ở 25% shot. `mode` mặc định `add`. `replace` thay cue tự động của shot. `replace` với `cues: []` giữ shot không có hiệu ứng riêng. |
| `thieu_tai_nguyen` | Danh sách tùy chọn gồm `{loai, ten, mo_ta, dong}`. `dong` trỏ đến `lines[].i`. |

**Diễn viên** cần `id`, `role`, `pos`. `role` là `quan`, `cuong` hoặc id trong `cast` của kịch bản. Các trường tùy chọn gồm `to` (đích), `pose` (mặc định `dung`), `facing` (`trai` hoặc `phai`), `action` (`dung`, `vao`, `ra`, `di`, `nhay`, `nga`, `run`), `scale` (hữu hạn dương, mặc định `1`) và `muscle` (0–1). Đặt `action: "di"` và `to` để đổi vị trí bằng bước đi. Xem danh sách dáng ở [dung-canh.md](dung-canh.md).

**Đạo cụ** cần `id`, `type`, `pos`. Các trường tùy chọn gồm `to`, `scale` (hữu hạn dương, mặc định `1`), `text` (chữ gắn trên vật), `params` (đối tượng JSON, khóa theo loại vật) và `animation` (một đối tượng). Xem danh mục và ví dụ tham số ở [dung-canh.md](dung-canh.md).

- `pos` và `to` nhận mốc `trai`, `giua`, `phai` của set hoặc điểm `{x,y}`. Điểm lấy từ góc trên trái với mỗi trục trong 0–1. Tọa độ chỉ điểm chân của diễn viên hoặc tâm của đạo cụ.
- `animation` cần `kind`. `from` và `to` là số hữu hạn tùy chọn, có đơn vị theo hoạt ảnh. `start` và `end` là tỷ lệ 0–1 của shot, mặc định `0` và `1`, với `start < end`.
- Lấy lời thoại, người nói, biểu cảm và nguồn từ dòng tương ứng trong `kich_ban.json`. Studio sẽ dùng `timeline.json` khi có và ước lượng từ lời thoại khi chưa có timeline.
- CLI kiểm cấu trúc và các tham chiếu. Các khóa trong `params` dành cho từng loại đạo cụ theo danh mục. Bộ nạp dùng `checkScenes(kichBan, scenes, { strict: false })` có thể giữ loại đạo cụ lạ để preview vẽ khung thay thế và báo tên. CLI vẫn báo lỗi loại lạ ngay cả khi đã ghi vào `thieu_tai_nguyen`.

### Kiểm tra với Node 24

Từ `studio/`:

```powershell
npm run check:scenes -- fixtures/kich_ban.json fixtures/scenes.json
npm run check:scenes -- ../kich_ban/2026-12-03-vang-len-dinh-roi-sau/kich_ban.json ../kich_ban/2026-12-03-vang-len-dinh-roi-sau/scenes.json
```

Mã thoát `0` khi hợp lệ, `1` khi sai khuôn hoặc tham chiếu, `2` khi sai cách gọi hoặc không đọc được JSON.

### Render bản dựng cảnh có âm thanh và phụ đề

Chạy từ `studio/`:

```powershell
npm run render:scenes -- fixtures/kich_ban.json fixtures/scenes.json out/mau.mp4
npm run render:scenes -- "<thu-muc>/kich_ban.json" "<thu-muc>/scenes.json" out/video.mp4 "--timeline=<thu-muc>/timeline.json"
npm run render:scenes -- "<thu-muc>/kich_ban.json" "<thu-muc>/scenes.json" out/video.mp4 --nhac "<duong-dan>/bai nhac.mp3"
```

Bỏ `--timeline` để ước lượng bằng công thức của Animatic. Nếu truyền timeline, `start` và `end` là giây tuyệt đối từ đầu bản thu. Mỗi dòng phải xuất hiện đúng một lần theo thứ tự kịch bản và các khoảng nói không được chồng nhau. Lệnh xuất H.264 1280×720 ở 30 fps, AAC stereo 48 kHz và phụ đề in trên hình. Cần có FFmpeg trên PATH. Các WAV gốc được tổng hợp mỗi lần render bằng `studio/scripts/synthesize-audio.mjs`. Có thể thêm `--frames=0-59` để render trích đoạn (hai đầu tính theo frame, bao gồm cả frame cuối), hoặc `--concurrency=6` để chọn số luồng dựng.

`check:scenes` báo lỗi với loại đạo cụ chưa đăng ký. Lệnh render vẫn hiện khung nét đứt mang tên loại đó và in cảnh báo kèm shot. Các mục `thieu_tai_nguyen` được in kèm id shot và giữ cách dựng tạm đã khai báo trong shot.

Trong Remotion Studio, chọn `SceneCatalog` để xem 7 bối cảnh, 26 loại đạo cụ, khung thay thế và 10 dáng. Có thể xuất ảnh bằng `npx remotion still src/index.ts SceneCatalog out/danh-muc.png --frame=0`.

Cue hợp lệ gồm `vuot`, `pop`, `ting`, `ka-ching`, `thich`, `tich-tac`, `xi-hoi`, `boing`, `riser`, `stinger`. `start` mặc định 0 và nằm trong 0–1. Cue thủ công được ưu tiên khi nhiều hiệu ứng cùng xảy ra. Mỗi khoảng 300 ms có tối đa ba lần bắt đầu hiệu ứng. Lệnh render xuất thêm `<out>.cues.json` chứa lịch cue tuyệt đối của toàn bộ video, số lượng theo loại và các điểm đổi nhạc, kể cả khi xuất một trích đoạn.

Phụ đề dùng `sub` (chuỗi dạng viết, có thể bỏ qua hoặc để `null`) và dùng `text` khi thiếu `sub` hoặc giá trị là `null`. Studio bỏ thẻ `[cười]` và `[thở dài]`, chia chữ hiển thị thành các cụm tối đa hai hàng, và vẫn ước lượng thời lượng lời thoại từ `text`.

Khi bỏ `--nhac`, nhạc tổng hợp đổi theo chương, với vòng căng thẳng cho các chương như “Ngày vàng sập” và “Nghịch lý chiến tranh”. Khi truyền `--nhac`, FFmpeg giải mã file sang PCM stereo 48 kHz trong thư mục render tạm. File nhạc thay cả hai vòng tổng hợp và lặp theo mốc tuyệt đối của video. Bộ trộn có thể rút phần đuôi rất nhỏ của bản thu để tránh hụt âm ở điểm nối. Mỗi mối nối fade chéo tối đa 2 giây, đầu video fade-in 1 giây và cuối video fade-out 3 giây. Bộ trộn đặt RMS nhạc thấp hơn RMS hiệu ứng 12 dB trên cùng các khoảng có cue, rồi chuẩn hóa bản trộn. Với file nhạc, trường `music` trong `<out>.cues.json` ghi lịch lặp và mức RMS trước chuẩn hóa. Khi pha sau cung cấp PCM stereo và đường bao lời đọc, bộ trộn đã có đầu vào để tự hạ nhạc theo lời.
