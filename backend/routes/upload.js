const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { protect } = require("../middleware/auth");

// Đảm bảo thư mục lưu trữ cục bộ luôn tồn tại
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Cấu hình Multer lưu tạm thời vào thư mục uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // Tối đa 10MB mỗi ảnh
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Chỉ chấp nhận file ảnh hợp lệ (jpg, png, webp...)!"));
  },
});

// Cấu hình Cloudinary (nếu có thông tin trong .env)
const hasCloudinary =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

let cloudinary;
if (hasCloudinary) {
  try {
    cloudinary = require("cloudinary").v2;
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  } catch (err) {
    console.error("⚠️ Lỗi khởi tạo Cloudinary SDK:", err.message);
  }
}

// POST /api/upload — Tải lên tối đa 10 ảnh
router.post("/", protect, upload.array("images", 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "Vui lòng chọn ít nhất 1 file ảnh!" });
    }

    const urls = [];

    for (const file of req.files) {
      let uploadedToCloud = false;

      // Nếu có cấu hình Cloudinary, ưu tiên tải lên Cloudinary
      if (cloudinary) {
        try {
          const result = await cloudinary.uploader.upload(file.path, {
            folder: "trotot",
            transformation: [{ width: 1200, height: 900, crop: "limit", quality: "auto" }],
          });
          if (result && result.secure_url) {
            urls.push(result.secure_url);
            uploadedToCloud = true;
            // Xóa file tạm cục bộ sau khi đã đẩy lên Cloudinary thành công
            try {
              if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
            } catch (delErr) {
              console.warn("Lỗi xóa file tạm:", delErr.message);
            }
          }
        } catch (cloudErr) {
          console.warn("⚠️ Cloudinary upload thất bại, tự động chuyển về lưu trữ cục bộ:", cloudErr.message);
        }
      }

      // Nếu chưa có Cloudinary hoặc Cloudinary gặp lỗi (như sai API Key, sai Cloud Name), lưu tại local
      if (!uploadedToCloud) {
        urls.push(`/uploads/${file.filename}`);
      }
    }

    res.json({
      message: "Tải ảnh lên thành công!",
      urls,
    });
  } catch (error) {
    console.error("❌ Lỗi API /api/upload:", error);
    res.status(500).json({ message: "Lỗi hệ thống khi xử lý tải ảnh!", error: error.message });
  }
});

module.exports = router;
