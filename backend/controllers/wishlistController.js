const { User, Room, Wishlist } = require("../models/index");

// 1. Lấy danh sách yêu thích của người dùng hiện tại
exports.getWishlist = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [{ model: Room, as: "wishlist" }],
    });
    res.json({ wishlist: user.wishlist });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// 2. Thêm hoặc Xóa phòng khỏi danh sách yêu thích 
exports.toggleWishlist = async (req, res) => {
  try {
    const { roomId } = req.body;
    if (!roomId) {
      return res.status(400).json({ message: "Thiếu mã phòng trọ!" });
    }
    const room = await Room.findByPk(roomId);
    if (!room) {
      return res.status(404).json({ message: "Không tìm thấy phòng trọ!" });
    }
    
    const existing = await Wishlist.findOne({
      where: { user_id: req.user.id, room_id: roomId },
    });

    if (existing) {
      await existing.destroy();
    } else {
      await Wishlist.create({ user_id: req.user.id, room_id: roomId });
    }

    const user = await User.findByPk(req.user.id, {
      include: [{ model: Room, as: "wishlist" }],
    });
    
    res.json({ wishlist: user.wishlist });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};