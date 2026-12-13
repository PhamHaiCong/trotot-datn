const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const bcrypt = require("bcryptjs");
const {
  sequelize,
  User,
  Room,
  Review,
  Booking,
  Contract,
  Conversation,
  Message,
  Maintenance,
  Notification,
  Wishlist,
} = require("./models/index");

// =========================================================================
// KHO ẢNH NỘI THẤT PHÒNG TRỌ SẠCH 100% (CHỈ CÓ KHÔNG GIAN PHÒNG, KHÔNG CÓ NGƯỜI)
// =========================================================================
const U = [
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80", // 0: Studio sang trong sang sua
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80", // 1: Phong khach sofa cay xanh
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80", // 2: Can ho rong nhieu cua so
  "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=80", // 3: Phong ngu toi gian am cung
  "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=900&q=80", // 4: Phong ngu hien dai giuong lon
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80", // 5: Phong ngu tone be sang
  "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=900&q=80", // 6: Can ho san go thoang mat
  "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=900&q=80", // 7: Can ho khong gian mo bep lien khach
  "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80", // 8: Phong ngu trang tinh te co cua so
  "https://images.unsplash.com/photo-1560448075-bb485b067938?auto=format&fit=crop&w=900&q=80", // 9: Phong ve sinh khep kin sach se
  "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=900&q=80", // 10: Studio loft tran cao
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=80", // 11: Khu bep trang hien dai
  "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=900&q=80", // 12: Can ho sofa xanh san go
  "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=900&q=80", // 13: Phong ngu cao cap op go
  "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=900&q=80", // 14: Studio phong cach bac au
  "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80", // 15: Goc thu gian toi gian
];

const ROOM_IMAGE_SETS = [
  [U[0], U[3], U[11], U[9]],
  [U[1], U[8], U[11], U[9]],
  [U[2], U[4], U[11], U[9]],
  [U[3], U[12], U[11], U[9]],
  [U[4], U[6], U[11], U[9]],
  [U[5], U[7], U[11], U[9]],
  [U[6], U[13], U[11], U[9]],
  [U[7], U[14], U[11], U[9]],
  [U[8], U[1], U[11], U[9]],
  [U[10], U[3], U[11], U[9]],
  [U[12], U[5], U[11], U[9]],
  [U[13], U[2], U[11], U[9]],
  [U[14], U[8], U[11], U[9]],
  [U[15], U[0], U[11], U[9]],
];

const SAMPLE_REVIEWS = [
  "Phòng rất mới và sạch sẽ, đúng y như ảnh chụp trên trang web. Chủ trọ nhiệt tình và hỗ trợ nhanh chóng.",
  "Vị trí thuận tiện, gần trường học, chợ và bến xe buýt. An ninh tòa nhà đảm bảo 24/7.",
  "Phòng thoáng gió, cửa sổ rộng đón nắng tự nhiên. Giá điện nước rõ ràng minh bạch theo công tơ.",
  "Đã thuê ở đây hơn 6 tháng thấy rất ưng ý, mạng Wi-Fi ổn định, điều hòa hoạt động êm ái.",
  "Chỗ để xe rộng rãi, có khóa cổng vân tay nên đi làm về muộn rất an tâm.",
  "Khu dân trí cao, hàng xóm thân thiện, yên tĩnh phù hợp làm việc và học tập.",
];

const AMENITY_PROFILES = {
  "Phòng trọ": [
    ["Điều hòa", "WC riêng", "Bếp", "WiFi", "Chỗ để xe", "Bảo vệ 24/7"],
    ["Điều hòa", "WC riêng", "Tủ lạnh", "WiFi", "Chỗ để xe"],
    ["Điều hòa", "WC riêng", "Bếp", "Ban công", "WiFi", "Chỗ để xe", "Bảo vệ 24/7"],
  ],
  "Studio": [
    ["Điều hòa", "WC riêng", "Bếp", "Tủ lạnh", "Máy giặt", "Ban công", "WiFi", "Thang máy", "Bảo vệ 24/7"],
    ["Điều hòa", "WC riêng", "Bếp", "Tủ lạnh", "Ban công", "WiFi", "Chỗ để xe", "Thang máy"],
  ],
  "Mini Apartment": [
    ["Điều hòa", "WC riêng", "Bếp", "Tủ lạnh", "Máy giặt", "WiFi", "Chỗ để xe", "Thang máy", "Bảo vệ 24/7"],
    ["Điều hòa", "WC riêng", "Bếp", "Tủ lạnh", "Ban công", "WiFi", "Thang máy", "Chỗ để xe"],
  ],
  "Căn hộ": [
    ["Điều hòa", "WC riêng", "Bếp", "Tủ lạnh", "Máy giặt", "Ban công", "WiFi", "Thang máy", "Bảo vệ 24/7", "Hồ bơi"],
    ["Điều hòa", "WC riêng", "Bếp", "Tủ lạnh", "Máy giặt", "Ban công", "WiFi", "Chỗ để xe", "Thang máy"],
  ],
  "KTX": [
    ["Điều hòa", "WiFi", "Chỗ để xe", "Bảo vệ 24/7", "Canteen"],
    ["Điều hòa", "Tủ lạnh", "WiFi", "Chỗ để xe", "Bảo vệ 24/7"],
  ],
};

// Danh mục toàn bộ 24 Phường/Xã chuẩn khớp 100% với frontend/src/constants/index.js
// Mỗi phường có các tuyến phố thực tế và khoảng giá đặc trưng
const WARD_CATALOG = [
  // === HÀ NỘI (9 Phường) ===
  { province: "Hà Nội", district: "Phường Cầu Diễn", streets: ["Phố Cầu Diễn", "Đường Phú Diễn", "Ngõ 199 Cầu Diễn", "Ngõ 332 Cầu Diễn", "Ngõ 136 Hồ Tùng Mậu"], basePrice: 3400000, landlordIdx: 4 },
  { province: "Hà Nội", district: "Phường Dịch Vọng Hậu", streets: ["Ngõ 120 Trần Duy Hưng", "Phố Duy Tân", "Ngõ 68 Trần Thái Tông", "Ngõ 68 Xuân Thủy", "Ngõ 82 Dịch Vọng Hậu"], basePrice: 4400000, landlordIdx: 3 },
  { province: "Hà Nội", district: "Phường Mai Dịch", streets: ["Ngõ 20 Hồ Tùng Mậu", "Phố Trần Bình", "Ngõ 105 Doãn Kế Thiện", "Phố Phạm Văn Đồng"], basePrice: 3700000, landlordIdx: 4 },
  { province: "Hà Nội", district: "Phường Láng Thượng", streets: ["Ngõ 84 Chùa Láng", "Đường Láng", "Phố Pháo Đài Láng", "Ngõ 1194 Đường Láng"], basePrice: 4600000, landlordIdx: 3 },
  { province: "Hà Nội", district: "Phường Bách Khoa", streets: ["Phố Lê Thanh Nghị", "Phố Tạ Quang Bửu", "Đường Trần Đại Nghĩa", "Ngõ 40 Tạ Quang Bửu"], basePrice: 4000000, landlordIdx: 3 },
  { province: "Hà Nội", district: "Phường Mễ Trì", streets: ["Đường Đỗ Đức Dục", "Phố Mễ Trì Hạ", "Phố Đồng Me", "Ngõ 50 Mễ Trì Thượng"], basePrice: 4100000, landlordIdx: 4 },
  { province: "Hà Nội", district: "Phường Cổ Nhuế", streets: ["Đường Cổ Nhuế", "Ngõ 43 Cổ Nhuế", "Phố Trần Cung", "Ngõ 521 Cổ Nhuế"], basePrice: 3200000, landlordIdx: 4 },
  { province: "Hà Nội", district: "Phường Khương Trung", streets: ["Phố Khương Trung", "Phố Vũ Tông Phan", "Ngõ 211 Khương Trung", "Phố Hoàng Văn Thái"], basePrice: 3900000, landlordIdx: 3 },
  { province: "Hà Nội", district: "Phường Kim Mã", streets: ["Phố Kim Mã", "Ngõ 294 Kim Mã", "Phố Vạn Bảo", "Phố Giang Văn Minh"], basePrice: 5200000, landlordIdx: 3 },

  // === TP. HỒ CHÍ MINH (8 Phường) ===
  { province: "TP. Hồ Chí Minh", district: "Phường Bến Nghé", streets: ["Đường Mạc Đĩnh Chi", "Đường Nguyễn Du", "Đường Lý Tự Trọng", "Đường Tôn Đức Thắng", "Đường Nguyễn Thị Minh Khai"], basePrice: 7200000, landlordIdx: 2 },
  { province: "TP. Hồ Chí Minh", district: "Phường Tân Định", streets: ["Đường Trần Quang Khải", "Đường Hai Bà Trưng", "Đường Đinh Tiên Hoàng", "Đường Nguyễn Phi Khanh"], basePrice: 5200000, landlordIdx: 0 },
  { province: "TP. Hồ Chí Minh", district: "Phường Đa Kao", streets: ["Đường Điện Biên Phủ", "Đường Nguyễn Bỉnh Khiêm", "Đường Mai Thị Lựu", "Đường Phan Kế Bính"], basePrice: 6200000, landlordIdx: 2 },
  { province: "TP. Hồ Chí Minh", district: "Phường 25 Bình Thạnh", streets: ["Đường Nguyễn Gia Trí", "Đường Ung Văn Khiêm", "Đường Xô Viết Nghệ Tĩnh", "Đường Võ Oanh"], basePrice: 4600000, landlordIdx: 0 },
  { province: "TP. Hồ Chí Minh", district: "Phường 14 Quận 10", streets: ["Đường Lý Thường Kiệt", "Đường Thành Thái", "Đường Tô Hiến Thành", "Đường Bắc Hải"], basePrice: 4900000, landlordIdx: 1 },
  { province: "TP. Hồ Chí Minh", district: "Phường 10 Gò Vấp", streets: ["Đường Quang Trung", "Đường Phan Văn Trị", "Đường Thống Nhất", "Đường Nguyễn Oanh"], basePrice: 3800000, landlordIdx: 1 },
  { province: "TP. Hồ Chí Minh", district: "Phường Thảo Điền", streets: ["Đường Xuân Thủy", "Đường Quốc Hương", "Đường Nguyễn Văn Hưởng", "Đường Thảo Điền"], basePrice: 7800000, landlordIdx: 2 },
  { province: "TP. Hồ Chí Minh", district: "Phường Linh Trung", streets: ["Đường Kha Vạn Cân", "Đường Hoàng Diệu 2", "Đường Linh Trung", "Đường Võ Văn Ngân"], basePrice: 3300000, landlordIdx: 0 },

  // === ĐÀ NẴNG (7 Phường) ===
  { province: "Đà Nẵng", district: "Phường Hải Châu 1", streets: ["Đường Bạch Đằng", "Đường Trần Phú", "Đường Hùng Vương", "Đường Pasteur"], basePrice: 4800000, landlordIdx: 6 },
  { province: "Đà Nẵng", district: "Phường Phước Mỹ", streets: ["Đường Võ Văn Kiệt", "Đường Hồ Nghinh", "Đường Hà Bổng", "Đường Võ Nguyên Giáp"], basePrice: 4900000, landlordIdx: 5 },
  { province: "Đà Nẵng", district: "Phường Thạch Thang", streets: ["Đường Lý Tự Trọng", "Đường Quang Trung", "Đường Đống Đa", "Đường Hải Phòng"], basePrice: 4200000, landlordIdx: 6 },
  { province: "Đà Nẵng", district: "Phường Hòa Cường Bắc", streets: ["Đường 2 Tháng 9", "Đường Núi Thành", "Đường Phan Đăng Lưu", "Đường Xô Viết Nghệ Tĩnh"], basePrice: 3900000, landlordIdx: 6 },
  { province: "Đà Nẵng", district: "Phường An Hải Bắc", streets: ["Đường Ngô Quyền", "Đường Phạm Văn Đồng", "Đường Trần Hưng Đạo", "Đường Nguyễn Công Trứ"], basePrice: 4400000, landlordIdx: 5 },
  { province: "Đà Nẵng", district: "Phường Mỹ An", streets: ["Đường Ngũ Hành Sơn", "Đường An Thượng 2", "Đường Phan Tứ", "Đường Châu Thị Vĩnh Tế"], basePrice: 4500000, landlordIdx: 5 },
  { province: "Đà Nẵng", district: "Phường Hòa Khánh Bắc", streets: ["Đường Nguyễn Lương Bằng", "Đường Âu Cơ", "Đường Ngô Sĩ Liên", "Đường Lạc Long Quân"], basePrice: 2800000, landlordIdx: 5 },
];

const TYPE_TEMPLATES = [
  {
    type: "Phòng trọ",
    areaBase: 24,
    priceMul: 0.9,
    titlePrefix: ["Phòng trọ khép kín thoáng sáng", "Phòng trọ có gác lửng mới xây", "Phòng trọ cửa sổ lớn giá tốt", "Phòng trọ khép kín an ninh 24/7"],
    desc: "Phòng trọ khép kín sạch sẽ, đón ánh sáng tự nhiên, giờ giấc tự do không chung chủ. Khóa cổng vân tay, camera giám sát hành lang, gần chợ và tuyến xe buýt.",
  },
  {
    type: "Studio",
    areaBase: 30,
    priceMul: 1.18,
    titlePrefix: ["Studio hiện đại full nội thất", "Phòng Studio ban công rộng thoáng", "Studio thiết kế tối giản cửa sổ lớn", "Căn Studio tiện nghi sẵn sàng ở ngay"],
    desc: "Không gian Studio thiết kế mở tinh tế, trang bị đầy đủ điều hòa Inverter, giường nệm, kệ bếp riêng và ban công phơi đồ thoáng gió. Rất phù hợp cho người đi làm và cặp đôi.",
  },
  {
    type: "Mini Apartment",
    areaBase: 28,
    priceMul: 1.08,
    titlePrefix: ["Chung cư mini thang máy thẻ từ", "Căn hộ mini ban công đầy đủ đồ", "Mini Apartment mới hoàn thiện", "Chung cư mini khu dân trí cao"],
    desc: "Chung cư mini có thang máy tốc độ cao, hệ thống PCCC nghiệm thu đạt chuẩn, chỗ để xe tầng 1 rộng rãi. Nội thất đồng bộ mới tinh, điện nước giá hợp lý.",
  },
  {
    type: "Căn hộ",
    areaBase: 38,
    priceMul: 1.38,
    titlePrefix: ["Căn hộ 1 phòng ngủ tách bếp", "Căn hộ dịch vụ cao cấp view thoáng", "Căn hộ full đồ nội thất gỗ", "Căn hộ 1PN ban công nhiều nắng"],
    desc: "Căn hộ 1 phòng ngủ và phòng khách tách biệt rộng rãi, bếp từ hiện đại, máy giặt riêng và bảo vệ trực 24/7. Không gian yên tĩnh, tiện di chuyển tới khu văn phòng.",
  },
  {
    type: "KTX",
    areaBase: 18,
    priceMul: 0.55,
    titlePrefix: ["Ký túc xá cao cấp giường hộp riêng tư", "Phòng KTX máy lạnh cho sinh viên", "Ký túc xá tiện nghi bao điện nước"],
    desc: "Mô hình ký túc xá hiện đại có rèm che riêng tư từng giường, tủ đồ khóa riêng, máy lạnh bật giờ linh hoạt và khu sinh hoạt chung sạch sẽ.",
  },
];

async function seed() {
  try {
    console.log("=========================================================");
    console.log("KHOI TAO DU LIEU THUC TE 100 PHONG PHU DU 24 PHUONG/XA");
    console.log("=========================================================");

    await sequelize.authenticate();
    console.log("Ket noi MySQL thanh cong!");

    await sequelize.sync({ force: true });
    console.log("Da dong bo cau truc bang va lam sach du lieu cu!");

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("123456", salt);

    // 1. TAI KHOAN QUAN TRI VIEN (ADMIN)
    const admin = await User.create({
      name: "Nguyễn Hoàng Nam",
      email: "admin@gmail.com",
      password: hashedPassword,
      phone: "0901234567",
      role: "admin",
      status: "active",
      address: "Số 1 Tràng Tiền, Phường Tràng Tiền, Hà Nội",
      avatar: null,
    });

    // 2. TAI KHOAN CHU TRO CHINH (boa645481@gmail.com)
    const mainLandlord = await User.create({
      name: "Bùi Hoàng Nam",
      email: "boa645481@gmail.com",
      password: hashedPassword,
      phone: "0987654321",
      role: "landlord",
      status: "active",
      address: "Số 15 Phố Cầu Diễn, Phường Cầu Diễn, Hà Nội",
      avatar: null,
    });

    // 3. CAC CHU TRO PHU (7 chu tro phu o 3 thanh pho)
    const otherLandlordsData = [
      { name: "Trần Thị Bích Ngọc", email: "chutro1@gmail.com", phone: "0908765432", address: "48 Nguyễn Gia Trí, Phường 25 Bình Thạnh, TP. Hồ Chí Minh" },
      { name: "Lê Anh Tuấn", email: "chutro2@gmail.com", phone: "0932123456", address: "284 Lý Thường Kiệt, Phường 14 Quận 10, TP. Hồ Chí Minh" },
      { name: "Hoàng Minh Trí", email: "chutro3@gmail.com", phone: "0966789012", address: "88 Mạc Đĩnh Chi, Phường Bến Nghé, TP. Hồ Chí Minh" },
      { name: "Phan Hoài Nam", email: "chutro4@gmail.com", phone: "0972567890", address: "25 Ngõ 120 Trần Duy Hưng, Phường Dịch Vọng Hậu, Hà Nội" },
      { name: "Lâm Tuyết Mai", email: "chutro5@gmail.com", phone: "0979234561", address: "55 Hồ Tùng Mậu, Phường Mai Dịch, Hà Nội" },
      { name: "Đào Mai Hương", email: "chutro6@gmail.com", phone: "0904234561", address: "15 Võ Văn Kiệt, Phường Phước Mỹ, Đà Nẵng" },
      { name: "Trương Văn Hưng", email: "chutro7@gmail.com", phone: "0906567894", address: "128 Bạch Đằng, Phường Hải Châu 1, Đà Nẵng" },
    ];
    const createdOtherLandlords = [];
    for (const l of otherLandlordsData) {
      createdOtherLandlords.push(
        await User.create({
          name: l.name,
          email: l.email,
          password: hashedPassword,
          phone: l.phone,
          role: "landlord",
          status: "active",
          address: l.address,
          avatar: null,
        })
      );
    }

    // 4. TAI KHOAN KHACH THUE CHINH (congpham1312@gmail.com)
    const mainTenant = await User.create({
      name: "Phạm Hải Công",
      email: "congpham1312@gmail.com",
      password: hashedPassword,
      phone: "0912345678",
      role: "tenant",
      status: "active",
      address: "Ngõ 120 Trần Duy Hưng, Phường Dịch Vọng Hậu, Hà Nội",
      avatar: null,
    });

    // 5. CAC KHACH THUE PHU (gom 1 tai khoan da khoa de minh hoa Admin)
    const otherTenantsData = [
      { name: "Trần Thu Hà", email: "khachthue1@gmail.com", phone: "0987654320", address: "Xuân Thủy, Phường Dịch Vọng Hậu, Hà Nội", status: "active" },
      { name: "Lê Hoàng Long", email: "khachthue2@gmail.com", phone: "0978123457", address: "Trần Quang Khải, Phường Tân Định, TP. Hồ Chí Minh", status: "active" },
      { name: "Nguyễn Phương Thảo", email: "khachthue3@gmail.com", phone: "0912987655", address: "Phố Cầu Diễn, Phường Cầu Diễn, Hà Nội", status: "active" },
      { name: "Đỗ Minh Quân", email: "khachthue4@gmail.com", phone: "0936456123", address: "Trần Bình, Phường Mai Dịch, Hà Nội", status: "active" },
      { name: "Nguyễn Thị Lan Anh", email: "khachthue5@gmail.com", phone: "0945112244", address: "Chùa Láng, Phường Láng Thượng, Hà Nội", status: "active" },
      { name: "Vũ Đức Mạnh", email: "khachthue6@gmail.com", phone: "0945112233", address: "Bạch Đằng, Phường Hải Châu 1, Đà Nẵng", status: "locked" },
    ];
    const createdOtherTenants = [];
    for (const t of otherTenantsData) {
      createdOtherTenants.push(
        await User.create({
          name: t.name,
          email: t.email,
          password: hashedPassword,
          phone: t.phone,
          role: "tenant",
          status: t.status,
          address: t.address,
          avatar: null,
        })
      );
    }

    // =========================================================================
    // 6. 14 PHONG CUA CHU TRO CHINH (boa645481@gmail.com)
    // - 6 phong "Không còn trống" (dang cho thue trong 2026)
    // - 6 phong "Còn trống" (approved)
    // - 2 phong "Ngừng kinh doanh" (KHONG tinh vao bieu do)
    // => 12 phong dang kinh doanh: 6 da thue (50%) / 6 con trong (50%) nam 2026
    // =========================================================================
    const mainLandlordRoomsData = [
      // --- 6 PHONG DANG CHO THUE (Không còn trống) ---
      {
        title: "Phòng khép kín ban công ngõ 120 Trần Duy Hưng - Full nội thất",
        description: "Phòng trọ cao cấp có ban công thoáng mát, cửa sổ lớn đón sáng tự nhiên. Trang bị đầy đủ điều hòa Inverter, bình nóng lạnh, giường tủ gỗ sồi, tủ lạnh riêng.",
        price: 4800000, area: 30,
        address: "Số 25 ngõ 120 Trần Duy Hưng, Phường Dịch Vọng Hậu, Hà Nội",
        district: "Phường Dịch Vọng Hậu", province: "Hà Nội",
        type: "Phòng trọ", status: "Không còn trống", postStatus: "approved",
        electricPrice: 3800, waterPrice: 100000, internetPrice: 100000,
        amenities: ["Điều hòa", "WC riêng", "Bếp", "Máy giặt", "Tủ lạnh", "Ban công", "WiFi", "Bảo vệ 24/7"],
        rating: 5.0, reviewCount: 3, imgIdx: 0,
      },
      {
        title: "Căn hộ mini ban công Phố Cầu Diễn - Cạnh ga tàu điện",
        description: "Căn hộ mini đầy đủ tiện nghi, cách ga tàu điện trên cao 200m. Có máy giặt riêng, bếp từ âm, khóa vân tay và thang máy tốc độ cao.",
        price: 3800000, area: 26,
        address: "Số 68 Phố Cầu Diễn, Phường Cầu Diễn, Hà Nội",
        district: "Phường Cầu Diễn", province: "Hà Nội",
        type: "Mini Apartment", status: "Không còn trống", postStatus: "approved",
        electricPrice: 3500, waterPrice: 90000, internetPrice: 80000,
        amenities: ["Điều hòa", "WC riêng", "Bếp", "Tủ lạnh", "WiFi", "Chỗ để xe", "Thang máy"],
        rating: 4.8, reviewCount: 2, imgIdx: 1,
      },
      {
        title: "Studio hiện đại cửa sổ lớn ngõ 84 Chùa Láng",
        description: "Studio thiết kế tối giản phong cách hiện đại, gần các trường Ngoại Thương, Ngoại Giao, Luật. An ninh đảm bảo, giờ giấc tự do.",
        price: 5500000, area: 35,
        address: "Số 18 ngõ 84 Chùa Láng, Phường Láng Thượng, Hà Nội",
        district: "Phường Láng Thượng", province: "Hà Nội",
        type: "Studio", status: "Không còn trống", postStatus: "approved",
        electricPrice: 3800, waterPrice: 100000, internetPrice: 100000,
        amenities: ["Điều hòa", "WC riêng", "Bếp", "Máy giặt", "Tủ lạnh", "Ban công", "WiFi"],
        rating: 4.9, reviewCount: 3, imgIdx: 2,
      },
      {
        title: "Phòng trọ khép kín gần ĐH Bách Khoa - Lê Thanh Nghị",
        description: "Phòng khép kín sạch sẽ, đầy đủ tiện nghi cho sinh viên và người đi làm. Camera giám sát hành lang 24/7, nhà để xe rộng rãi.",
        price: 4200000, area: 28,
        address: "Số 92 Phố Lê Thanh Nghị, Phường Bách Khoa, Hà Nội",
        district: "Phường Bách Khoa", province: "Hà Nội",
        type: "Phòng trọ", status: "Không còn trống", postStatus: "approved",
        electricPrice: 3800, waterPrice: 90000, internetPrice: 80000,
        amenities: ["Điều hòa", "WC riêng", "Tủ lạnh", "WiFi", "Chỗ để xe"],
        rating: 4.7, reviewCount: 2, imgIdx: 3,
      },
      {
        title: "Căn hộ 1 phòng ngủ sáng thoáng ngõ 68 Xuân Thủy",
        description: "Căn hộ tách bếp riêng biệt, nhiều ánh sáng tự nhiên, thuận tiện di chuyển ra tuyến Metro Nhổn - Ga Hà Nội.",
        price: 5100000, area: 33,
        address: "Số 14 ngõ 68 Xuân Thủy, Phường Dịch Vọng Hậu, Hà Nội",
        district: "Phường Dịch Vọng Hậu", province: "Hà Nội",
        type: "Căn hộ", status: "Không còn trống", postStatus: "approved",
        electricPrice: 3800, waterPrice: 100000, internetPrice: 100000,
        amenities: ["Điều hòa", "WC riêng", "Bếp", "Máy giặt", "Tủ lạnh", "WiFi", "Thang máy"],
        rating: 4.9, reviewCount: 2, imgIdx: 4,
      },
      {
        title: "Studio cửa sổ rộng Phố Kim Mã - Khu văn phòng trung tâm",
        description: "Phòng Studio đầy đủ nội thất cao cấp, gần tòa nhà Lotte Center và công viên Thủ Lệ, thang máy thẻ từ riêng từng tầng.",
        price: 5800000, area: 34,
        address: "Số 42 ngõ 294 Kim Mã, Phường Kim Mã, Hà Nội",
        district: "Phường Kim Mã", province: "Hà Nội",
        type: "Studio", status: "Không còn trống", postStatus: "approved",
        electricPrice: 3800, waterPrice: 100000, internetPrice: 100000,
        amenities: ["Điều hòa", "WC riêng", "Bếp", "Máy giặt", "Tủ lạnh", "Ban công", "WiFi", "Thang máy", "Bảo vệ 24/7"],
        rating: 4.9, reviewCount: 2, imgIdx: 12,
      },

      // --- 6 PHONG CON TRONG (approved) ---
      {
        title: "Phòng trọ sinh viên có gác lửng ngõ 20 Hồ Tùng Mậu",
        description: "Phòng trọ khép kín sạch đẹp, có gác lửng kiên cố. Đầy đủ điều hòa Inverter, bình nóng lạnh, tủ quần áo, bàn học. Đang trống sẵn sàng dọn vào ở ngay.",
        price: 3500000, area: 24,
        address: "Số 20 ngõ 20 Hồ Tùng Mậu, Phường Mai Dịch, Hà Nội",
        district: "Phường Mai Dịch", province: "Hà Nội",
        type: "Phòng trọ", status: "Còn trống", postStatus: "approved",
        electricPrice: 3500, waterPrice: 80000, internetPrice: 80000,
        amenities: ["Điều hòa", "WC riêng", "WiFi", "Chỗ để xe", "Bảo vệ 24/7"],
        rating: 4.8, reviewCount: 4, imgIdx: 5,
      },
      {
        title: "Căn hộ 1 phòng ngủ full đồ Phố Duy Tân - Khu văn phòng",
        description: "Căn hộ cao cấp 1 phòng ngủ 1 phòng khách riêng biệt, phù hợp người đi làm. Nội thất mới đồng bộ, máy giặt riêng trong phòng.",
        price: 5200000, area: 32,
        address: "Số 88 Phố Duy Tân, Phường Dịch Vọng Hậu, Hà Nội",
        district: "Phường Dịch Vọng Hậu", province: "Hà Nội",
        type: "Căn hộ", status: "Còn trống", postStatus: "approved",
        electricPrice: 3800, waterPrice: 100000, internetPrice: 100000,
        amenities: ["Điều hòa", "WC riêng", "Bếp", "Máy giặt", "Tủ lạnh", "Ban công", "WiFi", "Thang máy"],
        rating: 5.0, reviewCount: 3, imgIdx: 6,
      },
      {
        title: "Phòng trọ giá tốt ngõ 199 Cầu Diễn gần ĐH Công Nghiệp",
        description: "Phòng rộng rãi, có cửa sổ lớn thoáng khí, WC khép kín sạch sẽ. Cách trường ĐH Công Nghiệp Hà Nội khoảng 400m.",
        price: 3200000, area: 22,
        address: "Số 199 Phố Cầu Diễn, Phường Cầu Diễn, Hà Nội",
        district: "Phường Cầu Diễn", province: "Hà Nội",
        type: "Phòng trọ", status: "Còn trống", postStatus: "approved",
        electricPrice: 3500, waterPrice: 80000, internetPrice: 60000,
        amenities: ["Điều hòa", "WC riêng", "WiFi", "Chỗ để xe"],
        rating: 4.6, reviewCount: 2, imgIdx: 7,
      },
      {
        title: "Studio cửa sổ trời ngõ 76 Duy Tân - Dịch Vọng Hậu",
        description: "Phòng Studio thiết kế mở, có khu bếp riêng, tủ lạnh 2 cánh, điều hòa hai chiều và ban công phơi đồ rộng.",
        price: 4400000, area: 28,
        address: "Số 34 ngõ 76 Duy Tân, Phường Dịch Vọng Hậu, Hà Nội",
        district: "Phường Dịch Vọng Hậu", province: "Hà Nội",
        type: "Studio", status: "Còn trống", postStatus: "approved",
        electricPrice: 3800, waterPrice: 90000, internetPrice: 80000,
        amenities: ["Điều hòa", "WC riêng", "Bếp", "Tủ lạnh", "WiFi", "Thang máy"],
        rating: 4.9, reviewCount: 2, imgIdx: 8,
      },
      {
        title: "Phòng khép kín tầng 3 ngõ 136 Hồ Tùng Mậu - Cầu Diễn",
        description: "Phòng sạch sẽ, yên tĩnh, không chung chủ, có khóa cổng vân tay và hệ thống PCCC đạt tiêu chuẩn.",
        price: 3400000, area: 23,
        address: "Số 12 ngõ 136 Hồ Tùng Mậu, Phường Cầu Diễn, Hà Nội",
        district: "Phường Cầu Diễn", province: "Hà Nội",
        type: "Phòng trọ", status: "Còn trống", postStatus: "approved",
        electricPrice: 3500, waterPrice: 80000, internetPrice: 70000,
        amenities: ["Điều hòa", "WC riêng", "WiFi", "Chỗ để xe", "Bảo vệ 24/7"],
        rating: 4.7, reviewCount: 2, imgIdx: 9,
      },
      {
        title: "Mini Apartment ban công Phố Vũ Tông Phan - Khương Trung",
        description: "Căn hộ mini thoáng gió view sông Tô Lịch, đầy đủ tủ bếp, hút mùi, tủ lạnh và thang máy hoạt động 24/24.",
        price: 4100000, area: 27,
        address: "Số 125 Phố Vũ Tông Phan, Phường Khương Trung, Hà Nội",
        district: "Phường Khương Trung", province: "Hà Nội",
        type: "Mini Apartment", status: "Còn trống", postStatus: "approved",
        electricPrice: 3800, waterPrice: 90000, internetPrice: 80000,
        amenities: ["Điều hòa", "WC riêng", "Bếp", "Tủ lạnh", "Ban công", "WiFi", "Thang máy", "Chỗ để xe"],
        rating: 4.8, reviewCount: 2, imgIdx: 13,
      },

      // --- 2 PHONG NGUNG KINH DOANH ---
      {
        title: "Phòng trọ tầng 2 ngõ 32 Đỗ Đức Dục - Đang nâng cấp nội thất",
        description: "Phòng trọ đang tạm ngừng cho thuê để sơn sửa và lắp đặt thêm hệ thống tủ bếp, máy sấy mới.",
        price: 3600000, area: 25,
        address: "Số 32 Đỗ Đức Dục, Phường Mễ Trì, Hà Nội",
        district: "Phường Mễ Trì", province: "Hà Nội",
        type: "Phòng trọ", status: "Ngừng kinh doanh", postStatus: "approved",
        electricPrice: 3800, waterPrice: 90000, internetPrice: 80000,
        amenities: ["WC riêng", "WiFi", "Chỗ để xe"],
        rating: 4.5, reviewCount: 1, imgIdx: 10,
      },
      {
        title: "Căn hộ mini tầng 4 đường Phú Diễn - Đang bảo trì điều hòa",
        description: "Căn hộ đang tạm đóng tin đăng để bảo dưỡng toàn bộ hệ thống điện nước định kỳ trước khi mở đón khách mới.",
        price: 4100000, area: 27,
        address: "Số 55 Đường Phú Diễn, Phường Cầu Diễn, Hà Nội",
        district: "Phường Cầu Diễn", province: "Hà Nội",
        type: "Mini Apartment", status: "Ngừng kinh doanh", postStatus: "approved",
        electricPrice: 3800, waterPrice: 90000, internetPrice: 80000,
        amenities: ["Điều hòa", "WC riêng", "WiFi", "Thang máy"],
        rating: 4.6, reviewCount: 1, imgIdx: 11,
      },
    ];

    const mainLandlordRooms = [];
    for (const r of mainLandlordRoomsData) {
      const room = await Room.create({
        ...r,
        images: ROOM_IMAGE_SETS[r.imgIdx % ROOM_IMAGE_SETS.length],
        owner_id: mainLandlord.id,
      });
      mainLandlordRooms.push(room);

      for (let j = 0; j < (r.reviewCount || 1); j++) {
        const reviewer = j === 0 ? mainTenant : createdOtherTenants[(j - 1) % createdOtherTenants.length];
        await Review.create({
          rating: j === 0 ? 5 : 4 + (j % 2),
          comment: SAMPLE_REVIEWS[j % SAMPLE_REVIEWS.length],
          room_id: room.id,
          user_id: reviewer.id,
        });
      }
    }

    // =========================================================================
    // 7. SINH THEM 86 PHONG KHAC PHU KIN TAT CA 24 PHUONG/XA (TONG DUNG 100 PHONG)
    // - Moi phuong co it nhat 3-5 phong gom ca Con trong va Khong con trong
    // - 6 phong Cho duyet (pending) de Admin kiem duyet
    // - 2 phong Ngung kinh doanh cua chu tro khac (tong 4 phong Ngung KD toan san)
    // =========================================================================
    const otherRoomsToCreate = [];
    let serial = 0;

    // 24 wards: 14 wards x 4 rooms = 56, 10 wards x 3 rooms = 30 => 56 + 30 = 86 rooms!
    // Tong toan he thong = 14 (main landlord) + 86 = DUNG 100 PHONG!
    WARD_CATALOG.forEach((w, wIdx) => {
      const countInWard = wIdx < 14 ? 4 : 3;
      for (let k = 0; k < countInWard; k++) {
        serial += 1;
        const tpl = TYPE_TEMPLATES[(wIdx + k) % TYPE_TEMPLATES.length];
        const street = w.streets[k % w.streets.length];
        const houseNo = 12 + ((wIdx * 17 + k * 23) % 180);
        const priceStep = Math.round(((w.basePrice * tpl.priceMul) + (k * 200000)) / 100000) * 100000;
        const area = tpl.areaBase + ((wIdx + k * 3) % 10);
        const prefix = tpl.titlePrefix[(wIdx + k) % tpl.titlePrefix.length];
        const wardShort = w.district.replace(/^Phường\s+/i, "");

        // Phan bo trang thai thuc te:
        // - 6 phong pending (serial 81..86)
        // - 2 phong Ngung kinh doanh (serial 79..80)
        // - Moi phuong co ca "Còn trống" (k=0,1,2) va "Không còn trống" (k=3 hoac k=2 o phuong 3 phong)
        let status = "Còn trống";
        let postStatus = "approved";
        if (serial >= 81) {
          postStatus = "pending";
          status = "Còn trống";
        } else if (serial === 79 || serial === 80) {
          status = "Ngừng kinh doanh";
          postStatus = "approved";
        } else if (k === countInWard - 1 && (wIdx % 3 !== 2)) {
          status = "Không còn trống";
          postStatus = "approved";
        }

        const ratingPool = [4.5, 4.6, 4.7, 4.8, 4.9, 5.0];
        const rating = ratingPool[(wIdx * 3 + k) % ratingPool.length];
        const reviewCount = postStatus === "approved" ? 1 + ((wIdx + k) % 3) : 0;
        const amenitySets = AMENITY_PROFILES[tpl.type];
        const amenities = amenitySets[(wIdx + k) % amenitySets.length];
        const owner = createdOtherLandlords[w.landlordIdx % createdOtherLandlords.length];

        otherRoomsToCreate.push({
          title: `${prefix} ${street} - ${wardShort}`,
          description: `${tpl.desc} Vị trí thuận lợi tại ${street}, ${w.district}, ${w.province}.`,
          price: priceStep,
          area,
          address: `Số ${houseNo} ${street}, ${w.district}, ${w.province}`,
          district: w.district,
          province: w.province,
          type: tpl.type,
          status,
          postStatus,
          electricPrice: w.province === "Đà Nẵng" ? 3500 : 3800,
          waterPrice: w.province === "TP. Hồ Chí Minh" ? 100000 : 85000,
          internetPrice: tpl.type === "KTX" ? 0 : 80000,
          amenities,
          images: ROOM_IMAGE_SETS[(serial + wIdx) % ROOM_IMAGE_SETS.length],
          rating,
          reviewCount,
          owner_id: owner.id,
        });
      }
    });

    const createdOtherRooms = [];
    for (let idx = 0; idx < otherRoomsToCreate.length; idx++) {
      const r = otherRoomsToCreate[idx];
      const room = await Room.create(r);
      createdOtherRooms.push(room);

      if (r.postStatus === "approved") {
        for (let j = 0; j < r.reviewCount; j++) {
          const reviewer = j === 0 && idx % 4 === 0
            ? mainTenant
            : createdOtherTenants[(idx + j) % createdOtherTenants.length];
          await Review.create({
            rating: Math.min(5, Math.max(4, Math.round(r.rating))),
            comment: SAMPLE_REVIEWS[(idx + j) % SAMPLE_REVIEWS.length],
            room_id: room.id,
            user_id: reviewer.id,
          });
        }
      }
    }

    // =========================================================================
    // 8. HOP DONG THUE PHONG THUC TE QUA CAC NAM 2024, 2025, 2026 (KHONG CO 2027!)
    // - 2024: 3 hop dong da ket thuc (expired) -> 25.0% lap day nam 2024
    // - 2025: 5 hop dong da ket thuc (expired) -> 41.7% lap day nam 2025
    // - 2026: 6 hop dong dang hieu luc (active, het han 2026-12-31) -> 50.0% lap day nam 2026
    // =========================================================================
    const contractSpecs = [
      // --- Lịch sử năm 2024 (đã kết thúc) ---
      { room: mainLandlordRooms[0], tenant: createdOtherTenants[0], start: "2024-02-01", end: "2024-12-31", status: "expired", note: "Hợp đồng thuê năm 2024 đã hoàn thành đúng hạn." },
      { room: mainLandlordRooms[1], tenant: createdOtherTenants[1], start: "2024-04-01", end: "2024-12-31", status: "expired", note: "Hợp đồng căn hộ mini năm 2024 đã thanh lý." },
      { room: mainLandlordRooms[6], tenant: createdOtherTenants[2], start: "2024-06-01", end: "2024-11-30", status: "expired", note: "Hợp đồng ngắn hạn 6 tháng năm 2024." },

      // --- Lịch sử năm 2025 (đã kết thúc) ---
      { room: mainLandlordRooms[0], tenant: mainTenant, start: "2025-01-01", end: "2025-12-31", status: "expired", note: "Hợp đồng năm 2025, khách thuê tiếp tục gia hạn sang năm 2026." },
      { room: mainLandlordRooms[1], tenant: createdOtherTenants[0], start: "2025-02-01", end: "2025-12-31", status: "expired", note: "Hợp đồng căn hộ mini năm 2025." },
      { room: mainLandlordRooms[2], tenant: createdOtherTenants[1], start: "2025-03-01", end: "2025-12-31", status: "expired", note: "Hợp đồng Studio ngõ 84 Chùa Láng năm 2025." },
      { room: mainLandlordRooms[3], tenant: createdOtherTenants[2], start: "2025-05-01", end: "2025-12-31", status: "expired", note: "Hợp đồng phòng trọ Lê Thanh Nghị năm 2025." },
      { room: mainLandlordRooms[7], tenant: createdOtherTenants[3], start: "2025-07-01", end: "2025-12-31", status: "expired", note: "Hợp đồng căn hộ Phố Duy Tân 6 tháng cuối năm 2025." },

      // --- Hợp đồng đang hiệu lực năm 2026 (KHÔNG có ngày trong năm 2027) ---
      { room: mainLandlordRooms[0], tenant: mainTenant, start: "2026-01-01", end: "2026-12-31", status: "active", note: "Hợp đồng gia hạn năm 2026. Đã đóng đủ tiền cọc 1 tháng." },
      { room: mainLandlordRooms[1], tenant: createdOtherTenants[0], start: "2026-01-15", end: "2026-12-31", status: "active", note: "Hợp đồng thuê căn hộ mini năm 2026." },
      { room: mainLandlordRooms[2], tenant: createdOtherTenants[1], start: "2026-02-01", end: "2026-12-31", status: "active", note: "Hợp đồng thuê Studio ngõ 84 Chùa Láng năm 2026." },
      { room: mainLandlordRooms[3], tenant: createdOtherTenants[2], start: "2026-03-01", end: "2026-12-31", status: "active", note: "Hợp đồng thuê phòng gần ĐH Bách Khoa năm 2026." },
      { room: mainLandlordRooms[4], tenant: createdOtherTenants[3], start: "2026-04-01", end: "2026-12-31", status: "active", note: "Hợp đồng thuê căn hộ 1PN Xuân Thủy năm 2026." },
      { room: mainLandlordRooms[5], tenant: createdOtherTenants[4], start: "2026-06-01", end: "2026-12-31", status: "active", note: "Hợp đồng thuê Studio Phố Kim Mã năm 2026." },
    ];

    for (const c of contractSpecs) {
      await Contract.create({
        startDate: c.start,
        endDate: c.end,
        price: c.room.price,
        deposit: c.room.price,
        electricPrice: c.room.electricPrice || 3800,
        waterPrice: c.room.waterPrice || 100000,
        internetPrice: c.room.internetPrice || 100000,
        status: c.status,
        note: c.note,
        room_id: c.room.id,
        tenant_id: c.tenant.id,
        landlord_id: mainLandlord.id,
      });
    }

    // =========================================================================
    // 9. LICH HEN XEM PHONG (BOOKINGS - THUC TE TRONG NAM 2026)
    // =========================================================================
    const primaryRentedRoom = mainLandlordRooms[0];
    const availableRoom1 = mainLandlordRooms[6]; // Ho Tung Mau
    const availableRoom2 = mainLandlordRooms[7]; // Duy Tan
    const availableRoom3 = mainLandlordRooms[8]; // Cau Dien

    await Booking.create({
      room_id: availableRoom1.id,
      tenant_id: mainTenant.id,
      date: "2026-12-08",
      time: "Ca Sáng (07:00 - 11:00)",
      note: "Em muốn đến xem phòng trực tiếp vào khoảng 9h sáng ạ.",
      status: "confirmed",
    });
    await Booking.create({
      room_id: availableRoom2.id,
      tenant_id: mainTenant.id,
      date: "2026-12-10",
      time: "Ca Chiều (14:00 - 17:00)",
      note: "Khoảng 15h chiều em qua xem căn hộ này nhé anh.",
      status: "pending",
    });
    await Booking.create({
      room_id: availableRoom3.id,
      tenant_id: mainTenant.id,
      date: "2026-11-20",
      time: "Ca Tối (19:00 - 21:00)",
      note: "Em bận lịch đột xuất nên xin phép hủy lịch này ạ.",
      status: "cancelled",
    });

    // =========================================================================
    // 10. YEU CAU BAO TRI (MAINTENANCE)
    // =========================================================================
    await Maintenance.create({
      room_id: primaryRentedRoom.id,
      reported_by_id: mainTenant.id,
      title: "Vòi nước bồn rửa mặt bị rỉ nước",
      description: "Vòi lavabo trong phòng vệ sinh bị rỉ nước nhẹ dưới chân vòi, nhờ anh Nam kiểm tra giúp em.",
      images: [U[9]],
      status: "Chờ xử lý",
      cost: 0,
      note: "Chủ nhà hẹn cuối tuần qua thay gioăng cao su.",
    });
    await Maintenance.create({
      room_id: mainLandlordRooms[1].id,
      reported_by_id: createdOtherTenants[0].id,
      title: "Khóa cửa ban công bị kẹt nhẹ",
      description: "Chốt cửa lùa ban công kéo hơi nặng, cần tra dầu và chỉnh lại ray trượt.",
      images: [],
      status: "Chờ xử lý",
      cost: 0,
      note: "Đã tiếp nhận, dự kiến xử lý trong ngày mai.",
    });
    await Maintenance.create({
      room_id: primaryRentedRoom.id,
      reported_by_id: mainTenant.id,
      title: "Điều hòa làm lạnh kém cần vệ sinh",
      description: "Điều hòa chạy nhưng gió không được mát sâu, cần vệ sinh lưới lọc và kiểm tra gas.",
      images: [],
      status: "Đang xử lý",
      cost: 250000,
      note: "Đã liên hệ thợ điện lạnh đến kiểm tra.",
    });
    await Maintenance.create({
      room_id: primaryRentedRoom.id,
      reported_by_id: mainTenant.id,
      title: "Thay bóng đèn LED chiếu sáng ban công",
      description: "Bóng đèn ngoài ban công bị chập chờn rồi tắt hẳn.",
      images: [],
      status: "Hoàn thành",
      cost: 120000,
      resolvedAt: new Date(),
      note: "Đã thay bóng đèn LED 18W mới.",
    });

    // =========================================================================
    // 11. TIN NHAN TRUC TUYEN (CONVERSATIONS & MESSAGES)
    // =========================================================================
    const convo1 = await Conversation.create({
      user1Id: mainTenant.id,
      user2Id: mainLandlord.id,
      lastMessage: "Dạ vâng anh, em cảm ơn anh nhiều ạ!",
      lastMessageAt: new Date(),
      roomId: primaryRentedRoom.id,
    });
    await Message.create({
      conversation_id: convo1.id,
      sender_id: mainTenant.id,
      content: "Em chào anh Nam, em vừa xem thông tin phòng trọ ngõ 120 Trần Duy Hưng của anh trên TrọTốt ạ!",
      read: true,
    });
    await Message.create({
      conversation_id: convo1.id,
      sender_id: mainLandlord.id,
      content: "Chào Công, phòng này nội thất mới đồng bộ, có ban công thoáng và giờ giấc tự do em nhé.",
      read: true,
    });
    await Message.create({
      conversation_id: convo1.id,
      sender_id: mainTenant.id,
      content: "Vâng anh, em đã đặt lịch hẹn xem phòng trực tiếp sáng thứ 7 lúc 9h trên web rồi ạ.",
      read: true,
    });
    await Message.create({
      conversation_id: convo1.id,
      sender_id: mainLandlord.id,
      content: "Ok em nhé, anh đã xác nhận lịch hẹn trên hệ thống rồi, thứ 7 qua đầu ngõ gọi anh ra đón!",
      read: true,
    });
    await Message.create({
      conversation_id: convo1.id,
      sender_id: mainTenant.id,
      content: "Dạ vâng anh, em cảm ơn anh nhiều ạ!",
      read: true,
    });

    const convo2 = await Conversation.create({
      user1Id: mainTenant.id,
      user2Id: createdOtherLandlords[3].id,
      lastMessage: "Chào em, phòng ở ngõ 68 Trần Thái Tông hiện vẫn còn trống nhé.",
      lastMessageAt: new Date(Date.now() - 3600000 * 2),
      roomId: availableRoom2.id,
    });
    await Message.create({
      conversation_id: convo2.id,
      sender_id: mainTenant.id,
      content: "Chào anh, cho em hỏi căn ở ngõ 68 Trần Thái Tông hiện còn phòng trống không ạ?",
      read: true,
    });
    await Message.create({
      conversation_id: convo2.id,
      sender_id: createdOtherLandlords[3].id,
      content: "Chào em, phòng ở ngõ 68 Trần Thái Tông hiện vẫn còn trống nhé.",
      read: false,
    });

    // =========================================================================
    // 12. THONG BAO & YEU THICH (CHO CA ADMIN, CHU TRO VA KHACH THUE)
    // =========================================================================
    await Notification.create({
      recipient_id: admin.id,
      type: "system",
      title: "🏠 Có 6 bài đăng phòng trọ đang chờ kiểm duyệt",
      body: "Hệ thống hiện có 6 tin đăng mới từ các chủ trọ cần quản trị viên xem xét phê duyệt.",
      read: false,
      link: "/admin/dashboard?tab=rooms",
    });
    await Notification.create({
      recipient_id: mainLandlord.id,
      type: "booking",
      title: "📅 Có khách đặt lịch xem phòng",
      body: `Khách thuê ${mainTenant.name} đã đặt lịch xem phòng "${availableRoom2.title}" vào ngày 2026-12-10 (Ca Chiều).`,
      read: false,
      link: "/landlord/rooms",
    });
    await Notification.create({
      recipient_id: mainLandlord.id,
      type: "maintenance",
      title: "🛠️ Yêu cầu bảo trì mới",
      body: `Phòng "${primaryRentedRoom.title}" có yêu cầu bảo trì: "Vòi nước bồn rửa mặt bị rỉ nước".`,
      read: false,
      link: "/landlord/maintenance",
    });
    await Notification.create({
      recipient_id: mainTenant.id,
      type: "booking",
      title: "✅ Lịch xem phòng đã được xác nhận",
      body: `Chủ trọ Bùi Hoàng Nam đã xác nhận lịch hẹn xem phòng "${availableRoom1.title}" vào ngày 2026-12-08 (Ca Sáng).`,
      read: false,
      link: "/my-bookings",
    });
    await Notification.create({
      recipient_id: mainTenant.id,
      type: "contract",
      title: "📄 Hợp đồng thuê phòng đã có hiệu lực",
      body: `Hợp đồng thuê phòng "${primaryRentedRoom.title}" năm 2026 đã được kích hoạt trên hệ thống.`,
      read: true,
      link: "/my-contracts",
    });

    await Wishlist.create({ user_id: mainTenant.id, room_id: availableRoom1.id });
    await Wishlist.create({ user_id: mainTenant.id, room_id: availableRoom2.id });

    // Thong ke nhanh truoc khi ket thuc
    const totalRoomsCount = await Room.count();
    const vacantCount = await Room.count({ where: { status: "Còn trống", postStatus: "approved" } });
    const occupiedCount = await Room.count({ where: { status: "Không còn trống", postStatus: "approved" } });
    const pausedCount = await Room.count({ where: { status: "Ngừng kinh doanh" } });
    const pendingCount = await Room.count({ where: { postStatus: "pending" } });
    const distinctWards = new Set([...mainLandlordRooms, ...createdOtherRooms].map((r) => r.district)).size;

    console.log("=========================================================");
    console.log("SEED THANH CONG 100%!");
    console.log("  - Admin:      admin@gmail.com / 123456");
    console.log("  - Chu tro:    boa645481@gmail.com / 123456 (14 phong: 6 dang thue, 6 trong, 2 ngung KD)");
    console.log("  - Khach thue: congpham1312@gmail.com / 123456");
    console.log(`  - Tong phong: ${totalRoomsCount} phong phu deu ${distinctWards}/24 Phuong/Xa`);
    console.log(`    + Con trong (approved): ${vacantCount}`);
    console.log(`    + Khong con trong:      ${occupiedCount}`);
    console.log(`    + Ngung kinh doanh:     ${pausedCount}`);
    console.log(`    + Cho duyet (pending):  ${pendingCount}`);
    console.log("  - Hop dong:   14 hop dong thuc te (2024: 3, 2025: 5, 2026: 6; KHONG co 2027)");
    console.log("=========================================================");
    process.exit(0);
  } catch (error) {
    console.error("LOI TRONG QUA TRINH SEED DU LIEU:", error);
    process.exit(1);
  }
}

seed();
