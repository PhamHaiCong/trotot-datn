const { Review, Room, User } = require("../models/index");
const { sendNotification } = require("../utils/notify");

// 1. Tạo hoặc cập nhật đánh giá mới và cập nhật rating trung bình của phòng
exports.createReview = async (req, res) => {
  try {
    if (req.user.role !== "tenant") {
      return res.status(403).json({ message: "Chỉ tài khoản khách thuê mới có quyền gửi đánh giá phòng!" });
    }

    const roomId = req.body.room || req.body.roomId;
    if (!roomId) {
      return res.status(400).json({ message: "Thiếu thông tin phòng!" });
    }
    if (!req.body.comment || !req.body.comment.trim()) {
      return res.status(400).json({ message: "Vui lòng nhập nhận xét của bạn!" });
    }

    const room = await Room.findByPk(roomId);
    if (!room) {
      return res.status(404).json({ message: "Phòng không tồn tại!" });
    }

    const ratingVal = Math.max(1, Math.min(5, parseInt(req.body.rating) || 5));

    let review = await Review.findOne({
      where: { user_id: req.user.id, room_id: roomId },
    });

    if (review) {
      await review.update({
        rating: ratingVal,
        comment: req.body.comment.trim(),
      });
    } else {
      review = await Review.create({
        rating: ratingVal,
        comment: req.body.comment.trim(),
        user_id: req.user.id,
        room_id: roomId,
      });
    }

    // Tính lại rating trung bình và tổng số đánh giá
    const reviews = await Review.findAll({ where: { room_id: roomId } });
    const avg = reviews.reduce((a, b) => a + b.rating, 0) / reviews.length;

    await room.update({
      rating: parseFloat(avg.toFixed(1)),
      reviewCount: reviews.length,
    });

    // Thông báo cho chủ trọ nếu có chủ trọ
    if (room.owner_id && room.owner_id !== req.user.id) {
      await sendNotification(req, {
        recipient_id: room.owner_id,
        type: "review",
        title: "⭐ Nhận được đánh giá phòng mới",
        body: `Khách thuê ${req.user.name} đã đánh giá ${review.rating} sao cho phòng "${room.title}": "${review.comment.slice(0, 60)}${review.comment.length > 60 ? "..." : ""}"`,
        link: `/rooms/${room.id}`,
      });
    }

    // Lấy kèm thông tin User để trả về cho Frontend
    const fullReview = await Review.findByPk(review.id, {
      include: [{ model: User, as: "user", attributes: ["id", "name", "avatar"] }],
    });

    res.status(201).json({ message: "Gửi đánh giá thành công!", review: fullReview });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server", error: err.message });
  }
};

// 2. Lấy danh sách đánh giá của 1 phòng
exports.getRoomReviews = async (req, res) => {
  try {
    const reviews = await Review.findAll({
      where: { room_id: req.params.roomId },
      include: [{ model: User, as: "user", attributes: ["id", "name", "avatar"] }],
      order: [["created_at", "DESC"]],
    });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// 3. Lấy tất cả đánh giá do khách thuê hiện tại gửi
exports.getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.findAll({
      where: { user_id: req.user.id },
      include: [
        { model: Room, as: "room", attributes: ["id", "title", "address", "images", "price"] },
      ],
      order: [["created_at", "DESC"]],
    });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
};
