const { Notification, User } = require("../models/index");

/**
 * Tạo thông báo trong CSDL và phát trực tiếp qua Socket.IO tới đúng người nhận.
 */
async function sendNotification(reqOrIo, { recipient_id, type = "system", title, body, link = "" }) {
  if (!recipient_id) return null;
  try {
    const notif = await Notification.create({
      recipient_id,
      type,
      title,
      body,
      link,
      read: false,
    });

    const io = reqOrIo?.app ? reqOrIo.app.get("io") : reqOrIo;
    if (io && typeof io.to === "function") {
      io.to(`user_${recipient_id}`).emit("new_notification", notif.toJSON());
    }
    return notif;
  } catch (err) {
    console.error("sendNotification error:", err.message);
    return null;
  }
}

/**
 * Gửi thông báo tức thời tới tất cả tài khoản Quản trị viên đang hoạt động.
 */
async function notifyAdmins(reqOrIo, { type = "system", title, body, link = "/admin/dashboard" }) {
  try {
    const admins = await User.findAll({
      where: { role: "admin", status: "active" },
      attributes: ["id"],
    });
    const results = [];
    for (const admin of admins) {
      const n = await sendNotification(reqOrIo, {
        recipient_id: admin.id,
        type,
        title,
        body,
        link,
      });
      if (n) results.push(n);
    }
    return results;
  } catch (err) {
    console.error("notifyAdmins error:", err.message);
    return [];
  }
}

module.exports = { sendNotification, notifyAdmins };
