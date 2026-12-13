import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../utils/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { getImgUrl, handleImgError } from "../utils/getImgUrl";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ToastContainer, { useToast } from "../components/Toast";
import { SkeletonListCard } from "../components/Skeleton";
import {
  FileText,
  Calendar,
  DollarSign,
  Zap,
  Droplets,
  Building,
  User,
  Phone,
  ShieldCheck,
  ExternalLink,
  MapPin,
  CheckCircle2,
  Clock,
  XCircle,
  X,
  Star,
  Wrench,
  Send
} from "lucide-react";

const STATUS_MAP = {
  active: {
    label: "Đang thuê",
    color: "#059669",
    bg: "#ecfdf5",
    border: "#a7f3d0",
    icon: CheckCircle2,
  },
  expired: {
    label: "Đã hết hạn",
    color: "#d97706",
    bg: "#fffbeb",
    border: "#fde68a",
    icon: Clock,
  },
  terminated: {
    label: "Đã thanh lý",
    color: "#dc2626",
    bg: "#fef2f2",
    border: "#fecaca",
    icon: XCircle,
  },
};

function formatPrice(p) {
  return new Intl.NumberFormat("vi-VN").format(p || 0);
}

function formatDate(d) {
  return d ? new Date(d).toLocaleDateString("vi-VN") : "—";
}

export default function MyContracts() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toasts, toast } = useToast();

  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  // Modal đánh giá phòng
  const [reviewModalRoom, setReviewModalRoom] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchMyContracts = () => {
    api
      .get("/api/contracts/my")
      .then((res) => setContracts(Array.isArray(res.data) ? res.data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchMyContracts();
    const onLiveNotif = () => fetchMyContracts();
    window.addEventListener("trotot:notification", onLiveNotif);
    return () => window.removeEventListener("trotot:notification", onLiveNotif);
  }, [user, navigate]);

  const handleOpenReview = (room) => {
    setReviewModalRoom(room);
    setReviewForm({ rating: 5, comment: "" });
  };

  const handleSubmitReview = async (e) => {
    if (e) e.preventDefault();
    if (!reviewForm.comment.trim()) {
      return toast("Vui lòng nhập nhận xét của bạn về phòng này!", "error");
    }
    setSubmittingReview(true);
    try {
      await api.post("/api/reviews", {
        room: reviewModalRoom.id,
        rating: reviewForm.rating,
        comment: reviewForm.comment.trim(),
      });
      toast("Đã gửi đánh giá thành công! Cảm ơn nhận xét của bạn.", "success");
      setReviewModalRoom(null);
      setReviewForm({ rating: 5, comment: "" });
    } catch (err) {
      toast(err.response?.data?.message || "Lỗi gửi đánh giá!", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#f8fafc" }}>
      <ToastContainer toasts={toasts} />
      <Navbar />

      <main style={{ flex: 1, paddingTop: 28, paddingBottom: 60 }}>
        <div style={{ maxWidth: 1040, margin: "0 auto", padding: "0 20px" }}>
          {/* TIÊU ĐỀ TRANG */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#64748b", marginBottom: 8 }}>
              <Link to="/" style={{ color: "#64748b", textDecoration: "none" }}>Trang chủ</Link>
              <span>/</span>
              <span style={{ color: "#ff5a3c", fontWeight: 700 }}>Hợp đồng thuê phòng</span>
            </div>
            <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
              Hợp Đồng Của Tôi 📋
            </h1>
            <p style={{ color: "#64748b", fontSize: 14, margin: 0 }}>
              Xem chi tiết các hợp đồng thuê nhà điện tử được xác thực và bảo vệ quyền lợi pháp lý.
            </p>
          </div>

          {/* DANH SÁCH HỢP ĐỒNG */}
          {loading ? (
            <SkeletonListCard count={3} />
          ) : contracts.length === 0 ? (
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
                <FileText size={32} />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", marginBottom: 6 }}>
                Chưa có hợp đồng nào
              </h3>
              <p style={{ color: "#64748b", fontSize: 14, margin: "0 auto 20px", maxWidth: 360 }}>
                Bạn chưa ký kết hợp đồng thuê phòng nào trên hệ thống. Khi chủ trọ tạo hợp đồng, thông tin sẽ hiển thị tại đây.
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
                Tìm Phòng Để Thuê Ngay
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {contracts.map((c) => {
                const st = STATUS_MAP[c.status] || STATUS_MAP.expired;
                const StatusIcon = st.icon;
                const imgs = Array.isArray(c.room?.images) ? c.room.images : [];
                const img = imgs.length > 0 ? getImgUrl(imgs[0]) : null;

                return (
                  <div
                    key={c.id}
                    className="card-hover-up"
                    style={{
                      background: "#ffffff",
                      borderRadius: 20,
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 4px 20px -5px rgba(15, 23, 42, 0.05)",
                      overflow: "hidden",
                      display: "flex",
                      flexWrap: "wrap",
                    }}
                  >
                    {/* HÌNH ẢNH */}
                    <div
                      style={{
                        width: 200,
                        minHeight: 180,
                        position: "relative",
                        background: "#f1f5f9",
                        flexShrink: 0,
                      }}
                    >
                      {img ? (
                        <img
                          loading="lazy"
                          src={img}
                          alt=""
                          referrerPolicy="no-referrer"
                          onError={handleImgError}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <div
                          style={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#94a3b8",
                          }}
                        >
                          <Building size={40} />
                        </div>
                      )}
                      <div
                        style={{
                          position: "absolute",
                          top: 12,
                          left: 12,
                          padding: "4px 10px",
                          borderRadius: 20,
                          fontSize: 11,
                          fontWeight: 700,
                          background: st.bg,
                          color: st.color,
                          border: `1px solid ${st.border}`,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          backdropFilter: "blur(8px)",
                        }}
                      >
                        <StatusIcon size={12} /> {st.label}
                      </div>
                    </div>

                    {/* THÔNG TIN HỢP ĐỒNG */}
                    <div
                      style={{
                        flex: 1,
                        padding: "20px 24px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        minWidth: 280,
                      }}
                    >
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 8 }}>
                          <div>
                            <h3 style={{ fontSize: 17, fontWeight: 800, color: "#0f172a", margin: "0 0 4px" }}>
                              {c.room?.title || "Hợp đồng thuê phòng trọ"}
                            </h3>
                            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#64748b" }}>
                              <MapPin size={14} color="#ff5a3c" flexShrink={0} />
                              <span>{c.room?.address || c.room?.district || "Địa chỉ theo phòng"}</span>
                            </div>
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <div style={{ fontSize: 18, fontWeight: 800, color: "#ff5a3c" }}>
                              {formatPrice(c.price)} đ
                            </div>
                            <div style={{ fontSize: 12, color: "#94a3b8" }}>/ tháng</div>
                          </div>
                        </div>

                        {/* GRID THÔNG SỐ */}
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                            gap: 12,
                            padding: "12px 14px",
                            background: "#f8fafc",
                            borderRadius: 14,
                            marginTop: 12,
                          }}
                        >
                          <div>
                            <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>NGÀY BẮT ĐẦU</div>
                            <div style={{ fontSize: 13, fontWeight: 800, color: "#0f172a", marginTop: 2 }}>{formatDate(c.startDate)}</div>
                          </div>
                          <div>
                            <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>NGÀY KẾT THÚC</div>
                            <div style={{ fontSize: 13, fontWeight: 800, color: "#0f172a", marginTop: 2 }}>{formatDate(c.endDate)}</div>
                          </div>
                          <div>
                            <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>TIỀN CỌC</div>
                            <div style={{ fontSize: 13, fontWeight: 800, color: "#0f172a", marginTop: 2 }}>{formatPrice(c.deposit)} đ</div>
                          </div>
                          <div>
                            <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>CHỦ NHÀ</div>
                            <div style={{ fontSize: 13, fontWeight: 800, color: "#0f172a", marginTop: 2 }}>{c.landlord?.name || "—"}</div>
                          </div>
                        </div>
                      </div>

                      {/* HÀNH ĐỘNG */}
                      <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap", alignItems: "center" }}>
                        <button
                          type="button"
                          onClick={() => setSelected(c)}
                          style={{
                            padding: "8px 18px",
                            borderRadius: 10,
                            border: "none",
                            background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                            color: "#ffffff",
                            fontWeight: 700,
                            fontSize: 13,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            boxShadow: "0 2px 8px rgba(255, 90, 60, 0.25)",
                          }}
                        >
                          <FileText size={15} /> Xem Hợp Đồng Chi Tiết
                        </button>

                        {/* NÚT BÁO BẢO TRÌ */}
                        {c.room?.id && c.status === "active" && (
                          <button
                            type="button"
                            onClick={() => navigate(`/my-maintenance?roomId=${c.room.id}&openCreate=true`)}
                            style={{
                              padding: "8px 16px",
                              borderRadius: 10,
                              border: "1px solid #bfdbfe",
                              background: "#eff6ff",
                              color: "#2563eb",
                              fontWeight: 700,
                              fontSize: 13,
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 6,
                            }}
                          >
                            <Wrench size={14} /> Báo bảo trì
                          </button>
                        )}

                        {/* NÚT ĐÁNH GIÁ PHÒNG */}
                        {c.room?.id && (
                          <button
                            type="button"
                            onClick={() => handleOpenReview(c.room)}
                            style={{
                              padding: "8px 16px",
                              borderRadius: 10,
                              border: "1px solid #fde68a",
                              background: "#fffbeb",
                              color: "#d97706",
                              fontWeight: 700,
                              fontSize: 13,
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 6,
                            }}
                          >
                            <Star size={14} fill="#f59e0b" color="#f59e0b" /> Đánh giá phòng
                          </button>
                        )}

                        {c.room?.id && (
                          <Link
                            to={`/rooms/${c.room.id}`}
                            style={{
                              padding: "8px 16px",
                              borderRadius: 10,
                              border: "1px solid #e2e8f0",
                              background: "#ffffff",
                              color: "#334155",
                              fontWeight: 700,
                              fontSize: 13,
                              textDecoration: "none",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 6,
                            }}
                          >
                            <ExternalLink size={14} /> Xem phòng
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* MODAL CHI TIẾT HỢP ĐỒNG ĐIỆN TỬ */}
      {selected && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: 20,
          }}
          onClick={() => setSelected(null)}
        >
          <div
            className="animate-fade-in"
            style={{
              background: "#ffffff",
              borderRadius: 24,
              padding: 32,
              width: "100%",
              maxWidth: 580,
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: "rgba(255, 90, 60, 0.1)",
                    color: "#ff5a3c",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontWeight: 800, fontSize: 18, color: "#0f172a" }}>
                    Hợp Đồng Thuê Nhà
                  </h3>
                  <div style={{ fontSize: 12, color: "#64748b" }}>
                    Mã hợp đồng: #{selected.id}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  border: "none",
                  background: "#f1f5f9",
                  color: "#64748b",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* THÔNG TIN PHÒNG */}
            <div style={{ background: "#f8fafc", borderRadius: 16, padding: "14px 18px", marginBottom: 20, border: "1px solid #e2e8f0" }}>
              <div style={{ fontWeight: 800, fontSize: 15, color: "#0f172a" }}>{selected.room?.title}</div>
              <div style={{ color: "#64748b", fontSize: 13, marginTop: 4, display: "flex", alignItems: "center", gap: 6 }}>
                <MapPin size={13} color="#ff5a3c" />
                <span>{selected.room?.address || selected.room?.district}</span>
              </div>
            </div>

            {/* DANH SÁCH CHI TIẾT */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
              {[
                { label: "Chủ nhà", value: selected.landlord?.name, icon: User },
                { label: "Số điện thoại chủ nhà", value: selected.landlord?.phone || "Chưa cập nhật", icon: Phone },
                { label: "Thời hạn hợp đồng", value: `${formatDate(selected.startDate)} → ${formatDate(selected.endDate)}`, icon: Calendar },
                { label: "Giá thuê mỗi tháng", value: `${formatPrice(selected.price)} đ / tháng`, icon: DollarSign, highlight: true },
                { label: "Tiền đặt cọc", value: `${formatPrice(selected.deposit)} đ`, icon: ShieldCheck },
                { label: "Đơn giá điện", value: `${formatPrice(selected.electricPrice)} đ / kWh`, icon: Zap },
                { label: "Đơn giá nước", value: `${formatPrice(selected.waterPrice)} đ / m³`, icon: Droplets },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "8px 0",
                      borderBottom: "1px solid #f1f5f9",
                    }}
                  >
                    <span style={{ color: "#64748b", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
                      <Icon size={15} color="#94a3b8" /> {item.label}
                    </span>
                    <span
                      style={{
                        fontWeight: 800,
                        fontSize: 13,
                        color: item.highlight ? "#ff5a3c" : "#0f172a",
                      }}
                    >
                      {item.value || "—"}
                    </span>
                  </div>
                );
              })}
            </div>

            {selected.note && (
              <div style={{ background: "#fff7ed", borderRadius: 12, padding: "12px 16px", marginBottom: 20, border: "1px solid #ffedd5" }}>
                <div style={{ fontSize: 12, color: "#c2410c", fontWeight: 700, marginBottom: 4 }}>Điều khoản bổ sung:</div>
                <div style={{ fontSize: 13, color: "#9a3412" }}>{selected.note}</div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSelected(null)}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: 12,
                border: "1.5px solid #e2e8f0",
                background: "#ffffff",
                color: "#475569",
                fontWeight: 700,
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              Đóng Cửa Sổ
            </button>
          </div>
        </div>
      )}

      {/* MODAL ĐÁNH GIÁ PHÒNG */}
      {reviewModalRoom && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
          onClick={() => setReviewModalRoom(null)}
        >
          <div
            className="animate-fade-in"
            style={{
              background: "#ffffff",
              borderRadius: 24,
              maxWidth: 500,
              width: "100%",
              padding: 28,
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 12,
                    background: "#fffbeb",
                    color: "#f59e0b",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Star size={20} fill="#f59e0b" />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: "#0f172a" }}>
                    Đánh Giá Phòng Đang Thuê
                  </h3>
                  <div style={{ fontSize: 12, color: "#64748b" }}>
                    {reviewModalRoom.title}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setReviewModalRoom(null)}
                style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitReview}>
              {/* CHỌN SỐ SAO */}
              <div style={{ marginBottom: 18, textAlign: "center" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#475569", marginBottom: 10 }}>
                  Bạn hài lòng với phòng này ở mức độ nào?
                </div>
                <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setReviewForm({ ...reviewForm, rating: s })}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        padding: 4,
                        transition: "transform 0.15s ease",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.2)")}
                      onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                    >
                      <Star
                        size={32}
                        fill={s <= reviewForm.rating ? "#f59e0b" : "none"}
                        color={s <= reviewForm.rating ? "#f59e0b" : "#cbd5e1"}
                      />
                    </button>
                  ))}
                </div>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#f59e0b", marginTop: 6 }}>
                  {reviewForm.rating === 5 && "⭐ Tuyệt vời (5 sao)"}
                  {reviewForm.rating === 4 && "⭐ Rất tốt (4 sao)"}
                  {reviewForm.rating === 3 && "⭐ Bình thường (3 sao)"}
                  {reviewForm.rating === 2 && "⭐ Chưa hài lòng (2 sao)"}
                  {reviewForm.rating === 1 && "⭐ Rất kém (1 sao)"}
                </div>
              </div>

              {/* NỘI DUNG NHẬN XÉT */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 800, color: "#475569", marginBottom: 6 }}>
                  Nhận Xét Chi Tiết Của Bạn *
                </label>
                <textarea
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  placeholder="Chia sẻ trải nghiệm thực tế của bạn về không gian, an ninh, chủ trọ, điện nước..."
                  rows={4}
                  style={{
                    width: "100%",
                    padding: "12px 14px",
                    borderRadius: 12,
                    border: "1.5px solid #e2e8f0",
                    fontSize: 13.5,
                    outline: "none",
                    background: "#f8fafc",
                    boxSizing: "border-box",
                    lineHeight: 1.5,
                  }}
                  required
                />
              </div>

              <div style={{ display: "flex", gap: 12 }}>
                <button
                  type="button"
                  onClick={() => setReviewModalRoom(null)}
                  style={{
                    flex: 1,
                    padding: "12px",
                    borderRadius: 12,
                    border: "1.5px solid #e2e8f0",
                    background: "#ffffff",
                    color: "#475569",
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: "pointer",
                  }}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  style={{
                    flex: 2,
                    padding: "12px",
                    borderRadius: 12,
                    border: "none",
                    background: submittingReview ? "#cbd5e1" : "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                    color: "#ffffff",
                    fontWeight: 800,
                    fontSize: 14,
                    cursor: submittingReview ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    boxShadow: "0 6px 16px rgba(255, 90, 60, 0.3)",
                  }}
                >
                  <Send size={15} /> {submittingReview ? "Đang gửi..." : "Gửi Đánh Giá"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
