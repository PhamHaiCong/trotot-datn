const { Contract, Room, User } = require("../models/index");
const { sendNotification } = require("../utils/notify");

// GET /api/contracts/my — Tenant xem hợp đồng của mình
exports.getMyContracts = async (req, res) => {
  try {
    const contracts = await Contract.findAll({
      where: { tenant_id: req.user.id },
      include: [
        { model: Room, as: "room", attributes: ["id", "title", "address", "district", "province", "images"] },
        { model: User, as: "landlord", attributes: ["id", "name", "phone", "email"] },
      ],
      order: [["start_date", "DESC"]],
    });
    res.json(contracts);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// GET /api/contracts — Landlord xem tất cả hợp đồng
exports.getLandlordContracts = async (req, res) => {
  try {
    const contracts = await Contract.findAll({
      where: { landlord_id: req.user.id },
      include: [
        { model: Room, as: "room", attributes: ["id", "title", "address"] },
        { model: User, as: "tenant", attributes: ["id", "name", "phone", "email"] },
      ],
      order: [["start_date", "DESC"]],
    });
    res.json(contracts);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// POST /api/contracts — Tạo hợp đồng
exports.createContract = async (req, res) => {
  try {
    const roomId = req.body.room || req.body.room_id;
    const tenantId = req.body.tenant || req.body.tenant_id;
    const { startDate, endDate, price, deposit, electricPrice, waterPrice, internetPrice, note } = req.body;

    if (!roomId || !tenantId || !startDate || !endDate || !price) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin hợp đồng!" });
    }
    if (String(endDate) <= String(startDate)) {
      return res.status(400).json({ message: "Ngày kết thúc hợp đồng phải sau ngày bắt đầu!" });
    }
    if (Number(price) <= 0) {
      return res.status(400).json({ message: "Giá thuê hợp đồng phải lớn hơn 0!" });
    }

    const room = await Room.findByPk(roomId);
    if (!room) return res.status(404).json({ message: "Không tìm thấy phòng trọ!" });
    if (req.user.role !== "admin" && room.owner_id !== req.user.id) {
      return res.status(403).json({ message: "Bạn chỉ có thể tạo hợp đồng cho phòng do mình sở hữu!" });
    }

    const existingActive = await Contract.findOne({ where: { room_id: roomId, status: "active" } });
    if (existingActive) {
      return res.status(400).json({ message: "Phòng này hiện đang có hợp đồng còn hiệu lực!" });
    }

    const tenant = await User.findByPk(tenantId);
    if (!tenant || tenant.role !== "tenant") {
      return res.status(400).json({ message: "Khách thuê không hợp lệ!" });
    }

    const contract = await Contract.create({
      startDate,
      endDate,
      price: Number(price),
      deposit: Math.max(0, Number(deposit) || 0),
      electricPrice: Math.max(0, Number(electricPrice) || 3500),
      waterPrice: Math.max(0, Number(waterPrice) || 15000),
      internetPrice: Math.max(0, Number(internetPrice) || 0),
      note: note || "",
      status: "active",
      landlord_id: room.owner_id,
      room_id: roomId,
      tenant_id: tenantId,
    });
    await room.update({ status: "Không còn trống" });

    await sendNotification(req, {
      recipient_id: tenantId,
      type: "contract",
      title: "📄 Hợp đồng thuê phòng mới",
      body: `Chủ trọ đã lập hợp đồng thuê phòng "${room.title}" từ ${startDate} đến ${endDate}.`,
      link: "/my-contracts",
    });

    res.status(201).json({ message: "Tạo hợp đồng thành công!", contract });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// PUT /api/contracts/:id — Cập nhật hợp đồng
exports.updateContract = async (req, res) => {
  try {
    const contract = await Contract.findByPk(req.params.id, {
      include: [{ model: Room, as: "room", attributes: ["id", "title"] }],
    });
    if (!contract) return res.status(404).json({ message: "Không tìm thấy" });
    if (req.user.role !== "admin" && contract.landlord_id !== req.user.id) {
      return res.status(403).json({ message: "Bạn không có quyền chỉnh sửa hợp đồng này!" });
    }

    const allowedFields = ["startDate", "endDate", "price", "deposit", "status", "electricPrice", "waterPrice", "internetPrice", "note"];
    const updateData = {};
    for (const k of allowedFields) {
      if (req.body[k] !== undefined) updateData[k] = req.body[k];
    }

    const nextStart = updateData.startDate || contract.startDate;
    const nextEnd = updateData.endDate || contract.endDate;
    if (nextStart && nextEnd && String(nextEnd) <= String(nextStart)) {
      return res.status(400).json({ message: "Ngày kết thúc hợp đồng phải sau ngày bắt đầu!" });
    }

    if (updateData.status === "terminated" && !contract.terminatedAt) {
      updateData.terminatedAt = new Date().toISOString().slice(0, 10);
    }

    await contract.update(updateData);

    if (updateData.status === "terminated" || updateData.status === "expired") {
      await Room.update({ status: "Còn trống" }, { where: { id: contract.room_id } });
      if (contract.tenant_id) {
        await sendNotification(req, {
          recipient_id: contract.tenant_id,
          type: "contract",
          title: "📄 Hợp đồng đã được thanh lý",
          body: `Hợp đồng phòng "${contract.room?.title || ""}" đã chuyển sang trạng thái kết thúc.`,
          link: "/my-contracts",
        });
      }
    } else if (contract.tenant_id) {
      await sendNotification(req, {
        recipient_id: contract.tenant_id,
        type: "contract",
        title: "📄 Hợp đồng thuê phòng đã được cập nhật",
        body: `Chủ trọ vừa cập nhật thông tin hợp đồng phòng "${contract.room?.title || ""}".`,
        link: "/my-contracts",
      });
    }

    res.json({ message: "Cập nhật thành công!", contract });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// DELETE /api/contracts/:id — Thanh lý hợp đồng
exports.deleteContract = async (req, res) => {
  try {
    const contract = await Contract.findByPk(req.params.id, {
      include: [{ model: Room, as: "room", attributes: ["id", "title"] }],
    });
    if (!contract) return res.status(404).json({ message: "Không tìm thấy" });
    if (req.user.role !== "admin" && contract.landlord_id !== req.user.id) {
      return res.status(403).json({ message: "Bạn không có quyền xóa hợp đồng này!" });
    }
    await Room.update({ status: "Còn trống" }, { where: { id: contract.room_id } });
    if (contract.tenant_id) {
      await sendNotification(req, {
        recipient_id: contract.tenant_id,
        type: "contract",
        title: "📄 Hợp đồng đã được thanh lý",
        body: `Hợp đồng phòng "${contract.room?.title || ""}" đã được chủ trọ thanh lý.`,
        link: "/my-contracts",
      });
    }
    await contract.destroy();
    res.json({ message: "Đã thanh lý hợp đồng!" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};