import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../utils/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import ToastContainer, { useToast } from "../../components/Toast";
import LandlordSidebar from "../../components/LandlordSidebar";
import { getImgUrl } from "../../utils/getImgUrl";
import {
  PRIVATE_AMENITIES,
  SHARED_AMENITIES,
  DISTRICTS_BY_PROVINCE,
  ROOM_TYPES,
} from "../../constants";
import {
  Building,
  DollarSign,
  Image as ImageIcon,
  CheckCircle2,
  UploadCloud,
  MapPin,
  ArrowRight,
  ArrowLeft,
  X
} from "lucide-react";

const TYPES = ROOM_TYPES;

export default function AddRoom() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toasts, toast } = useToast();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    area: "",
    address: "",
    province: "TP. Hồ Chí Minh",
    district: DISTRICTS_BY_PROVINCE["TP. Hồ Chí Minh"][0],
    type: "Phòng trọ",
    electricPrice: "3500",
    waterPrice: "15000",
    internetPrice: "0",
    amenities: [],
    images: [],
  });

  const set = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleImageUpload = async (files) => {
    if (!files || !files.length) return;
    setUploadingImages(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append("images", f));
      const res = await api.post(`/api/upload`, formData);
      set("images", [...form.images, ...res.data.urls]);
      toast("Tải ảnh lên thành công!", "success");
    } catch {
      toast("Lỗi tải ảnh, vui lòng thử lại!", "error");
    } finally {
      setUploadingImages(false);
    }
  };

  const removeImage = (index) => {
    set("images", form.images.filter((_, i) => i !== index));
  };

  const toggleAmenity = (a) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(a)
        ? prev.amenities.filter((x) => x !== a)
        : [...prev.amenities, a],
    }));
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Vui lòng nhập tiêu đề phòng!";
    if (!form.price) e.price = "Vui lòng nhập giá thuê!";
    if (!form.area) e.area = "Vui lòng nhập diện tích!";
    if (!form.address.trim()) e.address = "Vui lòng nhập địa chỉ cụ thể!";
    if (!form.description.trim()) e.description = "Vui lòng nhập mô tả chi tiết!";
    return e;
  };

  const handleNext = () => {
    if (step === 1) {
      const e = {};
      if (!form.title.trim()) e.title = "Vui lòng nhập tiêu đề phòng!";
      if (!form.type) e.type = "Vui lòng chọn loại phòng!";
      if (!form.district) e.district = "Vui lòng chọn phường / khu vực!";
      if (!form.address.trim()) e.address = "Vui lòng nhập địa chỉ cụ thể!";
      if (Object.keys(e).length > 0) {
        setErrors(e);
        return;
      }
    }
    if (step === 2) {
      const e = {};
      if (!form.price) e.price = "Vui lòng nhập giá thuê!";
      if (!form.area) e.area = "Vui lòng nhập diện tích!";
      if (Object.keys(e).length > 0) {
        setErrors(e);
        return;
      }
    }
    setStep((s) => s + 1);
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    if (!user || user.role === "tenant") {
      toast("Bạn cần tài khoản chủ trọ để đăng phòng!", "error");
      return;
    }
    setLoading(true);
    try {
      await api.post(`/api/rooms`, {
        ...form,
        price: Number(form.price),
        area: Number(form.area),
        electricPrice: Number(form.electricPrice),
        waterPrice: Number(form.waterPrice),
        internetPrice: Number(form.internetPrice),
      });
      setSuccess(true);
    } catch (err) {
      toast(err.response?.data?.message || "Lỗi đăng phòng, vui lòng thử lại!", "error");
    } finally {
      setLoading(false);
    }
  };

  const STEPS = [
    { num: 1, label: "Thông tin cơ bản", icon: Building },
    { num: 2, label: "Giá & Chi phí", icon: DollarSign },
    { num: 3, label: "Hình ảnh & Tiện ích", icon: ImageIcon },
    { num: 4, label: "Xem lại & Hoàn tất", icon: CheckCircle2 },
  ];

  if (!user || user.role === "tenant") {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8fafc" }}>
        <div style={{ textAlign: "center", padding: 40, background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0" }}>
          <h2 style={{ fontWeight: 800 }}>Chỉ dành cho chủ trọ</h2>
          <p style={{ color: "#64748b" }}>Bạn cần tài khoản chủ trọ để thực hiện đăng tin cho thuê phòng.</p>
          <Link to="/" style={{ padding: "10px 20px", borderRadius: 10, background: "#ff5a3c", color: "#fff", textDecoration: "none", fontWeight: 700 }}>
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <ToastContainer toasts={toasts} />
      <LandlordSidebar>
        <div style={{ padding: "32px 36px", maxWidth: 880, margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
          {/* HEADER */}
          <div style={{ marginBottom: 28 }}>
            <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
              Đăng Phòng Trọ Mới 🏠
            </h1>
            <p style={{ color: "#64748b", margin: 0, fontSize: 14 }}>
              Cung cấp thông tin chuẩn xác và hình ảnh rõ nét để bài đăng được duyệt nhanh chóng.
            </p>
          </div>

          {success ? (
            <div
              className="animate-fade-in"
              style={{
                background: "#ffffff",
                borderRadius: 24,
                padding: "48px 36px",
                textAlign: "center",
                border: "1px solid #e2e8f0",
                boxShadow: "0 4px 20px -5px rgba(15, 23, 42, 0.05)",
              }}
            >
              <div
                style={{
                  width: 76,
                  height: 76,
                  borderRadius: 22,
                  background: "#ecfdf5",
                  color: "#10b981",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 20,
                }}
              >
                <CheckCircle2 size={44} />
              </div>
              <h2 style={{ fontSize: "1.6rem", fontWeight: 800, color: "#0f172a", marginBottom: 10 }}>
                Đăng Phòng Thành Công! 🎉
              </h2>
              <p style={{ color: "#64748b", fontSize: 14, maxWidth: 460, margin: "0 auto 28px", lineHeight: 1.6 }}>
                Bài đăng của bạn đã được tiếp nhận và chuyển đến ban quản trị phê duyệt. Sau khi duyệt, phòng sẽ hiển thị ngay trên hệ thống.
              </p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
                <button
                  type="button"
                  onClick={() => navigate("/landlord/rooms")}
                  style={{
                    padding: "12px 24px",
                    borderRadius: 12,
                    background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                    color: "#ffffff",
                    fontWeight: 700,
                    fontSize: 14,
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Quản Lý Danh Sách Phòng
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSuccess(false);
                    setStep(1);
                    setForm({
                      title: "",
                      description: "",
                      price: "",
                      area: "",
                      address: "",
                      province: "TP. Hồ Chí Minh",
                      district: DISTRICTS_BY_PROVINCE["TP. Hồ Chí Minh"][0],
                      type: "Phòng trọ",
                      electricPrice: "3500",
                      waterPrice: "15000",
                      internetPrice: "0",
                      amenities: [],
                      images: [],
                    });
                  }}
                  style={{
                    padding: "12px 24px",
                    borderRadius: 12,
                    background: "#ffffff",
                    border: "1.5px solid #e2e8f0",
                    color: "#475569",
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: "pointer",
                  }}
                >
                  Đăng Thêm Phòng Khác
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* THANH TIẾN TRÌNH 4 BƯỚC */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: 10,
                  marginBottom: 28,
                  background: "#ffffff",
                  padding: "8px",
                  borderRadius: 16,
                  border: "1px solid #e2e8f0",
                }}
              >
                {STEPS.map((s) => {
                  const active = step === s.num;
                  const isPast = step > s.num;
                  return (
                    <button
                      key={s.num}
                      type="button"
                      onClick={() => isPast && setStep(s.num)}
                      style={{
                        padding: "10px 8px",
                        borderRadius: 12,
                        border: "none",
                        cursor: isPast ? "pointer" : "default",
                        background: active
                          ? "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)"
                          : isPast
                          ? "#ecfdf5"
                          : "transparent",
                        color: active ? "#ffffff" : isPast ? "#059669" : "#94a3b8",
                        fontWeight: active ? 800 : 700,
                        fontSize: 12,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                        transition: "all 0.15s ease",
                      }}
                    >
                      <span>{isPast ? "✓" : `${s.num}.`}</span>
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {s.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* CARD FORM NỘI DUNG */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: 24,
                  padding: 36,
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
                }}
              >
                {/* BƯỚC 1: THÔNG TIN CƠ BẢN */}
                {step === 1 && (
                  <div className="animate-fade-in">
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", marginBottom: 20 }}>
                      1. Thông Tin Cơ Bản
                    </h3>

                    <div style={{ marginBottom: 18 }}>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                        Tiêu đề tin đăng *
                      </label>
                      <input
                        value={form.title}
                        onChange={(e) => set("title", e.target.value)}
                        placeholder="VD: Phòng trọ cao cấp có ban công gần ĐH Bách Khoa..."
                        style={{
                          width: "100%",
                          padding: "12px 14px",
                          borderRadius: 12,
                          border: errors.title ? "1.5px solid #ef4444" : "1.5px solid #e2e8f0",
                          fontSize: 14,
                          outline: "none",
                          boxSizing: "border-box",
                          background: "#f8fafc",
                        }}
                      />
                      {errors.title && <p style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>{errors.title}</p>}
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 18 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                          Loại hình phòng *
                        </label>
                        <select
                          value={form.type}
                          onChange={(e) => set("type", e.target.value)}
                          style={{
                            width: "100%",
                            padding: "12px 14px",
                            borderRadius: 12,
                            border: "1.5px solid #e2e8f0",
                            fontSize: 14,
                            outline: "none",
                            boxSizing: "border-box",
                            background: "#f8fafc",
                          }}
                        >
                          {TYPES.map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                          Tỉnh / Thành phố *
                        </label>
                        <select
                          value={form.province}
                          onChange={(e) => {
                            set("province", e.target.value);
                            set("district", DISTRICTS_BY_PROVINCE[e.target.value]?.[0] || "");
                          }}
                          style={{
                            width: "100%",
                            padding: "12px 14px",
                            borderRadius: 12,
                            border: "1.5px solid #e2e8f0",
                            fontSize: 14,
                            outline: "none",
                            boxSizing: "border-box",
                            background: "#f8fafc",
                          }}
                        >
                          {Object.keys(DISTRICTS_BY_PROVINCE).map((p) => (
                            <option key={p}>{p}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 16, marginBottom: 18 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                          Phường / Khu vực *
                        </label>
                        <select
                          value={form.district}
                          onChange={(e) => set("district", e.target.value)}
                          style={{
                            width: "100%",
                            padding: "12px 14px",
                            borderRadius: 12,
                            border: "1.5px solid #e2e8f0",
                            fontSize: 14,
                            outline: "none",
                            boxSizing: "border-box",
                            background: "#f8fafc",
                          }}
                        >
                          {(DISTRICTS_BY_PROVINCE[form.province] || []).map((d) => (
                            <option key={d}>{d}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                          Địa chỉ cụ thể *
                        </label>
                        <input
                          value={form.address}
                          onChange={(e) => set("address", e.target.value)}
                          placeholder="Số nhà, tên đường, phường/xã..."
                          style={{
                            width: "100%",
                            padding: "12px 14px",
                            borderRadius: 12,
                            border: errors.address ? "1.5px solid #ef4444" : "1.5px solid #e2e8f0",
                            fontSize: 14,
                            outline: "none",
                            boxSizing: "border-box",
                            background: "#f8fafc",
                          }}
                        />
                        {errors.address && <p style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>{errors.address}</p>}
                      </div>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                        Mô tả chi tiết *
                      </label>
                      <textarea
                        value={form.description}
                        onChange={(e) => set("description", e.target.value)}
                        placeholder="Mô tả cụ thể về tiện nghi, giờ giấc, an ninh, nội quy, phương tiện công cộng gần đó..."
                        style={{
                          width: "100%",
                          padding: "12px 14px",
                          borderRadius: 12,
                          border: errors.description ? "1.5px solid #ef4444" : "1.5px solid #e2e8f0",
                          fontSize: 14,
                          outline: "none",
                          boxSizing: "border-box",
                          background: "#f8fafc",
                          height: 120,
                          resize: "none",
                          lineHeight: 1.6,
                        }}
                      />
                      {errors.description && <p style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>{errors.description}</p>}
                    </div>
                  </div>
                )}

                {/* BƯỚC 2: GIÁ & CHI PHÍ */}
                {step === 2 && (
                  <div className="animate-fade-in">
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", marginBottom: 20 }}>
                      2. Giá Thuê & Định Mức Dịch Vụ
                    </h3>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                          Giá thuê mỗi tháng (VNĐ) *
                        </label>
                        <input
                          type="number"
                          value={form.price}
                          onChange={(e) => set("price", e.target.value)}
                          placeholder="VD: 3500000"
                          style={{
                            width: "100%",
                            padding: "12px 14px",
                            borderRadius: 12,
                            border: errors.price ? "1.5px solid #ef4444" : "1.5px solid #e2e8f0",
                            fontSize: 14,
                            outline: "none",
                            boxSizing: "border-box",
                            background: "#f8fafc",
                          }}
                        />
                        {errors.price && <p style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>{errors.price}</p>}
                        {form.price && (
                          <div style={{ color: "#ff5a3c", fontSize: 13, fontWeight: 800, marginTop: 4 }}>
                            = {new Intl.NumberFormat("vi-VN").format(form.price)} đ/tháng
                          </div>
                        )}
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                          Diện tích phòng (m²) *
                        </label>
                        <input
                          type="number"
                          value={form.area}
                          onChange={(e) => set("area", e.target.value)}
                          placeholder="VD: 28"
                          style={{
                            width: "100%",
                            padding: "12px 14px",
                            borderRadius: 12,
                            border: errors.area ? "1.5px solid #ef4444" : "1.5px solid #e2e8f0",
                            fontSize: 14,
                            outline: "none",
                            boxSizing: "border-box",
                            background: "#f8fafc",
                          }}
                        />
                        {errors.area && <p style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>{errors.area}</p>}
                      </div>
                    </div>

                    {/* KHỐI ĐIỆN NƯỚC */}
                    <div style={{ background: "#f8fafc", borderRadius: 16, padding: "20px 22px", border: "1px solid #e2e8f0", marginBottom: 20 }}>
                      <div style={{ fontSize: 14, fontWeight: 800, color: "#0f172a", marginBottom: 14 }}>
                        Định Mức Tiện Ích Dịch Vụ
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
                        <div>
                          <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 4 }}>
                            Tiền điện (đ/kWh)
                          </label>
                          <input
                            type="number"
                            value={form.electricPrice}
                            onChange={(e) => set("electricPrice", e.target.value)}
                            style={{
                              width: "100%",
                              padding: "10px 12px",
                              borderRadius: 10,
                              border: "1px solid #cbd5e1",
                              fontSize: 13,
                              background: "#ffffff",
                              outline: "none",
                              boxSizing: "border-box",
                            }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 4 }}>
                            Tiền nước (đ/m³)
                          </label>
                          <input
                            type="number"
                            value={form.waterPrice}
                            onChange={(e) => set("waterPrice", e.target.value)}
                            style={{
                              width: "100%",
                              padding: "10px 12px",
                              borderRadius: 10,
                              border: "1px solid #cbd5e1",
                              fontSize: 13,
                              background: "#ffffff",
                              outline: "none",
                              boxSizing: "border-box",
                            }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 4 }}>
                            Internet (đ/tháng)
                          </label>
                          <input
                            type="number"
                            value={form.internetPrice}
                            onChange={(e) => set("internetPrice", e.target.value)}
                            placeholder="0 = Miễn phí"
                            style={{
                              width: "100%",
                              padding: "10px 12px",
                              borderRadius: 10,
                              border: "1px solid #cbd5e1",
                              fontSize: 13,
                              background: "#ffffff",
                              outline: "none",
                              boxSizing: "border-box",
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* BƯỚC 3: ẢNH & TIỆN ÍCH */}
                {step === 3 && (
                  <div className="animate-fade-in">
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", marginBottom: 6 }}>
                      3. Hình Ảnh & Tiện Nghi Đi Kèm
                    </h3>
                    <p style={{ color: "#64748b", fontSize: 13, marginBottom: 20 }}>
                      Phòng có từ 3 hình ảnh rõ nét thường nhận được lượt xem cao gấp 4 lần.
                    </p>

                    {/* VÙNG UPLOAD ẢNH */}
                    <label
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: 32,
                        borderRadius: 16,
                        border: "2px dashed #cbd5e1",
                        background: "#f8fafc",
                        cursor: "pointer",
                        marginBottom: 20,
                        transition: "all 0.15s ease",
                      }}
                    >
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => handleImageUpload(e.target.files)}
                        style={{ display: "none" }}
                      />
                      <div
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 14,
                          background: "#fff7ed",
                          color: "#ff5a3c",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          marginBottom: 10,
                        }}
                      >
                        <UploadCloud size={24} />
                      </div>
                      <div style={{ fontWeight: 800, fontSize: 14, color: "#0f172a" }}>
                        {uploadingImages ? "Đang tải ảnh lên máy chủ..." : "Nhấn để chọn ảnh từ máy tính"}
                      </div>
                      <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>
                        Định dạng PNG, JPG, WEBP (Tối đa 5MB mỗi ảnh)
                      </div>
                    </label>

                    {/* DANH SÁCH ẢNH ĐÃ UPLOAD */}
                    {form.images.length > 0 && (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 12, marginBottom: 28 }}>
                        {form.images.map((url, i) => (
                          <div
                            key={i}
                            style={{
                              position: "relative",
                              borderRadius: 12,
                              overflow: "hidden",
                              aspectRatio: "1",
                              border: "1px solid #e2e8f0",
                            }}
                          >
                            <img
                              loading="lazy"
                              src={getImgUrl(url)}
                              alt=""
                              style={{ width: "100%", height: "100%", objectFit: "cover" }}
                            />
                            <button
                              type="button"
                              onClick={() => removeImage(i)}
                              style={{
                                position: "absolute",
                                top: 6,
                                right: 6,
                                width: 24,
                                height: 24,
                                borderRadius: "50%",
                                background: "rgba(15, 23, 42, 0.7)",
                                color: "#ffffff",
                                border: "none",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <X size={14} />
                            </button>
                            {i === 0 && (
                              <span
                                style={{
                                  position: "absolute",
                                  bottom: 6,
                                  left: 6,
                                  background: "#ff5a3c",
                                  color: "#ffffff",
                                  fontSize: 10,
                                  fontWeight: 800,
                                  padding: "2px 8px",
                                  borderRadius: 6,
                                }}
                              >
                                Ảnh bìa
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* DANH SÁCH TIỆN NGHI CHIA NHÓM DÙNG RIÊNG & DÙNG CHUNG */}
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#0f172a", marginBottom: 14 }}>
                      Tiện Nghi Có Sẵn Trong Phòng
                    </div>

                    <div style={{ marginBottom: 18 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 800, color: "#ea580c", marginBottom: 10 }}>
                        ● Tiện nghi dùng riêng (trong phòng)
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10 }}>
                        {PRIVATE_AMENITIES.map((a) => {
                          const selected = form.amenities.includes(a);
                          return (
                            <button
                              key={a}
                              type="button"
                              onClick={() => toggleAmenity(a)}
                              style={{
                                padding: "10px 14px",
                                borderRadius: 12,
                                border: selected ? "1.5px solid #ff5a3c" : "1.5px solid #e2e8f0",
                                background: selected ? "#fff7ed" : "#ffffff",
                                color: selected ? "#ff5a3c" : "#475569",
                                fontWeight: selected ? 800 : 600,
                                fontSize: 13,
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                transition: "all 0.15s ease",
                              }}
                            >
                              <span>{a}</span>
                              {selected && <span style={{ fontSize: 14 }}>✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: 800, color: "#2563eb", marginBottom: 10 }}>
                        ● Tiện nghi dùng chung (khu vực tòa nhà)
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10 }}>
                        {SHARED_AMENITIES.map((a) => {
                          const selected = form.amenities.includes(a);
                          return (
                            <button
                              key={a}
                              type="button"
                              onClick={() => toggleAmenity(a)}
                              style={{
                                padding: "10px 14px",
                                borderRadius: 12,
                                border: selected ? "1.5px solid #2563eb" : "1.5px solid #e2e8f0",
                                background: selected ? "#eff6ff" : "#ffffff",
                                color: selected ? "#2563eb" : "#475569",
                                fontWeight: selected ? 800 : 600,
                                fontSize: 13,
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                transition: "all 0.15s ease",
                              }}
                            >
                              <span>{a}</span>
                              {selected && <span style={{ fontSize: 14 }}>✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* BƯỚC 4: XEM LẠI & HOÀN TẤT */}
                {step === 4 && (
                  <div className="animate-fade-in">
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", marginBottom: 16 }}>
                      4. Xem Lại Thông Tin Bài Đăng
                    </h3>

                    <div style={{ background: "#f8fafc", borderRadius: 16, padding: 22, border: "1px solid #e2e8f0", marginBottom: 20 }}>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
                        <div>
                          <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>TIÊU ĐỀ PHÒNG</div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: "#0f172a", marginTop: 2 }}>{form.title}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>LOẠI HÌNH</div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: "#0f172a", marginTop: 2 }}>{form.type}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>GIÁ THUÊ</div>
                          <div style={{ fontSize: 16, fontWeight: 800, color: "#ff5a3c", marginTop: 2 }}>
                            {new Intl.NumberFormat("vi-VN").format(form.price)} đ/tháng
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>DIỆN TÍCH</div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: "#0f172a", marginTop: 2 }}>{form.area} m²</div>
                        </div>
                      </div>

                      <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: 12, marginBottom: 12 }}>
                        <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>ĐỊA CHỈ</div>
                        <div style={{ fontSize: 13, color: "#334155", fontWeight: 700, marginTop: 2, display: "flex", alignItems: "center", gap: 6 }}>
                          <MapPin size={14} color="#ff5a3c" />
                          <span>{form.address}, {form.district}, {form.province}</span>
                        </div>
                      </div>

                      <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: 12 }}>
                        <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700, marginBottom: 4 }}>TIỆN NGHI ({form.amenities.length})</div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {form.amenities.map((a) => (
                            <span
                              key={a}
                              style={{
                                padding: "3px 10px",
                                borderRadius: 12,
                                background: "#fff7ed",
                                color: "#ff5a3c",
                                fontSize: 12,
                                fontWeight: 700,
                              }}
                            >
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* THANH ĐIỀU HƯỚNG NÚT BẤM (BUTTONS) */}
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 28, paddingTop: 20, borderTop: "1px solid #f1f5f9" }}>
                  <button
                    type="button"
                    onClick={() => (step > 1 ? setStep((s) => s - 1) : navigate("/landlord/rooms"))}
                    style={{
                      padding: "11px 22px",
                      borderRadius: 12,
                      border: "1.5px solid #e2e8f0",
                      background: "#ffffff",
                      color: "#475569",
                      fontWeight: 700,
                      fontSize: 14,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <ArrowLeft size={16} /> {step === 1 ? "Hủy" : "Quay lại"}
                  </button>

                  {step < 4 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      style={{
                        padding: "11px 26px",
                        borderRadius: 12,
                        border: "none",
                        background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                        color: "#ffffff",
                        fontWeight: 800,
                        fontSize: 14,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        boxShadow: "0 4px 14px rgba(255, 90, 60, 0.3)",
                      }}
                    >
                      Tiếp tục <ArrowRight size={16} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={loading}
                      style={{
                        padding: "11px 32px",
                        borderRadius: 12,
                        border: "none",
                        background: loading
                          ? "#cbd5e1"
                          : "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                        color: "#ffffff",
                        fontWeight: 800,
                        fontSize: 14,
                        cursor: loading ? "not-allowed" : "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        boxShadow: "0 4px 14px rgba(255, 90, 60, 0.3)",
                      }}
                    >
                      {loading ? "Đang gửi duyệt..." : <>Hoàn Tất Đăng Phòng <CheckCircle2 size={16} /></>}
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </LandlordSidebar>
    </>
  );
}
