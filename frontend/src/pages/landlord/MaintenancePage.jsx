import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import ToastContainer, { useToast } from "../../components/Toast";
import LandlordSidebar from "../../components/LandlordSidebar";
import NotificationBell from "../../components/NotificationBell";
import { SkeletonRow, Pagination } from "../../components/Skeleton";
import {
  Wrench,
  PlusCircle,
  Edit2,
  Trash2,
  X,
  MapPin
} from "lucide-react";

const PAGE_SIZE = 8;
const STATUS_OPTIONS = ["Tất cả", "Chờ xử lý", "Đang xử lý", "Hoàn thành"];

const STATUS_STYLE = {
  "Chờ xử lý": { bg: "#fffbeb", color: "#d97706", border: "#fde68a" },
  "Đang xử lý": { bg: "#eff6ff", color: "#2563eb", border: "#bfdbfe" },
  "Hoàn thành": { bg: "#ecfdf5", color: "#059669", border: "#a7f3d0" },
};

export default function MaintenancePage() {
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("Tất cả");
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [updateForm, setUpdateForm] = useState({ status: "", cost: "", note: "" });
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({ title: "", description: "", roomId: "", userId: "" });
  const { toasts, toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchData();
    api.get(`/api/rooms/my`).then(res => setRooms(res.data.rooms || [])).catch(() => {});
    api.get(`/api/contracts`).then(res => setContracts(res.data || [])).catch(() => {});
    const onLiveNotif = () => fetchData();
    window.addEventListener("trotot:notification", onLiveNotif);
    return () => window.removeEventListener("trotot:notification", onLiveNotif);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/maintenance`);
      setList(Array.isArray(res.data) ? res.data : []);
    } catch {
      toast("Lỗi tải danh sách bảo trì", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      await api.put(`/api/maintenance/${selected.id}`, {
        status: updateForm.status,
        cost: updateForm.cost,
        note: updateForm.note,
      });
      setShowModal(false);
      toast("Cập nhật trạng thái bảo trì thành công!", "success");
      fetchData();
    } catch (err) {
      toast("Lỗi: " + (err.response?.data?.message || err.message || "Cập nhật bảo trì thất bại!"), "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xác nhận xóa yêu cầu bảo trì này khỏi hệ thống?")) return;
    try {
      await api.delete(`/api/maintenance/${id}`);
      toast("Đã xóa yêu cầu bảo trì!", "success");
      fetchData();
    } catch {
      toast("Lỗi xóa yêu cầu!", "error");
    }
  };

  const handleAdd = async () => {
    if (!addForm.title.trim()) { toast("Vui lòng nhập tiêu đề sự cố!", "error"); return; }
    if (!addForm.description.trim()) { toast("Vui lòng nhập mô tả chi tiết!", "error"); return; }
    if (!addForm.roomId) { toast("Vui lòng chọn phòng!", "error"); return; }
    try {
      await api.post(`/api/maintenance`, {
        title: addForm.title.trim(),
        description: addForm.description.trim(),
        room: addForm.roomId,
        reportedBy: addForm.userId || user?.id,
      });
      setShowAddModal(false);
      setAddForm({ title: "", description: "", roomId: "", userId: "" });
      fetchData();
      toast("Thêm yêu cầu bảo trì thành công!", "success");
    } catch (err) {
      toast("Lỗi: " + (err.response?.data?.message || err.message), "error");
    }
  };

  const filtered = filterStatus === "Tất cả" ? list : list.filter(i => i.status === filterStatus);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Chỉ phòng đang cho thuê
  const activeContracts = contracts.filter(c => c.status === "active");
  const rentedRoomIds = new Set(activeContracts.map(c => c.room_id || c.room?.id));

  const tenantsForRoom = activeContracts
    .filter(c => String(c.room_id || c.room?.id) === String(addForm.roomId))
    .map(c => c.tenant)
    .filter(Boolean);

  const stats = [
    { label: "Tổng yêu cầu", value: list.length, color: "#0f172a", bg: "#ffffff" },
    { label: "Chờ xử lý", value: list.filter(i => i.status === "Chờ xử lý").length, color: "#d97706", bg: "#fffbeb" },
    { label: "Đang sửa chữa", value: list.filter(i => i.status === "Đang xử lý").length, color: "#2563eb", bg: "#eff6ff" },
    { label: "Đã hoàn thành", value: list.filter(i => i.status === "Hoàn thành").length, color: "#059669", bg: "#ecfdf5" },
  ];

  const formatPrice = (p) => new Intl.NumberFormat("vi-VN").format(p || 0);

  const selectStyle = {
    width: "100%", padding: "11px 14px", borderRadius: 12,
    border: "1.5px solid #e2e8f0", fontSize: 13.5, fontWeight: 600,
    outline: "none", background: "#f8fafc", color: "#0f172a"
  };

  const inputStyle = {
    width: "100%", padding: "11px 14px", borderRadius: 12,
    border: "1.5px solid #e2e8f0", fontSize: 13.5,
    outline: "none", boxSizing: "border-box", background: "#f8fafc", color: "#0f172a"
  };

  return (
    <LandlordSidebar>
      <ToastContainer toasts={toasts} />
      <div style={{ padding: "32px 36px", overflowY: "auto", flex: 1 }}>
        {/* HEADER TRANG */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 14 }}>
          <div>
            <h1 style={{ margin: "0 0 6px", fontSize: "1.8rem", fontWeight: 800, color: "#0f172a" }}>
              Quản Lý Bảo Trì & Sửa Chữa 🛠️
            </h1>
            <p style={{ margin: 0, fontSize: 14, color: "#64748b" }}>
              Theo dõi và điều phối xử lý các sự cố hỏng hóc thiết bị, điện nước từ khách thuê phòng.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <NotificationBell buttonSize={42} />
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              style={{
                padding: "10px 20px",
                borderRadius: 12,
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
              }}
            >
              <PlusCircle size={18} /> Thêm Yêu Cầu
            </button>
          </div>
        </div>

        {/* THỐNG KÊ CARDS */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 24 }}>
          {stats.map((s, i) => (
            <div
              key={i}
              style={{
                background: s.bg,
                borderRadius: 16,
                padding: "18px 20px",
                boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
                border: "1px solid #e2e8f0",
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>{s.label}</div>
              <div style={{ fontSize: "1.8rem", fontWeight: 800, color: s.color, marginTop: 4 }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* BỘ LỌC TRẠNG THÁI */}
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {STATUS_OPTIONS.map((s) => {
            const active = filterStatus === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => { setFilterStatus(s); setPage(1); }}
                style={{
                  padding: "8px 18px",
                  borderRadius: 20,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  border: active ? "1.5px solid #ff5a3c" : "1.5px solid #e2e8f0",
                  background: active ? "#fff7ed" : "#ffffff",
                  color: active ? "#ff5a3c" : "#64748b",
                  transition: "all 0.15s ease",
                }}
              >
                {s}
              </button>
            );
          })}
        </div>

        {/* BẢNG YÊU CẦU BẢO TRÌ */}
        {loading ? (
          <div style={{ background: "#ffffff", borderRadius: 20, overflow: "hidden", border: "1px solid #e2e8f0" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <tbody>{Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={7} />)}</tbody>
            </table>
          </div>
        ) : (
          <div
            style={{
              background: "#ffffff",
              borderRadius: 20,
              overflow: "hidden",
              border: "1px solid #e2e8f0",
              boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
            }}
          >
            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 20px", color: "#64748b" }}>
                <div style={{ fontSize: 44, marginBottom: 12 }}>🔧</div>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
                  Không có yêu cầu bảo trì nào
                </h3>
                <p style={{ fontSize: 13.5, color: "#94a3b8", margin: 0 }}>
                  Hiện tại không có sự cố nào cần xử lý trong mục này.
                </p>
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                  <thead>
                    <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                      {["Tiêu đề sự cố", "Phòng trọ", "Người báo cáo", "Trạng thái", "Chi phí", "Ngày báo", "Thao tác"].map((h) => (
                        <th key={h} style={{ padding: "14px 18px", fontSize: 12, fontWeight: 800, color: "#64748b" }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((item, i) => {
                      const st = STATUS_STYLE[item.status] || STATUS_STYLE["Chờ xử lý"];
                      return (
                        <tr
                          key={item.id}
                          style={{
                            borderBottom: "1px solid #f1f5f9",
                            background: i % 2 === 0 ? "#ffffff" : "#fcfdfe",
                          }}
                        >
                          <td style={{ padding: "14px 18px", maxWidth: 220 }}>
                            <div style={{ fontWeight: 800, fontSize: 13.5, color: "#0f172a", marginBottom: 2 }}>
                              {item.title}
                            </div>
                            <div style={{ color: "#64748b", fontSize: 12, lineHeight: 1.4 }}>
                              {item.description?.slice(0, 50)}...
                            </div>
                          </td>
                          <td style={{ padding: "14px 18px", fontSize: 13 }}>
                            <div style={{ fontWeight: 700, color: "#0f172a" }}>{item.room?.title || "—"}</div>
                            <div style={{ color: "#94a3b8", fontSize: 11.5, display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
                              <MapPin size={11} color="#ff5a3c" />
                              <span>{item.room?.address || item.room?.district || ""}</span>
                            </div>
                          </td>
                          <td style={{ padding: "14px 18px", fontSize: 13 }}>
                            <div style={{ fontWeight: 700, color: "#0f172a" }}>{item.reportedBy?.name || "—"}</div>
                            <div style={{ color: "#64748b", fontSize: 11.5, marginTop: 2 }}>{item.reportedBy?.phone || ""}</div>
                          </td>
                          <td style={{ padding: "14px 18px" }}>
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 4,
                                padding: "4px 10px",
                                borderRadius: 12,
                                fontSize: 11.5,
                                fontWeight: 800,
                                background: st.bg,
                                color: st.color,
                                border: `1px solid ${st.border}`,
                              }}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td style={{ padding: "14px 18px", fontWeight: 800, color: item.cost > 0 ? "#ff5a3c" : "#94a3b8", fontSize: 13 }}>
                            {item.cost > 0 ? `${formatPrice(item.cost)}đ` : "—"}
                          </td>
                          <td style={{ padding: "14px 18px", color: "#64748b", fontSize: 12.5 }}>
                            {item.createdAt ? new Date(item.createdAt).toLocaleDateString("vi-VN") : "—"}
                          </td>
                          <td style={{ padding: "14px 18px" }}>
                            <div style={{ display: "flex", gap: 6 }}>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelected(item);
                                  setUpdateForm({ status: item.status, cost: item.cost || "", note: item.note || "" });
                                  setShowModal(true);
                                }}
                                style={{
                                  padding: "6px 12px",
                                  borderRadius: 8,
                                  border: "1px solid #bfdbfe",
                                  cursor: "pointer",
                                  background: "#eff6ff",
                                  color: "#2563eb",
                                  fontWeight: 700,
                                  fontSize: 12,
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                }}
                              >
                                <Edit2 size={13} /> Xử lý
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(item.id)}
                                style={{
                                  padding: "6px 10px",
                                  borderRadius: 8,
                                  border: "1px solid #fecaca",
                                  cursor: "pointer",
                                  background: "#fef2f2",
                                  color: "#dc2626",
                                  fontWeight: 700,
                                  fontSize: 12,
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                }}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        <div style={{ marginTop: 20 }}>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      </div>

      {/* MODAL CẬP NHẬT TRẠNG THÁI XỬ LÝ */}
      {showModal && selected && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: 20,
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            className="animate-fade-in"
            style={{
              background: "#ffffff",
              borderRadius: 24,
              padding: 32,
              width: "100%",
              maxWidth: 480,
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "#fff2ef", color: "#ff5a3c", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Wrench size={18} />
                </div>
                <h3 style={{ margin: 0, fontWeight: 800, fontSize: 18, color: "#0f172a" }}>
                  Cập Nhật Xử Lý Bảo Trì
                </h3>
              </div>
              <button type="button" onClick={() => setShowModal(false)} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ background: "#f8fafc", borderRadius: 14, padding: "14px 16px", marginBottom: 18, border: "1px solid #e2e8f0" }}>
              <div style={{ fontWeight: 800, fontSize: 14, color: "#0f172a", marginBottom: 4 }}>{selected.title}</div>
              <div style={{ color: "#64748b", fontSize: 12.5, lineHeight: 1.5 }}>{selected.description}</div>
              <div style={{ fontSize: 11.5, color: "#ff5a3c", fontWeight: 700, marginTop: 6 }}>
                Phòng: {selected.room?.title} · Khách: {selected.reportedBy?.name || "Khách thuê"}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>
                Tiến độ xử lý *
              </label>
              <select
                value={updateForm.status}
                onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
                style={selectStyle}
              >
                <option value="Chờ xử lý">Chờ xử lý</option>
                <option value="Đang xử lý">Đang sửa chữa / Đang xử lý</option>
                <option value="Hoàn thành">Đã sửa xong / Hoàn thành</option>
              </select>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>
                Chi phí sửa chữa thực tế (VNĐ)
              </label>
              <input
                value={updateForm.cost}
                onChange={(e) => setUpdateForm({ ...updateForm, cost: e.target.value })}
                type="number"
                placeholder="0"
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: 22 }}>
              <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>
                Ghi chú gửi cho khách thuê
              </label>
              <textarea
                value={updateForm.note}
                onChange={(e) => setUpdateForm({ ...updateForm, note: e.target.value })}
                placeholder="Ví dụ: Đã thay gioăng vòi nước mới, bảo hành 6 tháng..."
                rows={3}
                style={{ ...inputStyle, resize: "none" }}
              />
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                style={{
                  flex: 1,
                  padding: "11px",
                  borderRadius: 12,
                  border: "1.5px solid #e2e8f0",
                  background: "#ffffff",
                  color: "#475569",
                  fontWeight: 700,
                  fontSize: 13.5,
                  cursor: "pointer",
                }}
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleUpdate}
                style={{
                  flex: 2,
                  padding: "11px",
                  borderRadius: 12,
                  border: "none",
                  background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                  color: "#ffffff",
                  fontWeight: 800,
                  fontSize: 13.5,
                  cursor: "pointer",
                  boxShadow: "0 4px 14px rgba(255, 90, 60, 0.3)",
                }}
              >
                Lưu Cập Nhật
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL THÊM YÊU CẦU BẢO TRÌ TỪ PHÍA CHỦ NHÀ */}
      {showAddModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: 20,
          }}
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="animate-fade-in"
            style={{
              background: "#ffffff",
              borderRadius: 24,
              padding: 32,
              width: "100%",
              maxWidth: 480,
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "#fff2ef", color: "#ff5a3c", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <PlusCircle size={18} />
                </div>
                <h3 style={{ margin: 0, fontWeight: 800, fontSize: 18, color: "#0f172a" }}>
                  Tạo Phiếu Bảo Trì Mới
                </h3>
              </div>
              <button type="button" onClick={() => setShowAddModal(false)} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>
                Chọn Phòng *
              </label>
              <select
                value={addForm.roomId}
                onChange={(e) => setAddForm({ ...addForm, roomId: e.target.value, userId: "" })}
                style={selectStyle}
              >
                <option value="">-- Chọn phòng cần bảo trì --</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} — [{rentedRoomIds.has(r.id) ? "Đang cho thuê" : r.status || "Còn trống"}]
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>
                Người Báo Cáo Sự Cố
              </label>
              <select
                value={addForm.userId || user?.id || ""}
                onChange={(e) => setAddForm({ ...addForm, userId: e.target.value })}
                style={selectStyle}
                disabled={!addForm.roomId}
              >
                <option value={user?.id || ""}>-- Chính chủ nhà báo cáo ({user?.name || "Chủ trọ"}) --</option>
                {tenantsForRoom.map((u) => (
                  <option key={u.id} value={u.id}>Khách thuê: {u.name} (SĐT: {u.phone || "Chưa có"})</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>
                Tiêu Đề Sự Cố *
              </label>
              <input
                value={addForm.title}
                onChange={(e) => setAddForm({ ...addForm, title: e.target.value })}
                placeholder="VD: Sửa chữa vòi nước bồn rửa mặt"
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: 22 }}>
              <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>
                Mô Tả Chi Tiết *
              </label>
              <textarea
                value={addForm.description}
                onChange={(e) => setAddForm({ ...addForm, description: e.target.value })}
                placeholder="Mô tả cụ thể vấn đề hỏng hóc..."
                rows={3}
                style={{ ...inputStyle, resize: "none" }}
              />
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                style={{
                  flex: 1,
                  padding: "11px",
                  borderRadius: 12,
                  border: "1.5px solid #e2e8f0",
                  background: "#ffffff",
                  color: "#475569",
                  fontWeight: 700,
                  fontSize: 13.5,
                  cursor: "pointer",
                }}
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleAdd}
                style={{
                  flex: 2,
                  padding: "11px",
                  borderRadius: 12,
                  border: "none",
                  background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                  color: "#ffffff",
                  fontWeight: 800,
                  fontSize: 13.5,
                  cursor: "pointer",
                  boxShadow: "0 4px 14px rgba(255, 90, 60, 0.3)",
                }}
              >
                Tạo Yêu Cầu
              </button>
            </div>
          </div>
        </div>
      )}
    </LandlordSidebar>
  );
}
