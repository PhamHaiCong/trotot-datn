import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../utils/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { useGlobalToast } from "../context/ToastContext";
import Logo from "../components/Logo";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Building,
  Sparkles
} from "lucide-react";

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useGlobalToast();
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [role, setRole] = useState("tenant");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Vui lòng nhập họ tên";
    if (!form.email.trim()) e.email = "Vui lòng nhập email";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Email không hợp lệ";
    if (!form.phone.trim()) e.phone = "Vui lòng nhập số điện thoại";
    else if (!/^0\d{9}$/.test(form.phone.trim())) e.phone = "Số điện thoại phải gồm đúng 10 chữ số (bắt đầu bằng số 0)";
    if (!form.password) e.password = "Vui lòng nhập mật khẩu";
    else if (form.password.length < 6) e.password = "Mật khẩu tối thiểu 6 ký tự";
    if (form.password !== form.confirm) e.confirm = "Mật khẩu xác nhận không khớp";
    return e;
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    const eValidate = validate();
    setErrors(eValidate);
    if (Object.keys(eValidate).length > 0) return;
    setLoading(true);
    try {
      const res = await api.post("/api/auth/register", {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim(),
        role: role,
      });

      if (res.data?.token && res.data?.user) {
        login(res.data.token, res.data.user);
      }
      setLoading(false);
      setSuccess(true);
      showToast("Đăng ký tài khoản thành công! Chào mừng bạn gia nhập TrọTốt.", "success");
    } catch (err) {
      setLoading(false);
      const msg = err.response?.data?.message || "Đăng ký thất bại, vui lòng thử lại!";
      const lower = msg.toLowerCase();
      if (lower.includes("email")) {
        setErrors({ email: msg });
      } else if (lower.includes("điện thoại") || lower.includes("phone")) {
        setErrors({ phone: msg });
      } else {
        setErrors({ general: msg });
        showToast(msg, "error");
      }
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 16px",
      }}
    >
      <div
        className="animate-fade-in"
        style={{
          display: "flex",
          width: "100%",
          maxWidth: 1040,
          background: "#ffffff",
          borderRadius: 28,
          overflow: "hidden",
          boxShadow: "0 20px 60px -15px rgba(15, 23, 42, 0.12)",
          border: "1px solid #e2e8f0",
        }}
      >
        {/* CỘT TRÁI: BRAND PANEL */}
        <div
          style={{
            flex: 1,
            background: "linear-gradient(145deg, #0f172a 0%, #1e293b 100%)",
            padding: "54px 44px",
            color: "#ffffff",
            display: "none",
            flexDirection: "column",
            justifyContent: "space-between",
            position: "relative",
            overflow: "hidden",
          }}
          className="auth-brand-col"
        >
          {/* Họa tiết tròn mờ */}
          <div
            style={{
              position: "absolute",
              top: -60,
              right: -60,
              width: 220,
              height: 220,
              borderRadius: "50%",
              background: "rgba(255, 90, 60, 0.15)",
              filter: "blur(40px)",
            }}
          />

          <div>
            <div style={{ marginBottom: 40 }}>
              <Logo light={true} size="md" />
            </div>

            <h2 style={{ fontSize: "1.9rem", fontWeight: 800, lineHeight: 1.3, marginBottom: 16, color: "#ffffff" }}>
              Bắt đầu hành trình cùng TrọTốt! 🚀
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: 14, lineHeight: 1.7, marginBottom: 36 }}>
              Nền tảng kết nối trực tiếp khách thuê và chủ nhà thông minh, minh bạch và không qua trung gian.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 36 }}>
              {[
                { icon: ShieldCheck, text: "Xác thực danh tính chủ nhà & phòng trọ an toàn" },
                { icon: Building, text: "Hơn 2,500+ phòng trọ và căn hộ tại TP.HCM & Hà Nội" },
                { icon: Sparkles, text: "Hỗ trợ quản trị hợp đồng, hóa đơn & yêu cầu bảo trì" },
              ].map((item, i) => {
                const IconComp = item.icon;
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        background: "rgba(255,255,255,0.08)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#ff5a3c",
                      }}
                    >
                      <IconComp size={16} />
                    </div>
                    <span style={{ fontSize: 13, color: "#f1f5f9", fontWeight: 600 }}>{item.text}</span>
                  </div>
                );
              })}
            </div>

            {/* Thống kê nhỏ */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: "12px 14px", border: "1px solid rgba(255,255,255,0.08)" }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#ff5a3c" }}>8,000+</div>
                <div style={{ fontSize: 12, color: "#cbd5e1" }}>Người dùng tin cậy</div>
              </div>
              <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: "12px 14px", border: "1px solid rgba(255,255,255,0.08)" }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#10b981" }}>99.2%</div>
                <div style={{ fontSize: 12, color: "#cbd5e1" }}>Hài lòng dịch vụ</div>
              </div>
            </div>
          </div>

          <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 40 }}>
            © 2026 TrọTốt. Toàn bộ bản quyền được bảo lưu.
          </div>
        </div>

        {/* CỘT PHẢI: FORM ĐĂNG KÝ */}
        <div style={{ flex: 1.3, padding: "48px 44px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          {success ? (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 24,
                  background: "#ecfdf5",
                  color: "#10b981",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 20,
                  boxShadow: "0 10px 25px -5px rgba(16, 185, 129, 0.2)",
                }}
              >
                <CheckCircle2 size={44} />
              </div>
              <h2 style={{ fontSize: "1.8rem", fontWeight: 800, color: "#0f172a", marginBottom: 8 }}>
                Đăng Ký Thành Công! 🎉
              </h2>
              <p style={{ color: "#64748b", fontSize: 15, marginBottom: 32, maxWidth: 400, margin: "0 auto 32px" }}>
                Chào mừng bạn gia nhập cộng đồng <strong>TrọTốt</strong>. Bạn có thể đăng nhập hoặc bắt đầu khám phá ngay!
              </p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  style={{
                    padding: "12px 26px",
                    borderRadius: 12,
                    background: "#ffffff",
                    border: "1.5px solid #ff5a3c",
                    color: "#ff5a3c",
                    fontWeight: 700,
                    fontSize: 14,
                  }}
                >
                  Đăng Nhập Ngay
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/")}
                  style={{
                    padding: "12px 26px",
                    borderRadius: 12,
                    border: "none",
                    background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                    color: "#ffffff",
                    fontWeight: 700,
                    fontSize: 14,
                    boxShadow: "0 4px 14px rgba(255,90,60,0.3)",
                  }}
                >
                  Về Trang Chủ
                </button>
              </div>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: "1.8rem", fontWeight: 800, color: "#0f172a", marginBottom: 6 }}>
                  Tạo Tài Khoản
                </h2>
                <p style={{ color: "#64748b", fontSize: 14 }}>
                  Đã có tài khoản?{" "}
                  <Link to="/login" style={{ color: "#ff5a3c", fontWeight: 700 }}>
                    Đăng nhập →
                  </Link>
                </p>
              </div>

              {/* BỘ CHỌN VAI TRÒ */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
                {[
                  { value: "tenant", icon: User, label: "Khách thuê", desc: "Tìm kiếm & thuê phòng" },
                  { value: "landlord", icon: Building, label: "Chủ trọ", desc: "Đăng phòng & quản lý" },
                ].map((r) => {
                  const Icon = r.icon;
                  const isSelected = role === r.value;
                  return (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setRole(r.value)}
                      style={{
                        padding: "14px",
                        borderRadius: 14,
                        border: isSelected ? "2px solid #ff5a3c" : "1.5px solid #e2e8f0",
                        background: isSelected ? "rgba(255, 90, 60, 0.05)" : "#ffffff",
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        textAlign: "left",
                        cursor: "pointer",
                        transition: "all 0.15s ease",
                      }}
                    >
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 10,
                          background: isSelected ? "#ff5a3c" : "#f1f5f9",
                          color: isSelected ? "#ffffff" : "#64748b",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Icon size={18} />
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: isSelected ? "#ff5a3c" : "#0f172a" }}>
                          {r.label}
                        </div>
                        <div style={{ fontSize: 11, color: "#64748b" }}>{r.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {errors.general && (
                <div
                  style={{
                    padding: "12px 16px",
                    borderRadius: 12,
                    background: "#fef2f2",
                    border: "1px solid #fecaca",
                    color: "#b91c1c",
                    fontSize: 13,
                    fontWeight: 600,
                    marginBottom: 20,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <span>⚠️</span>
                  <span>{errors.general}</span>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {/* HỌ VÀ TÊN */}
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                      Họ và tên *
                    </label>
                    <div style={{ position: "relative" }}>
                      <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", display: "flex" }}>
                        <User size={16} />
                      </div>
                      <input
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Nguyễn Văn A"
                        style={{
                          width: "100%",
                          padding: "10px 14px 10px 40px",
                          borderRadius: 12,
                          border: errors.name ? "1.5px solid #ef4444" : "1.5px solid #e2e8f0",
                          fontSize: 14,
                          outline: "none",
                          boxSizing: "border-box",
                          background: "#f8fafc",
                        }}
                        onFocus={(e) => (e.target.style.borderColor = "#ff5a3c")}
                        onBlur={(e) => (e.target.style.borderColor = errors.name ? "#ef4444" : "#e2e8f0")}
                      />
                    </div>
                    {errors.name && <p style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>{errors.name}</p>}
                  </div>

                  {/* EMAIL & SỐ ĐIỆN THOẠI */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                        Email *
                      </label>
                      <div style={{ position: "relative" }}>
                        <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", display: "flex" }}>
                          <Mail size={16} />
                        </div>
                        <input
                          value={form.email}
                          onChange={(e) => {
                            setForm({ ...form, email: e.target.value });
                            if (errors.email || errors.general) setErrors({ ...errors, email: "", general: "" });
                          }}
                          placeholder="tenban@gmail.com"
                          type="email"
                          style={{
                            width: "100%",
                            padding: "10px 14px 10px 40px",
                            borderRadius: 12,
                            border: errors.email ? "1.5px solid #ef4444" : "1.5px solid #e2e8f0",
                            fontSize: 14,
                            outline: "none",
                            boxSizing: "border-box",
                            background: "#f8fafc",
                          }}
                          onFocus={(e) => (e.target.style.borderColor = "#ff5a3c")}
                          onBlur={(e) => (e.target.style.borderColor = errors.email ? "#ef4444" : "#e2e8f0")}
                        />
                      </div>
                      {errors.email && <p style={{ color: "#ef4444", fontSize: 11, marginTop: 4 }}>{errors.email}</p>}
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                        Số điện thoại *
                      </label>
                      <div style={{ position: "relative" }}>
                        <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", display: "flex" }}>
                          <Phone size={16} />
                        </div>
                        <input
                          value={form.phone}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                            setForm({ ...form, phone: val });
                            if (errors.phone || errors.general) setErrors({ ...errors, phone: "", general: "" });
                          }}
                          maxLength={10}
                          type="tel"
                          inputMode="numeric"
                          placeholder="0912345678"
                          style={{
                            width: "100%",
                            padding: "10px 14px 10px 40px",
                            borderRadius: 12,
                            border: errors.phone ? "1.5px solid #ef4444" : "1.5px solid #e2e8f0",
                            fontSize: 14,
                            outline: "none",
                            boxSizing: "border-box",
                            background: "#f8fafc",
                          }}
                          onFocus={(e) => (e.target.style.borderColor = "#ff5a3c")}
                          onBlur={(e) => (e.target.style.borderColor = errors.phone ? "#ef4444" : "#e2e8f0")}
                        />
                      </div>
                      {errors.phone && <p style={{ color: "#ef4444", fontSize: 11, marginTop: 4 }}>{errors.phone}</p>}
                    </div>
                  </div>

                  {/* MẬT KHẨU & XÁC NHẬN */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                        Mật khẩu *
                      </label>
                      <div style={{ position: "relative" }}>
                        <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", display: "flex" }}>
                          <Lock size={15} />
                        </div>
                        <input
                          value={form.password}
                          onChange={(e) => {
                            setForm({ ...form, password: e.target.value });
                            if (errors.password || errors.general) setErrors({ ...errors, password: "", general: "" });
                          }}
                          placeholder="≥ 6 ký tự"
                          type={showPass ? "text" : "password"}
                          style={{
                            width: "100%",
                            padding: "10px 36px 10px 36px",
                            borderRadius: 12,
                            border: errors.password ? "1.5px solid #ef4444" : "1.5px solid #e2e8f0",
                            fontSize: 13,
                            outline: "none",
                            boxSizing: "border-box",
                            background: "#f8fafc",
                          }}
                          onFocus={(e) => (e.target.style.borderColor = "#ff5a3c")}
                          onBlur={(e) => (e.target.style.borderColor = errors.password ? "#ef4444" : "#e2e8f0")}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass(!showPass)}
                          style={{
                            position: "absolute",
                            right: 10,
                            top: "50%",
                            transform: "translateY(-50%)",
                            color: "#94a3b8",
                            display: "flex",
                          }}
                        >
                          {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                      {errors.password && <p style={{ color: "#ef4444", fontSize: 11, marginTop: 4 }}>{errors.password}</p>}
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                        Xác nhận *
                      </label>
                      <div style={{ position: "relative" }}>
                        <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", display: "flex" }}>
                          <Lock size={15} />
                        </div>
                        <input
                          value={form.confirm}
                          onChange={(e) => {
                            setForm({ ...form, confirm: e.target.value });
                            if (errors.confirm || errors.general) setErrors({ ...errors, confirm: "", general: "" });
                          }}
                          placeholder="Khớp mật khẩu"
                          type={showConfirm ? "text" : "password"}
                          style={{
                            width: "100%",
                            padding: "10px 36px 10px 36px",
                            borderRadius: 12,
                            border: errors.confirm ? "1.5px solid #ef4444" : "1.5px solid #e2e8f0",
                            fontSize: 13,
                            outline: "none",
                            boxSizing: "border-box",
                            background: "#f8fafc",
                          }}
                          onFocus={(e) => (e.target.style.borderColor = "#ff5a3c")}
                          onBlur={(e) => (e.target.style.borderColor = errors.confirm ? "#ef4444" : "#e2e8f0")}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirm(!showConfirm)}
                          style={{
                            position: "absolute",
                            right: 10,
                            top: "50%",
                            transform: "translateY(-50%)",
                            color: "#94a3b8",
                            display: "flex",
                          }}
                        >
                          {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                      {errors.confirm && <p style={{ color: "#ef4444", fontSize: 11, marginTop: 4 }}>{errors.confirm}</p>}
                    </div>
                  </div>

                  {/* ĐIỀU KHOẢN */}
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 4, lineHeight: 1.5 }}>
                    Bằng việc nhấn Đăng Ký, bạn đồng ý với{" "}
                    <span style={{ color: "#ff5a3c", fontWeight: 700, cursor: "pointer" }}>Điều khoản sử dụng</span>
                    {" "}và{" "}
                    <span style={{ color: "#ff5a3c", fontWeight: 700, cursor: "pointer" }}>Chính sách bảo mật</span>
                    {" "}của TrọTốt.
                  </div>

                  {/* NÚT SUBMIT */}
                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: "100%",
                      padding: "13px",
                      borderRadius: 14,
                      border: "none",
                      background: loading ? "#cbd5e1" : "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                      color: "#ffffff",
                      fontWeight: 800,
                      fontSize: 15,
                      cursor: loading ? "not-allowed" : "pointer",
                      boxShadow: loading ? "none" : "0 8px 20px rgba(255,90,60,0.35)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      marginTop: 8,
                    }}
                  >
                    {loading ? "Đang xử lý tạo tài khoản..." : <>Đăng Ký Tài Khoản <ArrowRight size={18} /></>}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>

      <style>{`
        @media (min-width: 860px) {
          .auth-brand-col { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
