// Danh mục id dùng chung giữa khuôn dữ liệu, lệnh kiểm tra và renderer.
// Thêm bối cảnh hay đạo cụ mới: thêm id ở đây VÀ thêm component trong registry tương ứng.

export const POSES = [
  "dung", "moi", "chi", "chong-hong", "nhun-vai", "om-mat", "khoanh-tay", "gio-tay", "cam-kinh-lup", "vo-tay",
] as const;
export type Pose = (typeof POSES)[number];

export const MARKS = ["trai", "giua", "phai"] as const;
export type Mark = (typeof MARKS)[number];

export const FACINGS = ["trai", "phai"] as const;
export const ACTIONS = ["dung", "vao", "ra", "di", "nhay", "nga", "run"] as const;
export type Action = (typeof ACTIONS)[number];

export const CAMERAS = ["toan", "trung", "can", "day-vao", "keo-ra", "lia-trai", "lia-phai", "rung",
  "snap-zoom", "pull-back", "handheld", "dutch-tilt", "freeze-frame", "crab-track"] as const;
export type CameraKind = (typeof CAMERAS)[number];

export const TRANSITIONS = ["cat", "quet", "mo", "den", "whip", "zoom-through", "stamp-cut", "page-turn"] as const;
export type TransitionKind = (typeof TRANSITIONS)[number];

export const ANIMATIONS = [
  "dem-so", "ve-bieu-do", "do", "quay-kim", "phong", "xep", "roi", "bay", "moc", "bat-ra", "mo", "dong", "truot", "rung",
] as const;
export type AnimationKind = (typeof ANIMATIONS)[number];

/** Id bối cảnh dùng chung với registry của studio/src/sets. */
export const SET_IDS = [
  "tiem-vang", "san-giao-dich", "kho-vang", "phong-fed", "eo-bien", "cay-xang", "ngan-hang", "vuon-ca-phe",
  "cang-container", "tiem-ca-phe", "san-chung-khoan", "ban-do-the-gioi", "studio-dan-chuyen",
] as const;

/** Loại đạo cụ và các khóa params dành cho registry của studio/src/props. */
export const PROP_TYPES: Record<string, { mo_ta: string; params: string }> = {
  "bang-led": { mo_ta: "bảng LED đỏ hiện số hoặc chữ", params: "dinh_dang?: chuỗi có {n} để chèn số khi dem-so" },
  "bang-dien-tu": { mo_ta: "màn hình lớn có biểu đồ đường", params: "diem: số[] (giá trị theo thời gian), mau?: 'xanh'|'do', nhan?: chuỗi" },
  "bien-hieu": { mo_ta: "biển hiệu treo có chữ", params: "mau?: chuỗi màu nền" },
  "bang-ron": { mo_ta: "băng rôn thả xuống", params: "mau?: chuỗi màu nền" },
  "thoi-vang": { mo_ta: "thỏi vàng", params: "trang_thai?: 'thuong'|'ngu'|'kinh-ram'|'mu-cuu-ho', nhan?: chuỗi[]" },
  "dam-may": { mo_ta: "đám mây đen nỗi sợ", params: "nhan?: chuỗi" },
  "van-dong-ho": { mo_ta: "van khổng lồ kèm đồng hồ đo", params: "kim?: 0..1 (vị trí kim khi không có quay-kim)" },
  "bong-bay": { mo_ta: "bóng bay in chữ", params: "co?: số (độ to khi không có phong)" },
  "domino": { mo_ta: "hàng domino có nhãn", params: "nhan: chuỗi[], da_do?: số quân đã đổ sẵn" },
  "to-giay": { mo_ta: "tờ giấy có chữ", params: "" },
  "dien-thoai": { mo_ta: "điện thoại cầm tay", params: "" },
  "coc": { mo_ta: "cốc cà phê", params: "" },
  "so-tiet-kiem": { mo_ta: "sổ tiết kiệm mọc tiền", params: "tien?: số tờ khi không có moc" },
  "ket-sat": { mo_ta: "két sắt", params: "mo?: boolean" },
  "xe-nang": { mo_ta: "xe nâng chở pallet vàng", params: "" },
  "pallet": { mo_ta: "pallet chất vàng thỏi", params: "co?: chuỗi nhãn cờ, cao?: số tầng" },
  "tau-dau": { mo_ta: "tàu chở dầu", params: "" },
  "phao-chan": { mo_ta: "phao chắn ngang mặt biển", params: "" },
  "tru-xang": { mo_ta: "trụ bơm xăng có bảng giá", params: "dinh_dang?: chuỗi có {n}" },
  "nga-ba": { mo_ta: "ngã ba đường có hai biển", params: "trai: chuỗi, phai: chuỗi" },
  "suong-mu": { mo_ta: "lớp sương mù", params: "" },
  "tram-thu-phi": { mo_ta: "trạm thu phí có thanh chắn", params: "" },
  "xe-may": { mo_ta: "xe máy cũ", params: "" },
  "vong": { mo_ta: "võng có thỏi vàng đeo kính râm", params: "" },
  "lich": { mo_ta: "lịch treo tường", params: "" },
  "kinh-lup": { mo_ta: "kính lúp", params: "" },
  "thuoc-day": { mo_ta: "thước dây đo từ trên xuống", params: "" },
  "bieu-do": { mo_ta: "biểu đồ", params: "kieu: duong|cot|tron; diem: số[]; mau" },
  "bang-so": { mo_ta: "bảng số hoặc bộ đếm", params: "gia_tri, dinh_dang, mau" },
  nhan: { mo_ta: "nhãn hoặc biển", params: "mau" },
  "mui-ten": { mo_ta: "mũi tên", params: "huong: trai|phai; mau" },
  "duong-net-dut": { mo_ta: "đường đi có vật di chuyển", params: "diem: [x,y][]; vat: cham|tau|hop; mau" },
  "dong-ho-do": { mo_ta: "đồng hồ đo", params: "kim: 0..1; mau" },
  can: { mo_ta: "cân hai đĩa", params: "lech: -1..1; mau" },
  hop: { mo_ta: "hộp hoặc thùng", params: "mau; day_treo: mốc y của đầu dây (0..1) khi nâng thẳng đứng" },
  "bao-tai": { mo_ta: "bao tải", params: "mau" },
  "tien-xu": { mo_ta: "tiền giấy hoặc xu", params: "loai: xu|to; mau" },
  "tai-lieu": { mo_ta: "tài liệu", params: "mau" },
  "man-hinh": { mo_ta: "màn hình hoặc điện thoại", params: "loai: dien-thoai|man-hinh; mau" },
  ly: { mo_ta: "ly có hơi", params: "khoi: boolean; mau" },
  xe: { mo_ta: "xe tải, tàu hoặc xe máy", params: "loai: tai|tau|xe-may; mau" },
  cay: { mo_ta: "cây", params: "qua: boolean; mau" },
  hoi: { mo_ta: "khói hoặc hơi", params: "hinh: luon|tron|tim; mau" },
  icon: { mo_ta: "icon Tabler", params: "ten, mau, net, nen" },
  hinh: { mo_ta: "hình có khối từ motionsketch", params: "ten: tên hình trong src/motionsketch/library; bang_mau?: light|night|pastel|..." },
};

/** Toạ độ chuẩn hoá của mốc đứng (chân diễn viên / tâm đạo cụ). */
export const MARK_POINTS: Record<Mark, { x: number; y: number }> = {
  trai: { x: 0.22, y: 0.86 },
  giua: { x: 0.5, y: 0.86 },
  phai: { x: 0.78, y: 0.86 },
};

export const LEAD_ROLES = ["quan", "cuong"] as const;
