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
];

async function seed() {
  try {
    console.log("==================================================");
    console.log("KHOI TAO CO SO DU LIEU SEED CHUAN (TROTOT)");
    console.log("==================================================");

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
      address: "Số 1 Tràng Tiền, Hoàn Kiếm, Hà Nội",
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

    // 3. CAC CHU TRO PHU
    const otherLandlordsData = [
      { name: "Trần Thị Bích Ngọc", email: "chutro1@gmail.com", phone: "0908765432", address: "48 Nguyễn Gia Trí, Bình Thạnh, TP. Hồ Chí Minh" },
      { name: "Lê Anh Tuấn", email: "chutro2@gmail.com", phone: "0932123456", address: "284 Lý Thường Kiệt, Quận 10, TP. Hồ Chí Minh" },
      { name: "Hoàng Minh Trí", email: "chutro3@gmail.com", phone: "0966789012", address: "88 Bến Nghé, Phường Bến Nghé, TP. Hồ Chí Minh" },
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

    // 5. CAC KHACH THUE PHU (bao gom 1 tai khoan dang bi khoa de minh hoa trang thai Admin)
    const otherTenantsData = [
      { name: "Trần Thu Hà", email: "khachthue1@gmail.com", phone: "0987654320", address: "Xuân Thủy, Phường Dịch Vọng Hậu, Hà Nội", status: "active" },
      { name: "Lê Hoàng Long", email: "khachthue2@gmail.com", phone: "0978123457", address: "Điện Biên Phủ, Phường Tân Định, TP. Hồ Chí Minh", status: "active" },
      { name: "Nguyễn Phương Thảo", email: "khachthue3@gmail.com", phone: "0912987655", address: "Phố Cầu Diễn, Phường Cầu Diễn, Hà Nội", status: "active" },
      { name: "Đỗ Minh Quân", email: "khachthue4@gmail.com", phone: "0936456123", address: "Trần Bình, Phường Mai Dịch, Hà Nội", status: "active" },
      { name: "Vũ Đức Mạnh", email: "khachthue5@gmail.com", phone: "0945112233", address: "Bạch Đằng, Phường Hải Châu 1, Đà Nẵng", status: "locked" },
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
    // 6. PHONG CUA CHU TRO CHINH (boa645481@gmail.com) - TONG 12 PHONG:
    // - 5 phong "Không còn trống" (41.7%) -> 5 hop dong trai deu T1..T5/2026
    // - 5 phong "Còn trống" (41.7%)
    // - 2 phong "Ngừng kinh doanh" (16.7%)
    // => Bieu do tron & bieu do cot doanh thu Dashboard Chu tro hien thi day du, ro net!
    // =========================================================================
    const mainLandlordRoomsData = [
      // --- 5 PHONG DANG CHO THUE (Không còn trống) ---
      {
        title: "Phòng khép kín ban công ngõ 120 Trần Duy Hưng - Full nội thất",
        description: "Phòng trọ cao cấp có ban công thoáng mát, cửa sổ lớn đón sáng tự nhiên. Trang bị đầy đủ điều hòa Inverter, bình nóng lạnh, giường tủ gỗ sồi, tủ lạnh riêng.",
        price: 4800000, area: 30,
        address: "Số 25 ngõ 120 Trần Duy Hưng, Phường Dịch Vọng Hậu, Hà Nội",
        district: "Phường Dịch Vọng Hậu", province: "Hà Nội",
        type: "Phòng trọ", status: "Không còn trống", postStatus: "approved",
        electricPrice: 3800, waterPrice: 100000, internetPrice: 100000,
        amenities: ["WiFi", "Điều hòa", "WC riêng", "Bếp", "Máy giặt", "Tủ lạnh", "Bảo vệ 24/7", "Ban công"],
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
        amenities: ["WiFi", "Điều hòa", "WC riêng", "Bếp", "Tủ lạnh", "Chỗ để xe", "Thang máy"],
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
        amenities: ["WiFi", "Điều hòa", "WC riêng", "Bếp", "Máy giặt", "Tủ lạnh", "Ban công"],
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
        amenities: ["WiFi", "Điều hòa", "WC riêng", "Tủ lạnh", "Chỗ để xe"],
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
        amenities: ["WiFi", "Điều hòa", "WC riêng", "Bếp", "Máy giặt", "Tủ lạnh", "Thang máy"],
        rating: 4.9, reviewCount: 2, imgIdx: 4,
      },

      // --- 5 PHONG CON TRONG (approved) ---
      {
        title: "Phòng trọ sinh viên có gác lửng ngõ 20 Hồ Tùng Mậu",
        description: "Phòng trọ khép kín sạch đẹp, có gác lửng kiên cố. Đầy đủ điều hòa Inverter, bình nóng lạnh, tủ quần áo, bàn học. Đang trống sẵn sàng dọn vào ở ngay.",
        price: 3500000, area: 24,
        address: "Số 20 ngõ 20 Hồ Tùng Mậu, Phường Mai Dịch, Hà Nội",
        district: "Phường Mai Dịch", province: "Hà Nội",
        type: "Phòng trọ", status: "Còn trống", postStatus: "approved",
        electricPrice: 3500, waterPrice: 80000, internetPrice: 80000,
        amenities: ["WiFi", "Điều hòa", "WC riêng", "Chỗ để xe", "Bảo vệ 24/7"],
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
        amenities: ["WiFi", "Điều hòa", "WC riêng", "Bếp", "Máy giặt", "Tủ lạnh", "Thang máy", "Ban công"],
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
        amenities: ["WiFi", "Điều hòa", "WC riêng", "Chỗ để xe"],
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
        amenities: ["WiFi", "Điều hòa", "WC riêng", "Bếp", "Tủ lạnh", "Thang máy"],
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
        amenities: ["WiFi", "Điều hòa", "WC riêng", "Chỗ để xe", "Bảo vệ 24/7"],
        rating: 4.7, reviewCount: 2, imgIdx: 9,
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
        amenities: ["WiFi", "WC riêng", "Chỗ để xe"],
        rating: 4.5, reviewCount: 1, imgIdx: 10,
      },
      {
        title: "Căn hộ mini tầng 4 phố Phú Diễn - Đang bảo trì điều hòa",
        description: "Căn hộ đang tạm đóng tin đăng để bảo dưỡng toàn bộ hệ thống điện nước định kỳ trước khi mở đón khách mới.",
        price: 4100000, area: 27,
        address: "Số 55 Đường Phú Diễn, Phường Cầu Diễn, Hà Nội",
        district: "Phường Cầu Diễn", province: "Hà Nội",
        type: "Mini Apartment", status: "Ngừng kinh doanh", postStatus: "approved",
        electricPrice: 3800, waterPrice: 90000, internetPrice: 80000,
        amenities: ["WiFi", "Điều hòa", "WC riêng", "Thang máy"],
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
        await Review.create({
          rating: 5,
          comment: SAMPLE_REVIEWS[j % SAMPLE_REVIEWS.length],
          room_id: room.id,
          user_id: mainTenant.id,
        });
      }
    }

    // =========================================================================
    // 7. CAC PHONG KHAC TREN TOAN HE THONG (28 phong => TONG 40 PHONG TOAN SAN)
    // Tong hop 40 phong:
    //   - Con trong (approved): 24 phong (60%) phan bo deu 7 Phuong/Xa -> Admin Pie 1 co 5 lat cat dep!
    //       + Phường Cầu Diễn: 5 phong trong (2 main + 3 other)
    //       + Phường Dịch Vọng Hậu: 5 phong trong (2 main + 3 other)
    //       + Phường Mai Dịch: 4 phong trong (1 main + 3 other)
    //       + Phường Bến Nghé: 4 phong trong
    //       + Phường Hải Châu 1: 3 phong trong (nhom Khu vuc khac)
    //       + Phường Tân Định: 2 phong trong (nhom Khu vuc khac)
    //       + Phường Phước Mỹ: 1 phong trong (nhom Khu vuc khac) => Khu vuc khac = 6!
    //   - Không còn trống (approved): 8 phong (20%) (5 main + 3 other)
    //   - Ngừng kinh doanh (approved): 4 phong (10%) (2 main + 2 other)
    //   - Chờ duyệt (pending): 4 phong (10%) -> Admin Pie 2 co du 4 lat cat ro rang!
    // =========================================================================
    const otherRoomsData = [
      // --- HA NOI: Con trong (9 phong -> +5 main = 14 phong trong HN) ---
      {
        title: "Phòng trọ cao cấp ngõ 332 Cầu Diễn gần ĐH Tài Nguyên Môi Trường",
        description: "Phòng trọ khép kín sạch đẹp, an ninh tốt, giờ giấc tự do, khóa cổng vân tay thông minh.",
        price: 3400000, area: 24,
        address: "332 Cầu Diễn, Phường Cầu Diễn, Hà Nội",
        district: "Phường Cầu Diễn", province: "Hà Nội",
        type: "Phòng trọ", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[4], imgIdx: 12,
      },
      {
        title: "Căn hộ Studio mặt phố Cầu Diễn full nội thất hiện đại",
        description: "Studio có ban công riêng nhìn ra phố, tràn ngập ánh sáng tự nhiên, phù hợp người đi làm.",
        price: 4900000, area: 32,
        address: "142 Cầu Diễn, Phường Cầu Diễn, Hà Nội",
        district: "Phường Cầu Diễn", province: "Hà Nội",
        type: "Studio", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[4], imgIdx: 13,
      },
      {
        title: "Phòng trọ mới xây ngõ 196 Cầu Diễn - Khu dân trí cao",
        description: "Phòng mới hoàn thiện, vệ sinh khép kín, đầy đủ điều hòa, bình nóng lạnh và tủ quần áo.",
        price: 3600000, area: 25,
        address: "196 Cầu Diễn, Phường Cầu Diễn, Hà Nội",
        district: "Phường Cầu Diễn", province: "Hà Nội",
        type: "Phòng trọ", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[4], imgIdx: 0,
      },
      {
        title: "Phòng trọ mới xây ngõ 68 Trần Thái Tông - Dịch Vọng Hậu",
        description: "Phòng mới tinh, có máy giặt sân thượng, chỗ để xe rộng rãi, gần công viên Cầu Giấy.",
        price: 4000000, area: 26,
        address: "68 Trần Thái Tông, Phường Dịch Vọng Hậu, Hà Nội",
        district: "Phường Dịch Vọng Hậu", province: "Hà Nội",
        type: "Phòng trọ", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[3], imgIdx: 1,
      },
      {
        title: "Chung cư mini cao cấp ngõ 45 Trần Thái Tông",
        description: "Trang bị thang máy thẻ từ, hệ thống PCCC đạt chuẩn nghiệm thu, nội thất gỗ hiện đại.",
        price: 4600000, area: 28,
        address: "45 Trần Thái Tông, Phường Dịch Vọng Hậu, Hà Nội",
        district: "Phường Dịch Vọng Hậu", province: "Hà Nội",
        type: "Mini Apartment", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[3], imgIdx: 2,
      },
      {
        title: "Phòng khép kín ngõ 82 Dịch Vọng Hậu - Gần ĐH Quốc Gia",
        description: "Phòng thoáng sáng, bàn học và kệ sách lắp sẵn, rất phù hợp sinh viên và nhân viên văn phòng.",
        price: 3700000, area: 24,
        address: "82 Dịch Vọng Hậu, Phường Dịch Vọng Hậu, Hà Nội",
        district: "Phường Dịch Vọng Hậu", province: "Hà Nội",
        type: "Phòng trọ", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[3], imgIdx: 3,
      },
      {
        title: "Phòng trọ khép kín ngõ 105 Doãn Kế Thiện - Gần ĐH Thương Mại",
        description: "Vị trí thuận tiện gần ĐH Thương Mại, ĐH Sư Phạm và ĐH Quốc Gia Hà Nội.",
        price: 3600000, area: 25,
        address: "105 Doãn Kế Thiện, Phường Mai Dịch, Hà Nội",
        district: "Phường Mai Dịch", province: "Hà Nội",
        type: "Phòng trọ", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[4], imgIdx: 4,
      },
      {
        title: "Studio gác lửng cao cấp phố Trần Bình - Mai Dịch",
        description: "Studio đầy đủ tiện nghi, giường nệm êm ái, tủ lạnh 2 cánh và bếp từ riêng trong phòng.",
        price: 4500000, area: 30,
        address: "56 Trần Bình, Phường Mai Dịch, Hà Nội",
        district: "Phường Mai Dịch", province: "Hà Nội",
        type: "Studio", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[4], imgIdx: 5,
      },
      {
        title: "Phòng khép kín ban công ngõ 84 Trần Bình Mai Dịch",
        description: "Phòng có cửa sổ lớn đón gió mát, WC rộng rãi có bình nóng lạnh, an ninh 24/7.",
        price: 3300000, area: 22,
        address: "84 Trần Bình, Phường Mai Dịch, Hà Nội",
        district: "Phường Mai Dịch", province: "Hà Nội",
        type: "Phòng trọ", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[4], imgIdx: 6,
      },

      // --- TP. HO CHI MINH: Con trong (6 phong) ---
      {
        title: "Căn hộ Studio dịch vụ cao cấp Mạc Đĩnh Chi - Phường Bến Nghé",
        description: "Ngay trung tâm Quận 1, khu phố an ninh, bảo vệ trực 24/7, nội thất sang trọng đầy đủ.",
        price: 7500000, area: 35,
        address: "24 Mạc Đĩnh Chi, Phường Bến Nghé, TP. Hồ Chí Minh",
        district: "Phường Bến Nghé", province: "TP. Hồ Chí Minh",
        type: "Studio", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[2], imgIdx: 7,
      },
      {
        title: "Phòng trọ cao cấp ban công đường Nguyễn Du - Phường Bến Nghé",
        description: "Gần công viên 30/4 và khu văn phòng trung tâm, thiết kế sáng sủa, yên tĩnh.",
        price: 6800000, area: 30,
        address: "112 Nguyễn Du, Phường Bến Nghé, TP. Hồ Chí Minh",
        district: "Phường Bến Nghé", province: "TP. Hồ Chí Minh",
        type: "Phòng trọ", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[2], imgIdx: 8,
      },
      {
        title: "Căn hộ 1 phòng ngủ đường Lý Tự Trọng - Phường Bến Nghé",
        description: "Nội thất gỗ tự nhiên, sofa da, ban công rộng thoáng và thang máy thẻ từ riêng biệt.",
        price: 8500000, area: 40,
        address: "85 Lý Tự Trọng, Phường Bến Nghé, TP. Hồ Chí Minh",
        district: "Phường Bến Nghé", province: "TP. Hồ Chí Minh",
        type: "Căn hộ", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[2], imgIdx: 9,
      },
      {
        title: "Studio hiện đại đường Tôn Đức Thắng - View sông Sài Gòn",
        description: "Tầm nhìn thoáng đẹp hướng sông Sài Gòn, đầy đủ tiện ích nội thất cao cấp dọn vào ở ngay.",
        price: 9000000, area: 38,
        address: "12 Tôn Đức Thắng, Phường Bến Nghé, TP. Hồ Chí Minh",
        district: "Phường Bến Nghé", province: "TP. Hồ Chí Minh",
        type: "Studio", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[2], imgIdx: 10,
      },
      {
        title: "Phòng trọ gác lửng sạch đẹp đường Trần Quang Khải - Tân Định",
        description: "Gần chợ Tân Định, khu ẩm thực phong phú, giờ giấc tự do không chung chủ.",
        price: 4500000, area: 25,
        address: "145 Trần Quang Khải, Phường Tân Định, TP. Hồ Chí Minh",
        district: "Phường Tân Định", province: "TP. Hồ Chí Minh",
        type: "Phòng trọ", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[0], imgIdx: 11,
      },
      {
        title: "Căn hộ mini ban công đường Hai Bà Trưng - Phường Tân Định",
        description: "Trang bị máy lạnh, máy giặt, kệ bếp đá hoa cương và khóa từ thông minh.",
        price: 5500000, area: 28,
        address: "260 Hai Bà Trưng, Phường Tân Định, TP. Hồ Chí Minh",
        district: "Phường Tân Định", province: "TP. Hồ Chí Minh",
        type: "Mini Apartment", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[1], imgIdx: 12,
      },

      // --- DA NANG: Con trong (4 phong) ---
      {
        title: "Căn hộ dịch vụ mặt tiền đường Bạch Đằng - Phường Hải Châu 1",
        description: "View trực diện sông Hàn, đi bộ ra tuyến phố ven sông chỉ 1 phút, không gian rộng rãi.",
        price: 6000000, area: 36,
        address: "128 Bạch Đằng, Phường Hải Châu 1, Đà Nẵng",
        district: "Phường Hải Châu 1", province: "Đà Nẵng",
        type: "Căn hộ", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[6], imgIdx: 13,
      },
      {
        title: "Studio full nội thất đường Trần Phú - Phường Hải Châu 1",
        description: "Nằm ngay trung tâm thành phố Đà Nẵng, nội thất đồng bộ, yên tĩnh và an ninh cao.",
        price: 5200000, area: 32,
        address: "45 Trần Phú, Phường Hải Châu 1, Đà Nẵng",
        district: "Phường Hải Châu 1", province: "Đà Nẵng",
        type: "Studio", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[6], imgIdx: 0,
      },
      {
        title: "Phòng trọ khép kín đường Hùng Vương - Phường Hải Châu 1",
        description: "Cạnh chợ Hàn và trung tâm thương mại, sinh hoạt mua sắm hàng ngày vô cùng thuận tiện.",
        price: 3500000, area: 24,
        address: "92 Hùng Vương, Phường Hải Châu 1, Đà Nẵng",
        district: "Phường Hải Châu 1", province: "Đà Nẵng",
        type: "Phòng trọ", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[6], imgIdx: 1,
      },
      {
        title: "Studio gần bãi biển Mỹ Khê đường Võ Văn Kiệt - Phước Mỹ",
        description: "Đi bộ ra bãi biển Mỹ Khê chỉ vài phút, không khí trong lành thoáng mát quanh năm.",
        price: 5000000, area: 30,
        address: "15 Võ Văn Kiệt, Phường Phước Mỹ, Đà Nẵng",
        district: "Phường Phước Mỹ", province: "Đà Nẵng",
        type: "Studio", status: "Còn trống", postStatus: "approved",
        owner: createdOtherLandlords[5], imgIdx: 2,
      },

      // --- 3 PHONG DANG THUE CUA CHU TRO KHAC (de Admin Pie 2 co 8 phong Dang thue = 20%) ---
      {
        title: "Căn hộ mini đường Đinh Tiên Hoàng - Phường Tân Định",
        description: "Phòng đầy đủ nội thất, hiện đã có khách thuê hợp đồng dài hạn 12 tháng.",
        price: 4600000, area: 26,
        address: "78 Đinh Tiên Hoàng, Phường Tân Định, TP. Hồ Chí Minh",
        district: "Phường Tân Định", province: "TP. Hồ Chí Minh",
        type: "Mini Apartment", status: "Không còn trống", postStatus: "approved",
        owner: createdOtherLandlords[0], imgIdx: 3,
      },
      {
        title: "Căn hộ dịch vụ ban công đường Hồ Nghinh - Phước Mỹ",
        description: "Căn hộ ban công đón gió biển, bảo vệ trực 24/7, hiện đã được thuê kín.",
        price: 5800000, area: 35,
        address: "68 Hồ Nghinh, Phường Phước Mỹ, Đà Nẵng",
        district: "Phường Phước Mỹ", province: "Đà Nẵng",
        type: "Căn hộ", status: "Không còn trống", postStatus: "approved",
        owner: createdOtherLandlords[5], imgIdx: 4,
      },
      {
        title: "Phòng trọ khép kín đường Pasteur - Phường Hải Châu 1",
        description: "Đầy đủ bếp từ, tủ lạnh 2 cánh, máy giặt riêng. Đã ký hợp đồng cho thuê năm 2026.",
        price: 4800000, area: 28,
        address: "34 Pasteur, Phường Hải Châu 1, Đà Nẵng",
        district: "Phường Hải Châu 1", province: "Đà Nẵng",
        type: "Phòng trọ", status: "Không còn trống", postStatus: "approved",
        owner: createdOtherLandlords[6], imgIdx: 5,
      },

      // --- 2 PHONG NGUNG KINH DOANH CUA CHU TRO KHAC (de Admin Pie 2 co 4 phong Ngung KD = 10%) ---
      {
        title: "Phòng trọ tầng 1 đường Hà Bổng - Tạm ngừng nâng cấp",
        description: "Phòng tạm đóng để cải tạo khu bếp và thay mới toàn bộ rèm cửa.",
        price: 3800000, area: 25,
        address: "42 Hà Bổng, Phường Phước Mỹ, Đà Nẵng",
        district: "Phường Phước Mỹ", province: "Đà Nẵng",
        type: "Phòng trọ", status: "Ngừng kinh doanh", postStatus: "approved",
        owner: createdOtherLandlords[5], imgIdx: 6,
      },
      {
        title: "Studio tầng 5 đường Nguyễn Gia Trí - Đang sửa chữa",
        description: "Tạm ngừng kinh doanh trong thời gian bảo trì hệ thống thang máy tòa nhà.",
        price: 5100000, area: 29,
        address: "48 Nguyễn Gia Trí, Phường Tân Định, TP. Hồ Chí Minh",
        district: "Phường Tân Định", province: "TP. Hồ Chí Minh",
        type: "Studio", status: "Ngừng kinh doanh", postStatus: "approved",
        owner: createdOtherLandlords[0], imgIdx: 7,
      },

      // --- 4 PHONG DANG CHO DUYET (pending) DE ADMIN KIEM DUYET & HIEN THI PIE 2 (10%) ---
      {
        title: "Phòng trọ mới xây ngõ 180 Cầu Diễn cần duyệt đăng",
        description: "Phòng trọ mới hoàn thiện xong, đầy đủ điều hòa, nóng lạnh, giường tủ, ưu tiên khách ở lâu dài.",
        price: 3200000, area: 23,
        address: "180 Cầu Diễn, Phường Cầu Diễn, Hà Nội",
        district: "Phường Cầu Diễn", province: "Hà Nội",
        type: "Phòng trọ", status: "Còn trống", postStatus: "pending",
        owner: createdOtherLandlords[4], imgIdx: 8,
      },
      {
        title: "Studio view biển Sơn Trà mới hoàn thiện tháng này",
        description: "Căn hộ mới chưa qua sử dụng, đầy đủ bếp và máy giặt riêng, hỗ trợ xem phòng linh hoạt.",
        price: 4500000, area: 28,
        address: "88 Võ Nguyên Giáp, Phường Phước Mỹ, Đà Nẵng",
        district: "Phường Phước Mỹ", province: "Đà Nẵng",
        type: "Studio", status: "Còn trống", postStatus: "pending",
        owner: createdOtherLandlords[5], imgIdx: 9,
      },
      {
        title: "Căn hộ mini ban công thoáng ngõ 38 Xuân Thủy",
        description: "Gần đại học Sư Phạm và đại học Quốc Gia, an ninh 24/7, thang máy tốc độ cao.",
        price: 4300000, area: 27,
        address: "38 Xuân Thủy, Phường Dịch Vọng Hậu, Hà Nội",
        district: "Phường Dịch Vọng Hậu", province: "Hà Nội",
        type: "Mini Apartment", status: "Còn trống", postStatus: "pending",
        owner: createdOtherLandlords[3], imgIdx: 10,
      },
      {
        title: "Phòng trọ full nội thất đường Nguyễn Thị Minh Khai",
        description: "Vị trí trung tâm thuận tiện đi lại, phòng có cửa sổ lớn và bếp riêng biệt.",
        price: 5900000, area: 31,
        address: "120 Nguyễn Thị Minh Khai, Phường Bến Nghé, TP. Hồ Chí Minh",
        district: "Phường Bến Nghé", province: "TP. Hồ Chí Minh",
        type: "Phòng trọ", status: "Còn trống", postStatus: "pending",
        owner: createdOtherLandlords[2], imgIdx: 11,
      },
    ];

    for (const r of otherRoomsData) {
      const room = await Room.create({
        title: r.title,
        description: r.description,
        price: r.price,
        area: r.area,
        address: r.address,
        district: r.district,
        province: r.province,
        type: r.type,
        status: r.status,
        postStatus: r.postStatus,
        electricPrice: 3800,
        waterPrice: 90000,
        internetPrice: 80000,
        amenities: ["WiFi", "Điều hòa", "WC riêng", "Bếp", "Tủ lạnh", "Chỗ để xe"],
        images: ROOM_IMAGE_SETS[r.imgIdx % ROOM_IMAGE_SETS.length],
        rating: 4.8,
        reviewCount: 2,
        owner_id: r.owner.id,
      });

      if (r.postStatus === "approved") {
        await Review.create({
          rating: 5,
          comment: SAMPLE_REVIEWS[r.imgIdx % SAMPLE_REVIEWS.length],
          room_id: room.id,
          user_id: mainTenant.id,
        });
      }
    }

    // =========================================================================
    // 8. HOP DONG DIEN TU (5 HOP DONG DANG HIEU LUC CUA CHU TRO CHINH TRAI T1..T5/2026)
    // =========================================================================
    const contractSpecs = [
      { room: mainLandlordRooms[0], tenant: mainTenant, start: "2026-01-01", end: "2027-01-01", note: "Hợp đồng thuê dài hạn 12 tháng. Đã đóng tiền cọc 1 tháng." },
      { room: mainLandlordRooms[1], tenant: createdOtherTenants[0], start: "2026-02-01", end: "2027-02-01", note: "Hợp đồng thuê căn hộ mini 12 tháng." },
      { room: mainLandlordRooms[2], tenant: createdOtherTenants[1], start: "2026-03-01", end: "2027-03-01", note: "Hợp đồng thuê Studio ngõ 84 Chùa Láng 12 tháng." },
      { room: mainLandlordRooms[3], tenant: createdOtherTenants[2], start: "2026-04-01", end: "2027-04-01", note: "Hợp đồng thuê phòng gần ĐH Bách Khoa." },
      { room: mainLandlordRooms[4], tenant: createdOtherTenants[3], start: "2026-05-01", end: "2027-05-01", note: "Hợp đồng thuê căn hộ 1PN Xuân Thủy." },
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
        status: "active",
        note: c.note,
        room_id: c.room.id,
        tenant_id: c.tenant.id,
        landlord_id: mainLandlord.id,
      });
    }

    // =========================================================================
    // 9. LICH HEN XEM PHONG (BOOKINGS)
    // =========================================================================
    const primaryRentedRoom = mainLandlordRooms[0];
    const availableRoom1 = mainLandlordRooms[5]; // Ho Tung Mau
    const availableRoom2 = mainLandlordRooms[6]; // Duy Tan
    const availableRoom3 = mainLandlordRooms[7]; // Cau Dien

    await Booking.create({
      room_id: availableRoom1.id,
      tenant_id: mainTenant.id,
      date: "2026-12-05",
      time: "Ca Sáng (07:00 - 11:00)",
      note: "Em muốn đến xem phòng trực tiếp vào khoảng 9h sáng thứ 7 ạ.",
      status: "confirmed",
    });
    await Booking.create({
      room_id: availableRoom2.id,
      tenant_id: mainTenant.id,
      date: "2026-12-07",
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
      roomId: mainLandlordRooms[6].id,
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
    // 12. THONG BAO & YEU THICH
    // =========================================================================
    await Notification.create({
      recipient_id: mainLandlord.id,
      type: "booking",
      title: "Có khách đặt lịch xem phòng",
      body: `Khách thuê ${mainTenant.name} đã đặt lịch xem phòng "${availableRoom2.title}" vào ca Chiều (14:00 - 17:00).`,
      read: false,
      link: "/landlord/dashboard",
    });
    await Notification.create({
      recipient_id: mainLandlord.id,
      type: "system",
      title: "Yêu cầu bảo trì mới",
      body: `Phòng "${primaryRentedRoom.title}" có yêu cầu bảo trì: "Vòi nước bồn rửa mặt bị rỉ nước".`,
      read: false,
      link: "/landlord/maintenance",
    });
    await Notification.create({
      recipient_id: mainTenant.id,
      type: "booking",
      title: "Lịch hẹn xem phòng đã được xác nhận",
      body: `Chủ trọ Bùi Hoàng Nam đã xác nhận lịch hẹn xem phòng "${availableRoom1.title}" vào ca Sáng.`,
      read: false,
      link: "/my-bookings",
    });
    await Notification.create({
      recipient_id: mainTenant.id,
      type: "system",
      title: "Hợp đồng điện tử đã có hiệu lực",
      body: `Hợp đồng thuê phòng "${primaryRentedRoom.title}" đã được kích hoạt trên hệ thống.`,
      read: true,
      link: "/my-contracts",
    });

    await Wishlist.create({ user_id: mainTenant.id, room_id: availableRoom1.id });
    await Wishlist.create({ user_id: mainTenant.id, room_id: availableRoom2.id });

    console.log("==================================================");
    console.log("SEED THANH CONG 100%!");
    console.log("  - Admin:      admin@gmail.com / 123456 (Nguyen Hoang Nam)");
    console.log("  - Chu tro:    boa645481@gmail.com / 123456 (Bui Hoang Nam) - 12 phong (5 dang thue, 5 trong, 2 ngung KD)");
    console.log("  - Khach thue: congpham1312@gmail.com / 123456 (Pham Hai Cong)");
    console.log("  - Tong tai khoan: 15 (1 admin, 8 chu tro, 6 khach thue - 1 da khoa)");
    console.log("  - Tong phong: 40 (24 con trong da duyet, 8 dang thue, 4 ngung KD, 4 cho duyet)");
    console.log("==================================================");
    process.exit(0);
  } catch (error) {
    console.error("LOI TRONG QUA TRINH SEED DU LIEU:", error);
    process.exit(1);
  }
}

seed();
