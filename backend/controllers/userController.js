const bcrypt = require("bcryptjs");
const fs = require("fs");
const { User } = require("../models/index");
const { sendNotification } = require("../utils/notify");

let cloudinary;
if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
  try {
    cloudinary = require("cloudinary").v2;
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  } catch (e) {}
}

// 1. Lấy thông tin cá nhân (đã có từ middleware protect)
exports.getMe = async (req, res) => {
  res.json(req.user);
};

// 2. Cập nhật ảnh đại diện (Cloudinary hoặc Local Storage dự phòng)
exports.updateAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Không có file ảnh!" });
    let avatarUrl = `/uploads/${req.file.filename}`;

    if (cloudinary) {
      try {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: "trotot/avatars",
          transformation: [{ width: 400, height: 400, crop: "fill", gravity: "face" }],
        });
        if (result && result.secure_url) {
          avatarUrl = result.secure_url;
          try {
            if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
          } catch (e) {}
        }
      } catch (cloudErr) {
        console.warn("⚠️ Cloudinary avatar upload thất bại, lưu tại local:", cloudErr.message);
      }
    }
    
    await req.user.update({ avatar: avatarUrl });
    
    const user = await User.findByPk(req.user.id, { 
      attributes: { exclude: ["password"] } 
    });
    
    res.json({ message: "Cập nhật ảnh đại diện thành công!", user });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", detail: error.message });
  }
};

// 3. Cập nhật thông tin cá nhân (tên, sđt, địa chỉ)
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    await req.user.update({ name, phone, address });
    
    const user = await User.findByPk(req.user.id, { 
      attributes: { exclude: ["password"] } 
    });
    
    res.json({ message: "Cập nhật thành công!", user });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// Nâng cấp vai trò lên Chủ trọ (để khách thuê có thể đăng tin)
exports.upgradeToLandlord = async (req, res) => {
  try {
    if (req.user.role === "admin") {
      return res.status(400).json({ message: "Tài khoản quản trị viên không thể chuyển đổi vai trò!" });
    }
    if (req.user.role === "landlord") {
      return res.json({ message: "Tài khoản đã có quyền Chủ trọ!", user: req.user });
    }
    await req.user.update({ role: "landlord" });
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ["password"] }
    });
    res.json({ message: "Kích hoạt quyền Chủ trọ thành công!", user });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", detail: error.message });
  }
};

// 4. Đổi mật khẩu
exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ mật khẩu cũ và mật khẩu mới!" });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Mật khẩu mới phải có ít nhất 6 ký tự!" });
    }
    const user = await User.findByPk(req.user.id);
    
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: "Mật khẩu cũ không đúng!" });
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    await user.update({ password: hashedPassword });
    res.json({ message: "Đổi mật khẩu thành công!" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// 5. Lấy danh sách khách thuê (Tenants)
exports.getTenants = async (req, res) => {
  try {
    const tenants = await User.findAll({
      where: { role: "tenant", status: "active" },
      attributes: { exclude: ["password"] },
      order: [["name", "ASC"]],
    });
    res.json(tenants);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// --- CÁC HÀM DÀNH CHO ADMIN ---

// 6. Admin lấy toàn bộ người dùng
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ["password"] },
      order: [["name", "ASC"]],
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// 7. Admin khóa tài khoản
exports.lockUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: "Không tìm thấy" });
    if (user.id === req.user.id) {
      return res.status(400).json({ message: "Không thể tự khóa tài khoản của chính mình!" });
    }
    if (user.role === "admin") {
      return res.status(403).json({ message: "Không thể khóa tài khoản quản trị viên!" });
    }
    await user.update({ status: "locked" });
    await sendNotification(req, {
      recipient_id: user.id,
      type: "system",
      title: "🔒 Tài khoản đã bị tạm khóa",
      body: "Quản trị viên đã khóa tài khoản của bạn. Vui lòng liên hệ bộ phận hỗ trợ nếu cần khiếu nại.",
      link: "/profile",
    });
    res.json({ message: "Đã khóa tài khoản!", user });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// 8. Admin mở khóa tài khoản
exports.unlockUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: "Không tìm thấy" });
    await user.update({ status: "active" });
    await sendNotification(req, {
      recipient_id: user.id,
      type: "system",
      title: "🔓 Tài khoản đã được mở khóa",
      body: "Quản trị viên đã mở khóa tài khoản của bạn. Bạn có thể tiếp tục sử dụng đầy đủ tính năng của TrọTốt.",
      link: "/profile",
    });
    res.json({ message: "Đã mở khóa tài khoản!", user });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};