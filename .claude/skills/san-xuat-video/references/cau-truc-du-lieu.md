# Cấu trúc dự án và định dạng dữ liệu

## Thư mục

```
Ytubi/
  kich_ban/<id>/                 một video
    nghien_cuu.md  dan_y.md  kich_ban.md  kich_ban.json  mo_ta.md    (bước 1)
    scenes.json                                                       (bước 2)
    review/<shot-id>/*.png  review/frames.json                        (still QA, bước 2)
    xuat/video.mp4  xuat/video.cues.json                              (bước 4; mp4 không vào git)
    am_thanh/  timeline.json                      giọng đọc PHASE-002b
    [dự kiến] lipsync/  words.json
  assets/nhac/                   file nhạc người dùng chọn (không vào git)
  studio/                        dự án Remotion: src/ (scenes, puppet, sets, props), audio-lib/, scripts/, fixtures/, third_party/
  vendor/tham-khao/              repo tham khảo, chỉ đọc (không vào git)
  figma/                         SVG đối chiếu thiết kế (ví dụ quan_no.svg)
  finetune/  giong/              dữ liệu giọng cho PHASE-002b (bản thu không vào git)
```

`<id>` có dạng `yyyy-mm-dd-slug`, slug viết thường, không dấu, nối bằng gạch ngang. Ví dụ: `2026-12-05-gia-vang`.

## `kich_ban.json` (bước 1)

Do `viet-kich-ban/scripts/kiem_tra.py --json` tạo ra. Đầu file có `title`, `cast` (vai phụ), `sets` (bối cảnh) và `lines`. Mỗi dòng có `i`, `scene`, `title_card`, `set`, `speaker` (`quan` hoặc `cuong`), `expression`, `text`, `visual`, `onscreen`, `camera` và `sources`.

## `timeline.json` (tuỳ chọn, do công cụ tạo giọng ghi)

```json
{"sample_rate": 48000, "duration": 10.21, "audio": "am_thanh/giong.wav",
 "lines": [{"i": 1, "speaker": "quan", "start": 3.0, "end": 7.21, "file": "am_thanh/dong_001.wav"}]}
```

Thời gian tính bằng giây trong `giong.wav`. Các dòng không chồng lên nhau và giữ đúng thứ tự `i`. `audio` và `file` là đường dẫn tương đối theo thư mục chứa timeline. File giọng ghép gồm 3 s đầu, 0,35 s giữa các WAV dòng, 3 s cuối. Phụ đề dùng `sub` khi có, nếu trống dùng `text` của kịch bản.

## `lipsync/dong_###.json` (dự kiến, PHASE-002b)

Là đầu ra JSON gốc của Rhubarb: `mouthCues: [{start, end, value}]`, với `value` thuộc A–H hoặc X. Thời gian tính theo từng dòng. Khi dựng, cộng thêm `start` của dòng đó trong timeline.

## `words.json` (dự kiến, PHASE-002b)

```json
{"words": [{"i": 1, "word": "vàng", "start": 2.10, "end": 2.38}]}
```

Thời gian tuyệt đối trong `giong.wav`. Chữ phải khớp chữ trong `kich_ban.json`: lấy chữ từ kịch bản, chỉ lấy mốc thời gian từ whisper.

## `scenes.json` v2 (bước 2)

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
| `set`, `actors`, `props` | Bắt buộc cho mỗi khung. Set có trong kịch bản và có preset vàng, preset dữ liệu hoặc `layout`. Hai danh sách có thể rỗng. Id diễn viên và đạo cụ dùng chung phạm vi, duy nhất trong mỗi khung. |
| `split` | Tùy chọn. Shot là nửa trái. Nửa phải khai riêng `{set, actors, props}` và có hệ tọa độ cùng phạm vi id riêng. |
| `camera` | `toan` (mặc định), `trung`, `can`, `day-vao`, `keo-ra`, `lia-trai`, `lia-phai`, `rung`, `snap-zoom`, `pull-back`, `handheld`, `dutch-tilt`, `freeze-frame`, `crab-track`. |
| `camera_params` | Tùy chọn. `strength` trong 0–1, `direction` là `left` hoặc `right`, `delay_frames` (0–90) dời nhịp snap zoom. Freeze frame đọc `label` (tối đa 48 ký tự), `freeze_at` trong 0–1 và `hold_frames` (1–120, tự giới hạn theo shot). |
| `focus` | Tùy chọn. Id diễn viên/đạo cụ hoặc điểm `{x,y}` trong khung chính (nửa trái nếu có `split`). Nếu bỏ qua, dùng tâm khung. |
| `transition` | `cat` (mặc định), `quet`, `mo`, `den`, `whip`, `zoom-through`, `stamp-cut`, `page-turn`. Áp dụng ở đầu shot. |
| `transition_params` | Tùy chọn. `frames` (2–30, tự giới hạn ở nửa thời lượng shot), `direction` (`left` hoặc `right`). Stamp cut đọc thêm `accent` dạng `#rrggbb` và `label` tối đa 20 ký tự. |
| `title_card` | Tùy chọn. Nếu dùng, chép nguyên văn `title_card` và đặt ở shot đầu của dòng tương ứng. |
| `sfx` | Tùy chọn. `{"mode":"add","cues":[{"kind":"ting","start":0.25}]}` thêm cue ở 25% shot. `mode` mặc định `add`. `replace` thay cue tự động của shot. `replace` với `cues: []` giữ shot không có hiệu ứng riêng. |
| `thieu_tai_nguyen` | Danh sách tùy chọn gồm `{loai, ten, mo_ta, dong}`. `dong` trỏ đến `lines[].i`. |

**Diễn viên** cần `id`, `role`, `pos`. `role` là `quan`, `cuong` hoặc id trong `cast` của kịch bản. Các trường tùy chọn gồm `to` (đích), `pose` (mặc định `dung`), `facing` (`trai` hoặc `phai`), `action` (`dung`, `vao`, `ra`, `di`, `nhay`, `nga`, `run`), `scale` (hữu hạn dương, mặc định `1`) và `muscle` (0–1). Đặt `action: "di"` và `to` để đổi vị trí bằng bước đi. Xem danh sách dáng ở [dung-canh.md](dung-canh.md).

**Đạo cụ** cần `id`, `type`, `pos`. Các trường tùy chọn gồm `to`, `scale` (hữu hạn dương, mặc định `1`), `text` (chữ gắn trên vật), `params` (đối tượng JSON, khóa theo loại vật) và `animation` (một đối tượng). Xem danh mục và ví dụ tham số ở [dung-canh.md](dung-canh.md).

- `pos` và `to` nhận mốc `trai`, `giua`, `phai` của set hoặc điểm `{x,y}`. Điểm lấy từ góc trên trái với mỗi trục trong 0–1. Tọa độ là điểm chân của diễn viên hoặc điểm neo của đạo cụ. Đa số đạo cụ tham số lấy đáy làm neo. Một số hình vẽ cũ lấy tâm, còn đường đi dùng gốc tọa độ của các điểm.
- `animation` cần `kind`. `from` và `to` là số hữu hạn tùy chọn, có đơn vị theo hoạt ảnh. `start` và `end` là tỷ lệ 0–1 của shot, mặc định `0` và `1`, với `start < end`.
- Lấy lời thoại, người nói, biểu cảm và nguồn từ dòng tương ứng trong `kich_ban.json`. Studio sẽ dùng `timeline.json` khi có và ước lượng từ lời thoại khi chưa có timeline.
- CLI kiểm cấu trúc và các tham chiếu. Các khóa trong `params` dành cho từng loại đạo cụ theo danh mục. Bộ nạp dùng `checkScenes(kichBan, scenes, { strict: false })` có thể giữ loại đạo cụ lạ để preview vẽ khung thay thế và báo tên. Với loại lạ, khai `fallback` để CLI cho phép và in cảnh báo chứa nhãn. `thieu_tai_nguyen` ghi các hạng mục cần bổ sung.

### Bối cảnh, vai phụ và đạo cụ từ dữ liệu

- `set_presets` là object theo id bối cảnh trong kịch bản. `layout` trên shot hoặc `split` thay công thức cho riêng khung đó. Bảy preset vàng dùng artwork có sẵn.
- Công thức có `frame` (`trong-nha`, `ngoai-troi`, `doi`, `duong-pho`, `ben-cang`, `ban-do`, `studio`), `floor` (mốc đứng Y trong [0, 1], mặc định 0,86) và `blocks` (tối đa 60 khối, vẽ theo thứ tự khai báo).
- Mỗi khối cần `type`, `x`, `y`, `width`, `height`. Vị trí là góc trên trái, kích thước là tỷ lệ dương theo chiều rộng và cao của khung. `color` và `accent` là màu hex `#rrggbb`. Khối `troi` đọc `mode: "day" | "night"`. `bang` và `container` có thể nhận `label`. Đặt `cable: false` trên `can-cau` để ẩn dây vẽ sẵn, rồi dùng `params.day_treo` trên `hop` đang nâng để nối hộp tới mốc Y cố định.
- Các khối gồm `tuong`, `san`, `troi`, `doi`, `nuoc`, `cua-so`, `cua-ra-vao`, `quay-ban`, `ke`, `bang`, `may-tron`, `bang-chuyen`, `can-cau`, `container`, `hang-cay`, `nha-kho`, `ban-do-the-gioi`.
- `cast_presets` là object theo id vai phụ trong `cast`. Các khóa tuỳ chọn gồm `hat` (`non-la`, `luoi-trai`, `bao-ho`, `phot`), `hatColor`, `shirt`, `apron`, `vest` (màu hex), `hair: "buoc-cao"`, `bag: "gui"`, `hand` (`tai-lieu`, `hop`, `coc`) và `label`. Đạo cụ `hold` được ưu tiên ở tay đang cầm.
- Đạo cụ tự do trên cảnh ghép cần `support`. Dùng `{"kind":"floor"}`, `{"kind":"surface","y":0.62}`, `{"kind":"air"}`, `{"kind":"float"}` hoặc `{"kind":"graphic"}`. `floor` và `surface` kiểm điểm neo và đích khớp mốc theo trục Y. Kiểm hình để xác nhận mặt đỡ thực sự chạm đáy đạo cụ. Cảnh vàng cũ tiếp tục đọc được khi thiếu trường này.
- `icon` nhận `params.ten` (id Tabler), `mau` (màu nét), `net` (độ dày 1–4 theo viewBox 24×24), `nen` (màu nền tùy chọn). `duong-net-dut` nhận `diem` là các cặp tọa độ pixel lệch khỏi điểm neo trong hệ tọa độ cục bộ, và `vat` là `cham`, `tau` hoặc `hop`.

~~~json
{
  "set_presets": {
    "xuong": {
      "frame": "trong-nha", "floor": 0.86,
      "blocks": [
        {"type": "quay-ban", "x": 0.43, "y": 0.62, "width": 0.35, "height": 0.26, "color": "#b48363"}
      ]
    }
  },
  "cast_presets": {"thu-viec": {"hat": "bao-ho", "vest": "#e58c4d", "label": "Thợ máy"}}
}
~~~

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

Bỏ `--timeline` để ước lượng bằng công thức của Animatic. Mỗi dòng timeline phải xuất hiện đúng một lần theo thứ tự kịch bản. Timeline chỉ có mốc thời gian vẫn dùng được. Khi có `audio`, render báo lỗi nếu thiếu file hoặc file ngắn hơn `duration` (hoặc `end` của dòng cuối khi không có `duration`). Lệnh xuất H.264 1280×720 ở 30 fps, AAC stereo 48 kHz và phụ đề in trên hình. Cần có FFmpeg trên PATH. Hiệu ứng và nền papercut được tổng hợp bằng Web Audio ngoại tuyến trong Chrome qua `studio/scripts/papercut-audio.mjs`. Truyền `--nhac <file>` để lặp nhạc file có fade chéo. `--frames=0-59` chọn trích đoạn, bao gồm cả frame cuối. Dùng `--concurrency=3` khi render thử và `--gl=swangle` để dùng đồ họa phần mềm.

Khi có giọng, nhạc file hoặc nền papercut nhắm tới RMS thấp hơn giọng 24 dB trong phần có lời và 18 dB trong phần không lời. Hiệu ứng nhắm tới 8 dB dưới giọng trong cửa sổ có cue và không lời. Mixer chuyển mức từ từ và hạ hiệu ứng tối đa 4 dB khi có lời. Video không có giọng giữ nhạc file thấp hơn hiệu ứng 26 dB theo RMS trên cửa sổ có cue.

`<out>.cues.json` ghi RMS sau gain và trước chuẩn hóa. `speech.voiceRmsDbfs` đo trên phần có lời của đoạn render. Nếu đoạn không có lời, `speech.voiceReferenceScope` ghi `full-timeline` khi dùng được RMS giọng của toàn timeline. `speech.music` và `speech.effects` ghi riêng `withSpeechRmsDbfs` và `withoutSpeechRmsDbfs`. RMS hiệu ứng chỉ tính trên hợp các cửa sổ có cue. Giá trị `null` biểu thị cửa sổ thiếu mẫu có mức âm đo được. `speech.effects.speechDuckDb` đo độ hạ của cùng tín hiệu hiệu ứng trong cửa sổ có lời.

`check:scenes` yêu cầu `fallback` với loại đạo cụ chưa đăng ký. Render dựng khung nét đứt với nhãn đã khai hoặc id loại trong bản thử, rồi in cảnh báo kèm shot. Các mục `thieu_tai_nguyen` được in kèm id shot và giữ cách dựng tạm đã khai báo trong shot.

Trong Remotion Studio, chọn `SceneCatalog` để xem 7 bối cảnh, 27 loại đạo cụ, khung thay thế và 10 dáng. Có thể xuất ảnh bằng `npx remotion still src/index.ts SceneCatalog out/danh-muc.png --frame=0`.

Cue hợp lệ gồm `vuot`, `pop`, `ting`, `ka-ching`, `thich`, `tich-tac`, `xi-hoi`, `boing`, `riser`, `stinger`. `start` mặc định 0 và nằm trong 0–1. Cue thủ công được ưu tiên khi nhiều hiệu ứng cùng xảy ra. Mỗi khoảng 300 ms có tối đa ba lần bắt đầu hiệu ứng. Lệnh render xuất thêm `<out>.cues.json` chứa lịch cue tuyệt đối của toàn bộ video, số lượng theo loại và các điểm đổi nhạc, kể cả khi xuất một trích đoạn.

Phụ đề dùng `sub` (chuỗi dạng viết, có thể bỏ qua hoặc để `null`) và dùng `text` khi thiếu `sub` hoặc giá trị là `null`. Studio bỏ thẻ `[cười]` và `[thở dài]`, chia chữ hiển thị thành các cụm tối đa hai hàng, và vẫn ước lượng thời lượng lời thoại từ `text`.

Khi bỏ `--nhac`, nhạc tổng hợp đổi theo chương, với vòng căng thẳng cho các chương như “Ngày vàng sập” và “Nghịch lý chiến tranh”. Khi truyền `--nhac`, FFmpeg giải mã file sang PCM stereo 48 kHz trong thư mục render tạm. File nhạc thay cả hai vòng tổng hợp và lặp theo mốc tuyệt đối của video. Bộ trộn có thể rút phần đuôi rất nhỏ của bản thu để tránh hụt âm ở điểm nối. Mỗi mối nối fade chéo tối đa 2 giây, đầu video fade-in 1 giây và cuối video fade-out 3 giây. Bộ trộn đặt RMS nhạc thấp hơn RMS hiệu ứng 12 dB trên cùng các khoảng có cue, rồi chuẩn hóa bản trộn. Với file nhạc, trường `music` trong `<out>.cues.json` ghi lịch lặp và mức RMS trước chuẩn hóa. Khi pha sau cung cấp PCM stereo và đường bao lời đọc, bộ trộn đã có đầu vào để tự hạ nhạc theo lời.

### Đạo cụ cầm tay và từ khóa

- Đặt `hold` trên đạo cụ, ví dụ `{"actor":"q","hand":"r","target":{"x":0.67,"y":0.34}}`. Trường `actor` trỏ tới id diễn viên cùng khung. Mỗi tay chỉ giữ một đạo cụ. `hand` mặc định là `r`. `target` chuẩn hóa trên rig 400×600 trước khi lật hướng. Khi bỏ `target`, đích đi theo dáng hiện tại.
- Đạo cụ có `hold` vẫn khai báo `pos` theo v2. Điểm cầm gắn vào bàn tay. `to` và các thành phần tịnh tiến của hoạt ảnh không điều khiển đạo cụ đang cầm. Hình, kích cỡ và nội dung của đạo cụ vẫn theo renderer của loại đó.
- Thêm `dien-thoai` vào danh mục và `bat-ra` vào `animation.kind`. `from` và `to` của `bat-ra` là tỷ lệ kích cỡ, mặc định 0 và 1.
- `subtitle_keywords` là mảng chuỗi tùy chọn ở đầu file scenes v2. Studio tô phần trăm, đơn vị tiền, tên như Fed và chữ viết tắt như SJC bằng vàng. Từ khóa tùy chỉnh đối chiếu cụm từ nguyên vẹn, không phân biệt hoa thường.
- Các id cue v2 cũ là bí danh tương thích. Có thể dùng trực tiếp id của papercut, ví dụ `coin`, `printer`, `squash`, `drop`, `stack-topple`, `stamp`, `gong`, `hit`, `whoosh`, `slide`, `zoom`, `scratch`, `gulp` và `buzz`. Studio giữ tối đa ba cue trong mỗi cửa sổ 300 ms.
