# Ytubi: kênh Quân dấm & Cường tỏy

Quy trình tự động biến một chủ đề (tin quốc tế, kinh tế, công nghệ, khoa học) thành video YouTube hoạt hình người que, theo phong cách Paper Billions. Hai nhân vật dẫn:

- **Quân dấm**: dẫn chuyện, đeo nơ, giọng clone từ giọng thật.
- **Cường tỏy**: phân tích, châm biếm, đầu củ tỏi, cầm kính lúp.

Mỗi video chỉ là **dữ liệu** (`kich_ban.json` + `scenes.json` + `timeline.json`). Thư viện dựng hình trong `studio/` dùng chung cho mọi chủ đề, không viết code riêng cho từng video.

```text
chủ đề ─► nghiên cứu ─► dàn ý ─► kịch bản ─► dàn cảnh ─► giọng đọc ─► render ─► kiểm tra ─► mô tả YouTube
          (Claude)     (duyệt 1) (duyệt 2)   (scenes)    (VieNeu)    (Remotion)  (duyệt 3)
```

Sản phẩm của một video: `kich_ban/<id>/xuat/*.mp4` (1280×720, 30 fps, H.264 + AAC 48 kHz, phụ đề in trên hình, nhạc, hiệu ứng âm thanh, lời đọc) và `mo_ta.md` (tiêu đề, mô tả, mốc chương, nguồn).

---

## Mục lục

1. [Cấu trúc thư mục](#cấu-trúc-thư-mục)
2. [Cài đặt](#cài-đặt)
3. [Làm một video bằng Claude Code](#làm-một-video-bằng-claude-code)
4. [Chạy từng bước bằng lệnh](#chạy-từng-bước-bằng-lệnh)
5. [Định dạng dữ liệu](#định-dạng-dữ-liệu)
6. [Thư viện studio](#thư-viện-studio)
7. [Âm thanh: nhạc, hiệu ứng, giọng](#âm-thanh-nhạc-hiệu-ứng-giọng)
8. [Chuẩn chất lượng](#chuẩn-chất-lượng)
9. [Kiểm thử](#kiểm-thử)
10. [Những gì không đưa lên git](#những-gì-không-đưa-lên-git)
11. [Lộ trình](#lộ-trình)
12. [Giấy phép và nguồn bên thứ ba](#giấy-phép-và-nguồn-bên-thứ-ba)
13. [Xử lý sự cố](#xử-lý-sự-cố)

---

## Cấu trúc thư mục

```text
Ytubi/
├── .claude/skills/
│   ├── viet-kich-ban/          Skill nghiên cứu + viết kịch bản
│   │   ├── SKILL.md
│   │   ├── references/         dinh-dang.md (ngữ pháp kịch bản), giong-van.md (vai, giọng, ranh giới
│   │   │                       nội dung), hoc-tu-paper-billions.md
│   │   └── scripts/kiem_tra.py Kiểm kịch bản, ước thời lượng, xuất kich_ban.json
│   └── san-xuat-video/         Skill quy trình sản xuất trọn vẹn (6 bước)
│       ├── SKILL.md
│       ├── references/         cau-truc-du-lieu.md, dung-canh.md, chuan-chat-luong.md,
│       │                       cong-cu.md, tai-nguyen.md
│       └── scripts/kiem_tra_moi_truong.py
├── studio/                     Thư viện dựng video (Remotion + React + TypeScript)
│   ├── src/
│   │   ├── scenes/             Khuôn scenes.json (zod), SceneVideo, phụ đề, cue âm thanh,
│   │   │                       chuyển cảnh, danh mục thư viện
│   │   ├── puppet/             Con rối người que: khung xương, IK hai đốt, bước đi, trang phục
│   │   ├── sets/               Bối cảnh: 7 bối cảnh vẽ sẵn + bối cảnh ghép từ khối
│   │   ├── props/              Đạo cụ vẽ sẵn + đạo cụ tham số + icon
│   │   ├── nhan-vat.tsx        Quân dấm và Cường tỏy (biểu cảm, nơ, củ tỏi)
│   │   ├── timing.ts           Lịch dòng/shot từ timeline.json hoặc ước lượng
│   │   ├── thoi-gian.ts        Công thức ước lượng thời lượng khi chưa có giọng
│   │   └── boil.ts             Hiệu ứng nét rung tay vẽ
│   ├── scripts/
│   │   ├── render-scenes.mjs   Lệnh render chính (hình + tiếng + mux)
│   │   ├── check-scenes.ts     Kiểm scenes.json với kich_ban.json
│   │   ├── qa-stills.mjs       Xuất ảnh tĩnh của shot để soát
│   │   ├── mix-audio.mjs       Trộn giọng, nhạc, hiệu ứng; chuẩn hoá −14 LUFS
│   │   ├── papercut-audio.mjs  Tạo hiệu ứng/nhạc nền bằng Web Audio trong Chrome
│   │   └── music-loop.mjs      Lặp file nhạc có fade chéo
│   ├── audio-lib/              79 hiệu ứng + 8 nền nhạc (papercut-explainer, MIT)
│   ├── third_party/            Giấy phép bên thứ ba, tập con icon Tabler (MIT)
│   └── fixtures/               Dữ liệu mẫu cho test và render thử
├── pipeline/
│   ├── tao_giong.py            Tạo giọng đọc VieNeu-TTS + timeline.json
│   └── test_tao_giong.py
├── kich_ban/<yyyy-mm-dd>-<slug>/   Mỗi video một thư mục (xem bên dưới)
├── finetune/                   Transcript + script fine-tune LoRA giọng (chờ thu đủ dữ liệu)
├── figma/                      SVG thiết kế nhân vật xuất từ Figma
├── assets/nhac/                Nhạc nền của người dùng (không vào git)
├── giong/                      Mẫu thu giọng thật (không vào git)
└── vendor/                     Repo tham khảo, mã VieNeu-TTS (không vào git)
```

Một thư mục video `kich_ban/<id>/`:

| File | Bước tạo ra | Vào git |
|---|---|---|
| `nghien_cuu.md` | 1, dữ kiện có mã `F1`, `F2`… kèm nguồn và ngày | có |
| `dan_y.md` | 1, dàn ý, vai, bối cảnh, bảng ẩn dụ | có |
| `kich_ban.md` | 1, kịch bản phân cảnh (lời + hình + phụ đề) | có |
| `kich_ban.json` | 1, do `kiem_tra.py --json` xuất | có |
| `scenes.json` | 2, dàn cảnh: shot, diễn viên, đạo cụ, máy quay | có |
| `timeline.json` | 4, mốc từng dòng trong file giọng | có |
| `am_thanh/` | 4, WAV từng dòng, `giong.wav`, cache | không |
| `review*/` | 2, 5, ảnh tĩnh để soát | không |
| `xuat/` | 4, MP4 và `*.cues.json` (lịch cue, số đo âm) | không |
| `mo_ta.md` | 1, 6, tiêu đề, mô tả, mốc chương, nguồn | có |

---

## Cài đặt

Máy đang dùng: Windows 11, RTX 3050 Laptop 6 GB, Node 24, Python 3.11, FFmpeg 9.

### 1. Công cụ hệ thống

| Công cụ | Phiên bản | Cài |
|---|---|---|
| Node.js | ≥ 24 | `winget install OpenJS.NodeJS` |
| FFmpeg + ffprobe | ≥ 7 (cần bộ lọc `ebur128`, `loudnorm`) | `winget install Gyan.FFmpeg` |
| Python | 3.11 | qua `uv` |
| Google Chrome | bản ổn định | Remotion dùng để dựng khung và tạo âm thanh |
| Git | | |

### 2. Studio (Node)

```powershell
cd studio
npm install
```

Phiên bản khoá: Remotion 4.0.548, React 19.1.0, zod 3.25.76, TypeScript 5.8.3, Vitest. Remotion in cảnh báo khuyên dùng zod 4; cảnh báo này vô hại với bản hiện tại.

### 3. Môi trường Python cho giọng đọc

```powershell
uv venv .venv --python 3.11
uv pip install --python .venv\Scripts\python.exe vieneu==3.8.5 "torch==2.8.0" --index-url https://download.pytorch.org/whl/cu128 --extra-index-url https://pypi.org/simple
uv pip install --python .venv\Scripts\python.exe "transformers==4.57.6" soundfile numpy
```

Giữ `torch 2.8.0+cu128` và `transformers 4.57.6`: VieNeu khuyến nghị bản này cho GPU, và một số gói khi cài thêm sẽ tự nâng `transformers` lên 5.x. Lần chạy đầu, VieNeu tải model `pnnbao-ump/VieNeu-TTS-v3-Turbo` (Apache-2.0) và mã MOSS-Audio-Tokenizer từ Hugging Face vào cache, mất khoảng 90 giây. Sau đó chạy hoàn toàn cục bộ.

Kiểm tra:

```powershell
.venv\Scripts\python.exe -c "import vieneu, torch; print(torch.cuda.is_available())"
```

### 4. Dữ liệu cá nhân (đặt tay, không có trong repo)

- `giong/quan/quan_mau_1.wav`: mẫu giọng Quân 5–8 giây, sạch tiếng ồn. Dùng để clone.
- `assets/nhac/<bài>.mp3`: nhạc nền. Người dùng tự đảm bảo giấy phép và ghi nguồn nếu thư viện nhạc yêu cầu.

### 5. Kiểm tra môi trường

```powershell
.venv\Scripts\python.exe .claude\skills\san-xuat-video\scripts\kiem_tra_moi_truong.py [<id>]
```

Script báo thành phần có/thiếu (venv, node, ffmpeg, ffprobe, `studio/node_modules`, npm script, audio-lib, nhạc). Khi truyền `<id>`, nó báo thêm video đang ở bước nào.

---

## Làm một video bằng Claude Code

Mở dự án trong Claude Code rồi nói, ví dụ:

- "làm video về giá vàng tháng này"
- "tiếp tục video 2026-12-06-gia-ca-phe-giam-mot-nua"
- "render lại video 2026-12-03-vang-len-dinh-roi-sau"
- "video cà phê đang ở bước nào?"

Claude dùng skill `san-xuat-video` (và `viet-kich-ban` cho bước 1), chạy từ bước đầu tiên còn thiếu file đầu ra. Người dùng chỉ cần làm ở ba cổng duyệt:

1. **Dàn ý**: đúng chủ đề, góc kể hay, đúng ranh giới nội dung.
2. **Kịch bản**: lời thoại, khung hình, phụ đề dạng viết.
3. **Bản video**: nghe, xem, góp ý. Sửa ở đúng nơi sinh lỗi rồi render lại.

Claude không tự đăng YouTube. Tự commit/push chỉ khi người dùng cho phép.

---

## Chạy từng bước bằng lệnh

Trong các lệnh dưới, `<id>` là tên thư mục video, ví dụ `2026-12-06-gia-ca-phe-giam-mot-nua`.

### Bước 1: Kịch bản

Viết `kich_ban/<id>/kich_ban.md` theo `.claude/skills/viet-kich-ban/references/dinh-dang.md`, rồi kiểm và xuất JSON:

```powershell
.venv\Scripts\python.exe .claude\skills\viet-kich-ban\scripts\kiem_tra.py kich_ban\<id>\kich_ban.md --json kich_ban\<id>\kich_ban.json
```

Đạt khi báo 0 lỗi. Script in thời lượng ước tính, tỉ lệ lời Quân/Cường, cảnh báo câu dài hoặc chữ TTS dễ đọc sai, và dòng có số mà thiếu `> phụ đề:`.

### Bước 2: Dàn cảnh

Viết `kich_ban/<id>/scenes.json` theo `.claude/skills/san-xuat-video/references/dung-canh.md`, rồi kiểm (chạy trong `studio/`):

```powershell
npm run check:scenes -- ../kich_ban/<id>/kich_ban.json ../kich_ban/<id>/scenes.json
```

Mã thoát: `0` hợp lệ, `1` sai khuôn hoặc tham chiếu, `2` sai cách gọi hoặc JSON hỏng. Lệnh còn kiểm đạo cụ có điểm tựa (sàn, đế, tay) hay khai rõ là bay/nổi.

Xuất ảnh tĩnh của các shot để soát:

```powershell
node scripts/qa-stills.mjs ../kich_ban/<id>/kich_ban.json ../kich_ban/<id>/scenes.json ../kich_ban/<id>/review <shot-id> [<shot-id>:<frame>,<frame> ...] [--timeline=<file>]
```

Truyền `catalog` thay cho shot-id để xuất danh mục thư viện. Trong Remotion Studio (`npm run studio`) có các composition danh mục: `SceneCatalog` (bối cảnh vẽ sẵn, đạo cụ, dáng), `BlockCatalog` (khối bối cảnh), `PropLibraryCatalog` (đạo cụ tham số, icon), `CastLibraryCatalog` (vai phụ).

### Bước 3: Nhạc

Đặt file vào `assets/nhac/`. Không có file thì studio dùng nền nhạc tự tổng hợp, đổi theo chương.

### Bước 4a: Giọng đọc

Chạy từ gốc dự án:

```powershell
.venv\Scripts\python.exe pipeline\tao_giong.py kich_ban\<id>
```

| Tuỳ chọn | Ý nghĩa |
|---|---|
| `--quan-ref <wav>` / `--quan-preset <tên>` | Giọng Quân: clone từ file mẫu, hoặc giọng có sẵn của VieNeu. Mặc định clone từ `giong/quan/quan_mau_1.wav` |
| `--cuong-ref <wav>` / `--cuong-preset <tên>` | Giọng Cường. Mặc định giọng có sẵn `Adam bựa` |
| `--redo <i>` | Bỏ cache và tạo lại dòng `i` (lặp được nhiều lần) |
| `--limit <n>` | Chỉ tạo `n` dòng đầu (dùng kèm `--output-dir` để thử) |
| `--output-dir <thư mục>` | Ghi ra nơi khác thay vì thư mục video |

Công cụ làm gì:
- Đọc nguyên `text` của từng dòng (giữ thẻ `[cười]`, `[thở dài]` cho model). Phụ đề vẫn lấy từ `sub`.
- Cắt lặng đầu/cuối (chừa 0,1 s), cân mọi dòng về cùng mức RMS, nghỉ 0,35 s giữa dòng, 3 s đầu và cuối video.
- Tự phát hiện dòng đáng ngờ (rỗng, quá dài so với số âm tiết, vỡ tiếng) và thử lại tối đa ba lần, giữ bản ít lỗi nhất. Dòng còn nghi ngờ in ra `WARNING line <i>: ...` và được ghi trong file cache của dòng đó.
- Cache theo dòng (khoá băm từ chữ, giọng và model): đổi chữ hoặc đổi giọng thì dòng đó tự tạo lại, còn lại dùng cache.
- Ghi `am_thanh/dong_###.wav`, `am_thanh/giong.wav` (48 kHz) và `timeline.json`.

Tốc độ trên RTX 3050: khoảng 1 giây tạo ra 6 giây tiếng; 109 dòng mất vài phút. VRAM cao nhất dưới 1 GB.

### Bước 4b: Render

Chạy trong `studio/`:

```powershell
npm run render:scenes -- ../kich_ban/<id>/kich_ban.json ../kich_ban/<id>/scenes.json ../kich_ban/<id>/xuat/video.mp4 "--timeline=../kich_ban/<id>/timeline.json" --nhac "../assets/nhac/<bài>.mp3" --concurrency=3
```

| Tuỳ chọn | Ý nghĩa |
|---|---|
| `--timeline=<file>` | Dùng mốc giọng thật. Bỏ đi thì studio ước lượng thời lượng từ số âm tiết (200 âm tiết/phút) và video không có lời |
| `--nhac <file>` | Nhạc nền từ file, tự lặp với fade chéo 2 s, fade vào 1 s, fade ra 3 s |
| `--frames=<a>-<b>` | Chỉ render một đoạn (tính theo khung, 30 khung/giây) để thử |
| `--concurrency=<n>` | Số luồng dựng song song. 3 cho máy mát, 6 cho nhanh |
| `--gl=swangle` | Dùng đồ hoạ phần mềm khi Chrome lỗi GPU |
| `--browser-executable=<file>` | Chỉ định Chrome |
| `--log=<mức>` | Mức log của Remotion |

Đầu ra: MP4 và `<tên>.cues.json` (lịch cue hiệu ứng tuyệt đối, số cue theo loại, lịch lặp nhạc, mức RMS của giọng, nhạc, hiệu ứng).

Thời gian đo được: video 8 phút, concurrency 6, khoảng 6–7 phút. Video 6:38 có giọng, concurrency 3, khoảng 20 phút.

### Bước 5: Kiểm tra

```powershell
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,sample_rate,channels -show_entries format=duration -of compact kich_ban\<id>\xuat\video.mp4
ffmpeg -nostats -i kich_ban\<id>\xuat\video.mp4 -af ebur128=peak=true -f null -
```

Trích vài khung để soát phụ đề và đạo cụ:

```powershell
ffmpeg -v error -ss 95 -i kich_ban\<id>\xuat\video.mp4 -frames:v 1 kich_ban\<id>\review\t95.png
```

### Bước 6: Bàn giao

Cập nhật `mo_ta.md`: mốc chương lấy theo `start` của dòng đầu mỗi chương trong `timeline.json`. Định dạng `00:00 Mở đầu` để YouTube tự tạo chương.

---

## Định dạng dữ liệu

Chi tiết đầy đủ: `.claude/skills/san-xuat-video/references/cau-truc-du-lieu.md` và `.claude/skills/viet-kich-ban/references/dinh-dang.md`.

### `kich_ban.md` (rút gọn)

```markdown
# Từ 135 nghìn xuống 70 nghìn: ai làm sập giá cà phê?

@vai: bac-nong-dan | Bác nông dân | nón lá, áo nâu, cầm bao cà phê
@canh: san-phoi | Sân phơi | sân đất đỏ, cà phê trải phơi, nhà kho gỗ

## Mở đầu
Q(dẫn chuyện): Chào các bạn, hôm nay chúng ta nói về cà phê.
  > cảnh: san-phoi
  > hình: Quân đứng giữa sân phơi, tay chỉ đống cà phê.
C(cười khẩy): Một ký giờ bảy mươi nghìn, rẻ hơn cả bó rau. [cười]
  > hình: Cường giơ biển giá, kính lúp soi con số.
  > chữ: 70.000 Đ/KG
  > nguồn: F3
  > phụ đề: Một ký giờ 70.000 đồng, rẻ hơn cả bó rau.
```

Biểu cảm của Quân: `dẫn chuyện`, `vui`, `ngạc nhiên`, `nghiêm túc`. Của Cường: `cười khẩy`, `cười lớn`, `nghi ngờ`, `bực bội`. Dòng phụ: `hình` (bắt buộc), `cảnh`, `chữ`, `máy`, `nguồn`, `phụ đề`.

Lời thoại viết cho TTS đọc: số viết bằng chữ, từ nước ngoài phiên âm (`rô-bút-ta`). Dòng có số hoặc phiên âm thêm `> phụ đề:` dạng viết để in lên hình.

### `kich_ban.json`

```json
{"title": "...", "cast": [...], "sets": [...],
 "lines": [{"i": 1, "scene": "Mở đầu", "title_card": null, "set": "san-phoi",
            "speaker": "quan", "expression": "vui", "text": "...", "sub": null,
            "visual": "...", "onscreen": null, "camera": null, "sources": ["F1"]}]}
```

### `scenes.json`

Mỗi dòng kịch bản có ít nhất một shot (`line` trỏ tới `i`). Dòng dài hơn khoảng 5 giây chia nhiều shot bằng `weight`. Một shot khai báo bối cảnh (preset hoặc ghép từ khối), diễn viên (vai, vị trí, dáng, biểu cảm, đi bộ), đạo cụ (loại, tham số, vị trí, điểm tựa, chuyển động), máy quay, chuyển cảnh và cue âm thanh thủ công. Đạo cụ thiếu trong thư viện ghi vào `thieu_tai_nguyen`. Ví dụ đầy đủ: `studio/fixtures/scenes-vang-v3.json`, `kich_ban/*/scenes.json`.

### `timeline.json`

```json
{"sample_rate": 48000, "duration": 398.52, "audio": "am_thanh/giong.wav",
 "lines": [{"i": 1, "speaker": "quan", "start": 3.0, "end": 6.21, "file": "am_thanh/dong_001.wav"}]}
```

Thời gian tính bằng giây trong `giong.wav`. Các dòng giữ đúng thứ tự `i`, không chồng nhau. `audio` là đường dẫn tương đối theo thư mục chứa timeline. Timeline cũ không có `audio` vẫn dùng được (chỉ lấy mốc giờ, không trộn lời).

---

## Thư viện studio

| Nhóm | Có gì |
|---|---|
| Nhân vật dẫn | Quân dấm (nơ, cổ ngắn, kính) và Cường tỏy (đầu tỏi, khăn tím, kính lúp); nhiều biểu cảm |
| Con rối | Khung xương người que, IK hai đốt cho tay, bước đi theo quãng đường (không trượt chân), 10 dáng |
| Vai phụ | Khai bằng dữ liệu trong `cast_presets`: mũ (nón lá, lưỡi trai, mũ bảo hộ, mũ phớt…), áo màu, tạp dề, áo phản quang, đồ cầm tay, nhãn tên |
| Bối cảnh | 7 bối cảnh vẽ sẵn; 7 khung (trong nhà, ngoài trời, đồi, đường phố, bến cảng, bản đồ, studio trống) ghép với 17 loại khối (tường, sàn, trời, đồi, nước, cửa sổ, quầy, kệ, bảng, máy móc, băng chuyền, cần cẩu, container, hàng cây, nhà kho, bản đồ thế giới…) qua `set_presets` |
| Đạo cụ | Đạo cụ vẽ sẵn + 17 đạo cụ tham số (biểu đồ đường/cột/tròn, bảng số và đồng hồ đếm, nhãn, mũi tên, đường nét đứt có vật chạy, đồng hồ đo, cân, thùng, bao tải, tiền xu, tài liệu, màn hình/điện thoại, cốc có khói, xe tải/tàu/xe máy, cây, khói) |
| Icon | `icon` từ tập Tabler (MIT), vẽ cùng nét đen dày của kênh. Đạo cụ thiếu rơi về icon hoặc khung nhãn chữ |
| Máy quay | 14 kiểu: `toan`, `trung`, `can`, `day-vao`, `keo-ra`, `lia-trai`, `lia-phai`, `rung`, `snap-zoom`, `pull-back`, `handheld`, `dutch-tilt`, `freeze-frame` (có nhãn), `crab-track` |
| Chuyển cảnh | 8 kiểu: `cat`, `quet`, `mo`, `den`, `whip`, `zoom-through`, `stamp-cut`, `page-turn`; thẻ chương khi vào chương mới |
| Hiệu ứng hình | Nét rung tay vẽ (boil), đạo cụ bật nảy (easeOutBack), phụ đề tô vàng từ khoá và con số |
| Phụ đề | Tối đa 2 dòng, khoảng 42 ký tự mỗi dòng, chữ lấy từ `sub` hoặc `text` bỏ thẻ |

Thiếu năng lực thật (một loại đạo cụ, kiểu máy quay) thì bổ sung vào thư viện, không viết code riêng cho một video.

---

## Âm thanh: nhạc, hiệu ứng, giọng

- **Hiệu ứng:** 10 loại cue (`vuot`, `pop`, `ting`, `ka-ching`, `thich`, `tich-tac`, `xi-hoi`, `boing`, `riser`, `stinger`) gắn tự động theo sự kiện trong `scenes.json` (đạo cụ xuất hiện, chuyển cảnh, máy quay…), hoặc khai tay bằng trường `sfx`. Tối đa 3 cue bắt đầu trong mỗi 300 ms. Âm thanh tạo bằng Web Audio offline trong Chrome mỗi lần render.
- **Nhạc:** file người dùng hoặc nền tự tổng hợp. Lặp có fade chéo.
- **Phối khi có giọng** (mốc là RMS giọng):
  - nhạc thấp hơn giọng 24 dB khi có lời, 18 dB ở đoạn nghỉ;
  - hiệu ứng thấp hơn giọng khoảng 8 dB, khi có lời hạ thêm 4 dB nhưng vẫn nghe rõ;
  - nhạc và hiệu ứng tự hạ trước lời 50 ms, hồi lại mượt trong khoảng nghỉ.
- **Phối khi không có giọng:** nhạc file thấp hơn hiệu ứng 26 dB.
- **Chuẩn hoá:** −14 LUFS tích hợp, true peak ≤ −1 dBTP (đo lại trên AAC sau mã hoá, tự chỉnh tối đa 4 lần).

---

## Chuẩn chất lượng

Bảng đầy đủ và bảng chấm ĐẠT/TRƯỢT: `.claude/skills/san-xuat-video/references/chuan-chat-luong.md`.

| Mục | Ngưỡng |
|---|---|
| Nội dung | Mọi con số có mã nguồn trong `nghien_cuu.md`; số trên hình trùng kịch bản; không vẽ người thật; không châm biếm chính trị trong nước; không bịa số liệu |
| Âm thanh | −14 LUFS ±1, TP ≤ −1 dBTP, AAC 48 kHz stereo; giọng hơn nhạc ≥ 18 dB khi có lời |
| Hình | 1280×720, 30 fps; thay đổi hình mỗi 2–5 s, không khung đứng yên quá 10 s; đạo cụ có điểm tựa; lề an toàn 5%; không đặt chữ quan trọng ở góc dưới phải (thẻ cuối YouTube) |
| Phụ đề | ≤ 2 dòng, ~42 ký tự/dòng, không đè thẻ chương |

---

## Kiểm thử

```powershell
cd studio
npx tsc --noEmit -p .
npx vitest run
cd ..
.venv\Scripts\python.exe -m unittest pipeline/test_tao_giong.py
```

Hiện có 78 test Vitest (khuôn dữ liệu, thời gian, IK, con rối, bối cảnh, đạo cụ, thư viện, phụ đề, cue âm thanh, phối âm, lặp nhạc) và 4 test Python (lập lịch, cắt lặng, cache), không cần tải model.

Render thử nhanh:

```powershell
npm run render:scenes -- fixtures/kich_ban.json fixtures/scenes.json out/mau.mp4
```

---

## Những gì không đưa lên git

Theo `.gitignore`:

- **Dữ liệu giọng cá nhân:** `*.m4a`, `giong/`, `voice_test/`, `finetune/*/raw_audio/`, `finetune/output/`, `kich_ban/*/am_thanh/`.
- **Nhạc bên thứ ba:** `assets/nhac/`.
- **Sản phẩm render:** `*.mp4`, `*.wav`, `kich_ban/*/xuat/`, `kich_ban/*/review*/`, `studio/out/`.
- **Mã tải về:** `vendor/` (repo tham khảo, mã VieNeu-TTS cho fine-tune).
- **Môi trường và bí mật:** `.venv/`, `node_modules/`, `.env`, `*.token`.

Clone repo về máy khác thì phải tự đặt lại mẫu giọng và nhạc (mục Cài đặt, bước 4).

---

## Lộ trình

| Giai đoạn | Nội dung | Trạng thái |
|---|---|---|
| PHASE-001 | Hệ thống dựng cảnh: con rối, bối cảnh, đạo cụ, máy quay, chuyển cảnh, thẻ chương | Xong |
| PHASE-002 | Âm thanh và phụ đề: nhạc, hiệu ứng, phụ đề in hình | Xong |
| PHASE-002c | Nâng chất lượng: 79 hiệu ứng, boil, IK, máy quay và chuyển cảnh mới, phụ đề tô từ khoá | Xong |
| PHASE-002d | Thư viện chung: bối cảnh ghép khối, đạo cụ tham số, icon, vai phụ bằng dữ liệu | Xong |
| PHASE-002b | Giọng đọc: TTS, `timeline.json`, phối âm theo giọng | Xong phần giọng. Còn: nhép môi (Rhubarb), mốc từng từ (faster-whisper), giọng fine-tune |
| PHASE-003 | Tự động hoá: tự sinh `scenes.json`, xuất 1440p, file `.srt`, thumbnail, kiểm tra cuối, một lệnh build | Chờ |
| PHASE-004 | Đồng bộ tài nguyên vẽ từ Figma | Chờ |

**Giọng fine-tune:** `finetune/train_voice.ps1` đã sẵn sàng và đã chạy thử trên card 6 GB (khoảng 2,3 GB VRAM). Mỗi người cần thu 103 câu theo `finetune/<vai>/metadata.csv` vào `giong/<vai>/`, rồi chạy:

```powershell
.\finetune\train_voice.ps1 -Speaker cuong -Name "Cường tỏy" -RefClip giong\cuong\cuong_mau_1.wav
```

---

## Giấy phép và nguồn bên thứ ba

| Thành phần | Giấy phép | Ghi chú |
|---|---|---|
| `studio/audio-lib/` (papercut-explainer, commit `8d79194`) | MIT | `studio/third_party/papercut-explainer.LICENSE` |
| Icon Tabler (tập con) | MIT | `studio/third_party/tabler/LICENSE` |
| VieNeu-TTS v3 Turbo | Apache-2.0 | Dùng thương mại được; tải về cache, không nằm trong repo |
| Remotion | Remotion License | Miễn phí cho cá nhân và nhóm nhỏ; công ty vượt ngưỡng nhân sự cần mua giấy phép, xem remotion.dev/license |
| Nhạc nền | Của bên cung cấp nhạc | Không vào git; ghi nguồn trong `mo_ta.md` nếu được yêu cầu |
| Giọng của Quân và Cường | Thuộc người thu | Chỉ dùng cho kênh, theo thoả thuận giữa hai người |

Repo tham khảo trong `vendor/tham-khao/` chỉ để đọc học kỹ thuật, không chép mã GPL.

---

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| `UnicodeEncodeError: 'charmap'` khi chạy Python | Đặt `$env:PYTHONUTF8 = '1'` (hoặc `PYTHONIOENCODING=utf-8`) trước khi chạy |
| Render dừng giữa chừng không báo lỗi | Giảm `--concurrency=3`, thêm `--log=warn` và ghi log ra file; máy nóng có thể làm Chrome thoát |
| Chrome lỗi GPU khi dựng hoặc tạo âm thanh | Thêm `--gl=swangle` |
| `True peak của AAC vẫn vượt ngưỡng` | Hiếm gặp; kiểm tra file nhạc có bị vỡ tiếng, thử bài khác |
| Một dòng giọng đọc sai chữ | Sửa `text` trong `kich_ban.md` (viết số bằng chữ, phiên âm từ nước ngoài), xuất lại JSON, chạy `tao_giong.py --redo <i>` |
| `timeline.json phải có đúng một mục cho mỗi dòng` | Kịch bản đã thay đổi sau khi tạo giọng; chạy lại `tao_giong.py` |
| `transformers` bị nâng lên 5.x | `uv pip install --python .venv\Scripts\python.exe "transformers==4.57.6"` |
| Remotion cảnh báo phiên bản zod | Bỏ qua được với bản 4.0.548 |
| Không mở được MP4 trên 30 MB trong khung chat | Mở bằng app desktop hoặc trình phát video |
