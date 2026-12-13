import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../utils/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { getImgUrl, handleImgError } from "../utils/getImgUrl";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { SkeletonListCard } from "../components/Skeleton";
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  ExternalLink,
  MessageSquare,
  Home,
  FileText
} from "lucide-react";

const STATUS_MAP = {
  pending: {
    label: "Chờ xác nhận",
    color: "#d97706",
    bg: "#fffbeb",
    border: "#fde68a",
    icon: Clock,
  },
  confirmed: {
    label: "Đã xác nhận",
    color: "#059669",
    bg: "#ecfdf5",
    border: "#a7f3d0",
    icon: CheckCircle2,
  },
  cancelled: {
    label: "Đã hủy",
    color: "#dc2626",
    bg: "#fef2f2",
    border: "#fecaca",
    icon: XCircle,
  },
};

export default function MyBookings() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [cancelling, setCancelling] = useState(null);

  const fetchMyBookings = () => {
    api
      .get("/api/bookings")
      .then((res) => {
        setBookings(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.role !== "tenant") {
      if (user.role === "landlord") navigate("/landlord/dashboard");
      else if (user.role === "admin") navigate("/admin/dashboard");
      else navigate("/");
      return;
    }
    fetchMyBookings();
    const onLiveNotif = () => fetchMyBookings();
    window.addEventListener("trotot:notification", onLiveNotif);
    return () => window.removeEventListener("trotot:notification", onLiveNotif);
  }, [user, navigate]);

  const filtered =
    filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  const counts = {
    all: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn hủy lịch hẹn này?")) return;
    setCancelling(id);
    try {
      await api.put(`/api/bookings/${id}`, { status: "cancelled" });
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b))
      );
    } catch {
      alert("Hủy lịch thất bại, vui lòng thử lại.");
    } finally {
      setCancelling(null);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#f8fafc" }}>
      <Navbar />

      <main style={{ flex: 1, paddingTop: 28, paddingBottom: 60 }}>
        <div style={{ maxWidth: 960, margin: "0 auto", padding: "0 20px" }}>
          {/* TIÊU ĐỀ TRANG */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#64748b", marginBottom: 8 }}>
              <Link to="/" style={{ color: "#64748b", textDecoration: "none" }}>Trang chủ</Link>
              <span>/</span>
              <span style={{ color: "#ff5a3c", fontWeight: 700 }}>Lịch hẹn xem phòng</span>
            </div>
            <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
              Lịch Hẹn Xem Phòng 📅
            </h1>
            <p style={{ color: "#64748b", fontSize: 14, margin: 0 }}>
              Theo dõi và quản lý các cuộc hẹn trực tiếp với chủ trọ để xem phòng thuận tiện.
            </p>
          </div>

          {/* THANH LỌC TRẠNG THÁI */}
          <div style={{ display: "flex", gap: 8, marginBottom: 24, overflowX: "auto", paddingBottom: 4 }}>
            {[
              { key: "all", label: "Tất cả" },
              { key: "pending", label: "Chờ xác nhận" },
              { key: "confirmed", label: "Đã xác nhận" },
              { key: "cancelled", label: "Đã hủy" },
            ].map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  style={{
                    padding: "8px 18px",
                    borderRadius: 20,
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: "pointer",
                    border: active ? "1.5px solid #ff5a3c" : "1.5px solid #e2e8f0",
                    background: active ? "#fff7ed" : "#ffffff",
                    color: active ? "#ff5a3c" : "#64748b",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    transition: "all 0.15s ease",
                  }}
                >
                  <span>{tab.label}</span>
                  <span
                    style={{
                      padding: "2px 7px",
                      borderRadius: 12,
                      fontSize: 11,
                      background: active ? "#ff5a3c" : "#f1f5f9",
                      color: active ? "#ffffff" : "#64748b",
                    }}
                  >
                    {counts[tab.key] || 0}
                  </span>
                </button>
              );
            })}
          </div>

          {/* DANH SÁCH LỊCH HẸN */}
          {loading ? (
            <SkeletonListCard count={3} />
          ) : filtered.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "60px 24px",
                background: "#ffffff",
                borderRadius: 20,
                border: "1px solid #e2e8f0",
                boxShadow: "0 4px 20px -5px rgba(15, 23, 42, 0.05)",
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 20,
                  background: "#f1f5f9",
                  color: "#94a3b8",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 16,
                }}
              >
                <Calendar size={32} />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", marginBottom: 6 }}>
                Không có lịch hẹn nào
              </h3>
              <p style={{ color: "#64748b", fontSize: 14, margin: "0 auto 20px", maxWidth: 360 }}>
                Bạn chưa có lịch hẹn nào ở trạng thái này. Hãy tìm phòng ưng ý và đặt hẹn xem phòng ngay nhé!
              </p>
              <Link
                to="/"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 22px",
                  borderRadius: 12,
                  background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: 14,
                  textDecoration: "none",
                  boxShadow: "0 4px 14px rgba(255, 90, 60, 0.3)",
                }}
              >
                <Home size={16} /> Khám Phá Phòng Trọ
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {filtered.map((b) => {
                const st = STATUS_MAP[b.status] || STATUS_MAP.pending;
                const StatusIcon = st.icon;
                const roomImg = b.room?.images?.[0] ? getImgUrl(b.room.images[0]) : null;

                return (
                  <div
                    key={b.id}
                    className="card-hover-up"
                    style={{
                      background: "#ffffff",
                      borderRadius: 20,
                      padding: 24,
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 4px 20px -5px rgba(15, 23, 42, 0.05)",
                      display: "flex",
                      gap: 20,
                      alignItems: "flex-start",
                      flexWrap: "wrap",
                    }}
                  >
                    {/* ẢNH PHÒNG */}
                    <div
                      style={{
                        width: 100,
                        height: 100,
                        borderRadius: 16,
                        overflow: "hidden",
                        flexShrink: 0,
                        background: "#f1f5f9",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {roomImg ? (
                        <img
                          loading="lazy"
                          src={roomImg}
                          alt=""
                          referrerPolicy="no-referrer"
                          onError={handleImgError}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <Home size={32} color="#94a3b8" />
                      )}
                    </div>

                    {/* THÔNG TIN CHÍNH */}
                    <div style={{ flex: 1, minWidth: 260 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 6 }}>
                        <h3
                          style={{
                            margin: 0,
                            fontSize: 16,
                            fontWeight: 800,
                            color: "#0f172a",
                            lineHeight: 1.4,
                          }}
                        >
                          {b.room?.title || "Phòng trọ đã gỡ bỏ"}
                        </h3>

                        {/* STATUS BADGE */}
                        <span
                          style={{
                            padding: "4px 12px",
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 700,
                            background: st.bg,
                            color: st.color,
                            border: `1px solid ${st.border}`,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            flexShrink: 0,
                          }}
                        >
                          <StatusIcon size={14} /> {st.label}
                        </span>
                      </div>

                      {/* ĐỊA CHỈ */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          fontSize: 13,
                          color: "#64748b",
                          marginBottom: 12,
                        }}
                      >
                        <MapPin size={14} color="#ff5a3c" flexShrink={0} />
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {b.room?.address || b.room?.district || "Địa chỉ cập nhật theo phòng"}
                        </span>
                      </div>

                      {/* THÔNG TIN LỊCH HẸN */}
                      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#334155", fontWeight: 700 }}>
                          <Calendar size={15} color="#ff5a3c" />
                          <span>{b.date}</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#334155", fontWeight: 700 }}>
                          <Clock size={15} color="#3b82f6" />
                          <span>{b.time}</span>
                        </div>
                        {b.room?.price && (
                          <div style={{ fontSize: 14, color: "#ff5a3c", fontWeight: 800 }}>
                            {(b.room.price / 1000000).toFixed(1).replace(".0", "")} triệu/tháng
                          </div>
                        )}
                      </div>

                      {b.note && (
                        <div
                          style={{
                            marginTop: 10,
                            padding: "8px 12px",
                            borderRadius: 10,
                            background: "#f8fafc",
                            border: "1px solid #f1f5f9",
                            fontSize: 12,
                            color: "#64748b",
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <FileText size={13} color="#94a3b8" />
                          <span>Ghi chú cho chủ trọ: <em>{b.note}</em></span>
                        </div>
                      )}
                    </div>

                    {/* NÚT THAO TÁC */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, flexShrink: 0, justifyContent: "center" }}>
                      {b.room?.id && (
                        <Link
                          to={`/rooms/${b.room.id}`}
                          style={{
                            padding: "8px 14px",
                            borderRadius: 10,
                            border: "1px solid #e2e8f0",
                            background: "#ffffff",
                            color: "#334155",
                            fontWeight: 700,
                            fontSize: 12,
                            textDecoration: "none",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            justifyContent: "center",
                          }}
                        >
                          <ExternalLink size={13} /> Xem phòng
                        </Link>
                      )}

                      {(b.room?.owner_id || b.room?.landlordId) && (
                        <Link
                          to={`/messages?with=${b.room.owner_id || b.room.landlordId}&room=${b.room.id}`}
                          style={{
                            padding: "8px 14px",
                            borderRadius: 10,
                            border: "1px solid rgba(255, 90, 60, 0.3)",
                            background: "rgba(255, 90, 60, 0.06)",
                            color: "#ff5a3c",
                            fontWeight: 700,
                            fontSize: 12,
                            textDecoration: "none",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            justifyContent: "center",
                          }}
                        >
                          <MessageSquare size={13} /> Nhắn chủ trọ
                        </Link>
                      )}

                      {(b.status === "pending" || b.status === "confirmed") && (
                        <button
                          type="button"
                          onClick={() => handleCancel(b.id)}
                          disabled={cancelling === b.id}
                          style={{
                            padding: "8px 14px",
                            borderRadius: 10,
                            border: "none",
                            background: cancelling === b.id ? "#fee2e2" : "#fef2f2",
                            color: "#ef4444",
                            fontWeight: 700,
                            fontSize: 12,
                            cursor: cancelling === b.id ? "not-allowed" : "pointer",
                          }}
                        >
                          {cancelling === b.id ? "Đang hủy..." : "Hủy lịch hẹn"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
