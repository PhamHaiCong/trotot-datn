import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams, Link } from "react-router-dom";
import api from "../utils/axiosInstance";
import { useAuth } from "../context/AuthContext";
import ToastContainer, { useToast } from "../components/Toast";
import RoomMap from "../components/RoomMap";
import { getImgUrl, handleImgError } from "../utils/getImgUrl";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ChatBot from "../components/ChatBot";
import { SkeletonRoomDetail } from "../components/Skeleton";
import { classifyAmenities } from "../constants";
import {
  MapPin,
  Maximize2,
  Star,
  Zap,
  Droplets,
  Calendar,
  MessageSquare,
  Phone,
  Mail,
  CheckCircle2,
  User,
  ShieldCheck,
  ChevronRight,
  Send,
  X,
  Wifi,
  Wind,
  Bath,
  UtensilsCrossed,
  Shirt,
  Refrigerator,
  Lock,
  Bike,
  Building,
  Waves
} from "lucide-react";

const AMENITY_ICONS = {
  "WiFi": Wifi,
  "Điều hòa": Wind,
  "WC riêng": Bath,
  "Bếp": UtensilsCrossed,
  "Máy giặt": Shirt,
  "Tủ lạnh": Refrigerator,
  "Bảo vệ 24/7": Lock,
  "Chỗ để xe": Bike,
  "Thang máy": Building,
  "Hồ bơi": Waves,
  "Ban công": Wind,
};

export default function RoomDetail() {
  const { toasts, toast } = useToast();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [showContact, setShowContact] = useState(false);
  const [showBooking, setShowBooking] = useState(false);
  const [booking, setBooking] = useState({ date: "", time: "Ca Sáng (07:00 - 11:00)", note: "" });
  const [review, setReview] = useState({ rating: 5, comment: "" });

  useEffect(() => {
    setLoading(true);
    setActiveImg(0);
    fetchRoom();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (searchParams.get("openBooking") === "true") {
      if (user && user.role !== "tenant") {
        toast("Chỉ tài khoản khách thuê mới có quyền đặt lịch xem phòng!", "warning");
        return;
      }
      try {
        const pendingRaw = sessionStorage.getItem("pending_booking");
        if (pendingRaw) {
          const pending = JSON.parse(pendingRaw);
          if (pending && String(pending.room) === String(id)) {
            setBooking({
              date: pending.date || "",
              time: pending.time || "Ca Sáng (07:00 - 11:00)",
              note: pending.note || "",
            });
          }
        }
      } catch (err) {
        console.error("Lỗi đọc pending_booking:", err);
      }
      setShowBooking(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, id, user]);

  useEffect(() => {
    if (room?.title) {
      document.title = `${room.title} | TrọTốt`;
    }
  }, [room?.title]);

  const fetchRoom = async () => {
    try {
      const [roomRes, reviewsRes] = await Promise.all([
        api.get(`/api/rooms/${id}`),
        api.get(`/api/reviews/${id}`),
      ]);
      setRoom({ ...roomRes.data, reviews: reviewsRes.data });
    } catch {
      setRoom(null);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (user && user.role !== "tenant") {
      return toast("Chỉ tài khoản khách thuê mới có quyền đặt lịch xem phòng!", "error");
    }
    if (!booking.date) return toast("Vui lòng chọn ngày xem phòng!", "error");
    if (!booking.time) return toast("Vui lòng chọn ca xem phòng!", "error");

    if (!user) {
      sessionStorage.setItem(
        "pending_booking",
        JSON.stringify({
          room: id,
          roomTitle: room?.title || "Phòng trọ",
          date: booking.date,
          time: booking.time || "Ca Sáng (07:00 - 11:00)",
          note: booking.note || "",
        })
      );
      toast("Vui lòng đăng nhập để tiếp tục xác nhận đặt lịch xem phòng!", "info");
      return navigate(`/login?redirect=${encodeURIComponent(`/rooms/${id}?openBooking=true`)}`);
    }

    try {
      await api.post("/api/bookings", {
        room: id,
        date: booking.date,
        time: booking.time,
        note: booking.note,
      });
      sessionStorage.removeItem("pending_booking");
      setShowBooking(false);
      toast("Đã gửi yêu cầu đặt lịch xem phòng thành công!", "success");
      setTimeout(() => navigate("/my-bookings"), 900);
    } catch (err) {
      toast(err.response?.data?.message || "Lỗi đặt lịch!", "error");
    }
  };

  const handleReview = async () => {
    if (!user) return navigate("/login");
    if (user.role !== "tenant") {
      return toast("Chỉ tài khoản khách thuê mới có quyền gửi đánh giá phòng!", "warning");
    }
    if (!review.comment.trim()) return toast("Vui lòng nhập nhận xét của bạn!", "error");
    try {
      await api.post("/api/reviews", {
        room: id,
        rating: review.rating,
        comment: review.comment,
      });
      toast("Cảm ơn bạn đã gửi đánh giá!", "success");
      setReview({ rating: 5, comment: "" });
      fetchRoom();
    } catch (err) {
      toast(err.response?.data?.message || "Lỗi gửi đánh giá!", "error");
    }
  };

  const formatPrice = (p) => new Intl.NumberFormat("vi-VN").format(p);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg-canvas)" }}>
        <Navbar />
        <main style={{ flex: 1 }}>
          <SkeletonRoomDetail />
        </main>
        <Footer />
      </div>
    );
  }

  if (!room) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg-canvas)" }}>
        <Navbar />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🏠</div>
          <h2 style={{ fontWeight: 800, fontSize: 22, color: "#0f172a", marginBottom: 8 }}>
            Không tìm thấy phòng trọ
          </h2>
          <p style={{ color: "#64748b", fontSize: 14, marginBottom: 24 }}>
            Phòng này có thể đã bị gỡ hoặc đường dẫn không còn chính xác.
          </p>
          <button
            onClick={() => navigate("/")}
            style={{
              padding: "10px 24px",
              borderRadius: 12,
              background: "#ff5a3c",
              color: "#fff",
              fontWeight: 700,
              fontSize: 14,
            }}
          >
            Quay lại trang chủ
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  const r = room;
  const isAvailable = r.status === "Còn trống";
  const { privateAmenities, sharedAmenities } = classifyAmenities(r.amenities);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg-canvas)" }}>
      <Navbar />

      <main style={{ flex: 1, padding: "32px 20px 60px" }}>
        <div className="container-custom" style={{ maxWidth: 1180 }}>
          {/* BREADCRUMB */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 13,
              color: "#64748b",
              fontWeight: 600,
              marginBottom: 24,
            }}
          >
            <Link to="/" style={{ color: "#ff5a3c" }}>Trang chủ</Link>
            <ChevronRight size={14} />
            <span>{r.province}</span>
            <ChevronRight size={14} />
            <span>{r.district}</span>
            <ChevronRight size={14} />
            <span style={{ color: "#0f172a", maxWidth: 280, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {r.title}
            </span>
          </div>

          {/* TIÊU ĐỀ & VỊ TRÍ HEADER */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span
                style={{
                  padding: "4px 12px",
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 800,
                  background: isAvailable ? "#10b981" : "#f59e0b",
                  color: "#ffffff",
                }}
              >
                {r.status}
              </span>
              <span
                style={{
                  padding: "4px 12px",
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 700,
                  background: "#f1f5f9",
                  color: "#334155",
                }}
              >
                {r.type}
              </span>
            </div>

            <h1
              style={{
                fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)",
                fontWeight: 800,
                color: "#0f172a",
                lineHeight: 1.3,
                marginBottom: 10,
              }}
            >
              {r.title}
            </h1>

            <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#64748b", fontSize: 14 }}>
              <MapPin size={16} color="#ff5a3c" />
              <span>{r.address}</span>
            </div>
          </div>

          {/* BỐ CỤC 2 CỘT CHÍNH */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 380px",
              gap: 36,
              alignItems: "flex-start",
            }}
            className="room-detail-grid"
          >
            {/* CỘT TRÁI: GALLERY ẢNH, CHI TIẾT, TIỆN NGHI, BẢN ĐỒ, REVIEW */}
            <div>
              {/* GALLERY ẢNH LỚN */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: 24,
                  overflow: "hidden",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 4px 20px rgba(15,23,42,0.04)",
                  marginBottom: 24,
                }}
              >
                <div style={{ width: "100%", height: 420, background: "#0f172a", position: "relative" }}>
                  {r.images && r.images.length > 0 ? (
                    <img
                      src={getImgUrl(r.images[activeImg])}
                      alt={r.title}
                      referrerPolicy="no-referrer"
                      onError={handleImgError}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64 }}>
                      🏠
                    </div>
                  )}
                </div>

                {/* DẢI THUMBNAILS BÊN DƯỚI */}
                {r.images && r.images.length > 1 && (
                  <div
                    style={{
                      display: "flex",
                      gap: 10,
                      padding: 14,
                      background: "#f8fafc",
                      overflowX: "auto",
                      borderTop: "1px solid #f1f5f9",
                    }}
                  >
                    {r.images.map((img, i) => (
                      <div
                        key={i}
                        onClick={() => setActiveImg(i)}
                        style={{
                          width: 80,
                          height: 60,
                          borderRadius: 10,
                          overflow: "hidden",
                          cursor: "pointer",
                          flexShrink: 0,
                          border: activeImg === i ? "2.5px solid #ff5a3c" : "2.5px solid transparent",
                          opacity: activeImg === i ? 1 : 0.65,
                          transition: "all 0.2s ease",
                        }}
                      >
                        <img
                          src={getImgUrl(img)}
                          alt=""
                          referrerPolicy="no-referrer"
                          onError={handleImgError}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* THẺ THÔNG SỐ CƠ BẢN */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: 24,
                  padding: "24px 28px",
                  border: "1px solid #e2e8f0",
                  marginBottom: 24,
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                  gap: 16,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: "#fff2ef", color: "#ff5a3c", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Maximize2 size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase" }}>Diện tích</div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#0f172a" }}>{r.area} m²</div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: "#fef3c7", color: "#f59e0b", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Star size={20} fill="#f59e0b" />
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase" }}>Đánh giá</div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#0f172a" }}>{r.rating || 5.0} / 5</div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: "#ecfdf5", color: "#10b981", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Zap size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase" }}>Giá điện</div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#0f172a" }}>{formatPrice(r.electricPrice || 3500)}đ</div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: "#eff6ff", color: "#3b82f6", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Droplets size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase" }}>Giá nước</div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#0f172a" }}>{formatPrice(r.waterPrice || 15000)}đ</div>
                  </div>
                </div>
              </div>

              {/* MÔ TẢ CHI TIẾT */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: 24,
                  padding: "28px",
                  border: "1px solid #e2e8f0",
                  marginBottom: 24,
                }}
              >
                <h3 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", marginBottom: 14 }}>
                  Mô Tả Phòng Trọ
                </h3>
                <p style={{ fontSize: 14, color: "#475569", lineHeight: 1.8, whiteSpace: "pre-line" }}>
                  {r.description || "Chưa có mô tả chi tiết."}
                </p>
              </div>

              {/* TIỆN NGHI CÓ SẴN TRONG PHÒNG (CHIA DÙNG RIÊNG & DÙNG CHUNG) */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: 24,
                  padding: "28px",
                  border: "1px solid #e2e8f0",
                  marginBottom: 24,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    Tiện Nghi Có Sẵn Trong Phòng
                  </h3>
                  <div style={{ display: "flex", gap: 8 }}>
                    <span style={{ padding: "3px 10px", borderRadius: 20, background: "#fff7ed", color: "#ea580c", fontSize: 11, fontWeight: 800, border: "1px solid #fed7aa" }}>
                      Dùng riêng: {privateAmenities.length}
                    </span>
                    <span style={{ padding: "3px 10px", borderRadius: 20, background: "#eff6ff", color: "#2563eb", fontSize: 11, fontWeight: 800, border: "1px solid #bfdbfe" }}>
                      Dùng chung: {sharedAmenities.length}
                    </span>
                  </div>
                </div>

                {privateAmenities.length === 0 && sharedAmenities.length === 0 ? (
                  <p style={{ fontSize: 14, color: "#94a3b8", margin: 0 }}>
                    Chưa cập nhật danh sách tiện nghi cho phòng này.
                  </p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    {privateAmenities.length > 0 && (
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#ff5a3c" }} />
                          <span style={{ fontSize: 13.5, fontWeight: 800, color: "#0f172a" }}>
                            Tiện nghi dùng riêng (trong phòng)
                          </span>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
                          {privateAmenities.map((amenity, idx) => {
                            const IconComponent = AMENITY_ICONS[amenity] || CheckCircle2;
                            return (
                              <div
                                key={`private-${idx}`}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 10,
                                  padding: "10px 14px",
                                  borderRadius: 12,
                                  background: "#fffaf7",
                                  border: "1px solid #ffedd5",
                                  fontSize: 13,
                                  fontWeight: 700,
                                  color: "#334155",
                                }}
                              >
                                <div style={{ color: "#ff5a3c", display: "flex" }}>
                                  <IconComponent size={18} />
                                </div>
                                <span>{amenity}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {sharedAmenities.length > 0 && (
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#2563eb" }} />
                          <span style={{ fontSize: 13.5, fontWeight: 800, color: "#0f172a" }}>
                            Tiện nghi dùng chung (khu vực tòa nhà)
                          </span>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
                          {sharedAmenities.map((amenity, idx) => {
                            const IconComponent = AMENITY_ICONS[amenity] || CheckCircle2;
                            return (
                              <div
                                key={`shared-${idx}`}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 10,
                                  padding: "10px 14px",
                                  borderRadius: 12,
                                  background: "#f8fbff",
                                  border: "1px solid #dbeafe",
                                  fontSize: 13,
                                  fontWeight: 700,
                                  color: "#334155",
                                }}
                              >
                                <div style={{ color: "#2563eb", display: "flex" }}>
                                  <IconComponent size={18} />
                                </div>
                                <span>{amenity}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* BẢN ĐỒ VỊ TRÍ */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: 24,
                  padding: "28px",
                  border: "1px solid #e2e8f0",
                  marginBottom: 24,
                }}
              >
                <h3 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", marginBottom: 16 }}>
                  Vị Trí Trên Bản Đồ
                </h3>
                <div style={{ borderRadius: 16, overflow: "hidden", border: "1px solid #e2e8f0" }}>
                  <RoomMap address={r.address} title={r.title} />
                </div>
                <div style={{ marginTop: 12, fontSize: 13, color: "#64748b", display: "flex", alignItems: "center", gap: 6 }}>
                  <MapPin size={15} color="#ff5a3c" />
                  <span>{r.address}</span>
                </div>
              </div>

              {/* ĐÁNH GIÁ & NHẬN XÉT */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: 24,
                  padding: "28px",
                  border: "1px solid #e2e8f0",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    Đánh Giá Từ Khách Thuê ({r.reviews?.length || 0})
                  </h3>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Star size={18} fill="#f59e0b" color="#f59e0b" />
                    <span style={{ fontSize: 17, fontWeight: 800, color: "#0f172a" }}>{r.rating || 5.0}</span>
                  </div>
                </div>

                {/* FORM GỬI ĐÁNH GIÁ */}
                <div
                  style={{
                    background: "#f8fafc",
                    borderRadius: 16,
                    padding: 20,
                    border: "1px solid #f1f5f9",
                    marginBottom: 24,
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", marginBottom: 10 }}>
                    Viết nhận xét của bạn:
                  </div>

                  <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setReview({ ...review, rating: s })}
                        style={{ padding: 2, cursor: "pointer" }}
                      >
                        <Star
                          size={24}
                          fill={s <= review.rating ? "#f59e0b" : "none"}
                          color={s <= review.rating ? "#f59e0b" : "#cbd5e1"}
                        />
                      </button>
                    ))}
                  </div>

                  <textarea
                    value={review.comment}
                    onChange={(e) => setReview({ ...review, comment: e.target.value })}
                    placeholder="Chia sẻ trải nghiệm của bạn về phòng này (không gian, an ninh, chủ trọ...)"
                    style={{
                      width: "100%",
                      padding: "12px",
                      borderRadius: 12,
                      border: "1.5px solid #e2e8f0",
                      fontSize: 13,
                      resize: "none",
                      height: 85,
                      boxSizing: "border-box",
                      background: "#ffffff",
                    }}
                  />

                  <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
                    <button
                      onClick={handleReview}
                      style={{
                        padding: "9px 20px",
                        borderRadius: 10,
                        background: "#ff5a3c",
                        color: "#fff",
                        fontWeight: 700,
                        fontSize: 13,
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <Send size={14} /> Gửi đánh giá
                    </button>
                  </div>
                </div>

                {/* DANH SÁCH CÁC ĐÁNH GIÁ */}
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {(r.reviews || []).map((rv) => (
                    <div
                      key={rv.id}
                      style={{
                        paddingBottom: 16,
                        borderBottom: "1px solid #f1f5f9",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: "50%",
                              background: "#e2e8f0",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontWeight: 700,
                              fontSize: 12,
                              color: "#475569",
                            }}
                          >
                            {rv.user?.name ? rv.user.name.charAt(0).toUpperCase() : <User size={16} />}
                          </div>
                          <div>
                            <span style={{ fontWeight: 800, fontSize: 13, color: "#0f172a" }}>
                              {rv.user?.name || "Người thuê trọ"}
                            </span>
                            <div style={{ display: "flex", gap: 2, marginTop: 2 }}>
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  size={12}
                                  fill={i < rv.rating ? "#f59e0b" : "none"}
                                  color={i < rv.rating ? "#f59e0b" : "#cbd5e1"}
                                />
                              ))}
                            </div>
                          </div>
                        </div>

                        <span style={{ fontSize: 12, color: "#94a3b8" }}>
                          {rv.createdAt ? rv.createdAt.slice(0, 10) : "Vừa xong"}
                        </span>
                      </div>

                      <p style={{ margin: "6px 0 0 40px", fontSize: 13, color: "#475569", lineHeight: 1.6 }}>
                        {rv.comment}
                      </p>
                    </div>
                  ))}

                  {(!r.reviews || r.reviews.length === 0) && (
                    <div style={{ textAlign: "center", color: "#94a3b8", padding: "24px 0" }}>
                      Chưa có nhận xét nào. Hãy là người đầu tiên đánh giá phòng này!
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* CỘT PHẢI: STICKY BOOKING & THÔNG TIN CHỦ TRỌ */}
            <div style={{ position: "sticky", top: 96 }}>
              {/* THẺ ĐẶT LỊCH / GIÁ TIỀN */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: 24,
                  padding: "28px 24px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 10px 30px rgba(15,23,42,0.06)",
                  marginBottom: 20,
                }}
              >
                <div style={{ marginBottom: 20 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase" }}>
                    Giá thuê niêm yết
                  </span>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 4 }}>
                    <span style={{ fontSize: 32, fontWeight: 800, color: "#ff5a3c" }}>
                      {formatPrice(r.price)}đ
                    </span>
                    <span style={{ fontSize: 14, color: "#64748b", fontWeight: 600 }}>/ tháng</span>
                  </div>
                </div>

                {/* NÚT THAO TÁC */}
                {isAvailable ? (
                  user && user.role !== "tenant" ? (
                    <div
                      style={{
                        padding: "14px",
                        borderRadius: 14,
                        background: "#f8fafc",
                        color: "#64748b",
                        fontWeight: 700,
                        fontSize: 13.5,
                        textAlign: "center",
                        border: "1.5px dashed #cbd5e1",
                        marginBottom: 12,
                      }}
                    >
                      {user.role === "admin"
                        ? "Tài khoản Quản trị viên (Chỉ xem thông tin)"
                        : "Tài khoản Chủ trọ (Chỉ khách thuê mới được đặt lịch)"}
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowBooking(true)}
                      style={{
                        width: "100%",
                        padding: "14px",
                        borderRadius: 14,
                        background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                        color: "#ffffff",
                        fontWeight: 800,
                        fontSize: 15,
                        boxShadow: "0 8px 20px rgba(255, 90, 60, 0.35)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        marginBottom: 12,
                      }}
                    >
                      <Calendar size={18} /> Đặt Lịch Xem Phòng
                    </button>
                  )
                ) : (
                  <div
                    style={{
                      padding: 14,
                      borderRadius: 14,
                      background: "#f1f5f9",
                      color: "#64748b",
                      textAlign: "center",
                      fontWeight: 700,
                      fontSize: 14,
                      marginBottom: 12,
                    }}
                  >
                    Phòng hiện tại đã có người thuê
                  </div>
                )}

                {/* NÚT NHẮN TIN CHỦ TRỌ */}
                {user && r.owner?.id && String(user.id) !== String(r.owner.id) && (
                  <button
                    onClick={() => navigate(`/messages?with=${r.owner.id}&room=${r.id}`)}
                    style={{
                      width: "100%",
                      padding: "12px",
                      borderRadius: 14,
                      background: "#f0fdf4",
                      color: "#059669",
                      border: "1px solid #bbf7d0",
                      fontWeight: 700,
                      fontSize: 14,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      marginBottom: 12,
                    }}
                  >
                    <MessageSquare size={18} /> Nhắn tin trực tiếp với chủ trọ
                  </button>
                )}

                {/* NÚT XEM SỐ ĐIỆN THOẠI */}
                <button
                  onClick={() => setShowContact(!showContact)}
                  style={{
                    width: "100%",
                    padding: "12px",
                    borderRadius: 14,
                    background: "#ffffff",
                    color: "#334155",
                    border: "1.5px solid #e2e8f0",
                    fontWeight: 700,
                    fontSize: 14,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                  }}
                >
                  <Phone size={16} color="#ff5a3c" />
                  {showContact ? "Ẩn số điện thoại" : "Xem số điện thoại chủ nhà"}
                </button>

                {/* THÔNG TIN LIÊN HỆ HIỆN RA */}
                {showContact && (
                  <div
                    className="animate-fade-in"
                    style={{
                      marginTop: 16,
                      padding: 16,
                      background: "#f8fafc",
                      borderRadius: 16,
                      border: "1px solid #f1f5f9",
                    }}
                  >
                    <div style={{ fontWeight: 800, fontSize: 14, color: "#0f172a", marginBottom: 6 }}>
                      {r.owner?.name || "Chủ phòng trọ"}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#475569", marginBottom: 4 }}>
                      <Phone size={14} color="#ff5a3c" />
                      <strong>{r.owner?.phone || "Chưa cập nhật"}</strong>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#475569" }}>
                      <Mail size={14} color="#ff5a3c" />
                      <span>{r.owner?.email || "Chưa cập nhật"}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* THÔNG TIN CHỦ NHÀ XÁC THỰC */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: 24,
                  padding: "24px",
                  border: "1px solid #e2e8f0",
                  marginBottom: 20,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #059669, #10b981)",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 800,
                      fontSize: 16,
                      overflow: "hidden",
                    }}
                  >
                    {r.owner?.avatar ? (
                      <img
                        src={getImgUrl(r.owner.avatar)}
                        alt={r.owner.name}
                        referrerPolicy="no-referrer"
                        onError={handleImgError}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      r.owner?.name ? r.owner.name.charAt(0).toUpperCase() : "C"
                    )}
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontWeight: 800, fontSize: 15, color: "#0f172a" }}>
                        {r.owner?.name || "Chủ trọ"}
                      </span>
                      <ShieldCheck size={16} color="#10b981" />
                    </div>
                    <span style={{ fontSize: 12, color: "#059669", fontWeight: 600 }}>
                      Chủ nhà đã xác thực
                    </span>
                  </div>
                </div>

                <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: 14, display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#64748b" }}>Tỉ lệ phản hồi</span>
                    <strong style={{ color: "#0f172a" }}>100%</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#64748b" }}>Thời gian phản hồi</span>
                    <strong style={{ color: "#0f172a" }}>Trong vòng 15 phút</strong>
                  </div>
                </div>
              </div>

              {/* TÓM TẮT CHI PHÍ DỊCH VỤ */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: 24,
                  padding: "24px",
                  border: "1px solid #e2e8f0",
                }}
              >
                <h4 style={{ fontSize: 15, fontWeight: 800, color: "#0f172a", marginBottom: 14 }}>
                  Chi Phí Dịch Vụ Hàng Tháng
                </h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#64748b" }}>Tiền điện</span>
                    <strong style={{ color: "#0f172a" }}>{formatPrice(r.electricPrice || 3500)}đ / kWh</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#64748b" }}>Tiền nước</span>
                    <strong style={{ color: "#0f172a" }}>{formatPrice(r.waterPrice || 15000)}đ / m³</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#64748b" }}>Internet / Wifi</span>
                    <strong style={{ color: "#0f172a" }}>{r.internetPrice ? `${formatPrice(r.internetPrice)}đ / phòng` : "Miễn phí"}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* MODAL ĐẶT LỊCH XEM PHÒNG */}
      {showBooking && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.5)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: 20,
          }}
          onClick={() => setShowBooking(false)}
        >
          <div
            className="animate-fade-in"
            style={{
              background: "#ffffff",
              borderRadius: 24,
              padding: "32px",
              width: "100%",
              maxWidth: 440,
              boxShadow: "0 25px 60px rgba(15,23,42,0.2)",
              border: "1px solid #e2e8f0",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "#fff2ef", color: "#ff5a3c", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Calendar size={18} />
                </div>
                <h3 style={{ margin: 0, fontWeight: 800, fontSize: 18, color: "#0f172a" }}>
                  Đặt Lịch Xem Phòng
                </h3>
              </div>
              <button onClick={() => setShowBooking(false)} style={{ color: "#94a3b8" }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, fontWeight: 700, color: "#334155", display: "block", marginBottom: 6 }}>
                Ngày xem phòng *
              </label>
              <input
                type="date"
                value={booking.date}
                onChange={(e) => setBooking({ ...booking, date: e.target.value })}
                min={new Date().toISOString().split("T")[0]}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 12,
                  border: "1.5px solid #e2e8f0",
                  fontSize: 14,
                  boxSizing: "border-box",
                  outline: "none",
                }}
              />
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 13, fontWeight: 700, color: "#334155", display: "block", marginBottom: 8 }}>
                Chọn 1 trong 3 Khung giờ / Ca xem phòng:
              </label>

              {/* 3 Nút chọn Ca Sáng - Chiều - Tối */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                {[
                  { label: "Ca Sáng", range: "07:00 - 11:00", val: "Ca Sáng (07:00 - 11:00)", icon: "🌅" },
                  { label: "Ca Chiều", range: "14:00 - 17:00", val: "Ca Chiều (14:00 - 17:00)", icon: "☀️" },
                  { label: "Ca Tối", range: "19:00 - 21:00", val: "Ca Tối (19:00 - 21:00)", icon: "🌙" },
                ].map((shift) => {
                  const isSelected = booking.time === shift.val;
                  return (
                    <button
                      key={shift.label}
                      type="button"
                      onClick={() => setBooking({ ...booking, time: shift.val })}
                      style={{
                        padding: "14px 8px",
                        borderRadius: 14,
                        border: isSelected ? "2px solid #ff5a3c" : "1.5px solid #e2e8f0",
                        background: isSelected ? "#fff2ef" : "#f8fafc",
                        color: isSelected ? "#ff5a3c" : "#334155",
                        cursor: "pointer",
                        textAlign: "center",
                        transition: "all 0.2s ease",
                        boxShadow: isSelected ? "0 4px 12px rgba(255,90,60,0.18)" : "none",
                        position: "relative",
                      }}
                    >
                      <div style={{ fontSize: 22, marginBottom: 4 }}>{shift.icon}</div>
                      <div style={{ fontSize: 13, fontWeight: 800 }}>{shift.label}</div>
                      <div style={{ fontSize: 11, color: isSelected ? "#ea580c" : "#64748b", fontWeight: 700, marginTop: 2 }}>
                        {shift.range}
                      </div>
                      {isSelected && (
                        <div
                          style={{
                            position: "absolute",
                            top: 6,
                            right: 6,
                            width: 16,
                            height: 16,
                            borderRadius: "50%",
                            background: "#ff5a3c",
                            color: "#fff",
                            fontSize: 10,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: "bold",
                          }}
                        >
                          ✓
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 13, fontWeight: 700, color: "#334155", display: "block", marginBottom: 6 }}>
                Lời nhắn cho chủ nhà
              </label>
              <textarea
                value={booking.note}
                onChange={(e) => setBooking({ ...booking, note: e.target.value })}
                placeholder="Ví dụ: Em muốn hẹn xem trực tiếp lúc 9h sáng..."
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 12,
                  border: "1.5px solid #e2e8f0",
                  fontSize: 13,
                  resize: "none",
                  height: 80,
                  boxSizing: "border-box",
                  outline: "none",
                }}
              />
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button
                onClick={() => setShowBooking(false)}
                style={{
                  flex: 1,
                  padding: "12px",
                  borderRadius: 12,
                  border: "1.5px solid #e2e8f0",
                  background: "#fff",
                  color: "#64748b",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Hủy
              </button>
              <button
                onClick={handleBooking}
                style={{
                  flex: 2,
                  padding: "12px",
                  borderRadius: 12,
                  border: "none",
                  background: "linear-gradient(135deg, #ff5a3c, #f97316)",
                  color: "#fff",
                  fontWeight: 800,
                  cursor: "pointer",
                  boxShadow: "0 6px 16px rgba(255,90,60,0.3)",
                }}
              >
                Xác nhận đặt lịch
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
      <ChatBot />
      <ToastContainer toasts={toasts} />

      <style>{`
        @media (max-width: 900px) {
          .room-detail-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
