const { Op } = require("sequelize");
const { Maintenance, Room, User, Contract } = require("../models/index");
const { sendNotification } = require("../utils/notify");

// GET /api/maintenance — Xem danh sách bảo trì
exports.getMaintenanceList = async (req, res) => {
  try {
    if (req.user.role === "tenant") {
      // Tìm các phòng khách thuê đang có hợp đồng hoạt động
      const myContracts = await Contract.findAll({
        where: { tenant_id: req.user.id, status: "active" },
        attributes: ["room_id"],
      });
      const rentedRoomIds = myContracts.map((c) => c.room_id).filter(Boolean);

      const whereClause =
        rentedRoomIds.length > 0
          ? {
              [Op.or]: [
                { reported_by_id: req.user.id },
                { room_id: rentedRoomIds },
              ],
            }
          : { reported_by_id: req.user.id };

      const list = await Maintenance.findAll({
        where: whereClause,
        include: [
          { model: Room, as: "room", attributes: ["id", "title", "address", "images", "district", "province", "price"] },
          { model: User, as: "reportedBy", attributes: ["id", "name", "phone", "email"] },
        ],
        order: [["created_at", "DESC"]],
      });
      return res.json(list);
    }

    // Nếu là chủ nhà
    if (req.user.role === "landlord") {
      const myRooms = await Room.findAll({ where: { owner_id: req.user.id }, attributes: ["id"] });
      const roomIds = myRooms.map((r) => r.id);
      if (roomIds.length === 0) {
        return res.json([]);
      }
      const list = await Maintenance.findAll({
        where: { room_id: roomIds },
        include: [
          { model: Room, as: "room", attributes: ["id", "title", "address", "images", "district", "province"] },
          { model: User, as: "reportedBy", attributes: ["id", "name", "phone", "email"] },
        ],
        order: [["created_at", "DESC"]],
      });
      return res.json(list);
    }

    // Nếu là admin
    const list = await Maintenance.findAll({
      include: [
        { model: Room, as: "room", attributes: ["id", "title", "address", "images", "district", "province"] },
        { model: User, as: "reportedBy", attributes: ["id", "name", "phone", "email"] },
      ],
      order: [["created_at", "DESC"]],
    });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// POST /api/maintenance — Tạo yêu cầu bảo trì
exports.createMaintenance = async (req, res) => {
  try {
    const roomId = req.body.room || req.body.roomId;

    if (!roomId) {
      return res.status(400).json({ message: "Vui lòng chọn phòng cần bảo trì!" });
    }
    if (!req.body.title || !req.body.title.trim()) {
      return res.status(400).json({ message: "Vui lòng nhập tiêu đề sự cố!" });
    }
    if (!req.body.description || !req.body.description.trim()) {
      return res.status(400).json({ message: "Vui lòng nhập mô tả chi tiết!" });
    }

    const room = await Room.findByPk(roomId, {
      include: [{ model: User, as: "owner", attributes: ["id", "name", "email"] }],
    });
    if (!room) {
      return res.status(404).json({ message: "Không tìm thấy thông tin phòng trọ!" });
    }

    let reportedById = req.user.id;
    let safeStatus = "Chờ xử lý";
    let safeCost = 0;

    if (req.user.role === "tenant") {
      const activeContract = await Contract.findOne({
        where: { tenant_id: req.user.id, room_id: roomId, status: "active" },
      });
      if (!activeContract) {
        return res.status(403).json({ message: "Bạn chỉ có thể gửi yêu cầu bảo trì cho phòng đang có hợp đồng thuê!" });
      }
    } else if (req.user.role === "landlord") {
      if (room.owner_id !== req.user.id) {
        return res.status(403).json({ message: "Bạn chỉ có thể tạo phiếu bảo trì cho phòng do mình sở hữu!" });
      }
      reportedById = req.body.reportedBy || req.user.id;
      safeStatus = req.body.status || "Chờ xử lý";
      safeCost = req.body.cost === "" || req.body.cost === null || req.body.cost === undefined
        ? 0
        : Math.max(0, parseInt(String(req.body.cost).replace(/\D/g, ""), 10) || 0);
    } else {
      reportedById = req.body.reportedBy || req.user.id;
      safeStatus = req.body.status || "Chờ xử lý";
      safeCost = req.body.cost === "" || req.body.cost === null || req.body.cost === undefined
        ? 0
        : Math.max(0, parseInt(String(req.body.cost).replace(/\D/g, ""), 10) || 0);
    }

    const item = await Maintenance.create({
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      images: Array.isArray(req.body.images) ? req.body.images : [],
      cost: safeCost,
      status: safeStatus,
      reported_by_id: reportedById,
      room_id: roomId,
    });

    // Thông báo cho chủ trọ nếu người tạo là khách thuê
    if (room.owner && room.owner.id !== req.user.id) {
      await sendNotification(req, {
        recipient_id: room.owner.id,
        type: "maintenance",
        title: "🛠️ Yêu cầu bảo trì mới",
        body: `Khách thuê ${req.user.name || "Khách"} vừa gửi yêu cầu bảo trì: "${item.title}" cho phòng "${room.title}".`,
        link: "/landlord/maintenance",
      });
    } else if (room.owner && room.owner.id === req.user.id && reportedById !== req.user.id) {
      // Nếu chủ trọ tạo phiếu cho khách thuê thì thông báo cho khách thuê
      await sendNotification(req, {
        recipient_id: reportedById,
        type: "maintenance",
        title: "🛠️ Kế hoạch bảo trì phòng trọ",
        body: `Chủ nhà đã lên lịch bảo trì: "${item.title}" cho phòng "${room.title}".`,
        link: "/my-maintenance",
      });
    }

    // Nạp lại dữ liệu đầy đủ kèm Room và ReportedBy
    const fullItem = await Maintenance.findByPk(item.id, {
      include: [
        { model: Room, as: "room", attributes: ["id", "title", "address", "images", "district", "province"] },
        { model: User, as: "reportedBy", attributes: ["id", "name", "phone", "email"] },
      ],
    });

    res.status(201).json({ message: "Gửi yêu cầu bảo trì thành công!", item: fullItem });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// PUT /api/maintenance/:id — Cập nhật yêu cầu bảo trì
exports.updateMaintenance = async (req, res) => {
  try {
    const item = await Maintenance.findByPk(req.params.id, {
      include: [
        { model: Room, as: "room", attributes: ["id", "title", "owner_id"] },
        { model: User, as: "reportedBy", attributes: ["id", "name"] },
      ],
    });
    if (!item) return res.status(404).json({ message: "Không tìm thấy yêu cầu bảo trì" });

    // Kiểm tra quyền cập nhật: chỉ chủ trọ sở hữu phòng hoặc admin
    if (req.user.role === "tenant") {
      return res.status(403).json({ message: "Chỉ chủ trọ mới có quyền cập nhật tiến độ và chi phí bảo trì!" });
    }
    if (req.user.role === "landlord" && item.room && item.room.owner_id !== req.user.id) {
      return res.status(403).json({ message: "Bạn không có quyền quản lý bảo trì của phòng này!" });
    }

    const oldStatus = item.status;
    const updateData = {};

    if (req.body.title) updateData.title = req.body.title.trim();
    if (req.body.description) updateData.description = req.body.description.trim();
    if (req.body.status) updateData.status = req.body.status;
    if (req.body.note !== undefined) updateData.note = req.body.note;

    // Chuẩn hóa chi phí an toàn, không bao giờ để chuỗi rỗng gây lỗi BIGINT MySQL
    if (req.body.cost !== undefined) {
      updateData.cost =
        req.body.cost === "" || req.body.cost === null
          ? 0
          : Math.max(0, parseInt(String(req.body.cost).replace(/\D/g, ""), 10) || 0);
    }

    // Tự động cập nhật thời điểm hoàn thành
    if (req.body.status === "Hoàn thành") {
      updateData.resolvedAt = new Date();
    } else if (req.body.status && req.body.status !== "Hoàn thành") {
      updateData.resolvedAt = null;
    }

    await item.update(updateData);

    // Gửi thông báo cho khách thuê nếu trạng thái thay đổi
    if (
      req.body.status &&
      req.body.status !== oldStatus &&
      item.reportedBy &&
      item.reportedBy.id !== req.user.id
    ) {
      await sendNotification(req, {
        recipient_id: item.reportedBy.id,
        type: "maintenance",
        title: `🛠️ Cập nhật bảo trì: ${req.body.status}`,
        body: `Chủ nhà đã cập nhật trạng thái yêu cầu "${item.title}" thành "${req.body.status}".`,
        link: "/my-maintenance",
      });
    }

    res.json({ message: "Cập nhật thành công!", item });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// DELETE /api/maintenance/:id — Xóa yêu cầu bảo trì
exports.deleteMaintenance = async (req, res) => {
  try {
    const item = await Maintenance.findByPk(req.params.id, {
      include: [{ model: Room, as: "room", attributes: ["id", "owner_id"] }],
    });
    if (!item) return res.status(404).json({ message: "Không tìm thấy yêu cầu bảo trì" });

    // Khách thuê chỉ được hủy yêu cầu do chính mình tạo khi còn ở trạng thái "Chờ xử lý"
    if (req.user.role === "tenant") {
      if (item.reported_by_id !== req.user.id) {
        return res.status(403).json({ message: "Bạn không có quyền xóa yêu cầu này!" });
      }
      if (item.status !== "Chờ xử lý") {
        return res.status(400).json({ message: "Chỉ có thể hủy yêu cầu đang ở trạng thái 'Chờ xử lý'!" });
      }
    } else if (req.user.role === "landlord") {
      // Chủ trọ chỉ được xóa yêu cầu của các phòng thuộc quyền sở hữu của mình
      if (item.room && item.room.owner_id !== req.user.id) {
        return res.status(403).json({ message: "Bạn không có quyền xóa yêu cầu của phòng này!" });
      }
    }

    await item.destroy();
    res.json({ message: "Đã xóa yêu cầu bảo trì thành công!" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
