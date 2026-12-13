import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../utils/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { getImgUrl, handleImgError } from "../utils/getImgUrl";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { SkeletonBox } from "../components/Skeleton";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Lock,
  Camera,
  Shield,
  CheckCircle2,
  AlertCircle,
  LayoutDashboard,
  Save,
  KeyRound
} from "lucide-react";

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [activeTab, setActiveTab] = useState("info");
  const [loading, setLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const { updateUser } = useAuth();
  const token = localStorage.getItem("token");
  const avatarInputRef = useRef(null);

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchProfile = async () => {
    try {
      const savedUser = localStorage.getItem("user");
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        setForm({
          name: parsed.name || "",
          phone: parsed.phone || "",
          address: parsed.address || "",
        });
      }
      if (token) {
        const res = await api.get("/api/users/me");
        setUser(res.data);
        setForm({
          name: res.data.name || "",
          phone: res.data.phone || "",
          address: res.data.address || "",
        });
      }
    } catch {
      // Dùng fallback từ localStorage
    }
  };

  const handleUpdateInfo = async (e) => {
    if (e) e.preventDefault();
    if (!form.name.trim()) return setError("Vui lòng nhập họ và tên!");
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await api.put("/api/users/me", form);
      let updatedUser = res.data.user;

      if (avatarFile) {
        const formData = new FormData();
        formData.append("avatar", avatarFile);
        const avatarRes = await api.post("/api/users/me/avatar", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        updatedUser = avatarRes.data.user;
        setAvatarFile(null);
        setAvatarPreview(null);
        if (avatarInputRef.current) avatarInputRef.current.value = "";
      }

      updateUser(updatedUser);
      setUser(updatedUser);
      setSuccess("Cập nhật thông tin tài khoản thành công!");
    } catch (err) {
      setError(err.response?.data?.message || "Lỗi cập nhật thông tin!");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    if (e) e.preventDefault();
    if (!passwordForm.oldPassword) return setError("Vui lòng nhập mật khẩu hiện tại!");
    if (!passwordForm.newPassword) return setError("Vui lòng nhập mật khẩu mới!");
    if (passwordForm.newPassword.length < 6)
      return setError("Mật khẩu mới phải có ít nhất 6 ký tự!");
    if (passwordForm.newPassword !== passwordForm.confirmPassword)
      return setError("Mật khẩu xác nhận không khớp!");

    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await api.put("/api/users/change-password", passwordForm);
      setSuccess("Đổi mật khẩu thành công!");
      setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Mật khẩu hiện tại không chính xác!");
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const roleLabel = {
    admin: "Quản trị viên",
    landlord: "Chủ nhà",
    tenant: "Khách thuê",
  };

  if (!user) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#f8fafc" }}>
        <Navbar />
        <main style={{ flex: 1, maxWidth: 840, width: "100%", margin: "0 auto", padding: "32px 20px" }}>
          <SkeletonBox height={140} borderRadius={24} style={{ marginBottom: 24 }} />
          <SkeletonBox height={280} borderRadius={20} />
        </main>
        <Footer />
      </div>
    );
  }

  const currentAvatar = avatarPreview || (user.avatar ? getImgUrl(user.avatar) : null);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#f8fafc" }}>
      <Navbar />

      <main style={{ flex: 1, paddingTop: 28, paddingBottom: 60 }}>
        <div style={{ maxWidth: 840, margin: "0 auto", padding: "0 20px" }}>
          {/* HEADER BANNER PROFILE */}
          <div
            style={{
              background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
              borderRadius: 24,
              padding: "36px 32px",
              marginBottom: 24,
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 20,
              boxShadow: "0 10px 30px -10px rgba(15, 23, 42, 0.2)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              {/* AVATAR VỚI NÚT ĐỔI ẢNH */}
              <div style={{ position: "relative" }}>
                <div
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 32,
                    fontWeight: 800,
                    color: "#ffffff",
                    border: "3px solid rgba(255, 255, 255, 0.3)",
                    overflow: "hidden",
                  }}
                >
                  {currentAvatar ? (
                    <img
                      src={currentAvatar}
                      alt="avatar"
                      referrerPolicy="no-referrer"
                      onError={handleImgError}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    user.name?.charAt(0)?.toUpperCase() || "U"
                  )}
                </div>

                <label
                  htmlFor="avatar-upload"
                  style={{
                    position: "absolute",
                    bottom: 0,
                    right: 0,
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    background: "#ffffff",
                    color: "#0f172a",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                  }}
                  title="Thay đổi ảnh đại diện"
                >
                  <Camera size={15} />
                </label>
                <input
                  id="avatar-upload"
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  style={{ display: "none" }}
                />
              </div>

              <div>
                <h2 style={{ fontSize: "1.5rem", fontWeight: 800, margin: "0 0 6px" }}>
                  {user.name}
                </h2>
                <p style={{ color: "#94a3b8", fontSize: 13, margin: "0 0 10px" }}>
                  {user.email}
                </p>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span
                    style={{
                      background: "rgba(255, 90, 60, 0.2)",
                      color: "#ff8a73",
                      padding: "3px 12px",
                      borderRadius: 20,
                      fontSize: 12,
                      fontWeight: 700,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Shield size={12} /> {roleLabel[user.role] || user.role}
                  </span>
                  {avatarFile && (
                    <span style={{ fontSize: 11, color: "#10b981", fontWeight: 700 }}>
                      (Ảnh mới đã chọn, hãy bấm Lưu)
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* DASHBOARD LINK NẾU LÀ LANDLORD HOẶC ADMIN */}
            {user.role === "landlord" && (
              <Link
                to="/landlord/dashboard"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 18px",
                  borderRadius: 12,
                  background: "rgba(255, 255, 255, 0.1)",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  color: "#ffffff",
                  fontSize: 13,
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                <LayoutDashboard size={16} /> Bảng Điều Khiển Chủ Nhà
              </Link>
            )}

            {user.role === "admin" && (
              <Link
                to="/admin/dashboard"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 18px",
                  borderRadius: 12,
                  background: "rgba(255, 255, 255, 0.1)",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  color: "#ffffff",
                  fontSize: 13,
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                <LayoutDashboard size={16} /> Trang Quản Trị Hệ Thống
              </Link>
            )}
          </div>

          {/* TAB CHUYỂN ĐỔI */}
          <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
            {[
              { key: "info", label: "Thông tin cá nhân", icon: User },
              { key: "password", label: "Đổi mật khẩu", icon: KeyRound },
            ].map((tab) => {
              const active = activeTab === tab.key;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.key);
                    setError("");
                    setSuccess("");
                  }}
                  style={{
                    padding: "10px 20px",
                    borderRadius: 14,
                    border: active ? "1.5px solid #ff5a3c" : "1.5px solid #e2e8f0",
                    background: active ? "#ffffff" : "#f1f5f9",
                    color: active ? "#ff5a3c" : "#64748b",
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    boxShadow: active ? "0 2px 8px rgba(0,0,0,0.04)" : "none",
                    transition: "all 0.15s ease",
                  }}
                >
                  <Icon size={16} /> {tab.label}
                </button>
              );
            })}
          </div>

          {/* NỘI DUNG CARD */}
          <div
            style={{
              background: "#ffffff",
              borderRadius: 24,
              padding: 36,
              border: "1px solid #e2e8f0",
              boxShadow: "0 4px 20px -5px rgba(15, 23, 42, 0.05)",
            }}
          >
            {/* THÔNG BÁO */}
            {success && (
              <div
                style={{
                  background: "#ecfdf5",
                  color: "#059669",
                  border: "1px solid #a7f3d0",
                  padding: "12px 16px",
                  borderRadius: 12,
                  marginBottom: 24,
                  fontSize: 14,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <CheckCircle2 size={18} /> {success}
              </div>
            )}
            {error && (
              <div
                style={{
                  background: "#fef2f2",
                  color: "#dc2626",
                  border: "1px solid #fecaca",
                  padding: "12px 16px",
                  borderRadius: 12,
                  marginBottom: 24,
                  fontSize: 14,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <AlertCircle size={18} /> {error}
              </div>
            )}

            {/* TAB THÔNG TIN CÁ NHÂN */}
            {activeTab === "info" && (
              <form onSubmit={handleUpdateInfo}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginBottom: 24 }}>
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
                          padding: "11px 14px 11px 40px",
                          borderRadius: 12,
                          border: "1.5px solid #e2e8f0",
                          fontSize: 14,
                          outline: "none",
                          boxSizing: "border-box",
                          background: "#f8fafc",
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                      Email (Không thể thay đổi)
                    </label>
                    <div style={{ position: "relative" }}>
                      <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", display: "flex" }}>
                        <Mail size={16} />
                      </div>
                      <input
                        value={user.email}
                        disabled
                        style={{
                          width: "100%",
                          padding: "11px 14px 11px 40px",
                          borderRadius: 12,
                          border: "1.5px solid #e2e8f0",
                          fontSize: 14,
                          outline: "none",
                          boxSizing: "border-box",
                          background: "#f1f5f9",
                          color: "#94a3b8",
                          cursor: "not-allowed",
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                      Số điện thoại
                    </label>
                    <div style={{ position: "relative" }}>
                      <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", display: "flex" }}>
                        <Phone size={16} />
                      </div>
                      <input
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="0912 345 678"
                        style={{
                          width: "100%",
                          padding: "11px 14px 11px 40px",
                          borderRadius: 12,
                          border: "1.5px solid #e2e8f0",
                          fontSize: 14,
                          outline: "none",
                          boxSizing: "border-box",
                          background: "#f8fafc",
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                      Địa chỉ liên hệ
                    </label>
                    <div style={{ position: "relative" }}>
                      <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", display: "flex" }}>
                        <MapPin size={16} />
                      </div>
                      <input
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                        placeholder="Phường/Xã, Quận/Huyện, Tỉnh/TP"
                        style={{
                          width: "100%",
                          padding: "11px 14px 11px 40px",
                          borderRadius: 12,
                          border: "1.5px solid #e2e8f0",
                          fontSize: 14,
                          outline: "none",
                          boxSizing: "border-box",
                          background: "#f8fafc",
                        }}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    padding: "12px 28px",
                    borderRadius: 12,
                    border: "none",
                    background: loading ? "#cbd5e1" : "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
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
                  <Save size={16} /> {loading ? "Đang lưu..." : "Lưu Thay Đổi"}
                </button>
              </form>
            )}

            {/* TAB ĐỔI MẬT KHẨU */}
            {activeTab === "password" && (
              <form onSubmit={handleChangePassword} style={{ maxWidth: 440 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 24 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                      Mật khẩu hiện tại *
                    </label>
                    <div style={{ position: "relative" }}>
                      <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", display: "flex" }}>
                        <Lock size={16} />
                      </div>
                      <input
                        value={passwordForm.oldPassword}
                        onChange={(e) =>
                          setPasswordForm({ ...passwordForm, oldPassword: e.target.value })
                        }
                        type="password"
                        placeholder="Nhập mật khẩu hiện tại"
                        style={{
                          width: "100%",
                          padding: "11px 14px 11px 40px",
                          borderRadius: 12,
                          border: "1.5px solid #e2e8f0",
                          fontSize: 14,
                          outline: "none",
                          boxSizing: "border-box",
                          background: "#f8fafc",
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                      Mật khẩu mới *
                    </label>
                    <div style={{ position: "relative" }}>
                      <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", display: "flex" }}>
                        <Lock size={16} />
                      </div>
                      <input
                        value={passwordForm.newPassword}
                        onChange={(e) =>
                          setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                        }
                        type="password"
                        placeholder="Tối thiểu 6 ký tự"
                        style={{
                          width: "100%",
                          padding: "11px 14px 11px 40px",
                          borderRadius: 12,
                          border: "1.5px solid #e2e8f0",
                          fontSize: 14,
                          outline: "none",
                          boxSizing: "border-box",
                          background: "#f8fafc",
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                      Xác nhận mật khẩu mới *
                    </label>
                    <div style={{ position: "relative" }}>
                      <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", display: "flex" }}>
                        <Lock size={16} />
                      </div>
                      <input
                        value={passwordForm.confirmPassword}
                        onChange={(e) =>
                          setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                        }
                        type="password"
                        placeholder="Nhập lại đúng mật khẩu mới"
                        style={{
                          width: "100%",
                          padding: "11px 14px 11px 40px",
                          borderRadius: 12,
                          border: "1.5px solid #e2e8f0",
                          fontSize: 14,
                          outline: "none",
                          boxSizing: "border-box",
                          background: "#f8fafc",
                        }}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    padding: "12px 28px",
                    borderRadius: 12,
                    border: "none",
                    background: loading ? "#cbd5e1" : "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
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
                  <KeyRound size={16} /> {loading ? "Đang xử lý..." : "Đổi Mật Khẩu"}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
