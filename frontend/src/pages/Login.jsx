import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import api from "../utils/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { useGlobalToast } from "../context/ToastContext";
import Logo from "../components/Logo";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2
} from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const { showToast } = useGlobalToast();
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = "Vui lòng nhập email";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Email không hợp lệ";
    if (!form.password) e.password = "Vui lòng nhập mật khẩu";
    else if (form.password.length < 6) e.password = "Mật khẩu tối thiểu 6 ký tự";
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setLoading(true);
    try {
      const res = await api.post("/api/auth/login", {
        email: form.email.trim(),
        password: form.password,
      });

      localStorage.clear();
      login(res.data.token, res.data.user);
      setLoading(false);

      const userName = res.data.user?.name || "bạn";
      showToast(`Đăng nhập thành công! Chào mừng ${userName} quay trở lại.`, "success");

      const role = res.data.user.role;
      if (role === "admin") {
        navigate("/admin/dashboard");
      } else if (role === "landlord") {
        navigate("/landlord/dashboard");
      } else {
        // Điều hướng lại trang đặt lịch hoặc trang trước đó để người dùng bấm xác nhận
        const redirectUrl = searchParams.get("redirect");
        if (redirectUrl) {
          navigate(redirectUrl);
        } else {
          navigate("/");
        }
      }
    } catch (err) {
      setLoading(false);
      const msg = err.response?.data?.message || "Đăng nhập thất bại, vui lòng thử lại!";
      const lower = msg.toLowerCase();
      if (lower.includes("mật khẩu") || lower.includes("password")) {
        setErrors({ password: msg });
      } else if (lower.includes("email")) {
        setErrors({ email: msg });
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
          maxWidth: 960,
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
          {/* Họa tiết tròn mờ trang trí */}
          <div
            style={{
              position: "absolute",
              top: -60,
              right: -60,
              width: 200,
              height: 200,
              borderRadius: "50%",
              background: "rgba(255, 90, 60, 0.15)",
              filter: "blur(40px)",
            }}
          />

          <div>
            <div style={{ marginBottom: 36 }}>
              <Logo light={true} size="md" />
            </div>

            <h2 style={{ fontSize: "1.9rem", fontWeight: 800, lineHeight: 1.3, marginBottom: 16, color: "#ffffff" }}>
              Chào mừng bạn trở lại! 👋
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: 14, lineHeight: 1.7, marginBottom: 36 }}>
              Hệ thống tìm kiếm phòng trọ thông minh, đặt lịch hẹn trực tiếp và minh bạch hợp đồng hàng đầu.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[
                { icon: ShieldCheck, text: "100% phòng trọ được xác thực địa chỉ thật" },
                { icon: CheckCircle2, text: "Đặt lịch xem phòng trực tuyến nhanh chóng" },
                { icon: Sparkles, text: "Trợ lý ảo AI tư vấn giá và khu vực 24/7" },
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
          </div>

          <div style={{ fontSize: 12, color: "#94a3b8" }}>
            © 2026 TrọTốt. Toàn bộ bản quyền được bảo lưu.
          </div>
        </div>

        {/* CỘT PHẢI: FORM ĐĂNG NHẬP */}
        <div style={{ flex: 1.2, padding: "50px 44px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: "1.8rem", fontWeight: 800, color: "#0f172a", marginBottom: 6 }}>
              Đăng Nhập
            </h2>
            <p style={{ color: "#64748b", fontSize: 14 }}>
              Chưa có tài khoản?{" "}
              <Link to="/register" style={{ color: "#ff5a3c", fontWeight: 700 }}>
                Đăng ký ngay →
              </Link>
            </p>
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

          <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {/* EMAIL */}
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                  Email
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
                    placeholder="example@gmail.com"
                    type="email"
                    style={{
                      width: "100%",
                      padding: "11px 14px 11px 40px",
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
                {errors.email && (
                  <p style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>{errors.email}</p>
                )}
              </div>

              {/* MẬT KHẨU */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <label style={{ fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    Mật khẩu
                  </label>
                  <Link to="/forgot-password" style={{ color: "#ff5a3c", fontSize: 12, fontWeight: 700 }}>
                    Quên mật khẩu?
                  </Link>
                </div>
                <div style={{ position: "relative" }}>
                  <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", display: "flex" }}>
                    <Lock size={16} />
                  </div>
                  <input
                    value={form.password}
                    onChange={(e) => {
                      setForm({ ...form, password: e.target.value });
                      if (errors.password || errors.general) setErrors({ ...errors, password: "", general: "" });
                    }}
                    placeholder="Nhập mật khẩu (tối thiểu 6 ký tự)"
                    type={showPass ? "text" : "password"}
                    style={{
                      width: "100%",
                      padding: "11px 42px 11px 40px",
                      borderRadius: 12,
                      border: errors.password ? "1.5px solid #ef4444" : "1.5px solid #e2e8f0",
                      fontSize: 14,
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
                      right: 14,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "#94a3b8",
                      display: "flex",
                    }}
                  >
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && (
                  <p style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>{errors.password}</p>
                )}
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
                  marginTop: 6,
                }}
              >
                {loading ? "Đang xác thực..." : <>Đăng Nhập <ArrowRight size={18} /></>}
              </button>
            </div>
          </form>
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
