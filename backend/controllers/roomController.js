const { Op } = require("sequelize");
const { Room, User } = require("../models/index");
const { sendNotification, notifyAdmins } = require("../utils/notify");

const ALLOWED_ROOM_FIELDS = [
  "title", "description", "price", "area", "address", "district", "province",
  "type", "status", "electricPrice", "waterPrice", "internetPrice", "amenities", "images"
];

function pickRoomFields(body) {
  const data = {};
  for (const key of ALLOWED_ROOM_FIELDS) {
    if (body[key] !== undefined) data[key] = body[key];
  }
  return data;
}

// 1. Lấy danh sách phòng của chủ nhà hiện tại
exports.getMyRooms = async (req, res) => {
  try {
    const rooms = await Room.findAll({
      where: { owner_id: req.user.id },
      order: [["created_at", "DESC"]],
    });
    res.json({ rooms, total: rooms.length });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// 2. Admin lấy tất cả các phòng trong hệ thống
exports.getAllRoomsAdmin = async (req, res) => {
  try {
    const rooms = await Room.findAll({
      include: [{ model: User, as: "owner", attributes: ["id", "name", "phone", "email"] }],
      order: [["created_at", "DESC"]],
    });
    res.json({ rooms, total: rooms.length });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// 3. Lấy danh sách phòng công khai 
exports.getRoomsListing = async (req, res) => {
  try {
    const { province, district, type, minPrice, maxPrice, search, sort, page = 1, limit = 9 } = req.query;
    const conditions = [{ postStatus: "approved", status: "Còn trống" }];

    // 1. Lọc theo Tỉnh / Thành phố (Bắt buộc thỏa mãn nếu có chỉ định, không để lọt tỉnh khác)
    if (province && province !== "Tất cả") {
      const cleanProv = province.replace(/^TP\.?\s*/i, "").trim();
      conditions.push({
        [Op.or]: [
          { province: { [Op.like]: `%${cleanProv}%` } },
          { address: { [Op.like]: `%${cleanProv}%` } }
        ]
      });
    }

    // 2. Lọc theo Phường / Quận
    if (district && district !== "Tất cả") {
      const cleanDist = district.trim().replace(/^Phường\s+/i, "");
      conditions.push({
        [Op.or]: [
          { district: { [Op.like]: `%${cleanDist}%` } },
          { address: { [Op.like]: `%${cleanDist}%` } }
        ]
      });
    }

    // 3. Lọc theo Loại phòng
    if (type && type !== "Tất cả") {
      conditions.push({ type: type.trim() });
    }

    // 4. Lọc theo Giá
    if (minPrice || maxPrice) {
      const priceCond = {};
      if (minPrice) priceCond[Op.gte] = Number(minPrice);
      if (maxPrice) priceCond[Op.lte] = Number(maxPrice);
      conditions.push({ price: priceCond });
    }

    // 5. Tìm kiếm từ khóa (Tìm theo title, address, district)
    if (search && search.trim()) {
      const s = search.trim();
      conditions.push({
        [Op.or]: [
          { title: { [Op.like]: `%${s}%` } },
          { address: { [Op.like]: `%${s}%` } },
          { district: { [Op.like]: `%${s}%` } }
        ]
      });
    }

    const where = { [Op.and]: conditions };

    let order = [["created_at", "DESC"]];
    if (sort === "price_asc") order = [["price", "ASC"]];
    else if (sort === "price_desc") order = [["price", "DESC"]];

    const offset = (Number(page) - 1) * Number(limit);
    const { count: total, rows: rooms } = await Room.findAndCountAll({
      where,
      include: [{ model: User, as: "owner", attributes: ["id", "name", "phone"] }],
      order,
      offset,
      limit: Number(limit),
    });

    res.json({ rooms, total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// 4. Chi tiết một phòng
exports.getRoomById = async (req, res) => {
  try {
    const room = await Room.findByPk(req.params.id, {
      include: [{ model: User, as: "owner", attributes: ["id", "name", "phone", "email"] }],
    });
    if (!room) return res.status(404).json({ message: "Không tìm thấy phòng" });
    res.json(room);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// 5. Tạo phòng mới
exports.createRoom = async (req, res) => {
  try {
    const data = pickRoomFields(req.body);
    if (!data.title || !String(data.title).trim()) {
      return res.status(400).json({ message: "Vui lòng nhập tiêu đề phòng trọ!" });
    }
    if (!data.address || !String(data.address).trim()) {
      return res.status(400).json({ message: "Vui lòng nhập địa chỉ phòng trọ!" });
    }
    if (!data.price || Number(data.price) <= 0) {
      return res.status(400).json({ message: "Giá thuê phòng phải lớn hơn 0!" });
    }
    const room = await Room.create({
      ...data,
      title: String(data.title).trim(),
      address: String(data.address).trim(),
      price: Number(data.price),
      status: "Còn trống",
      postStatus: "pending",
      owner_id: req.user.id,
    });
    // Gửi thông báo tức thời tới Quản trị viên để duyệt bài mới
    await notifyAdmins(req, {
      type: "system",
      title: "🏠 Bài đăng phòng trọ mới chờ duyệt",
      body: `Chủ trọ ${req.user.name || "Chủ nhà"} vừa đăng tin "${room.title}" (${room.district || room.province || ""}) cần phê duyệt.`,
      link: "/admin/dashboard?tab=rooms",
    });
    res.status(201).json({ message: "Tạo phòng thành công!", room });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// 6. Cập nhật thông tin phòng
exports.updateRoom = async (req, res) => {
  try {
    const room = await Room.findByPk(req.params.id);
    if (!room) return res.status(404).json({ message: "Không tìm thấy phòng" });
    if (room.owner_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Không có quyền chỉnh sửa" });
    }
    const data = pickRoomFields(req.body);
    if (data.price !== undefined && Number(data.price) <= 0) {
      return res.status(400).json({ message: "Giá thuê phòng phải lớn hơn 0!" });
    }
    await room.update(data);
    res.json({ message: "Cập nhật thành công!", room });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// 7. Chuyển trạng thái kinh doanh phòng (Thay thế xóa cứng để bảo vệ toàn vẹn lịch sử hợp đồng & hóa đơn)
exports.deleteRoom = async (req, res) => {
  try {
    const room = await Room.findByPk(req.params.id);
    if (!room) return res.status(404).json({ message: "Không tìm thấy phòng" });
    
    // Theo quy định thực tế: Admin không có quyền can thiệp vào tài sản phòng của chủ trọ
    if (room.owner_id !== req.user.id) {
      return res.status(403).json({ message: "Chỉ chủ trọ sở hữu mới có quyền thay đổi trạng thái kinh doanh phòng này!" });
    }

    if (room.status === "Đang thuê" || room.status === "Không còn trống") {
      return res.status(400).json({ 
        message: "Phòng đang có hợp đồng thuê hoạt động. Vui lòng thanh lý hoặc kết thúc hợp đồng trước khi ngừng kinh doanh." 
      });
    }

    const newStatus = room.status === "Ngừng kinh doanh" ? "Còn trống" : "Ngừng kinh doanh";
    await room.update({ status: newStatus });

    res.json({ 
      message: newStatus === "Ngừng kinh doanh" 
        ? "Đã chuyển phòng sang trạng thái 'Ngừng kinh doanh' (Lịch sử hợp đồng & tài chính được bảo toàn nguyên vẹn)." 
        : "Đã kích hoạt mở lại kinh doanh, phòng sẵn sàng đón khách thuê mới!",
      room
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// 8. Duyệt bài đăng (Admin)
exports.approveRoom = async (req, res) => {
  try {
    const room = await Room.findByPk(req.params.id);
    if (!room) return res.status(404).json({ message: "Không tìm thấy" });
    await room.update({ postStatus: "approved", rejectReason: null });
    if (room.owner_id) {
      await sendNotification(req, {
        recipient_id: room.owner_id,
        type: "system",
        title: "✅ Bài đăng phòng trọ đã được duyệt",
        body: `Tin đăng "${room.title}" đã được quản trị viên phê duyệt và hiển thị công khai.`,
        link: "/landlord/rooms",
      });
    }
    res.json({ message: "Đã duyệt bài đăng!", room });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// 9. Từ chối bài đăng (Admin)
exports.rejectRoom = async (req, res) => {
  try {
    const room = await Room.findByPk(req.params.id);
    if (!room) return res.status(404).json({ message: "Không tìm thấy" });
    const reason = req.body?.rejectReason ? String(req.body.rejectReason).trim() : null;
    await room.update({ postStatus: "rejected", rejectReason: reason });
    if (room.owner_id) {
      await sendNotification(req, {
        recipient_id: room.owner_id,
        type: "system",
        title: "❌ Bài đăng phòng trọ bị từ chối",
        body: reason
          ? `Tin đăng "${room.title}" bị từ chối với lý do: ${reason}`
          : `Tin đăng "${room.title}" không đạt yêu cầu kiểm duyệt.`,
        link: "/landlord/rooms",
      });
    }
    res.json({ message: "Đã từ chối bài đăng!", room });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};