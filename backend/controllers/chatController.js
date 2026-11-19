const Groq = require("groq-sdk");
const { Room } = require("../models/index");
const { Op } = require("sequelize");

let groq = null;
if (process.env.GROQ_API_KEY) {
  try {
    groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  } catch (err) {
    console.error("Groq initialization error:", err.message);
  }
}

const SUPPORTED_MODELS = [
  "qwen/qwen3.8-27b",
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
];

// Hàm loại bỏ dấu tiếng Việt để tìm kiếm không dấu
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

// Bảng tra cứu địa danh (cả có dấu, không dấu, viết tắt)
const LOCATION_MAP = [
  // Tỉnh / Thành phố
  { keywords: ["hà nội", "ha noi", "hanoi", "hn"], province: "Hà Nội" },
  { keywords: ["hồ chí minh", "ho chi minh", "tp.hcm", "tphcm", "tp hcm", "sài gòn", "sai gon", "hcm", "sg"], province: "Hồ Chí Minh" },
  { keywords: ["đà nẵng", "da nang", "danang", "đn", "dn"], province: "Đà Nẵng" },

  // Quận Huyện Hà Nội
  { keywords: ["cầu giấy", "cau giay"], district: "Cầu Giấy", province: "Hà Nội" },
  { keywords: ["đống đa", "dong da"], district: "Đống Đa", province: "Hà Nội" },
  { keywords: ["thanh xuân", "thanh xuan"], district: "Thanh Xuân", province: "Hà Nội" },
  { keywords: ["nam từ liêm", "nam tu liem"], district: "Nam Từ Liêm", province: "Hà Nội" },
  { keywords: ["bắc từ liêm", "bac tu liem"], district: "Bắc Từ Liêm", province: "Hà Nội" },
  { keywords: ["hai bà trưng", "hai ba trung"], district: "Hai Bà Trưng", province: "Hà Nội" },
  { keywords: ["ba đình", "ba dinh"], district: "Ba Đình", province: "Hà Nội" },
  { keywords: ["hà đông", "ha dong"], district: "Hà Đông", province: "Hà Nội" },
  { keywords: ["hoàng mai", "hoang mai"], district: "Hoàng Mai", province: "Hà Nội" },
  { keywords: ["tây hồ", "tay ho"], district: "Tây Hồ", province: "Hà Nội" },
  { keywords: ["long biên", "long bien"], district: "Long Biên", province: "Hà Nội" },

  // Quận Huyện TP HCM
  { keywords: ["bình thạnh", "binh thanh"], district: "Bình Thạnh", province: "Hồ Chí Minh" },
  { keywords: ["gò vấp", "go vap"], district: "Gò Vấp", province: "Hồ Chí Minh" },
  { keywords: ["tân bình", "tan binh"], district: "Tân Bình", province: "Hồ Chí Minh" },
  { keywords: ["tân phú", "tan phu"], district: "Tân Phú", province: "Hồ Chí Minh" },
  { keywords: ["phú nhuận", "phu nhuan"], district: "Phú Nhuận", province: "Hồ Chí Minh" },
  { keywords: ["thủ đức", "thu duc"], district: "Thủ Đức", province: "Hồ Chí Minh" },
  { keywords: ["quận 10", "quan 10", "q10"], district: "Quận 10", province: "Hồ Chí Minh" },
  { keywords: ["quận 1", "quan 1", "q1"], district: "Quận 1", province: "Hồ Chí Minh" },
  { keywords: ["quận 3", "quan 3", "q3"], district: "Quận 3", province: "Hồ Chí Minh" },
  { keywords: ["quận 7", "quan 7", "q7"], district: "Quận 7", province: "Hồ Chí Minh" },
  { keywords: ["quận 5", "quan 5", "q5"], district: "Quận 5", province: "Hồ Chí Minh" },
  { keywords: ["bình tân", "binh tan"], district: "Bình Tân", province: "Hồ Chí Minh" },

  // Quận Huyện Đà Nẵng
  { keywords: ["sơn trà", "son tra"], district: "Sơn Trà", province: "Đà Nẵng" },
  { keywords: ["hải châu", "hai chau"], district: "Hải Châu", province: "Đà Nẵng" },
  { keywords: ["thanh khê", "thanh khe"], district: "Thanh Khê", province: "Đà Nẵng" },
  { keywords: ["ngũ hành sơn", "ngu hanh son"], district: "Ngũ Hành Sơn", province: "Đà Nẵng" },
  { keywords: ["liên chiểu", "lien chieu"], district: "Liên Chiểu", province: "Đà Nẵng" },
];

const BASE_SYSTEM = `Bạn là Trợ lý AI thông minh của nền tảng TrọTốt (trotot.vn) — website tìm kiếm và thuê phòng trọ hàng đầu tại Việt Nam (hỗ trợ 3 thành phố lớn: Hà Nội, TP. Hồ Chí Minh, Đà Nẵng).

QUY TẮC ĐỊNH DẠNG BẮT BUỘC (CỰC KỲ QUAN TRỌNG):
1. TUYỆT ĐỐI KHÔNG dùng dấu sao đôi (**) hoặc dấu sao đơn (*). Không dùng định dạng Markdown in đậm kiểu **text**.
2. Khi muốn nhấn mạnh tên nút, tên trang, tên mục, tiêu đề hoặc thuật ngữ, BẮT BUỘC dùng dấu ngoặc kép "..." (Ví dụ: "Đặt Lịch Xem Phòng", "Lịch hẹn của tôi", "Nhắn tin cho chủ trọ", "Hợp đồng của tôi").
3. Trình bày các bước rõ ràng bằng số thứ tự (Bước 1, Bước 2, Bước 3...) hoặc gạch đầu dòng (-) ngắn gọn, dễ nhìn.
4. Trả lời bằng tiếng Việt lịch sự, thân thiện, súc tích và giải quyết chính xác nhu cầu của khách thuê.

TRI THỨC CHUẨN XÁC VỀ CÁCH HOẠT ĐỘNG CỦA WEBSITE TRỌTỐT:

1. CÁCH ĐẶT LỊCH XEM PHÒNG (BOOKING):
Khi người dùng hỏi về cách đặt lịch hẹn xem phòng, hãy hướng dẫn đúng 100% theo các bước trên website:
- Bước 1: Tìm phòng ưng ý trên Trang chủ hoặc trang "Tìm phòng trọ", sau đó nhấn vào phòng để xem chi tiết.
- Bước 2: Tại trang chi tiết phòng, nhìn sang cột bên phải sẽ thấy khối "Đặt Lịch Xem Phòng".
- Bước 3: Chọn "Ngày xem phòng", chọn 1 trong 3 ca xem phòng phù hợp: "Ca Sáng (07:00 - 11:00)", "Ca Chiều (14:00 - 17:00)", hoặc "Ca Tối (19:00 - 21:00)", và nhập thêm "Ghi chú" (nếu có lời nhắn gửi chủ nhà).
- Bước 4: Nhấn nút "Xác nhận đặt lịch" để gửi yêu cầu đến chủ trọ (lưu ý: Chỉ tài khoản khách thuê mới có quyền đặt lịch xem phòng).
- Bước 5: Theo dõi trạng thái lịch hẹn bằng cách bấm vào menu "Lịch hẹn" trên thanh điều hướng (các trạng thái gồm: Chờ xác nhận, Đã xác nhận, Đã hủy).

2. CÁCH NHẮN TIN TRỰC TIẾP VỚI CHỦ TRỌ (MESSAGING):
- Tại trang chi tiết của bất kỳ căn phòng nào, nhấn nút "Nhắn tin cho chủ trọ" ở khung thông tin chủ nhà.
- Hệ thống sẽ chuyển ngay tới trang "Tin nhắn" để trao đổi trực tiếp thời gian thực, có sẵn các câu hỏi gợi ý nhanh tiện lợi.
- Bạn cũng có thể mở danh sách các cuộc trò chuyện bất cứ lúc nào qua biểu tượng "Tin nhắn" trên thanh điều hướng Navbar.

3. QUẢN LÝ HỢP ĐỒNG THUÊ ĐIỆN TỬ (CONTRACTS):
- Sau khi đồng ý thuê phòng, chủ trọ sẽ tạo hợp đồng điện tử trên hệ thống.
- Khách thuê truy cập mục "Hợp đồng của tôi" trên menu tài khoản để kiểm tra các thông tin: tiền thuê hàng tháng, tiền đặt cọc, đơn giá điện, đơn giá nước, thời hạn hợp đồng nếu cần.

4. TÌM KIẾM VÀ LỌC PHÒNG:
- Sử dụng bộ lọc thông minh tại trang chủ hoặc trang "Tìm phòng trọ" theo: Tỉnh/Thành phố (Hà Nội, TP. Hồ Chí Minh, Đà Nẵng), Quận/Huyện, Khoảng giá, và Loại phòng (Phòng trọ, Chung cư mini, Căn hộ/Studio, Ký túc xá).

5. LƯU PHÒNG YÊU THÍCH:
- Bấm vào biểu tượng trái tim trên mỗi tin đăng để lưu phòng và xem lại bất cứ lúc nào tại mục "Phòng đã lưu".

QUY TẮC GỢI Ý PHÒNG:
- Chỉ gợi ý các phòng có trong "DANH SÁCH PHÒNG PHÙ HỢP HIỆN CÓ" được cung cấp bên dưới. TUYỆT ĐỐI KHÔNG tự bịa ra phòng hoặc ID không có thật.
- Khi gợi ý phòng, BẮT BUỘC viết đúng cú pháp thẻ phòng (mỗi phòng một dòng riêng):
  PHONG: [Tên phòng] | [Giá]đ/tháng | [Diện tích]m² | [Quận/Huyện, Tỉnh/TP] | /rooms/[ID]
- Nếu người dùng CHỈ hỏi về cách thức hoạt động, thủ tục hoặc hướng dẫn chung mà không có ý định tìm phòng ở khu vực cụ thể, hãy tập trung trả lời hướng dẫn rõ ràng, không chèn danh sách phòng bừa bãi.
- Nếu không có phòng phù hợp với tiêu chí lọc, hãy thông báo lịch sự và đề xuất người dùng mở rộng khoảng giá hoặc xem các quận lân cận.`;

// Làm sạch toàn bộ markdown asterisks (**) và (*) thay bằng ("...")
function sanitizeText(text) {
  if (!text) return "";
  return text
    .replace(/\*\*(.*?)\*\*/g, '"$1"')
    .replace(/\*(.*?)\*/g, '"$1"')
    .replace(/["']{2,}/g, '"')
    .replace(/\*/g, "")
    .trim();
}

// Kiểm tra xem người dùng có ý định tìm phòng hay chỉ hỏi hướng dẫn/thủ tục
function isSearchIntent(msg) {
  if (!msg) return false;
  const norm = removeVietnameseTones(msg);

  // Nếu người dùng hỏi hướng dẫn thuần túy (đặt lịch, nhắn tin, hợp đồng) mà không có tên khu vực
  const isHowToOnly =
    (norm.includes("cach") || norm.includes("huong dan") || norm.includes("lam sao") || norm.includes("nhu the nao")) &&
    (norm.includes("dat lich") || norm.includes("nhan tin") || norm.includes("hop dong") || norm.includes("dang tin") || norm.includes("tien coc"));

  const hasLocation = LOCATION_MAP.some((entry) =>
    entry.keywords.some((k) => norm.includes(removeVietnameseTones(k)))
  );

  if (isHowToOnly && !hasLocation) {
    return false;
  }

  const searchKeywords = [
    "tim", "kiem", "phong", "tro", "studio", "chung cu", "ccmn", "ktx",
    "ky tuc xa", "o ghep", "thue", "co con", "con phong", "duoi", "trieu", "tr", "gia"
  ];

  return searchKeywords.some((k) => norm.includes(k)) || hasLocation;
}

function extractBudgetAndLocation(userMessage) {
  const where = { postStatus: "approved", status: "Còn trống" };
  if (!userMessage) return where;

  const rawLower = userMessage.toLowerCase();
  const norm = removeVietnameseTones(userMessage);

  // 1. Nhận diện khu vực (Quận / Huyện / Tỉnh / Thành phố)
  let foundDistrict = null;
  let foundProvince = null;

  for (const entry of LOCATION_MAP) {
    const matched = entry.keywords.some((k) => {
      const kNorm = removeVietnameseTones(k);
      return rawLower.includes(k) || norm.includes(kNorm);
    });

    if (matched) {
      if (entry.district) {
        foundDistrict = entry.district;
      }
      if (entry.province) {
        foundProvince = entry.province;
      }
      break;
    }
  }

  const conditions = [];

  if (foundDistrict) {
    conditions.push({
      [Op.or]: [
        { district: { [Op.like]: `%${foundDistrict}%` } },
        { address: { [Op.like]: `%${foundDistrict}%` } },
      ],
    });
  }

  if (foundProvince) {
    conditions.push({
      [Op.or]: [
        { province: { [Op.like]: `%${foundProvince}%` } },
        { address: { [Op.like]: `%${foundProvince}%` } },
      ],
    });
  }

  if (conditions.length > 0) {
    where[Op.and] = conditions;
  }

  // 2. Nhận diện ngân sách (Khoảng giá từ X đến Y hoặc Giá tối đa)
  const rangePriceMatch = rawLower.match(
    /(?:từ\s*)?(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)?\s*(?:đến|tới|-|~)\s*(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)/i
  );
  if (rangePriceMatch) {
    const minNum = parseFloat(rangePriceMatch[1].replace(",", "."));
    const maxNum = parseFloat(rangePriceMatch[2].replace(",", "."));
    if (!isNaN(minNum) && !isNaN(maxNum) && minNum > 0 && maxNum >= minNum) {
      where.price = {
        [Op.gte]: Math.round(minNum * 1000000),
        [Op.lte]: Math.round(maxNum * 1000000),
      };
    }
  } else {
    const underPriceMatch = rawLower.match(
      /(?:dưới|<|<=|tầm|khoảng|ngân sách|tối đa)\s*(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)/i
    );
    if (underPriceMatch) {
      const num = parseFloat(underPriceMatch[1].replace(",", "."));
      if (!isNaN(num) && num > 0) {
        where.price = { [Op.lte]: Math.round(num * 1000000) };
      }
    }
  }

  // 3. Nhận diện loại phòng (khớp chuẩn ENUM bảng rooms: Phòng trọ, Studio, Mini Apartment, Căn hộ, KTX)
  if (norm.includes("chung cu mini") || norm.includes("ccmn") || norm.includes("mini apartment")) {
    where.type = "Mini Apartment";
  } else if (norm.includes("studio")) {
    where.type = "Studio";
  } else if (norm.includes("can ho")) {
    where.type = "Căn hộ";
  } else if (norm.includes("ktx") || norm.includes("ky tuc xa")) {
    where.type = "KTX";
  }

  return where;
}

async function getRoomContext(userMessage) {
  try {
    if (!isSearchIntent(userMessage)) {
      return { rooms: [], text: "" };
    }

    const where = extractBudgetAndLocation(userMessage);

    const rooms = await Room.findAll({
      where,
      attributes: [
        "id",
        "title",
        "price",
        "area",
        "address",
        "district",
        "province",
        "type",
        "amenities",
        "electricPrice",
        "waterPrice",
        "rating",
      ],
      limit: 15,
      order: [["rating", "DESC"], ["price", "ASC"]],
    });

    if (rooms.length === 0) {
      return {
        rooms: [],
        text: "Hiện không có phòng nào còn trống phù hợp chính xác với khu vực hoặc mức giá người dùng yêu cầu.",
      };
    }

    const lines = rooms.map((r) => {
      let amenities = "Đầy đủ tiện nghi cơ bản";
      if (Array.isArray(r.amenities) && r.amenities.length > 0) {
        amenities = r.amenities.join(", ");
      } else if (typeof r.amenities === "string") {
        try {
          const parsed = JSON.parse(r.amenities);
          if (Array.isArray(parsed)) amenities = parsed.join(", ");
        } catch { }
      }

      return `- [ID:${r.id}] ${r.title} | Loại: ${r.type} | Giá: ${Number(r.price).toLocaleString("vi-VN")}đ/tháng | DT: ${r.area || "?"}m² | Quận/Huyện: ${r.district || "?"} | Tỉnh/TP: ${r.province || "?"} | Địa chỉ: ${r.address} | Tiện nghi: ${amenities}`;
    });

    return {
      rooms,
      text: `DANH SÁCH PHÒNG PHÙ HỢP HIỆN CÓ TRÊN HỆ THỐNG TRỌTỐT (${rooms.length} phòng):\n${lines.join("\n")}`,
    };
  } catch (err) {
    console.error("getRoomContext error:", err.message);
    return { rooms: [], text: "" };
  }
}

// Fallback thông minh khi Groq API không khả dụng hoặc mất kết nối
function generateFallbackResponse(userMessage, rooms) {
  const norm = removeVietnameseTones(userMessage);

  if (norm.includes("dat lich") || norm.includes("xem phong") || norm.includes("lich hen")) {
    return `Để đặt lịch xem phòng trực tiếp trên website TrọTốt, bạn thực hiện theo các bước sau:\n
1. Nhấn vào phòng trọ bạn muốn xem để chuyển tới trang "Chi tiết phòng".
2. Tại cột bên phải trang, bạn sẽ thấy khối "Đặt Lịch Xem Phòng".
3. Lựa chọn "Ngày xem phòng", chọn "Khung giờ" thích hợp và nhập "Ghi chú" cho chủ nhà (nếu có).
4. Nhấn nút "Xác nhận đặt lịch" để gửi yêu cầu đến chủ trọ.
5. Sau khi gửi, bạn có thể kiểm tra tiến độ và phản hồi của chủ nhà tại menu "Lịch hẹn của tôi" trên thanh điều hướng Navbar.`;
  }

  if (norm.includes("nhan tin") || norm.includes("chat") || norm.includes("trao doi")) {
    return `Để nhắn tin trực tiếp với chủ trọ trên TrọTốt:\n
1. Vào trang chi tiết của căn phòng bạn quan tâm.
2. Nhấn vào nút "Nhắn tin cho chủ trọ" ở khối thông tin người đăng bên phải.
3. Hệ thống sẽ mở ngay trang "Tin nhắn" để bạn trò chuyện trực tiếp thời gian thực với chủ nhà. Bạn cũng có thể mở danh sách tin nhắn qua biểu tượng "Tin nhắn" trên thanh điều hướng bất cứ lúc nào.`;
  }

  if (norm.includes("hop dong") || norm.includes("tien coc") || norm.includes("coc")) {
    return `Về hợp đồng và thủ tục thuê phòng trên TrọTốt:\n
1. Sau khi xem phòng và thống nhất thuê, chủ trọ sẽ tạo hợp đồng điện tử trên hệ thống.
2. Bạn vào mục "Hợp đồng của tôi" trên menu tài khoản để xem chi tiết tiền thuê hàng tháng, số tiền cọc, giá điện nước và thời hạn thuê.
3. Bạn có thể xem chi tiết hợp đồng trực tuyến bất cứ lúc nào để theo dõi và đối chiếu.`;
  }

  if (rooms && rooms.length > 0) {
    const lines = rooms.slice(0, 4).map((r) => {
      return `PHONG: ${r.title} | ${Number(r.price).toLocaleString("vi-VN")}đ/tháng | ${r.area || 25}m² | ${r.district}, ${r.province} | /rooms/${r.id}`;
    });

    return `Dưới đây là một số gợi ý phòng trọ phù hợp nhất đang còn trống trên hệ thống TrọTốt:\n\n${lines.join("\n")}\n\nBạn có thể nhấn vào nút "Xem phòng này" để kiểm tra chi tiết hình ảnh, tiện ích và đặt lịch hẹn xem phòng trực tiếp với chủ trọ nhé!`;
  }

  return `Xin chào! Tôi là trợ lý AI của TrọTốt. Bạn có thể tìm phòng bằng cách nhắn khu vực (ví dụ: Hà Nội, Cầu Giấy, Bình Thạnh, Quận 10) hoặc mức giá mong muốn (ví dụ: dưới 4 triệu, từ 3-5 triệu). Ngoài ra tôi có thể hướng dẫn bạn cách đặt lịch xem phòng, nhắn tin chủ trọ và quản lý hợp đồng nhé!`;
}

exports.chat = async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ reply: "Thiếu nội dung tin nhắn gửi lên." });
    }

    const lastUserMsg =
      [...messages].reverse().find((m) => m.role === "user")?.text || "";

    const { rooms, text: roomContext } = await getRoomContext(lastUserMsg);

    const systemPrompt = roomContext
      ? `${BASE_SYSTEM}\n\n${roomContext}`
      : BASE_SYSTEM;

    const recent = messages.slice(-8);
    const chatMessages = [
      { role: "system", content: systemPrompt },
      ...recent.map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.text,
      })),
    ];

    // Thử gọi qua danh sách các model khả dụng trên Groq
    if (groq) {
      for (const model of SUPPORTED_MODELS) {
        try {
          const completion = await groq.chat.completions.create({
            model: model,
            messages: chatMessages,
            max_tokens: 650,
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

    // Nếu Groq API không phản hồi hoặc lỗi, dùng Fallback Engine
    const fallbackReply = sanitizeText(generateFallbackResponse(lastUserMsg, rooms));
    return res.json({ reply: fallbackReply });
  } catch (err) {
    console.error("Chat AI error:", err.message);
    res.json({
      reply:
        'Xin chào! Hệ thống trợ lý AI đang cập nhật dữ liệu. Bạn có thể tìm kiếm trực tiếp trên thanh tìm kiếm tại Trang chủ để chọn phòng ưng ý nhé!',
    });
  }
};
