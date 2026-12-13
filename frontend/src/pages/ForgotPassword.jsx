import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../utils/axiosInstance";
import { useGlobalToast } from "../context/ToastContext";
import Logo from "../components/Logo";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  KeyRound,
  CheckCircle2,
  ShieldCheck,
  RotateCcw
} from "lucide-react";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { showToast } = useGlobalToast();
  const [step, setStep] = useState("email"); // email → otp → newpassword → success
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);

  // Bước 1 — Gửi OTP qua backend
  const handleSendOTP = async () => {
    if (!email.trim()) return setError("Vui lòng nhập địa chỉ email!");
    if (!/\S+@\S+\.\S+/.test(email)) return setError("Email không hợp lệ!");
    setLoading(true);
    setError("");
    try {
      await api.post("/api/auth/send-otp", { email: email.trim() });
      setStep("otp");
    } catch (err) {
      setError(err.response?.data?.message || "Lỗi gửi mã xác thực, vui lòng thử lại!");
    } finally {
      setLoading(false);
    }
  };

  // Bước 2 — Xác nhận OTP qua backend
  const handleVerifyOTP = async () => {
    const otpValue = otp.join("");
    if (otpValue.length < 6) return setError("Vui lòng nhập đủ 6 chữ số mã OTP!");
    setLoading(true);
    setError("");
    try {
      await api.post("/api/auth/verify-otp", { email: email.trim(), otp: otpValue });
      setStep("newpassword");
    } catch (err) {
      setError(err.response?.data?.message || "Mã OTP không đúng hoặc đã hết hạn!");
    } finally {
      setLoading(false);
    }
  };

  // Bước 3 — Đặt mật khẩu mới
  const handleResetPassword = async () => {
    if (!newPassword) return setError("Vui lòng nhập mật khẩu mới!");
    if (newPassword.length < 6) return setError("Mật khẩu phải có ít nhất 6 ký tự!");
    if (newPassword !== confirmPassword) return setError("Mật khẩu xác nhận không trùng khớp!");
    setLoading(true);
    setError("");
    try {
      await api.post("/api/auth/reset-password", {
        email: email.trim(),
        otp: otp.join(""),
        newPassword,
      });
      setStep("success");
      showToast("Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay.", "success");
    } catch (err) {
      setError(err.response?.data?.message || "Lỗi đặt lại mật khẩu!");
    } finally {
      setLoading(false);
    }
  };

  // Xử lý nhập OTP từng ô
  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      document.getElementById(`otp-input-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-input-${index - 1}`)?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(pasted)) {
      setOtp(pasted.split(""));
      document.getElementById("otp-input-5")?.focus();
    }
  };

  const stepsList = [
    { key: "email", num: "1", label: "Email" },
    { key: "otp", num: "2", label: "Nhập mã OTP" },
    { key: "newpassword", num: "3", label: "Mật khẩu mới" },
  ];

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
          width: "100%",
          maxWidth: 480,
          background: "#ffffff",
          borderRadius: 28,
          boxShadow: "0 20px 60px -15px rgba(15, 23, 42, 0.12)",
          border: "1px solid #e2e8f0",
          padding: "36px 32px",
        }}
      >
        {/* LOGO */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 28 }}>
          <Logo size="lg" />
        </div>

        {/* TIẾN TRÌNH 3 BƯỚC (Ngoại trừ lúc đã success) */}
        {step !== "success" && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28, position: "relative" }}>
            <div
              style={{
                position: "absolute",
                top: 15,
                left: 30,
                right: 30,
                height: 2,
                background: "#e2e8f0",
                zIndex: 0,
              }}
            />
            {stepsList.map((s, idx) => {
              const active = step === s.key;
              const isPast =
                (step === "otp" && idx === 0) ||
                (step === "newpassword" && (idx === 0 || idx === 1));

              return (
                <div key={s.key} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, zIndex: 1 }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      background: active ? "#ff5a3c" : isPast ? "#10b981" : "#ffffff",
                      border: active || isPast ? "none" : "2px solid #cbd5e1",
                      color: active || isPast ? "#ffffff" : "#64748b",
                      fontWeight: 800,
                      fontSize: 13,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {isPast ? "✓" : s.num}
                  </div>
                  <span style={{ fontSize: 11, fontWeight: active ? 800 : 600, color: active ? "#ff5a3c" : "#64748b" }}>
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* BƯỚC 1: EMAIL */}
        {step === "email" && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: "rgba(255, 90, 60, 0.1)",
                  color: "#ff5a3c",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 12,
                }}
              >
                <KeyRound size={28} />
              </div>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#0f172a", marginBottom: 6 }}>
                Quên Mật Khẩu?
              </h2>
              <p style={{ color: "#64748b", fontSize: 14 }}>
                Nhập email tài khoản của bạn để nhận mã OTP xác thực đặt lại mật khẩu.
              </p>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                Email đăng ký
              </label>
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", display: "flex" }}>
                  <Mail size={16} />
                </div>
                <input
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleSendOTP()}
                  placeholder="example@gmail.com"
                  type="email"
                  style={{
                    width: "100%",
                    padding: "12px 14px 12px 42px",
                    borderRadius: 12,
                    border: error ? "1.5px solid #ef4444" : "1.5px solid #e2e8f0",
                    fontSize: 14,
                    outline: "none",
                    boxSizing: "border-box",
                    background: "#f8fafc",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#ff5a3c")}
                  onBlur={(e) => (e.target.style.borderColor = error ? "#ef4444" : "#e2e8f0")}
                />
              </div>
            </div>

            {error && (
              <div style={{ color: "#ef4444", fontSize: 13, marginBottom: 16, background: "#fef2f2", padding: "10px 14px", borderRadius: 10, border: "1px solid #fecaca" }}>
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleSendOTP}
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
              }}
            >
              {loading ? "Đang gửi mã..." : <>Gửi Mã Xác Nhận <ArrowRight size={18} /></>}
            </button>

            <div style={{ textAlign: "center", marginTop: 20 }}>
              <Link to="/login" style={{ color: "#64748b", fontSize: 14, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 6 }}>
                <ArrowLeft size={16} /> Quay lại đăng nhập
              </Link>
            </div>
          </div>
        )}

        {/* BƯỚC 2: NHẬP OTP */}
        {step === "otp" && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: "rgba(255, 90, 60, 0.1)",
                  color: "#ff5a3c",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 12,
                }}
              >
                <ShieldCheck size={28} />
              </div>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#0f172a", marginBottom: 6 }}>
                Nhập Mã Xác Nhận
              </h2>
              <p style={{ color: "#64748b", fontSize: 14 }}>
                Mã 6 số đã được gửi đến email:<br />
                <strong style={{ color: "#ff5a3c" }}>{email}</strong>
              </p>
            </div>

            {/* 6 Ô NHẬP OTP */}
            <div
              onPaste={handleOtpPaste}
              style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 20 }}
            >
              {otp.map((digit, i) => (
                <input
                  key={i}
                  id={`otp-input-${i}`}
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(i, e)}
                  maxLength={1}
                  style={{
                    width: 48,
                    height: 54,
                    textAlign: "center",
                    fontSize: 22,
                    fontWeight: 800,
                    borderRadius: 12,
                    border: `2px solid ${digit ? "#ff5a3c" : "#e2e8f0"}`,
                    outline: "none",
                    color: "#0f172a",
                    background: digit ? "rgba(255, 90, 60, 0.05)" : "#f8fafc",
                  }}
                />
              ))}
            </div>

            <p style={{ textAlign: "center", color: "#64748b", fontSize: 12, marginBottom: 20 }}>
              Mã xác nhận có hiệu lực trong vòng <strong>5 phút</strong>
            </p>

            {error && (
              <div style={{ color: "#ef4444", fontSize: 13, marginBottom: 16, background: "#fef2f2", padding: "10px 14px", borderRadius: 10, border: "1px solid #fecaca", textAlign: "center" }}>
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleVerifyOTP}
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
              }}
            >
              {loading ? "Đang xác thực..." : <>Xác Nhận OTP <ArrowRight size={18} /></>}
            </button>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20 }}>
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setError("");
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#64748b",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <ArrowLeft size={14} /> Đổi email
              </button>
              <button
                type="button"
                onClick={handleSendOTP}
                style={{
                  background: "none",
                  border: "none",
                  color: "#ff5a3c",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <RotateCcw size={14} /> Gửi lại mã
              </button>
            </div>
          </div>
        )}

        {/* BƯỚC 3: ĐẶT MẬT KHẨU MỚI */}
        {step === "newpassword" && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: "rgba(255, 90, 60, 0.1)",
                  color: "#ff5a3c",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 12,
                }}
              >
                <Lock size={28} />
              </div>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#0f172a", marginBottom: 6 }}>
                Đặt Lại Mật Khẩu
              </h2>
              <p style={{ color: "#64748b", fontSize: 14 }}>
                Nhập mật khẩu mới cho tài khoản của bạn (tối thiểu 6 ký tự).
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 20 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                  Mật khẩu mới
                </label>
                <div style={{ position: "relative" }}>
                  <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", display: "flex" }}>
                    <Lock size={16} />
                  </div>
                  <input
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="Tối thiểu 6 ký tự"
                    type={showPass ? "text" : "password"}
                    style={{
                      width: "100%",
                      padding: "12px 42px 12px 42px",
                      borderRadius: 12,
                      border: "1.5px solid #e2e8f0",
                      fontSize: 14,
                      outline: "none",
                      boxSizing: "border-box",
                      background: "#f8fafc",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#ff5a3c")}
                    onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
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
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                  Xác nhận mật khẩu mới
                </label>
                <div style={{ position: "relative" }}>
                  <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", display: "flex" }}>
                    <Lock size={16} />
                  </div>
                  <input
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="Nhập lại đúng mật khẩu mới"
                    type={showPass ? "text" : "password"}
                    style={{
                      width: "100%",
                      padding: "12px 42px 12px 42px",
                      borderRadius: 12,
                      border: "1.5px solid #e2e8f0",
                      fontSize: 14,
                      outline: "none",
                      boxSizing: "border-box",
                      background: "#f8fafc",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#ff5a3c")}
                    onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
                  />
                </div>
              </div>
            </div>

            {error && (
              <div style={{ color: "#ef4444", fontSize: 13, marginBottom: 16, background: "#fef2f2", padding: "10px 14px", borderRadius: 10, border: "1px solid #fecaca" }}>
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleResetPassword}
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
              }}
            >
              {loading ? "Đang cập nhật..." : <>Lưu Mật Khẩu Mới <ArrowRight size={18} /></>}
            </button>
          </div>
        )}

        {/* BƯỚC 4: THÀNH CÔNG */}
        {step === "success" && (
          <div style={{ textAlign: "center", padding: "16px 0" }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 20,
                background: "#ecfdf5",
                color: "#10b981",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 20,
              }}
            >
              <CheckCircle2 size={40} />
            </div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#0f172a", marginBottom: 8 }}>
              Đặt Lại Mật Khẩu Thành Công!
            </h2>
            <p style={{ color: "#64748b", fontSize: 14, marginBottom: 28, lineHeight: 1.6 }}>
              Mật khẩu mới của bạn đã được cập nhật. Bạn có thể sử dụng mật khẩu này để đăng nhập ngay bây giờ.
            </p>
            <button
              type="button"
              onClick={() => navigate("/login")}
              style={{
                width: "100%",
                padding: "13px",
                borderRadius: 14,
                border: "none",
                background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                color: "#ffffff",
                fontWeight: 800,
                fontSize: 15,
                cursor: "pointer",
                boxShadow: "0 8px 20px rgba(255,90,60,0.35)",
              }}
            >
              Đăng Nhập Ngay
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
