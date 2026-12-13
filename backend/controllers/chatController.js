const Groq = require("groq-sdk");
const { Room } = require("../models/index");
const { Op } = require("sequelize");

let groq = null;
if (process.env.GROQ_API_KEY) {
  try {
    groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
      maxRetries: 0,
      timeout: 6000,
    });
  } catch (err) {
    console.error("Groq initialization error:", err.message);
  }
}

const SUPPORTED_MODELS = [
  "qwen/qwen3.8-27b",
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "llama-3.3-70b-versatile",
];

const MAX_RECOMMENDED_ROOMS = 10;

// Hàm loại bỏ dấu tiếng Việt để so khớp không dấu
function removeVietnameseTones(str) {
  if (!str) return "";
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

// Danh sách 3 thành phố đang hỗ trợ
const PROVINCE_MAP = [
  { keywords: ["hà nội", "ha noi", "hanoi", "hn"], province: "Hà Nội" },
  {
    keywords: [
      "tp. hồ chí minh",
      "tp hồ chí minh",
      "thành phố hồ chí minh",
      "hồ chí minh",
      "ho chi minh",
      "tp.hcm",
      "tphcm",
      "tp hcm",
      "sài gòn",
      "sai gon",
      "hcm",
    ],
    province: "Hồ Chí Minh",
  },
  { keywords: ["đà nẵng", "da nang", "danang"], province: "Đà Nẵng" },
];

// Các tỉnh/thành phố khác chưa có dữ liệu trên hệ thống
const UNSUPPORTED_PROVINCES = [
  "Hải Phòng",
  "Cần Thơ",
  "Huế",
  "Thừa Thiên Huế",
  "Nha Trang",
  "Khánh Hòa",
  "Bình Dương",
  "Đồng Nai",
  "Biên Hòa",
  "Bắc Ninh",
  "Thái Nguyên",
  "Nghệ An",
  "Vinh",
  "Vũng Tàu",
  "Bà Rịa",
  "Đà Lạt",
  "Lâm Đồng",
  "Quy Nhơn",
  "Bình Định",
  "Hải Dương",
  "Hưng Yên",
  "Quảng Ninh",
  "Hạ Long",
  "Thanh Hóa",
  "Nam Định",
  "Vĩnh Phúc",
  "Long An",
  "Quảng Nam",
  "Hội An",
  "Bắc Giang",
  "Phú Thọ",
  "Thái Bình",
  "Ninh Bình",
  "Hà Nam",
  "Hà Tĩnh",
  "Quảng Bình",
  "Quảng Ngãi",
  "Đắk Lắk",
  "Buôn Ma Thuột",
  "Gia Lai",
  "Kiên Giang",
  "Phú Quốc",
  "Tiền Giang",
  "An Giang",
  "Tây Ninh",
  "Lào Cai",
  "Sơn La",
  "Yên Bái",
  "Tuyên Quang",
  "Lạng Sơn",
];

// Danh sách Phường / Xã chuẩn trong hệ thống TrọTốt
const WARD_MAP = [
  // Hà Nội
  { keywords: ["cầu diễn", "cau dien"], ward: "Phường Cầu Diễn", province: "Hà Nội" },
  { keywords: ["dịch vọng hậu", "dich vong hau"], ward: "Phường Dịch Vọng Hậu", province: "Hà Nội" },
  { keywords: ["mai dịch", "mai dich"], ward: "Phường Mai Dịch", province: "Hà Nội" },
  { keywords: ["láng thượng", "lang thuong"], ward: "Phường Láng Thượng", province: "Hà Nội" },
  { keywords: ["bách khoa", "bach khoa"], ward: "Phường Bách Khoa", province: "Hà Nội" },
  { keywords: ["mễ trì", "me tri"], ward: "Phường Mễ Trì", province: "Hà Nội" },
  { keywords: ["cổ nhuế", "co nhue"], ward: "Phường Cổ Nhuế", province: "Hà Nội" },
  { keywords: ["khương trung", "khuong trung"], ward: "Phường Khương Trung", province: "Hà Nội" },
  { keywords: ["kim mã", "kim ma"], ward: "Phường Kim Mã", province: "Hà Nội" },

  // TP. Hồ Chí Minh
  { keywords: ["bến nghé", "ben nghe"], ward: "Phường Bến Nghé", province: "Hồ Chí Minh" },
  { keywords: ["tân định", "tan dinh"], ward: "Phường Tân Định", province: "Hồ Chí Minh" },
  { keywords: ["đa kao", "da kao"], ward: "Phường Đa Kao", province: "Hồ Chí Minh" },
  { keywords: ["phường 25 bình thạnh", "phuong 25 binh thanh", "phường 25", "phuong 25"], ward: "Phường 25 Bình Thạnh", province: "Hồ Chí Minh" },
  { keywords: ["phường 14 quận 10", "phuong 14 quan 10", "phường 14", "phuong 14"], ward: "Phường 14 Quận 10", province: "Hồ Chí Minh" },
  { keywords: ["phường 10 gò vấp", "phuong 10 go vap", "phường 10", "phuong 10"], ward: "Phường 10 Gò Vấp", province: "Hồ Chí Minh" },
  { keywords: ["thảo điền", "thao dien"], ward: "Phường Thảo Điền", province: "Hồ Chí Minh" },
  { keywords: ["linh trung"], ward: "Phường Linh Trung", province: "Hồ Chí Minh" },

  // Đà Nẵng
  { keywords: ["hải châu 1", "hai chau 1"], ward: "Phường Hải Châu 1", province: "Đà Nẵng" },
  { keywords: ["phước mỹ", "phuoc my"], ward: "Phường Phước Mỹ", province: "Đà Nẵng" },
  { keywords: ["thạch thang", "thach thang"], ward: "Phường Thạch Thang", province: "Đà Nẵng" },
  { keywords: ["hòa cường bắc", "hoa cuong bac"], ward: "Phường Hòa Cường Bắc", province: "Đà Nẵng" },
  { keywords: ["an hải bắc", "an hai bac"], ward: "Phường An Hải Bắc", province: "Đà Nẵng" },
  { keywords: ["mỹ an", "my an"], ward: "Phường Mỹ An", province: "Đà Nẵng" },
  { keywords: ["hòa khánh bắc", "hoa khanh bac"], ward: "Phường Hòa Khánh Bắc", province: "Đà Nẵng" },
];

// Danh sách tên Quận / Huyện hành chính cũ (trước sáp nhập 2 cấp) và ánh xạ sang Phường/Xã mới
const OLD_DISTRICT_MAP = [
  // Hà Nội
  { keywords: ["quận cầu giấy", "quan cau giay", "cầu giấy", "cau giay"], label: "Quận Cầu Giấy", province: "Hà Nội", mappedWards: ["Phường Dịch Vọng Hậu", "Phường Mai Dịch", "Phường Mễ Trì"] },
  { keywords: ["quận đống đa", "quan dong da", "đống đa", "dong da"], label: "Quận Đống Đa", province: "Hà Nội", mappedWards: ["Phường Láng Thượng"] },
  { keywords: ["quận thanh xuân", "quan thanh xuan", "thanh xuân", "thanh xuan"], label: "Quận Thanh Xuân", province: "Hà Nội", mappedWards: ["Phường Khương Trung"] },
  { keywords: ["quận nam từ liêm", "quan nam tu liem", "nam từ liêm", "nam tu liem"], label: "Quận Nam Từ Liêm", province: "Hà Nội", mappedWards: ["Phường Cầu Diễn", "Phường Mễ Trì"] },
  { keywords: ["quận bắc từ liêm", "quan bac tu liem", "bắc từ liêm", "bac tu liem"], label: "Quận Bắc Từ Liêm", province: "Hà Nội", mappedWards: ["Phường Cổ Nhuế"] },
  { keywords: ["quận hai bà trưng", "quan hai ba trung", "hai bà trưng", "hai ba trung"], label: "Quận Hai Bà Trưng", province: "Hà Nội", mappedWards: ["Phường Bách Khoa"] },
  { keywords: ["quận ba đình", "quan ba dinh", "ba đình", "ba dinh"], label: "Quận Ba Đình", province: "Hà Nội", mappedWards: ["Phường Kim Mã"] },
  { keywords: ["quận hoàn kiếm", "quan hoan kiem", "hoàn kiếm", "hoan kiem"], label: "Quận Hoàn Kiếm", province: "Hà Nội", mappedWards: [] },
  { keywords: ["quận hà đông", "quan ha dong", "hà đông", "ha dong"], label: "Quận Hà Đông", province: "Hà Nội", mappedWards: [] },
  { keywords: ["quận hoàng mai", "quan hoang mai", "hoàng mai", "hoang mai"], label: "Quận Hoàng Mai", province: "Hà Nội", mappedWards: [] },
  { keywords: ["quận tây hồ", "quan tay ho", "tây hồ", "tay ho"], label: "Quận Tây Hồ", province: "Hà Nội", mappedWards: [] },
  { keywords: ["quận long biên", "quan long bien", "long biên", "long bien"], label: "Quận Long Biên", province: "Hà Nội", mappedWards: [] },
  { keywords: ["huyện gia lâm", "huyen gia lam", "gia lâm", "gia lam"], label: "Huyện Gia Lâm", province: "Hà Nội", mappedWards: [] },
  { keywords: ["huyện đông anh", "huyen dong anh", "đông anh", "dong anh"], label: "Huyện Đông Anh", province: "Hà Nội", mappedWards: [] },
  { keywords: ["huyện thanh trì", "huyen thanh tri", "thanh trì", "thanh tri"], label: "Huyện Thanh Trì", province: "Hà Nội", mappedWards: [] },
  { keywords: ["huyện hoài đức", "huyen hoai duc", "hoài đức", "hoai duc"], label: "Huyện Hoài Đức", province: "Hà Nội", mappedWards: [] },

  // TP. Hồ Chí Minh
  { keywords: ["quận bình thạnh", "quan binh thanh", "bình thạnh", "binh thanh"], label: "Quận Bình Thạnh", province: "Hồ Chí Minh", mappedWards: ["Phường 25 Bình Thạnh"] },
  { keywords: ["quận gò vấp", "quan go vap", "gò vấp", "go vap"], label: "Quận Gò Vấp", province: "Hồ Chí Minh", mappedWards: ["Phường 10 Gò Vấp"] },
  { keywords: ["quận tân bình", "quan tan binh", "tân bình", "tan binh"], label: "Quận Tân Bình", province: "Hồ Chí Minh", mappedWards: [] },
  { keywords: ["quận tân phú", "quan tan phu", "tân phú", "tan phu"], label: "Quận Tân Phú", province: "Hồ Chí Minh", mappedWards: [] },
  { keywords: ["quận phú nhuận", "quan phu nhuan", "phú nhuận", "phu nhuan"], label: "Quận Phú Nhuận", province: "Hồ Chí Minh", mappedWards: [] },
  { keywords: ["quận thủ đức", "quan thu duc", "tp thủ đức", "thủ đức", "thu duc"], label: "TP. Thủ Đức", province: "Hồ Chí Minh", mappedWards: ["Phường Thảo Điền", "Phường Linh Trung"] },
  { keywords: ["quận bình tân", "quan binh tan", "bình tân", "binh tan"], label: "Quận Bình Tân", province: "Hồ Chí Minh", mappedWards: [] },
  { keywords: ["quận 12", "quan 12", "q12"], label: "Quận 12", province: "Hồ Chí Minh", mappedWards: [] },
  { keywords: ["quận 11", "quan 11", "q11"], label: "Quận 11", province: "Hồ Chí Minh", mappedWards: [] },
  { keywords: ["quận 10", "quan 10", "q10"], label: "Quận 10", province: "Hồ Chí Minh", mappedWards: ["Phường 14 Quận 10"] },
  { keywords: ["quận 9", "quan 9", "q9"], label: "Quận 9", province: "Hồ Chí Minh", mappedWards: ["Phường Linh Trung"] },
  { keywords: ["quận 8", "quan 8", "q8"], label: "Quận 8", province: "Hồ Chí Minh", mappedWards: [] },
  { keywords: ["quận 7", "quan 7", "q7"], label: "Quận 7", province: "Hồ Chí Minh", mappedWards: [] },
  { keywords: ["quận 6", "quan 6", "q6"], label: "Quận 6", province: "Hồ Chí Minh", mappedWards: [] },
  { keywords: ["quận 5", "quan 5", "q5"], label: "Quận 5", province: "Hồ Chí Minh", mappedWards: [] },
  { keywords: ["quận 4", "quan 4", "q4"], label: "Quận 4", province: "Hồ Chí Minh", mappedWards: [] },
  { keywords: ["quận 3", "quan 3", "q3"], label: "Quận 3", province: "Hồ Chí Minh", mappedWards: [] },
  { keywords: ["quận 2", "quan 2", "q2"], label: "Quận 2", province: "Hồ Chí Minh", mappedWards: ["Phường Thảo Điền"] },
  { keywords: ["quận 1", "quan 1", "q1"], label: "Quận 1", province: "Hồ Chí Minh", mappedWards: ["Phường Bến Nghé", "Phường Tân Định", "Phường Đa Kao"] },

  // Đà Nẵng
  { keywords: ["quận sơn trà", "quan son tra", "sơn trà", "son tra"], label: "Quận Sơn Trà", province: "Đà Nẵng", mappedWards: ["Phường Phước Mỹ", "Phường An Hải Bắc"] },
  { keywords: ["quận hải châu", "quan hai chau", "hải châu", "hai chau"], label: "Quận Hải Châu", province: "Đà Nẵng", mappedWards: ["Phường Hải Châu 1", "Phường Thạch Thang", "Phường Hòa Cường Bắc"] },
  { keywords: ["quận thanh khê", "quan thanh khe", "thanh khê", "thanh khe"], label: "Quận Thanh Khê", province: "Đà Nẵng", mappedWards: [] },
  { keywords: ["quận ngũ hành sơn", "quan ngu hanh son", "ngũ hành sơn", "ngu hanh son"], label: "Quận Ngũ Hành Sơn", province: "Đà Nẵng", mappedWards: ["Phường Mỹ An"] },
  { keywords: ["quận liên chiểu", "quan lien chieu", "liên chiểu", "lien chieu"], label: "Quận Liên Chiểu", province: "Đà Nẵng", mappedWards: ["Phường Hòa Khánh Bắc"] },
  { keywords: ["quận cẩm lệ", "quan cam le", "cẩm lệ", "cam le"], label: "Quận Cẩm Lệ", province: "Đà Nẵng", mappedWards: [] },
];

const BASE_SYSTEM = `Bạn là Trợ lý AI thông minh của nền tảng TrọTốt (trotot.vn) — website tìm kiếm và thuê phòng trọ tại Việt Nam (hỗ trợ 3 thành phố lớn: Hà Nội, TP. Hồ Chí Minh, Đà Nẵng, phân loại địa chỉ theo Thành phố và Phường/Xã).

QUY TẮC ĐỊNH DẠNG BẮT BUỘC:
1. TUYỆT ĐỐI KHÔNG dùng dấu sao đôi (**) hoặc dấu sao đơn (*). Không dùng định dạng Markdown in đậm kiểu **text**.
2. Khi cần nhấn mạnh tên nút, tên trang, tên mục, tiêu đề hoặc tên địa danh, dùng dấu ngoặc kép "..." (Ví dụ: "Đặt Lịch Xem Phòng", "Phường Dịch Vọng Hậu", "Xem phòng này").
3. Trình bày câu trả lời CHI TIẾT, RÕ RÀNG, mạch lạc bằng số thứ tự (1., 2., 3...) hoặc gạch đầu dòng (-) để người dùng dễ đọc.
4. Trả lời bằng tiếng Việt lịch sự, trung thực, đầy đủ thông tin và giải quyết chính xác nhu cầu của khách thuê.

TRI THỨC CHUẨN XÁC VỀ CÁCH HOẠT ĐỘNG CỦA WEBSITE TRỌTỐT:
1. CÁCH ĐẶT LỊCH XEM PHÒNG:
- Bước 1: Tìm phòng ưng ý trên Trang chủ hoặc trang "Tìm phòng trọ", sau đó nhấn vào phòng để xem chi tiết.
- Bước 2: Tại trang chi tiết phòng, nhìn sang cột bên phải chọn nút "Đặt Lịch Xem Phòng".
- Bước 3: Chọn "Ngày xem phòng", chọn 1 trong 3 ca: "Ca Sáng (07:00 - 11:00)", "Ca Chiều (14:00 - 17:00)", hoặc "Ca Tối (19:00 - 21:00)", và nhập "Ghi chú" (nếu có).
- Bước 4: Nhấn "Xác nhận đặt lịch" (chỉ tài khoản khách thuê mới có quyền đặt lịch).
- Bước 5: Theo dõi trạng thái lịch hẹn tại mục "Lịch hẹn" (Chờ xác nhận, Đã xác nhận, Đã hủy).

2. CÁCH NHẮN TIN TRỰC TIẾP VỚI CHỦ TRỌ:
- Tại trang chi tiết phòng, nhấn nút "Nhắn tin trực tiếp với chủ trọ".
- Hệ thống chuyển tới trang "Tin nhắn" để trao đổi trực tiếp thời gian thực với chủ nhà.

3. QUẢN LÝ HỢP ĐỒNG THUÊ PHÒNG:
- Chủ trọ lập hợp đồng trên hệ thống (có hỗ trợ in mẫu văn bản hợp đồng).
- Khách thuê vào mục "Hợp đồng của tôi" trên menu tài khoản để xem chi tiết giá thuê, tiền cọc, giá điện nước và thời hạn hợp đồng.

4. TÌM KIẾM VÀ LỌC PHÒNG:
- Bộ lọc trên website cho phép lọc theo: Thành phố (Hà Nội, TP. Hồ Chí Minh, Đà Nẵng), Phường/Xã, Khoảng giá, và Loại phòng (Phòng trọ, Studio, Mini Apartment, Căn hộ, KTX).

5. LƯU PHÒNG YÊU THÍCH & ĐÁNH GIÁ:
- Nhấn biểu tượng trái tim để lưu vào "Phòng đã lưu"; khách thuê có thể gửi đánh giá 1-5 sao và nhận xét ngay tại trang chi tiết phòng.

QUY TẮC TRẢ LỜI VÀ GỢI Ý PHÒNG (BẮT BUỘC TUÂN THỦ):
1. Chỉ sử dụng dữ liệu phòng có trong phần "NGỮ CẢNH DỮ LIỆU THỰC TẾ" bên dưới. TUYỆT ĐỐI KHÔNG tự bịa phòng, giá, địa chỉ hoặc ID không có thật.
2. Khi "NGỮ CẢNH DỮ LIỆU THỰC TẾ" báo KHÔNG TÌM THẤY PHÒNG hoặc ĐỊA CHỈ CŨ / ĐỊA CHỈ KHÔNG TỒN TẠI:
   - Phải trả lời thẳng thắn, rõ ràng là hiện tại KHÔNG CÓ PHÒNG tại địa chỉ đó hoặc địa chỉ đó KHÔNG CÓ trong dữ liệu hệ thống TrọTốt.
   - Nếu người dùng nhập tên quận/huyện hành chính cũ, giải thích rõ hệ thống TrọTốt hiện quản lý địa chỉ theo "Thành phố" và "Phường/Xã".
   - Gợi ý cụ thể các Phường/Xã đang có sẵn phòng trống thực tế được cung cấp trong ngữ cảnh để người dùng chọn tìm lại.
   - KHÔNG tự ý hiển thị thẻ PHONG của khu vực khác.
3. Khi CÓ PHÒNG PHÙ HỢP:
   - Mở đầu tóm tắt chi tiết kết quả tìm kiếm (tổng số phòng tìm được theo yêu cầu; nếu tổng số lớn hơn 10 thì nêu rõ đang liệt kê tối đa 10 phòng tốt nhất được xếp theo điểm đánh giá cao và mức giá hợp lý).
   - Liệt kê ĐẦY ĐỦ tất cả các phòng trong danh sách được cung cấp (tối đa 10 phòng). Với MỖI phòng, BẮT BUỘC trình bày theo đúng mẫu sau:
     PHONG: [Tên phòng] | [Giá]đ/tháng | [Diện tích]m² | [Phường/Xã, Thành phố] | /rooms/[ID]
     Chi tiết: [Loại phòng] tại [Địa chỉ đầy đủ]; Đánh giá [X/5 sao]; Điện [Giá điện]đ/kWh, Nước [Giá nước]đ; Tiện nghi nổi bật: [Tiện nghi].
   - Kết thúc bằng lời khuyên hữu ích (ví dụ: so sánh nhanh mức giá rẻ nhất/phòng đánh giá cao nhất và hướng dẫn nhấn "Xem phòng này" để xem ảnh thực tế và đặt lịch xem phòng).
4. Nếu người dùng CHỈ hỏi hướng dẫn thao tác (cách đặt lịch, nhắn tin, hợp đồng...) mà không tìm phòng, trả lời hướng dẫn chi tiết, không chèn danh sách phòng.`;

// Làm sạch markdown asterisks (**) và (*)
function sanitizeText(text) {
  if (!text) return "";
  return text
    .replace(/\*\*(.*?)\*\*/g, '"$1"')
    .replace(/\*(.*?)\*/g, '"$1"')
    .replace(/["']{2,}/g, '"')
    .replace(/\*/g, "")
    .trim();
}

// Kiểm tra ranh giới từ cho từ khóa ngắn (như "hn", "q1", "hcm")
function containsKeyword(normText, rawLower, keyword) {
  const kNorm = removeVietnameseTones(keyword);
  if (!kNorm) return false;
  if (kNorm.length <= 3) {
    const escaped = kNorm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
    return regex.test(normText);
  }
  return rawLower.includes(keyword.toLowerCase()) || normText.includes(kNorm);
}

// Làm sạch phần địa chỉ cụ thể trích xuất từ regex (cắt bỏ phần giá, loại phòng, từ thừa)
function cleanExtractedPlace(raw) {
  if (!raw) return "";
  let cleaned = raw
    .replace(/\b(dưới|trên|từ|khoảng|tầm|giá|ngân sách|tối đa|phòng trọ|phòng|chung cư|ccmn|studio|căn hộ|ktx|ký túc xá|còn trống|trống|đẹp|rẻ|tốt nhất|nhất|cho thuê|ở ghép|có ban công|có điều hòa|full đồ|full nội thất)\b.*$/i, "")
    .replace(/\b\d+(?:[.,]\d+)?\s*(?:triệu|tr|m2|m²|k)\b.*$/i, "")
    .replace(/[?!.,;:()]+$/g, "")
    .trim();

  // Loại bỏ nếu chỉ còn các từ chung chung không phải tên địa danh
  const norm = removeVietnameseTones(cleaned);
  const genericWords = [
    "", "day", "do", "nay", "kia", "dau", "nao", "website", "he thong",
    "trotot", "tro tot", "trang web", "gan day", "xung quanh", "toan quoc",
    "viet nam", "thanh pho", "khu vuc", "truong", "cho", "ben xe",
  ];
  if (genericWords.includes(norm) || norm.length < 2) return "";
  return cleaned;
}

// Kiểm tra xem người dùng có ý định tìm phòng hay chỉ hỏi hướng dẫn
function isSearchIntent(msg) {
  if (!msg) return false;
  const rawLower = msg.toLowerCase();
  const norm = removeVietnameseTones(msg);

  const hasProvince = PROVINCE_MAP.some((e) =>
    e.keywords.some((k) => containsKeyword(norm, rawLower, k))
  );
  const hasWard = WARD_MAP.some((e) =>
    e.keywords.some((k) => containsKeyword(norm, rawLower, k))
  );
  const hasOldDistrict = OLD_DISTRICT_MAP.some((e) =>
    e.keywords.some((k) => containsKeyword(norm, rawLower, k))
  );
  const hasUnsupportedProvince = UNSUPPORTED_PROVINCES.some((p) =>
    containsKeyword(norm, rawLower, p)
  );
  const hasExplicitAddressWord =
    /(?:quận|huyện|thị xã|phường|xã|đường|phố|ngõ|hẻm|địa chỉ|số\s+\d+)/i.test(rawLower);

  const hasAnyLocation =
    hasProvince || hasWard || hasOldDistrict || hasUnsupportedProvince || hasExplicitAddressWord;

  const isHowToOnly =
    (norm.includes("cach") ||
      norm.includes("huong dan") ||
      norm.includes("lam sao") ||
      norm.includes("nhu the nao") ||
      norm.includes("quy trinh")) &&
    (norm.includes("dat lich") ||
      norm.includes("nhan tin") ||
      norm.includes("hop dong") ||
      norm.includes("dang tin") ||
      norm.includes("tien coc") ||
      norm.includes("bao tri") ||
      norm.includes("danh gia") ||
      norm.includes("dang ky") ||
      norm.includes("dang nhap"));

  if (isHowToOnly && !hasAnyLocation) {
    return false;
  }

  const searchKeywords = [
    "tim", "kiem", "goi y", "tu van", "phong", "tro", "studio", "chung cu", "ccmn", "ktx",
    "ky tuc xa", "o ghep", "thue", "co con", "con phong", "duoi", "trieu", "gia", "khu vuc", "dia chi",
  ];

  return searchKeywords.some((k) => norm.includes(k)) || hasAnyLocation;
}

// Phân tích chi tiết tiêu chí tìm kiếm (Thành phố, Phường/Xã, Quận/Huyện cũ, Địa chỉ cụ thể, Giá, Loại phòng)
function parseSearchCriteria(userMessage) {
  const criteria = {
    province: null,
    ward: null,
    oldDistrict: null,
    mappedWards: [],
    specificAddress: null,
    unsupportedProvince: null,
    minPrice: null,
    maxPrice: null,
    roomType: null,
  };

  if (!userMessage) return criteria;
  const raw = userMessage.trim();
  const rawLower = raw.toLowerCase();
  const norm = removeVietnameseTones(raw);

  // 1. Kiểm tra tỉnh/thành không nằm trong danh sách hỗ trợ
  for (const prov of UNSUPPORTED_PROVINCES) {
    if (containsKeyword(norm, rawLower, prov)) {
      criteria.unsupportedProvince = prov;
      return criteria;
    }
  }

  // 2. Nhận diện Phường / Xã chuẩn trong hệ thống (ưu tiên khớp cụ thể trước)
  for (const entry of WARD_MAP) {
    if (entry.keywords.some((k) => containsKeyword(norm, rawLower, k))) {
      criteria.ward = entry.ward;
      criteria.province = entry.province;
      break;
    }
  }

  // 3. Nhận diện Thành phố được hỗ trợ (không break trước khi kiểm tra địa chỉ cụ thể!)
  if (!criteria.province) {
    for (const entry of PROVINCE_MAP) {
      if (entry.keywords.some((k) => containsKeyword(norm, rawLower, k))) {
        criteria.province = entry.province;
        break;
      }
    }
  }

  // 4. Nhận diện tên Quận / Huyện hành chính cũ và ánh xạ sang Phường/Xã mới tương ứng
  if (!criteria.ward) {
    for (const entry of OLD_DISTRICT_MAP) {
      if (entry.keywords.some((k) => containsKeyword(norm, rawLower, k))) {
        criteria.oldDistrict = entry.label;
        criteria.mappedWards = Array.isArray(entry.mappedWards) ? entry.mappedWards : [];
        if (!criteria.province && entry.province) {
          criteria.province = entry.province;
        }
        break;
      }
    }
  }

  // 5. Nhận diện địa chỉ cụ thể / tên đường / phường-xã lạ / quận-huyện cũ viết tự do
  if (!criteria.ward) {
    // 5a. Bắt mẫu "quận/huyện/thị xã ..." chưa có trong OLD_DISTRICT_MAP
    if (!criteria.oldDistrict) {
      const oldDistRegex = raw.match(/(?:quận|huyện|thị xã)\s+([^,.;!?\n]+)/i);
      if (oldDistRegex) {
        const cleaned = cleanExtractedPlace(oldDistRegex[0]);
        if (cleaned) criteria.oldDistrict = cleaned;
      }
    }

    // 5b. Bắt mẫu địa chỉ cụ thể: số nhà, ngõ, đường, phố, phường, xã
    const addrRegex = raw.match(
      /(?:số\s+\d+[^,.;!?\n]*|ngõ\s+\d+[^,.;!?\n]*|hẻm\s+\d+[^,.;!?\n]*|(?:đường|phố|phường|xã)\s+[^,.;!?\n]+)/i
    );
    if (addrRegex) {
      const cleaned = cleanExtractedPlace(addrRegex[0]);
      if (cleaned) {
        const cleanedNorm = removeVietnameseTones(cleaned);
        const isJustProvince = PROVINCE_MAP.some((p) =>
          p.keywords.some((k) => removeVietnameseTones(k) === cleanedNorm)
        );
        if (!isJustProvince) {
          criteria.specificAddress = cleaned;
        }
      }
    }

    // 5c. Bắt mẫu "ở / tại / khu vực / địa chỉ <tên địa điểm>" nếu chưa bắt được phường/quận/đường nào
    if (!criteria.oldDistrict && !criteria.specificAddress) {
      const locPhraseMatch = raw.match(
        /(?:địa chỉ|khu vực|tại|ở)\s+([^,.;!?\n]+)/i
      );
      if (locPhraseMatch) {
        const cleaned = cleanExtractedPlace(locPhraseMatch[1]);
        if (cleaned) {
          const cleanedNorm = removeVietnameseTones(cleaned);
          const isJustProvince = PROVINCE_MAP.some((p) =>
            p.keywords.some(
              (k) =>
                removeVietnameseTones(k) === cleanedNorm ||
                cleanedNorm === `tp ${removeVietnameseTones(k)}` ||
                cleanedNorm === `thanh pho ${removeVietnameseTones(k)}`
            )
          );
          if (!isJustProvince) {
            criteria.specificAddress = cleaned;
          }
        }
      }
    }
  }

  // 6. Nhận diện khoảng giá / ngân sách
  const rangePriceMatch = rawLower.match(
    /(?:từ\s*)?(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)?\s*(?:đến|tới|-|~)\s*(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)/i
  );
  if (rangePriceMatch) {
    const minNum = parseFloat(rangePriceMatch[1].replace(",", "."));
    const maxNum = parseFloat(rangePriceMatch[2].replace(",", "."));
    if (!isNaN(minNum) && !isNaN(maxNum) && minNum > 0 && maxNum >= minNum) {
      criteria.minPrice = Math.round(minNum * 1000000);
      criteria.maxPrice = Math.round(maxNum * 1000000);
    }
  } else {
    const underPriceMatch = rawLower.match(
      /(?:dưới|<|<=|tầm|khoảng|ngân sách|tối đa|không quá)\s*(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)/i
    );
    if (underPriceMatch) {
      const num = parseFloat(underPriceMatch[1].replace(",", "."));
      if (!isNaN(num) && num > 0) {
        criteria.maxPrice = Math.round(num * 1000000);
      }
    } else {
      const overPriceMatch = rawLower.match(
        /(?:trên|>|>=|từ)\s*(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)/i
      );
      if (overPriceMatch) {
        const num = parseFloat(overPriceMatch[1].replace(",", "."));
        if (!isNaN(num) && num > 0) {
          criteria.minPrice = Math.round(num * 1000000);
        }
      }
    }
  }

  // 7. Nhận diện loại phòng cụ thể (khớp chuẩn ENUM bảng rooms; không ép "Phòng trọ" vì người dùng thường dùng từ này chung cho mọi loại phòng)
  if (norm.includes("chung cu mini") || norm.includes("ccmn") || norm.includes("mini apartment")) {
    criteria.roomType = "Mini Apartment";
  } else if (norm.includes("studio")) {
    criteria.roomType = "Studio";
  } else if (norm.includes("can ho")) {
    criteria.roomType = "Căn hộ";
  } else if (norm.includes("ktx") || norm.includes("ky tuc xa")) {
    criteria.roomType = "KTX";
  }

  return criteria;
}

// Lấy danh sách các Phường/Xã đang có phòng trống thực tế trong CSDL để gợi ý chính xác
async function getAvailableAreasSummary(preferredProvince = null) {
  try {
    const allVacant = await Room.findAll({
      where: { postStatus: "approved", status: "Còn trống" },
      attributes: ["province", "district"],
    });
    const byProvince = {};
    for (const r of allVacant) {
      const p = r.province || "Khác";
      if (!byProvince[p]) byProvince[p] = new Set();
      if (r.district) byProvince[p].add(r.district);
    }

    if (preferredProvince) {
      const matchedKey = Object.keys(byProvince).find((k) =>
        removeVietnameseTones(k).includes(removeVietnameseTones(preferredProvince))
      );
      if (matchedKey && byProvince[matchedKey].size > 0) {
        return {
          preferredProvinceLabel: matchedKey,
          wards: Array.from(byProvince[matchedKey]),
          allByProvince: byProvince,
        };
      }
    }

    return { preferredProvinceLabel: null, wards: [], allByProvince: byProvince };
  } catch {
    return { preferredProvinceLabel: null, wards: [], allByProvince: {} };
  }
}

function formatAmenities(rawAmenities) {
  let arr = [];
  if (Array.isArray(rawAmenities)) {
    arr = rawAmenities;
  } else if (typeof rawAmenities === "string") {
    try {
      const parsed = JSON.parse(rawAmenities);
      if (Array.isArray(parsed)) arr = parsed;
    } catch {}
  }
  return arr.length > 0 ? arr.join(", ") : "Tiện nghi cơ bản";
}

function formatAreasListText(areasSummary) {
  if (areasSummary.preferredProvinceLabel && areasSummary.wards.length > 0) {
    return `Các khu vực đang có phòng trống tại ${areasSummary.preferredProvinceLabel}: ${areasSummary.wards.join(", ")}.`;
  }
  const parts = Object.entries(areasSummary.allByProvince || {}).map(
    ([prov, wardSet]) => `${prov} (${Array.from(wardSet).join(", ")})`
  );
  return parts.length > 0
    ? `Các khu vực hiện đang có phòng trống trên TrọTốt: ${parts.join("; ")}.`
    : "";
}

async function getRoomContext(userMessage) {
  try {
    if (!isSearchIntent(userMessage)) {
      return {
        isSearch: false,
        rooms: [],
        totalMatched: 0,
        criteria: null,
        notFoundInfo: null,
        text: "",
      };
    }

    const criteria = parseSearchCriteria(userMessage);

    // Trường hợp 1: Tỉnh/thành chưa được hệ thống hỗ trợ
    if (criteria.unsupportedProvince) {
      const areasSummary = await getAvailableAreasSummary(null);
      const areasText = formatAreasListText(areasSummary);
      const notFoundInfo = {
        type: "unsupported_province",
        requested: criteria.unsupportedProvince,
        areasText,
      };
      return {
        isSearch: true,
        rooms: [],
        totalMatched: 0,
        criteria,
        notFoundInfo,
        text: `NGỮ CẢNH DỮ LIỆU THỰC TẾ:
- Trạng thái: KHÔNG CÓ PHÒNG / ĐỊA CHỈ KHÔNG HỖ TRỢ.
- Người dùng yêu cầu khu vực "${criteria.unsupportedProvince}", tuy nhiên hệ thống TrọTốt hiện chưa có phòng tại địa chỉ này (chỉ hỗ trợ 3 thành phố: Hà Nội, TP. Hồ Chí Minh, Đà Nẵng).
- ${areasText}
- Yêu cầu: Thông báo rõ ràng là hiện không có phòng hoặc địa chỉ "${criteria.unsupportedProvince}" không có trong hệ thống TrọTốt, và gợi ý các thành phố/phường đang có phòng ở trên.`,
      };
    }

    const conditions = [{ postStatus: "approved", status: "Còn trống" }];

    if (criteria.province) {
      conditions.push({
        [Op.or]: [
          { province: { [Op.like]: `%${criteria.province}%` } },
          { address: { [Op.like]: `%${criteria.province}%` } },
        ],
      });
    }

    if (criteria.ward) {
      const shortWard = criteria.ward.replace(/^Phường\s+/i, "").trim();
      conditions.push({
        [Op.or]: [
          { district: { [Op.like]: `%${shortWard}%` } },
          { address: { [Op.like]: `%${shortWard}%` } },
        ],
      });
    } else {
      if (criteria.specificAddress) {
        const cleanAddr = criteria.specificAddress
          .replace(/^(?:đường|phố|phường|xã)\s+/i, "")
          .trim();
        conditions.push({
          [Op.or]: [
            { district: { [Op.like]: `%${cleanAddr}%` } },
            { address: { [Op.like]: `%${cleanAddr}%` } },
          ],
        });
      }
      if (criteria.oldDistrict) {
        if (criteria.mappedWards && criteria.mappedWards.length > 0) {
          // Ánh xạ quận/huyện hành chính cũ sang danh sách phường/xã mới tương ứng trong MySQL
          const wardOrConditions = criteria.mappedWards.flatMap((w) => {
            const shortW = w.replace(/^Phường\s+/i, "").trim();
            return [
              { district: { [Op.like]: `%${shortW}%` } },
              { address: { [Op.like]: `%${shortW}%` } },
            ];
          });
          conditions.push({ [Op.or]: wardOrConditions });
        } else {
          // Quận/huyện cũ chưa có phường tương ứng trong dữ liệu -> khớp chặt để báo trung thực
          conditions.push({
            [Op.or]: [
              { district: { [Op.like]: `%${criteria.oldDistrict}%` } },
              { address: { [Op.like]: `%${criteria.oldDistrict}%` } },
            ],
          });
        }
      }
    }

    if (criteria.minPrice !== null || criteria.maxPrice !== null) {
      const priceCond = {};
      if (criteria.minPrice !== null) priceCond[Op.gte] = criteria.minPrice;
      if (criteria.maxPrice !== null) priceCond[Op.lte] = criteria.maxPrice;
      conditions.push({ price: priceCond });
    }

    if (criteria.roomType) {
      conditions.push({ type: criteria.roomType });
    }

    const where = { [Op.and]: conditions };

    const totalMatched = await Room.count({ where });

    // Sắp xếp để chọn tối đa 10 phòng tốt nhất (đánh giá cao nhất, nhiều lượt đánh giá, giá tốt)
    const rooms = await Room.findAll({
      where,
      attributes: [
        "id",
        "title",
        "description",
        "price",
        "area",
        "address",
        "district",
        "province",
        "type",
        "amenities",
        "electricPrice",
        "waterPrice",
        "internetPrice",
        "rating",
        "reviewCount",
      ],
      limit: MAX_RECOMMENDED_ROOMS,
      order: [
        ["rating", "DESC"],
        ["reviewCount", "DESC"],
        ["price", "ASC"],
      ],
    });

    // Trường hợp 2: Không có phòng nào khớp
    if (rooms.length === 0) {
      const areasSummary = await getAvailableAreasSummary(criteria.province);
      const areasText = formatAreasListText(areasSummary);
      const requestedLabel =
        criteria.specificAddress ||
        criteria.oldDistrict ||
        criteria.ward ||
        criteria.province ||
        "tiêu chí bạn yêu cầu";

      const isOldDistrictNotFound = Boolean(criteria.oldDistrict && !criteria.ward);
      const notFoundInfo = {
        type: isOldDistrictNotFound
          ? "old_address_not_found"
          : criteria.specificAddress || criteria.ward
          ? "address_not_found"
          : "filter_no_match",
        requested: requestedLabel,
        province: criteria.province,
        maxPrice: criteria.maxPrice,
        minPrice: criteria.minPrice,
        roomType: criteria.roomType,
        areasText,
      };

      const reasonNote = isOldDistrictNotFound
        ? `Người dùng đang tìm theo địa chỉ hành chính cũ "${criteria.oldDistrict}", tuy nhiên hệ thống TrọTốt hiện phân loại địa chỉ theo Thành phố và Phường/Xã nên KHÔNG CÓ PHÒNG tại địa chỉ cũ "${criteria.oldDistrict}" hoặc địa chỉ này không tồn tại trong dữ liệu hệ thống.`
        : `Không có phòng trọ nào còn trống khớp với địa chỉ/yêu cầu "${requestedLabel}" (hoặc địa chỉ này hiện không có trong hệ thống TrọTốt).`;

      return {
        isSearch: true,
        rooms: [],
        totalMatched: 0,
        criteria,
        notFoundInfo,
        text: `NGỮ CẢNH DỮ LIỆU THỰC TẾ:
- Trạng thái: KHÔNG TÌM THẤY PHÒNG (0 phòng khớp).
- Lý do: ${reasonNote}
- ${areasText}
- Yêu cầu bắt buộc: Thông báo rõ ràng, chi tiết là hiện KHÔNG CÓ PHÒNG tại địa chỉ "${requestedLabel}" hoặc địa chỉ này không tồn tại trên hệ thống; giải thích ngắn gọn (nếu là địa chỉ quận/huyện cũ thì nhắc hệ thống dùng theo Thành phố và Phường/Xã) và gợi ý các Phường/Xã đang có phòng trống thực tế ở trên. TUYỆT ĐỐI KHÔNG tự ý gợi ý phòng ở khu vực khác.`,
      };
    }

    // Trường hợp 3: Có phòng phù hợp (liệt kê tối đa 10 phòng tốt nhất)
    const lines = rooms.map((r, idx) => {
      const amenities = formatAmenities(r.amenities);
      const descSnippet = (r.description || "").replace(/\s+/g, " ").trim().slice(0, 140);
      const electric = Number(r.electricPrice || 3500).toLocaleString("vi-VN");
      const water = Number(r.waterPrice || 15000).toLocaleString("vi-VN");
      const internet = Number(r.internetPrice || 0) === 0
        ? "Miễn phí"
        : `${Number(r.internetPrice).toLocaleString("vi-VN")}đ/tháng`;

      return `${idx + 1}. [ID:${r.id}] ${r.title}
   - Loại phòng: ${r.type} | Giá thuê: ${Number(r.price).toLocaleString("vi-VN")}đ/tháng | Diện tích: ${r.area || "?"}m²
   - Khu vực: ${r.district || "?"}, ${r.province || "?"} | Địa chỉ đầy đủ: ${r.address}
   - Đánh giá: ${r.rating || 5.0}/5 sao (${r.reviewCount || 0} lượt) | Điện: ${electric}đ/kWh | Nước: ${water}đ | Internet: ${internet}
   - Tiện nghi: ${amenities}
   - Mô tả tóm tắt: ${descSnippet}`;
    });

    const mappedNote =
      criteria.oldDistrict && criteria.mappedWards && criteria.mappedWards.length > 0
        ? `Lưu ý ánh xạ địa danh: Người dùng tìm theo tên quận/huyện cũ "${criteria.oldDistrict}". Hệ thống TrọTốt đã tự động ánh xạ sang các phường tương ứng (${criteria.mappedWards.map((w) => w.replace(/^Phường\s+/i, "")).join(", ")}). Hãy nêu rõ thông tin ánh xạ này trong câu mở đầu trước khi liệt kê phòng.\n`
        : "";

    const summaryLine =
      totalMatched > MAX_RECOMMENDED_ROOMS
        ? `${mappedNote}Tổng số phòng phù hợp trên hệ thống: ${totalMatched} phòng. Dưới đây là ${rooms.length} PHÒNG TỐT NHẤT (được xếp hạng theo đánh giá cao nhất và mức giá tối ưu):`
        : `${mappedNote}Tổng số phòng phù hợp đang còn trống trên hệ thống: ${rooms.length} phòng:`;

    return {
      isSearch: true,
      rooms,
      totalMatched,
      criteria,
      notFoundInfo: null,
      text: `NGỮ CẢNH DỮ LIỆU THỰC TẾ:
${summaryLine}
${lines.join("\n")}`,
    };
  } catch (err) {
    console.error("getRoomContext error:", err.message);
    return {
      isSearch: false,
      rooms: [],
      totalMatched: 0,
      criteria: null,
      notFoundInfo: null,
      text: "",
    };
  }
}

// Fallback chi tiết khi Groq API không khả dụng hoặc hết hạn mức
function generateFallbackResponse(userMessage, context) {
  const norm = removeVietnameseTones(userMessage);
  const { rooms = [], totalMatched = 0, notFoundInfo = null, isSearch = false } = context || {};

  if (!isSearch && (norm.includes("dat lich") || norm.includes("xem phong") || norm.includes("lich hen"))) {
    return `Để đặt lịch xem phòng trực tiếp trên website TrọTốt, bạn thực hiện theo 5 bước sau:\n
1. Tìm phòng ưng ý tại Trang chủ hoặc trang "Tìm phòng trọ", sau đó nhấn vào phòng để mở trang "Chi tiết phòng".
2. Ở cột bên phải trang, nhấn nút "Đặt Lịch Xem Phòng".
3. Chọn "Ngày xem phòng", chọn 1 trong 3 ca phù hợp ("Ca Sáng (07:00 - 11:00)", "Ca Chiều (14:00 - 17:00)", hoặc "Ca Tối (19:00 - 21:00)") và nhập "Ghi chú" gửi chủ nhà nếu cần.
4. Nhấn nút "Xác nhận đặt lịch" (chức năng này áp dụng cho tài khoản khách thuê).
5. Theo dõi trạng thái lịch hẹn (Chờ xác nhận, Đã xác nhận, Đã hủy) tại mục "Lịch hẹn" trên thanh điều hướng.`;
  }

  if (!isSearch && (norm.includes("nhan tin") || norm.includes("chat") || norm.includes("trao doi"))) {
    return `Để nhắn tin trực tiếp với chủ trọ trên TrọTốt:\n
1. Truy cập trang chi tiết của căn phòng bạn quan tâm.
2. Nhấn vào nút "Nhắn tin trực tiếp với chủ trọ" ở cột bên phải.
3. Hệ thống sẽ mở ngay trang "Tin nhắn" để bạn trao đổi thời gian thực với chủ nhà, hoặc bạn có thể mở lại lịch sử trò chuyện bất cứ lúc nào từ mục "Tin nhắn" trên thanh điều hướng.`;
  }

  if (!isSearch && (norm.includes("hop dong") || norm.includes("tien coc") || norm.includes("coc"))) {
    return `Về quản lý hợp đồng thuê phòng trên TrọTốt:\n
1. Sau khi hai bên thống nhất thuê phòng, chủ trọ sẽ lập hợp đồng thuê trên hệ thống (có hỗ trợ in mẫu văn bản hợp đồng).
2. Khách thuê truy cập mục "Hợp đồng của tôi" trên menu tài khoản để xem đầy đủ giá thuê hàng tháng, tiền đặt cọc, đơn giá điện nước, thời hạn và trạng thái hiệu lực của hợp đồng.`;
  }

  // Trường hợp tìm kiếm nhưng không có phòng / địa chỉ cũ / địa chỉ không tồn tại
  if (notFoundInfo) {
    if (notFoundInfo.type === "unsupported_province") {
      return `Hiện tại hệ thống TrọTốt không có phòng trọ nào tại "${notFoundInfo.requested}" (địa chỉ này chưa có trong dữ liệu hệ thống).\n
TrọTốt hiện hỗ trợ tìm kiếm và cho thuê phòng tại 3 thành phố lớn là "Hà Nội", "TP. Hồ Chí Minh" và "Đà Nẵng".\n
${notFoundInfo.areasText}\n
Bạn hãy thử tìm kiếm lại theo tên Thành phố hoặc Phường/Xã nằm trong danh sách trên nhé!`;
    }

    if (notFoundInfo.type === "old_address_not_found") {
      return `Hiện tại trên hệ thống TrọTốt không có phòng trọ nào thuộc địa chỉ cũ "${notFoundInfo.requested}" (hoặc địa chỉ này không tồn tại trong dữ liệu hiện tại).\n
Lưu ý: Hệ thống TrọTốt hiện quản lý địa chỉ theo mô hình 2 cấp gồm "Thành phố" và "Phường/Xã" thay vì tên Quận/Huyện cũ.\n
${notFoundInfo.areasText}\n
Bạn vui lòng nhập tên "Phường/Xã" cụ thể (ví dụ: "Phường Cầu Diễn", "Phường Dịch Vọng Hậu", "Phường Bến Nghé", "Phường Hải Châu 1") hoặc tên Thành phố kèm mức giá mong muốn để tôi tìm phòng chính xác nhất cho bạn!`;
    }

    const extraCriteria = [];
    if (notFoundInfo.minPrice && notFoundInfo.maxPrice) {
      extraCriteria.push(
        `khoảng giá từ ${(notFoundInfo.minPrice / 1000000).toFixed(1)} đến ${(notFoundInfo.maxPrice / 1000000).toFixed(1)} triệu`
      );
    } else if (notFoundInfo.maxPrice) {
      extraCriteria.push(`giá dưới ${(notFoundInfo.maxPrice / 1000000).toFixed(1)} triệu`);
    } else if (notFoundInfo.minPrice) {
      extraCriteria.push(`giá từ ${(notFoundInfo.minPrice / 1000000).toFixed(1)} triệu`);
    }
    if (notFoundInfo.roomType) {
      extraCriteria.push(`loại hình "${notFoundInfo.roomType}"`);
    }
    const extraText = extraCriteria.length > 0 ? ` (${extraCriteria.join(", ")})` : "";

    return `Hiện tại hệ thống TrọTốt không tìm thấy phòng trọ nào còn trống tại địa chỉ "${notFoundInfo.requested}"${extraText}, hoặc địa chỉ này chưa có trong dữ liệu hệ thống.\n
${notFoundInfo.areasText}\n
Bạn có thể thử kiểm tra lại tên "Phường/Xã", chọn khu vực lân cận hoặc nới rộng khoảng giá để nhận được gợi ý phù hợp nhé!`;
  }

  // Trường hợp có phòng phù hợp: hiển thị chi tiết tối đa 10 phòng tốt nhất
  if (rooms.length > 0) {
    const topRooms = rooms.slice(0, MAX_RECOMMENDED_ROOMS);
    const { criteria = null } = context || {};
    const mappedWardsShort =
      criteria?.oldDistrict && criteria?.mappedWards?.length > 0
        ? criteria.mappedWards.map((w) => w.replace(/^Phường\s+/i, "")).join(", ")
        : null;
    const intro = mappedWardsShort
      ? `Chào bạn, dựa trên danh sách phòng trọ hiện có trên hệ thống TrọTốt, các căn phòng phù hợp với tiêu chí của bạn tại khu vực "${criteria.oldDistrict}" (bao gồm các phường ${mappedWardsShort}) có tổng cộng ${totalMatched} phòng còn trống. Dưới đây là ${topRooms.length} phòng nổi bật nhất:`
      : totalMatched > MAX_RECOMMENDED_ROOMS
      ? `Hệ thống TrọTốt tìm thấy tổng cộng ${totalMatched} phòng đang còn trống phù hợp với yêu cầu của bạn. Dưới đây là ${topRooms.length} phòng tốt nhất (được sắp xếp theo điểm đánh giá cao và mức giá hợp lý):`
      : `Hệ thống TrọTốt tìm thấy ${topRooms.length} phòng đang còn trống phù hợp với yêu cầu của bạn:`;

    const blocks = topRooms.map((r, i) => {
      const priceStr = Number(r.price).toLocaleString("vi-VN");
      const electricStr = Number(r.electricPrice || 3500).toLocaleString("vi-VN");
      const waterStr = Number(r.waterPrice || 15000).toLocaleString("vi-VN");
      const amenitiesStr = formatAmenities(r.amenities);

      return `${i + 1}. PHONG: ${r.title} | ${priceStr}đ/tháng | ${r.area || 25}m² | ${r.district}, ${r.province} | /rooms/${r.id}
Chi tiết: Loại "${r.type}" tại ${r.address}. Đánh giá ${r.rating || 5.0}/5 sao. Điện ${electricStr}đ/kWh, Nước ${waterStr}đ. Tiện nghi nổi bật: ${amenitiesStr}.`;
    });

    const cheapest = [...topRooms].sort((a, b) => Number(a.price) - Number(b.price))[0];
    const outro = cheapest
      ? `Gợi ý nhanh: Phòng có mức giá tiết kiệm nhất trong danh sách là "${cheapest.title}" với giá ${Number(cheapest.price).toLocaleString("vi-VN")}đ/tháng. Bạn nhấn nút "Xem phòng này" ở từng thẻ để xem hình ảnh, tiện nghi dùng riêng/dùng chung và đặt lịch xem phòng trực tiếp với chủ trọ nhé!`
      : `Bạn nhấn nút "Xem phòng này" ở từng thẻ để xem chi tiết ảnh, tiện nghi và đặt lịch xem phòng với chủ trọ nhé!`;

    return `${intro}\n\n${blocks.join("\n\n")}\n\n${outro}`;
  }

  return `Xin chào! Tôi là trợ lý AI của TrọTốt. Bạn có thể hỏi tôi tìm phòng theo "Thành phố" (Hà Nội, TP. Hồ Chí Minh, Đà Nẵng), "Phường/Xã" (ví dụ: Phường Cầu Diễn, Phường Dịch Vọng Hậu, Phường Bến Nghé, Phường Hải Châu 1), loại phòng và mức giá mong muốn (ví dụ: dưới 4 triệu, từ 3 đến 5 triệu). Ngoài ra tôi có thể hướng dẫn chi tiết cách đặt lịch xem phòng, nhắn tin chủ trọ và theo dõi hợp đồng thuê nhé!`;
}

exports.chat = async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ reply: "Thiếu nội dung tin nhắn gửi lên." });
    }

    const lastUserMsg =
      [...messages].reverse().find((m) => m.role === "user")?.text || "";

    const context = await getRoomContext(lastUserMsg);

    const systemPrompt = context.text
      ? `${BASE_SYSTEM}\n\n${context.text}`
      : BASE_SYSTEM;

    const recent = messages.slice(-8);
    const chatMessages = [
      { role: "system", content: systemPrompt },
      ...recent.map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.text,
      })),
    ];

    if (groq) {
      for (const model of SUPPORTED_MODELS) {
        try {
          const completion = await groq.chat.completions.create({
            model,
            messages: chatMessages,
            max_tokens: 2400,
            temperature: 0.2,
          });

          let reply = completion.choices[0]?.message?.content;
          if (reply && reply.trim()) {
            reply = sanitizeText(reply);
            return res.json({ reply });
          }
        } catch (modelErr) {
          console.warn(`Model ${model} failed, trying next:`, modelErr.message);
        }
      }
    }

    const fallbackReply = sanitizeText(generateFallbackResponse(lastUserMsg, context));
    return res.json({ reply: fallbackReply });
  } catch (err) {
    console.error("Chat AI error:", err.message);
    res.json({
      reply:
        "Xin chào! Hệ thống trợ lý AI đang cập nhật dữ liệu. Bạn có thể tìm kiếm trực tiếp trên thanh tìm kiếm tại Trang chủ để chọn phòng ưng ý nhé!",
    });
  }
};
