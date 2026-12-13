const { Booking, Room, User } = require("../models/index");
const { sendNotification } = require("../utils/notify");

// POST /api/bookings — Khách đặt lịch
exports.createBooking = async (req, res) => {
  try {
    if (req.user.role !== "tenant") {
      return res.status(403).json({ message: "Chỉ tài khoản khách thuê mới có thể đặt lịch xem phòng!" });
    }
    const roomId = req.body.room || req.body.roomId;
    if (!roomId || !req.body.date) {
      return res.status(400).json({ message: "Vui lòng chọn phòng và ngày xem phòng!" });
    }
    const todayStr = new Date().toISOString().slice(0, 10);
    if (String(req.body.date) < todayStr) {
      return res.status(400).json({ message: "Ngày xem phòng không được nằm trong quá khứ!" });
    }
    const room = await Room.findByPk(roomId, {
      include: [{ model: User, as: "owner", attributes: ["id", "name"] }],
    });
    if (!room) {
      return res.status(404).json({ message: "Phòng trọ không tồn tại!" });
    }
    if (room.postStatus !== "approved" || room.status !== "Còn trống") {
      return res.status(400).json({ message: "Phòng trọ hiện không còn trống hoặc chưa được duyệt!" });
    }
    const existingPending = await Booking.findOne({
      where: { room_id: roomId, tenant_id: req.user.id, status: "pending" },
    });
    if (existingPending) {
      return res.status(400).json({ message: "Bạn đã có một lịch hẹn đang chờ xác nhận cho phòng này!" });
    }

    const defaultShift = "Ca Sáng (07:00 - 11:00)";
    const bookingTime = req.body.time || defaultShift;
    const booking = await Booking.create({
      date: req.body.date,
      time: bookingTime,
      note: req.body.note ? String(req.body.note).trim() : "",
      status: "pending",
      tenant_id: req.user.id,
      room_id: roomId,
    });
    if (room.owner) {
      await sendNotification(req, {
        recipient_id: room.owner.id,
        type: "booking",
        title: "📅 Có khách đặt lịch xem phòng",
        body: `${req.user.name || "Khách"} muốn xem phòng "${room.title}" vào ${req.body.date} lúc ${bookingTime}`,
        link: "/landlord/rooms",
      });
    }
    res.status(201).json({ message: "Đặt lịch thành công!", booking });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server", error: err.message });
  }
};

// GET /api/bookings — Lịch đặt của tenant
exports.getTenantBookings = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      where: { tenant_id: req.user.id },
      include: [{ model: Room, as: "room", attributes: ["id", "title", "address", "price", "images", "owner_id"] }],
      order: [["created_at", "DESC"]],
    });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// GET /api/bookings/landlord — Chủ nhà xem lịch đặt
exports.getLandlordBookings = async (req, res) => {
  try {
    const myRooms = await Room.findAll({ where: { owner_id: req.user.id }, attributes: ["id"] });
    const roomIds = myRooms.map((r) => r.id);
    const bookings = await Booking.findAll({
      where: { room_id: roomIds },
      include: [
        { model: Room, as: "room", attributes: ["id", "title", "address"] },
        { model: User, as: "tenant", attributes: ["id", "name", "phone", "email"] },
      ],
      order: [["created_at", "DESC"]],
    });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// PUT /api/bookings/:id — Cập nhật trạng thái
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["confirmed", "cancelled"].includes(status)) {
      return res.status(400).json({ message: "Trạng thái lịch hẹn không hợp lệ!" });
    }
    const booking = await Booking.findByPk(req.params.id, {
      include: [
        { model: User, as: "tenant", attributes: ["id", "name"] },
        { model: Room, as: "room", attributes: ["id", "title", "owner_id"] },
      ],
    });
    if (!booking) return res.status(404).json({ message: "Không tìm thấy" });

    const isTenantOwner = booking.tenant_id === req.user.id;
    const isLandlordOwner = booking.room && booking.room.owner_id === req.user.id;

    if (req.user.role === "tenant") {
      if (!isTenantOwner) {
        return res.status(403).json({ message: "Bạn không có quyền thao tác lịch hẹn này!" });
      }
      if (status !== "cancelled") {
        return res.status(403).json({ message: "Khách thuê chỉ được phép hủy lịch hẹn!" });
      }
    } else if (req.user.role === "landlord") {
      if (!isLandlordOwner) {
        return res.status(403).json({ message: "Bạn không có quyền xử lý lịch hẹn của phòng khác!" });
      }
    }

    await booking.update({ status });

    if (isTenantOwner && status === "cancelled" && booking.room?.owner_id) {
      await sendNotification(req, {
        recipient_id: booking.room.owner_id,
        type: "booking",
        title: "❌ Khách thuê đã hủy lịch xem phòng",
        body: `Khách thuê ${req.user.name || "Khách"} đã hủy lịch xem phòng "${booking.room?.title}" ngày ${booking.date}.`,
        link: "/landlord/rooms",
      });
    } else if (booking.tenant?.id) {
      const statusText = status === "confirmed" ? "✅ đã xác nhận" : "❌ đã huỷ";
      await sendNotification(req, {
        recipient_id: booking.tenant.id,
        type: "booking",
        title: `Lịch xem phòng ${statusText}`,
        body: `Chủ nhà ${statusText} lịch xem phòng "${booking.room?.title}" của bạn`,
        link: "/my-bookings",
      });
    }

    res.json({ message: "Cập nhật thành công!", booking });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
};