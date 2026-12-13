import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import api from "../utils/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { getImgUrl, handleImgError } from "../utils/getImgUrl";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ToastContainer, { useToast } from "../components/Toast";
import { SkeletonListCard } from "../components/Skeleton";
import {
  Wrench,
  Clock,
  CheckCircle2,
  PlusCircle,
  Building,
  MapPin,
  X,
  Send,
  Trash2
} from "lucide-react";

const STATUS_MAP = {
  "Chờ xử lý": {
    label: "Chờ xử lý",
    color: "#d97706",
    bg: "#fffbeb",
    border: "#fde68a",
    icon: Clock,
  },
  "Đang xử lý": {
    label: "Đang xử lý",
    color: "#2563eb",
    bg: "#eff6ff",
    border: "#bfdbfe",
    icon: Wrench,
  },
  "Hoàn thành": {
    label: "Đã hoàn thành",
    color: "#059669",
    bg: "#ecfdf5",
    border: "#a7f3d0",
    icon: CheckCircle2,
  },
};

const COMMON_ISSUES = [
  "💧 Vòi nước/lavabo bị rỉ nước",
  "❄️ Điều hòa kém mát / hết gas",
  "💡 Cháy bóng đèn chiếu sáng",
  "🚪 Kẹt ổ khóa / tay nắm cửa",
  "⚡ Mất điện / chập atomat",
  "📶 Mạng internet / wifi chập chờn",
];

export default function MyMaintenance() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { toasts, toast } = useToast();

  const [list, setList] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    roomId: "",
    title: "",
    description: "",
  });

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.role !== "tenant") {
      navigate(user.role === "landlord" ? "/landlord/maintenance" : "/admin/dashboard");
      return;
    }
    fetchData();
    const onLiveNotif = () => fetchData();
    window.addEventListener("trotot:notification", onLiveNotif);
    return () => window.removeEventListener("trotot:notification", onLiveNotif);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, navigate]);

  useEffect(() => {
    // Nếu có query roomId hoặc openCreate
    const paramRoom = searchParams.get("roomId");
    const openCreate = searchParams.get("openCreate");
    if (paramRoom) {
      setForm((prev) => ({ ...prev, roomId: paramRoom }));
    }
    if (openCreate === "true" || paramRoom) {
      setShowModal(true);
    }
  }, [searchParams]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [maintRes, contractsRes] = await Promise.all([
        api.get("/api/maintenance"),
        api.get("/api/contracts/my"),
      ]);
      setList(Array.isArray(maintRes.data) ? maintRes.data : []);
      const activeContracts = (Array.isArray(contractsRes.data) ? contractsRes.data : []).filter(
        (c) => c.status === "active" && c.room
      );
      setContracts(activeContracts);
      const paramRoom = searchParams.get("roomId");
      setForm((prev) => {
        if (prev.roomId) return prev;
        const initialRoom = paramRoom || (activeContracts.length > 0 ? String(activeContracts[0].room.id) : "");
        return { ...prev, roomId: initialRoom };
      });
    } catch {
      toast("Lỗi tải danh sách yêu cầu bảo trì", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    if (e) e.preventDefault();
    if (!form.roomId) {
      return toast("Vui lòng chọn phòng cần bảo trì!", "error");
    }
    if (!form.title.trim()) {
      return toast("Vui lòng nhập tiêu đề sự cố hỏng hóc!", "error");
    }
    if (!form.description.trim()) {
      return toast("Vui lòng mô tả chi tiết sự cố!", "error");
    }

    setSubmitting(true);
    try {
      await api.post("/api/maintenance", {
        room: form.roomId,
        title: form.title.trim(),
        description: form.description.trim(),
      });
      toast("Đã gửi yêu cầu bảo trì thành công đến chủ trọ!", "success");
      setShowModal(false);
      setForm({
        roomId: contracts.length > 0 ? String(contracts[0].room.id) : "",
        title: "",
        description: "",
      });
      fetchData();
    } catch (err) {
      toast(err.response?.data?.message || "Lỗi gửi yêu cầu!", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn hủy yêu cầu bảo trì này?")) return;
    try {
      await api.delete(`/api/maintenance/${id}`);
      toast("Đã hủy yêu cầu bảo trì!", "success");
      setList((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      toast(err.response?.data?.message || "Lỗi hủy yêu cầu!", "error");
    }
  };

  const filteredList =
    filter === "all" ? list : list.filter((item) => item.status === filter);

  const stats = {
    all: list.length,
    pending: list.filter((i) => i.status === "Chờ xử lý").length,
    processing: list.filter((i) => i.status === "Đang xử lý").length,
    completed: list.filter((i) => i.status === "Hoàn thành").length,
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#f8fafc" }}>
      <ToastContainer toasts={toasts} />
      <Navbar />

      <main style={{ flex: 1, paddingTop: 28, paddingBottom: 60 }}>
        <div style={{ maxWidth: 1040, margin: "0 auto", padding: "0 20px" }}>
          {/* BREADCRUMB */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#64748b", marginBottom: 8 }}>
            <Link to="/" style={{ color: "#64748b", textDecoration: "none" }}>Trang chủ</Link>
            <span>/</span>
            <span style={{ color: "#ff5a3c", fontWeight: 700 }}>Yêu cầu bảo trì</span>
          </div>

          {/* HEADER TRANG */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 14 }}>
            <div>
              <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
                Yêu Cầu Bảo Trì & Sửa Chữa 🛠️
              </h1>
              <p style={{ color: "#64748b", fontSize: 14, margin: 0 }}>
                Báo cáo sự cố điện nước, thiết bị hư hỏng trong phòng bạn đang thuê để chủ trọ tiếp nhận và xử lý.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                if (contracts.length === 0) {
                  toast("Bạn chưa có hợp đồng thuê phòng nào đang hiệu lực để gửi yêu cầu bảo trì!", "warning");
                  return;
                }
                setShowModal(true);
              }}
              style={{
                padding: "11px 22px",
                borderRadius: 14,
                border: "none",
                background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                color: "#ffffff",
                fontWeight: 800,
                fontSize: 14,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                boxShadow: "0 4px 14px rgba(255, 90, 60, 0.3)",
                transition: "all 0.2s ease",
              }}
            >
              <PlusCircle size={18} /> Gửi Yêu Cầu Bảo Trì
            </button>
          </div>

          {/* THỐNG KÊ NHANH */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 24 }}>
            {[
              { label: "Tổng yêu cầu", count: stats.all, color: "#0f172a", bg: "#ffffff" },
              { label: "Chờ xử lý", count: stats.pending, color: "#d97706", bg: "#fffbeb" },
              { label: "Đang sửa chữa", count: stats.processing, color: "#2563eb", bg: "#eff6ff" },
              { label: "Đã hoàn thành", count: stats.completed, color: "#059669", bg: "#ecfdf5" },
            ].map((s, idx) => (
              <div
                key={idx}
                style={{
                  background: s.bg,
                  borderRadius: 16,
                  padding: "16px 20px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)",
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>{s.label}</div>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: s.color, marginTop: 4 }}>{s.count}</div>
              </div>
            ))}
          </div>

          {/* TABS LỌC TRẠNG THÁI */}
          <div style={{ display: "flex", gap: 8, marginBottom: 20, overflowX: "auto", paddingBottom: 4 }}>
            {[
              { key: "all", label: "Tất cả", count: stats.all },
              { key: "Chờ xử lý", label: "Chờ xử lý", count: stats.pending },
              { key: "Đang xử lý", label: "Đang xử lý", count: stats.processing },
              { key: "Hoàn thành", label: "Hoàn thành", count: stats.completed },
            ].map((t) => {
              const active = filter === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setFilter(t.key)}
                  style={{
                    padding: "8px 18px",
                    borderRadius: 20,
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: "pointer",
                    border: active ? "1.5px solid #ff5a3c" : "1.5px solid #e2e8f0",
                    background: active ? "#fff7ed" : "#ffffff",
                    color: active ? "#ff5a3c" : "#64748b",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    transition: "all 0.15s ease",
                  }}
                >
                  <span>{t.label}</span>
                  <span
                    style={{
                      padding: "2px 7px",
                      borderRadius: 10,
                      fontSize: 11,
                      background: active ? "#ff5a3c" : "#f1f5f9",
                      color: active ? "#ffffff" : "#64748b",
                    }}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* DANH SÁCH BẢO TRÌ */}
          {loading ? (
            <SkeletonListCard count={3} />
          ) : filteredList.length === 0 ? (
            <div
              style={{
                background: "#ffffff",
                borderRadius: 20,
                padding: "60px 20px",
                textAlign: "center",
                border: "1px solid #e2e8f0",
                boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
              }}
            >
              <div style={{ fontSize: 44, marginBottom: 12 }}>🔧</div>
              <h3 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
                Chưa có yêu cầu bảo trì nào
              </h3>
              <p style={{ fontSize: 13.5, color: "#64748b", margin: "0 auto 20px", maxWidth: 460 }}>
                {contracts.length > 0
                  ? "Nếu phòng trọ của bạn gặp sự cố về điện nước hoặc đồ dùng hỏng hóc, hãy gửi yêu cầu để chủ trọ xử lý nhanh chóng."
                  : "Bạn cần có hợp đồng thuê phòng đang hiệu lực để gửi yêu cầu bảo trì đến chủ trọ."}
              </p>
              {contracts.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowModal(true)}
                  style={{
                    padding: "10px 20px",
                    borderRadius: 12,
                    border: "none",
                    background: "#ff5a3c",
                    color: "#ffffff",
                    fontWeight: 700,
                    fontSize: 13.5,
                    cursor: "pointer",
                  }}
                >
                  Gửi yêu cầu ngay
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {filteredList.map((item) => {
                const statusMeta = STATUS_MAP[item.status] || STATUS_MAP["Chờ xử lý"];
                const StatusIcon = statusMeta.icon;
                const roomImg = item.room?.images?.[0] || "";

                return (
                  <div
                    key={item.id}
                    style={{
                      background: "#ffffff",
                      borderRadius: 20,
                      padding: 22,
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 14,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
                      <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                        {roomImg && (
                          <img
                            src={getImgUrl(roomImg)}
                            alt="Room"
                            onError={handleImgError}
                            style={{ width: 64, height: 64, borderRadius: 12, objectFit: "cover", flexShrink: 0 }}
                          />
                        )}
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 4,
                                padding: "4px 10px",
                                borderRadius: 12,
                                fontSize: 11.5,
                                fontWeight: 800,
                                background: statusMeta.bg,
                                color: statusMeta.color,
                                border: `1px solid ${statusMeta.border}`,
                              }}
                            >
                              <StatusIcon size={12} />
                              {statusMeta.label}
                            </span>
                            <span style={{ fontSize: 12, color: "#94a3b8" }}>
                              {item.createdAt ? new Date(item.createdAt).toLocaleDateString("vi-VN") : "—"}
                            </span>
                          </div>
                          <h3 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 800, color: "#0f172a" }}>
                            {item.title}
                          </h3>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "#64748b" }}>
                            <Building size={14} color="#ff5a3c" />
                            <span style={{ fontWeight: 700, color: "#334155" }}>{item.room?.title || "Phòng trọ"}</span>
                            <span>•</span>
                            <MapPin size={12} />
                            <span>{item.room?.address || "Địa chỉ phòng"}</span>
                          </div>
                        </div>
                      </div>

                      {item.status === "Chờ xử lý" && (
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          style={{
                            padding: "6px 12px",
                            borderRadius: 10,
                            border: "1px solid #fee2e2",
                            background: "#fef2f2",
                            color: "#dc2626",
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <Trash2 size={13} /> Hủy yêu cầu
                        </button>
                      )}
                    </div>

                    <div
                      style={{
                        background: "#f8fafc",
                        borderRadius: 14,
                        padding: "12px 16px",
                        border: "1px solid #f1f5f9",
                        fontSize: 13.5,
                        color: "#334155",
                        lineHeight: 1.6,
                      }}
                    >
                      <strong style={{ color: "#0f172a" }}>Mô tả sự cố: </strong>
                      {item.description}
                    </div>

                    {item.note && (
                      <div
                        style={{
                          background: "#ecfdf5",
                          borderRadius: 14,
                          padding: "10px 16px",
                          border: "1px solid #bbf7d0",
                          fontSize: 13,
                          color: "#065f46",
                        }}
                      >
                        <strong>Phản hồi của chủ nhà: </strong>
                        {item.note}
                        {item.cost > 0 && ` (Chi phí sửa chữa: ${new Intl.NumberFormat("vi-VN").format(item.cost)}đ)`}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* MODAL THÊM YÊU CẦU BẢO TRÌ */}
      {showModal && (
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
          onClick={() => setShowModal(false)}
        >
          <div
            className="animate-fade-in"
            style={{
              background: "#ffffff",
              borderRadius: 24,
              maxWidth: 540,
              width: "100%",
              padding: 28,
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
                    width: 38,
                    height: 38,
                    borderRadius: 12,
                    background: "#fff2ef",
                    color: "#ff5a3c",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Wrench size={20} />
                </div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#0f172a" }}>
                  Gửi Yêu Cầu Bảo Trì Phòng
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              {/* CHỌN PHÒNG */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 800, color: "#475569", marginBottom: 6 }}>
                  Phòng Đang Thuê *
                </label>
                <select
                  value={form.roomId}
                  onChange={(e) => setForm({ ...form, roomId: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: 12,
                    border: "1.5px solid #e2e8f0",
                    fontSize: 13.5,
                    fontWeight: 700,
                    outline: "none",
                    background: "#f8fafc",
                    color: "#0f172a",
                  }}
                  required
                >
                  {contracts.map((c) => (
                    <option key={c.room?.id} value={c.room?.id}>
                      {c.room?.title} ({c.room?.district || c.room?.province})
                    </option>
                  ))}
                </select>
              </div>

              {/* GỢI Ý NHANH SỰ CỐ */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 6 }}>
                  Gợi ý sự cố thường gặp (bấm để chọn nhanh):
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {COMMON_ISSUES.map((issue) => (
                    <button
                      key={issue}
                      type="button"
                      onClick={() => setForm({ ...form, title: issue.replace(/^[^\s]+\s*/, "") })}
                      style={{
                        padding: "5px 10px",
                        borderRadius: 10,
                        border: "1px solid #e2e8f0",
                        background: "#f8fafc",
                        fontSize: 11.5,
                        fontWeight: 600,
                        color: "#475569",
                        cursor: "pointer",
                      }}
                    >
                      {issue}
                    </button>
                  ))}
                </div>
              </div>

              {/* TIÊU ĐỀ SỰ CỐ */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 800, color: "#475569", marginBottom: 6 }}>
                  Tiêu Đề Sự Cố Hỏng Hóc *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Ví dụ: Vòi nước bồn rửa mặt bị rỉ nước liên tục"
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: 12,
                    border: "1.5px solid #e2e8f0",
                    fontSize: 13.5,
                    outline: "none",
                    background: "#f8fafc",
                    boxSizing: "border-box",
                  }}
                  required
                />
              </div>

              {/* MÔ TẢ CHI TIẾT */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 800, color: "#475569", marginBottom: 6 }}>
                  Mô Tả Chi Tiết Vấn Đề *
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Mô tả cụ thể vị trí hư hỏng, tình trạng hiện tại để chủ trọ sắp xếp thợ và đồ nghề phù hợp..."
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
                  onClick={() => setShowModal(false)}
                  style={{
                    flex: 1,
                    padding: "12px",
                    borderRadius: 14,
                    border: "1.5px solid #e2e8f0",
                    background: "#ffffff",
                    color: "#475569",
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: "pointer",
                  }}
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    flex: 2,
                    padding: "12px",
                    borderRadius: 14,
                    border: "none",
                    background: submitting ? "#cbd5e1" : "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                    color: "#ffffff",
                    fontWeight: 800,
                    fontSize: 14,
                    cursor: submitting ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    boxShadow: "0 6px 16px rgba(255, 90, 60, 0.3)",
                  }}
                >
                  <Send size={16} />
                  {submitting ? "Đang gửi..." : "Gửi Yêu Cầu Cho Chủ Trọ"}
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
