import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import ToastContainer, { useToast } from "../../components/Toast";
import LandlordSidebar from "../../components/LandlordSidebar";
import NotificationBell from "../../components/NotificationBell";
import { SkeletonRow, Pagination } from "../../components/Skeleton";
import {
  FileText,
  PlusCircle,
  Eye,
  Edit2,
  Printer,
  X,
  MapPin
} from "lucide-react";

const PAGE_SIZE = 8;

const STATUS_STYLE = {
  active: { bg: "#ecfdf5", color: "#059669", border: "#a7f3d0", label: "Đang hiệu lực" },
  expired: { bg: "#fffbeb", color: "#d97706", border: "#fde68a", label: "Hết hạn" },
  terminated: { bg: "#fef2f2", color: "#dc2626", border: "#fecaca", label: "Đã thanh lý" },
};

export default function ContractPage() {
  const navigate = useNavigate();
  const { toasts, toast } = useToast();
  const { user } = useAuth();

  const [contracts, setContracts] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("Tất cả");
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selected, setSelected] = useState(null);

  const [form, setForm] = useState({
    room: "", tenant: "", startDate: "", endDate: "",
    price: "", deposit: "", electricPrice: "3500",
    waterPrice: "15000", internetPrice: "0", note: ""
  });

  const [editForm, setEditForm] = useState({
    startDate: "", endDate: "", price: "", deposit: "",
    electricPrice: "", waterPrice: "", internetPrice: "", note: ""
  });

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetchAll();
    const onLiveNotif = () => fetchAll();
    window.addEventListener("trotot:notification", onLiveNotif);
    return () => window.removeEventListener("trotot:notification", onLiveNotif);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [contractsRes, roomsRes, usersRes] = await Promise.all([
        api.get(`/api/contracts`),
        api.get(`/api/rooms/my`),
        api.get(`/api/users/tenants`),
      ]);
      setContracts(contractsRes.data || []);
      setRooms(roomsRes.data.rooms || []);
      setUsers(usersRes.data || []);
    } catch {
      toast("Lỗi tải danh sách hợp đồng", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!form.room) { toast("Vui lòng chọn phòng!", "error"); return; }
    if (!form.tenant) { toast("Vui lòng chọn khách thuê!", "error"); return; }
    if (!form.startDate) { toast("Vui lòng chọn ngày bắt đầu!", "error"); return; }
    if (!form.endDate) { toast("Vui lòng chọn ngày kết thúc!", "error"); return; }
    if (form.endDate <= form.startDate) { toast("Ngày kết thúc phải sau ngày bắt đầu!", "error"); return; }
    if (!form.price || Number(form.price) <= 0) { toast("Vui lòng nhập giá thuê hợp lệ!", "error"); return; }
    try {
      await api.post(`/api/contracts`, {
        ...form,
        price: Number(form.price),
        deposit: Number(form.deposit),
        electricPrice: Number(form.electricPrice),
        waterPrice: Number(form.waterPrice),
        internetPrice: Number(form.internetPrice),
      });
      setShowAddModal(false);
      setForm({
        room: "", tenant: "", startDate: "", endDate: "",
        price: "", deposit: "", electricPrice: "3500",
        waterPrice: "15000", internetPrice: "0", note: ""
      });
      fetchAll();
      toast("Tạo hợp đồng thành công!", "success");
    } catch (err) {
      toast("Lỗi: " + (err.response?.data?.message || err.message), "error");
    }
  };

  const openEdit = (c) => {
    setSelected(c);
    setEditForm({
      startDate: c.startDate?.slice(0, 10) || "",
      endDate: c.endDate?.slice(0, 10) || "",
      price: c.price || "",
      deposit: c.deposit || "",
      electricPrice: c.electricPrice || "3500",
      waterPrice: c.waterPrice || "15000",
      internetPrice: c.internetPrice || "0",
      note: c.note || "",
    });
    setShowEditModal(true);
  };

  const handleEdit = async () => {
    if (editForm.startDate && editForm.endDate && editForm.endDate <= editForm.startDate) {
      toast("Ngày kết thúc phải sau ngày bắt đầu!", "error");
      return;
    }
    try {
      await api.put(`/api/contracts/${selected.id}`, {
        ...editForm,
        price: Number(editForm.price),
        deposit: Number(editForm.deposit),
        electricPrice: Number(editForm.electricPrice),
        waterPrice: Number(editForm.waterPrice),
        internetPrice: Number(editForm.internetPrice),
      });
      setShowEditModal(false);
      fetchAll();
      toast("Cập nhật hợp đồng thành công!", "success");
    } catch {
      toast("Lỗi cập nhật hợp đồng!", "error");
    }
  };

  const handleTerminate = async (id) => {
    if (!window.confirm("Xác nhận thanh lý hợp đồng này? Phòng sẽ được chuyển về trạng thái Còn trống.")) return;
    try {
      const contract = contracts.find(c => c.id === id);
      await api.put(`/api/contracts/${id}`, { status: "terminated" });
      setContracts(prev => prev.map(c => c.id === id ? { ...c, status: "terminated" } : c));
      const roomId = contract?.room_id || contract?.room?.id;
      if (roomId) {
        await api.put(`/api/rooms/${roomId}`, { status: "Còn trống" });
      }
      toast("Đã thanh lý hợp đồng thành công!", "success");
      fetchAll();
    } catch {
      toast("Lỗi thanh lý hợp đồng!", "error");
    }
  };

  const filtered = filterStatus === "Tất cả" ? contracts : contracts.filter(c => c.status === filterStatus);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const stats = [
    { label: "Tổng hợp đồng", value: contracts.length, color: "#0f172a", bg: "#ffffff" },
    { label: "Đang hiệu lực", value: contracts.filter(c => c.status === "active").length, color: "#059669", bg: "#ecfdf5" },
    { label: "Hết hạn", value: contracts.filter(c => c.status === "expired").length, color: "#d97706", bg: "#fffbeb" },
    { label: "Đã thanh lý", value: contracts.filter(c => c.status === "terminated").length, color: "#dc2626", bg: "#fef2f2" },
  ];

  const formatPrice = (p) => new Intl.NumberFormat("vi-VN").format(p || 0);
  const formatDate = (d) => d ? new Date(d).toLocaleDateString("vi-VN") : "—";

  // In / xem văn bản hợp đồng trực tiếp
  const handlePrintInvoice = (c) => {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    const startD = c.startDate ? new Date(c.startDate) : null;
    const endD = c.endDate ? new Date(c.endDate) : null;
    const months = startD && endD ? Math.round((endD - startD) / (1000 * 60 * 60 * 24 * 30)) : "...";
    const address = c.room?.address || c.room?.district || "...";
    const contractId = String(c.id || "").padStart(8, '0');

    const win = window.open("", "_blank");
    win.document.write(`
      <html><head><title>Hợp đồng thuê phòng #${contractId}</title>
      <style>
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: "Times New Roman", Times, serif; max-width: 760px; margin: 0 auto; color: #111; font-size: 14px; line-height: 1.8; padding: 24px 32px; }
        .brand-bar { display: flex; align-items: center; justify-content: space-between; padding-bottom: 14px; margin-bottom: 16px; border-bottom: 2px solid #e2e8f0; }
        .brand-logo { display: inline-flex; align-items: center; gap: 10px; font-family: "Segoe UI", Arial, sans-serif; }
        .brand-icon { width: 42px; height: 42px; border-radius: 13px; background: linear-gradient(135deg, #ff5a3c 0%, #f97316 55%, #ea580c 100%); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .brand-name { font-size: 21px; font-weight: 900; letter-spacing: -0.03em; line-height: 1.05; color: #0f172a; }
        .brand-name span { color: #ff5a3c; }
        .brand-sub { font-size: 9.5px; font-weight: 700; color: #64748b; letter-spacing: 0.12em; text-transform: uppercase; margin-top: 2px; }
        .brand-meta { text-align: right; font-family: "Segoe UI", Arial, sans-serif; font-size: 11.5px; color: #475569; line-height: 1.45; }
        .brand-meta strong { color: #0f172a; }
        .header-state { text-align: center; font-weight: bold; font-size: 15px; text-transform: uppercase; margin: 4px 0 0; }
        .header-motto { text-align: center; font-size: 13px; margin: 0 0 2px; }
        .header-line { text-align: center; font-size: 13px; margin: 0 0 18px; }
        .divider-line { border: none; border-bottom: 1px solid #111; width: 200px; margin: 0 auto 4px; }
        .title { text-align: center; font-weight: bold; font-size: 18px; text-transform: uppercase; margin: 16px 0 4px; letter-spacing: 1px; }
        .contract-id { text-align: center; font-size: 13px; margin-bottom: 4px; }
        .contract-date { text-align: center; font-size: 13px; margin-bottom: 20px; }
        .party-name { font-weight: bold; text-decoration: underline; font-size: 14px; margin: 10px 0 6px; }
        .field-line { margin: 4px 0; }
        .dotted { display: inline-block; min-width: 220px; border-bottom: 1px dotted #555; }
        .dotted-sm { display: inline-block; min-width: 120px; border-bottom: 1px dotted #555; }
        .dotted-lg { display: inline-block; min-width: 340px; border-bottom: 1px dotted #555; }
        .filled { font-weight: bold; }
        .article { margin: 16px 0 8px; font-weight: bold; }
        .indent { padding-left: 20px; margin: 4px 0; }
        .sign-section { display: flex; justify-content: space-between; margin-top: 54px; }
        .sign-box { text-align: center; width: 45%; }
        .sign-title { font-weight: bold; margin-bottom: 4px; }
        .sign-sub { font-size: 12px; font-style: italic; margin-bottom: 50px; }
        .sign-name { border-top: 1px solid #111; padding-top: 6px; font-size: 13px; }
        .footer { text-align: center; margin-top: 28px; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 10px; }
        @media print { .no-print { display: none !important; } body { padding: 12px 20px; } }
      </style></head><body>

      <div class="brand-bar">
        <div class="brand-logo">
          <div class="brand-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 10.5L12 3L21 10.5" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M6 10V19C6 19.5523 6.44772 20 7 20H17C17.5523 20 18 19.5523 18 19V10" stroke="rgba(255,255,255,0.75)" stroke-width="2" stroke-linecap="round"/>
              <path d="M10 20V14C10 12.8954 10.8954 12 12 12C13.1046 12 14 12.8954 14 14V20" fill="#ffffff"/>
              <circle cx="12" cy="7.5" r="1.3" fill="#ffffff"/>
            </svg>
          </div>
          <div>
            <div class="brand-name">Trọ<span>Tốt</span></div>
            <div class="brand-sub">SMART LIVING</div>
          </div>
        </div>
        <div class="brand-meta">
          <div><strong>Hệ thống cho thuê phòng trọ TrọTốt</strong></div>
          <div>Mã hợp đồng: <strong>#${contractId}</strong></div>
          <div>Ngày xuất: ${dd}/${mm}/${yyyy}</div>
        </div>
      </div>

      <p class="header-state">Cộng hòa xã hội chủ nghĩa Việt Nam</p>
      <p class="header-motto">Độc lập - Tự do - Hạnh phúc</p>
      <div class="divider-line"></div>
      <p class="header-line">───────────────</p>

      <div class="title">Hợp đồng thuê phòng trọ</div>
      <div class="contract-id">Số hợp đồng: ${contractId}</div>
      <div class="contract-date">
        Hôm nay, ngày <span class="filled">${dd}</span> tháng <span class="filled">${mm}</span> năm <span class="filled">${yyyy}</span>,
        tại: <span class="filled">${address}</span>
      </div>

      <p style="margin:8px 0;">Chúng tôi gồm có:</p>

      <div class="party-name">I. BÊN CHO THUÊ (BÊN A)</div>
      <div class="field-line">Họ và tên: <span class="dotted filled">${user.name || ""}</span></div>
      <div class="field-line">Số điện thoại: <span class="dotted filled">${user.phone || ""}</span></div>

      <div class="party-name">II. BÊN THUÊ (BÊN B)</div>
      <div class="field-line">Họ và tên: <span class="dotted filled">${c.tenant?.name || ""}</span></div>
      <div class="field-line">Số điện thoại: <span class="dotted filled">${c.tenant?.phone || ""}</span></div>

      <p style="margin:14px 0 8px;">Hai bên cùng thống nhất các điều khoản thuê phòng như sau:</p>

      <div class="article">ĐIỀU 1: NỘI DUNG HỢP ĐỒNG</div>
      <div class="indent">Bên A đồng ý cho bên B thuê phòng: <span class="filled">${c.room?.title || "..."}</span></div>
      <div class="indent">tại địa chỉ: <span class="filled">${address}</span></div>
      <div class="indent">Thời hạn thuê: <span class="filled">${months}</span> tháng (Từ ngày <span class="filled">${formatDate(c.startDate)}</span> đến ngày <span class="filled">${formatDate(c.endDate)}</span>).</div>

      <div class="article">ĐIỀU 2: GIÁ THUÊ VÀ CHI PHÍ KHÁC</div>
      <div class="indent">Giá thuê phòng: <span class="filled">${formatPrice(c.price)} VNĐ/tháng</span>.</div>
      <div class="indent">Tiền đặt cọc: <span class="filled">${formatPrice(c.deposit)} VNĐ</span>.</div>
      <div class="indent">Tiền điện: <span class="filled">${formatPrice(c.electricPrice)} VNĐ/kWh</span>.</div>
      <div class="indent">Tiền nước: <span class="filled">${formatPrice(c.waterPrice)} VNĐ/m³</span>.</div>
      ${c.note ? `<div class="indent">Ghi chú: <span class="filled">${c.note}</span></div>` : ""}

      <div class="article">ĐIỀU 3: TRÁCH NHIỆM HAI BÊN</div>
      <div class="indent">- Bên A bàn giao phòng đúng hạn và bảo đảm quyền sử dụng riêng tư cho bên B.</div>
      <div class="indent">- Bên B thanh toán đầy đủ, giữ gìn tài sản chung và tuân thủ các quy định đăng ký tạm trú.</div>

      <div class="sign-section">
        <div class="sign-box">
          <div class="sign-title">ĐẠI DIỆN BÊN A</div>
          <div class="sign-sub">(Ký và ghi rõ họ tên)</div>
          <div class="sign-name">${user.name || ""}</div>
        </div>
        <div class="sign-box">
          <div class="sign-title">ĐẠI DIỆN BÊN B</div>
          <div class="sign-sub">(Ký và ghi rõ họ tên)</div>
          <div class="sign-name">${c.tenant?.name || ""}</div>
        </div>
      </div>

      <div class="footer">TrọTốt — Nền tảng cho thuê phòng trọ trực tuyến</div>

      <div class="no-print" style="text-align:center;margin-top:24px;">
        <button onclick="window.print()" style="padding:10px 28px;background:#059669;color:#fff;border:none;border-radius:8px;font-size:14px;font-weight:bold;cursor:pointer;">In hợp đồng</button>
      </div>
      </body></html>
    `);
    win.document.close();
  };

  const inputStyle = {
    width: "100%", padding: "11px 14px", borderRadius: 12,
    border: "1.5px solid #e2e8f0", fontSize: 13.5,
    outline: "none", boxSizing: "border-box", background: "#f8fafc", color: "#0f172a"
  };

  const selectStyle = {
    ...inputStyle, fontWeight: 600,
  };

  return (
    <LandlordSidebar>
      <ToastContainer toasts={toasts} />
      <div style={{ padding: "32px 36px", overflowY: "auto", flex: 1 }}>
        {/* HEADER TRANG */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 14 }}>
          <div>
            <h1 style={{ margin: "0 0 6px", fontSize: "1.8rem", fontWeight: 800, color: "#0f172a" }}>
              Quản Lý Hợp Đồng Thuê Nhà 📋
            </h1>
            <p style={{ margin: 0, fontSize: 14, color: "#64748b" }}>
              Theo dõi tình trạng hợp đồng điện tử, thông tin thanh toán tiền phòng và thời hạn thuê của khách.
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
              <PlusCircle size={18} /> Tạo Hợp Đồng Mới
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

        {/* FILTER TABS */}
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {["Tất cả", "active", "expired", "terminated"].map((s) => {
            const active = filterStatus === s;
            const labelMap = { "Tất cả": "Tất cả", active: "Đang hiệu lực", expired: "Hết hạn", terminated: "Đã thanh lý" };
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
                {labelMap[s] || s}
              </button>
            );
          })}
        </div>

        {/* BẢNG HỢP ĐỒNG */}
        {loading ? (
          <div style={{ background: "#ffffff", borderRadius: 20, overflow: "hidden", border: "1px solid #e2e8f0" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <tbody>{Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={6} />)}</tbody>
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
                <div style={{ fontSize: 44, marginBottom: 12 }}>📋</div>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
                  Chưa có hợp đồng nào
                </h3>
                <p style={{ fontSize: 13.5, color: "#94a3b8", margin: 0 }}>
                  Chưa có dữ liệu hợp đồng tương ứng với mục lọc hiện tại.
                </p>
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                  <thead>
                    <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                      {["Phòng trọ", "Khách thuê", "Giá thuê / Tiền cọc", "Thời hạn thuê", "Trạng thái", "Thao tác"].map((h) => (
                        <th key={h} style={{ padding: "14px 18px", fontSize: 12, fontWeight: 800, color: "#64748b" }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((c, i) => {
                      const st = STATUS_STYLE[c.status] || STATUS_STYLE.active;
                      return (
                        <tr
                          key={c.id}
                          style={{
                            borderBottom: "1px solid #f1f5f9",
                            background: i % 2 === 0 ? "#ffffff" : "#fcfdfe",
                          }}
                        >
                          <td style={{ padding: "14px 18px", maxWidth: 220 }}>
                            <div style={{ fontWeight: 800, fontSize: 13.5, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                              {c.room?.title || "—"}
                            </div>
                            <div style={{ color: "#94a3b8", fontSize: 11.5, marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}>
                              <MapPin size={11} color="#ff5a3c" />
                              <span>{c.room?.district || c.room?.province || ""}</span>
                            </div>
                          </td>
                          <td style={{ padding: "14px 18px", fontSize: 13 }}>
                            <div style={{ fontWeight: 700, color: "#0f172a" }}>{c.tenant?.name || "—"}</div>
                            <div style={{ color: "#64748b", fontSize: 11.5, marginTop: 2 }}>{c.tenant?.phone || c.tenant?.email || ""}</div>
                          </td>
                          <td style={{ padding: "14px 18px", fontSize: 13 }}>
                            <div style={{ fontWeight: 800, color: "#ff5a3c" }}>{formatPrice(c.price)}đ / tháng</div>
                            <div style={{ color: "#64748b", fontSize: 11.5, marginTop: 2 }}>Cọc: {formatPrice(c.deposit)}đ</div>
                          </td>
                          <td style={{ padding: "14px 18px", fontSize: 12.5 }}>
                            <div style={{ fontWeight: 700, color: "#0f172a" }}>{formatDate(c.startDate)}</div>
                            <div style={{ color: "#94a3b8", fontSize: 11.5, marginTop: 2 }}>đến {formatDate(c.endDate)}</div>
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
                                whiteSpace: "nowrap",
                              }}
                            >
                              {st.label}
                            </span>
                          </td>
                          <td style={{ padding: "14px 18px" }}>
                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                              <button
                                type="button"
                                onClick={() => { setSelected(c); setShowDetailModal(true); }}
                                style={{
                                  padding: "6px 11px",
                                  borderRadius: 8,
                                  border: "1px solid #bfdbfe",
                                  background: "#eff6ff",
                                  color: "#2563eb",
                                  fontWeight: 700,
                                  fontSize: 12,
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                }}
                              >
                                <Eye size={13} /> Chi tiết
                              </button>
                              {c.status !== "terminated" && (
                                <button
                                  type="button"
                                  onClick={() => openEdit(c)}
                                  style={{
                                    padding: "6px 11px",
                                    borderRadius: 8,
                                    border: "1px solid #bbf7d0",
                                    background: "#f0fdf4",
                                    color: "#059669",
                                    fontWeight: 700,
                                    fontSize: 12,
                                    cursor: "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 4,
                                  }}
                                >
                                  <Edit2 size={13} /> Sửa
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handlePrintInvoice(c)}
                                style={{
                                  padding: "6px 11px",
                                  borderRadius: 8,
                                  border: "1px solid #fed7aa",
                                  background: "#fff7ed",
                                  color: "#ea580c",
                                  fontWeight: 700,
                                  fontSize: 12,
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                }}
                              >
                                <Printer size={13} /> In HĐ
                              </button>
                              {c.status === "active" && (
                                <button
                                  type="button"
                                  onClick={() => handleTerminate(c.id)}
                                  style={{
                                    padding: "6px 11px",
                                    borderRadius: 8,
                                    border: "1px solid #fecaca",
                                    background: "#fef2f2",
                                    color: "#dc2626",
                                    fontWeight: 700,
                                    fontSize: 12,
                                    cursor: "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 4,
                                  }}
                                >
                                  Thanh lý
                                </button>
                              )}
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

      {/* MODAL SỬA HỢP ĐỒNG */}
      {showEditModal && selected && (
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
          onClick={() => setShowEditModal(false)}
        >
          <div
            className="animate-fade-in"
            style={{
              background: "#ffffff",
              borderRadius: 24,
              padding: 32,
              width: "100%",
              maxWidth: 560,
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontWeight: 800, fontSize: 18, color: "#0f172a" }}>
                Chỉnh Sửa Hợp Đồng Thuê
              </h3>
              <button type="button" onClick={() => setShowEditModal(false)} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ background: "#f8fafc", borderRadius: 14, padding: "12px 16px", marginBottom: 18, border: "1px solid #e2e8f0" }}>
              <div style={{ fontWeight: 800, fontSize: 14, color: "#0f172a" }}>{selected.room?.title}</div>
              <div style={{ fontSize: 12.5, color: "#64748b", marginTop: 2 }}>Khách thuê: {selected.tenant?.name}</div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
              {[
                { label: "Ngày bắt đầu", field: "startDate", type: "date" },
                { label: "Ngày kết thúc", field: "endDate", type: "date" },
                { label: "Giá thuê/tháng (đ)", field: "price", type: "number" },
                { label: "Tiền đặt cọc (đ)", field: "deposit", type: "number" },
                { label: "Giá điện (đ/kWh)", field: "electricPrice", type: "number" },
                { label: "Giá nước (đ/m³)", field: "waterPrice", type: "number" },
              ].map(({ label, field, type }) => (
                <div key={field}>
                  <label style={{ fontSize: 12, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>{label}</label>
                  <input
                    type={type}
                    value={editForm[field]}
                    onChange={(e) => setEditForm((p) => ({ ...p, [field]: e.target.value }))}
                    style={inputStyle}
                  />
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 12, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>Ghi chú hợp đồng</label>
              <textarea
                value={editForm.note}
                onChange={(e) => setEditForm((p) => ({ ...p, note: e.target.value }))}
                rows={3}
                style={{ ...inputStyle, resize: "none" }}
              />
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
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
                Hủy
              </button>
              <button
                type="button"
                onClick={handleEdit}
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
                Lưu Thay Đổi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL TẠO HỢP ĐỒNG MỚI */}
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
            overflowY: "auto",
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
              maxWidth: 560,
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              margin: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "#fff2ef", color: "#ff5a3c", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <PlusCircle size={18} />
                </div>
                <h3 style={{ margin: 0, fontWeight: 800, fontSize: 18, color: "#0f172a" }}>
                  Tạo Hợp Đồng Thuê Nhà Mới
                </h3>
              </div>
              <button type="button" onClick={() => setShowAddModal(false)} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>Phòng Cho Thuê *</label>
                <select
                  value={form.room}
                  onChange={(e) => {
                    const r = rooms.find((r) => String(r.id) === e.target.value);
                    setForm({
                      ...form,
                      room: e.target.value,
                      price: r?.price || "",
                      electricPrice: r?.electricPrice || "3500",
                      waterPrice: r?.waterPrice || "15000",
                      internetPrice: r?.internetPrice || "0",
                    });
                  }}
                  style={selectStyle}
                >
                  <option value="">-- Chọn phòng --</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>{r.title} ({r.district})</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>Khách Thuê Phòng *</label>
                <select
                  value={form.tenant}
                  onChange={(e) => setForm({ ...form, tenant: e.target.value })}
                  style={selectStyle}
                >
                  <option value="">-- Chọn khách thuê --</option>
                  {users.filter((u) => u.role === "tenant").map((u) => (
                    <option key={u.id} value={u.id}>{u.name} ({u.phone || u.email})</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>Ngày bắt đầu *</label>
                <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} style={inputStyle} />
              </div>

              <div>
                <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>Ngày kết thúc *</label>
                <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} style={inputStyle} />
              </div>

              <div>
                <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>Giá thuê / tháng (đ) *</label>
                <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="3000000" style={inputStyle} />
              </div>

              <div>
                <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>Tiền đặt cọc (đ)</label>
                <input type="number" value={form.deposit} onChange={(e) => setForm({ ...form, deposit: e.target.value })} placeholder="0" style={inputStyle} />
              </div>

              <div>
                <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>Giá điện (đ/kWh)</label>
                <input type="number" value={form.electricPrice} onChange={(e) => setForm({ ...form, electricPrice: e.target.value })} style={inputStyle} />
              </div>

              <div>
                <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>Giá nước (đ/m³)</label>
                <input type="number" value={form.waterPrice} onChange={(e) => setForm({ ...form, waterPrice: e.target.value })} style={inputStyle} />
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>Ghi chú điều khoản bổ sung</label>
              <textarea
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Ghi chú thêm về thanh toán, đặt cọc..."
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
                Hủy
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
                Tạo Hợp Đồng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL XEM CHI TIẾT HỢP ĐỒNG */}
      {showDetailModal && selected && (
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
          onClick={() => setShowDetailModal(false)}
        >
          <div
            className="animate-fade-in"
            style={{
              background: "#ffffff",
              borderRadius: 24,
              padding: 32,
              width: "100%",
              maxWidth: 520,
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "#fff2ef", color: "#ff5a3c", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <FileText size={18} />
                </div>
                <h3 style={{ margin: 0, fontWeight: 800, fontSize: 18, color: "#0f172a" }}>
                  Chi Tiết Hợp Đồng #{selected.id}
                </h3>
              </div>
              <span
                style={{
                  padding: "4px 10px",
                  borderRadius: 12,
                  fontSize: 11.5,
                  fontWeight: 800,
                  background: STATUS_STYLE[selected.status]?.bg,
                  color: STATUS_STYLE[selected.status]?.color,
                }}
              >
                {STATUS_STYLE[selected.status]?.label}
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
              {[
                { label: "Phòng trọ", value: selected.room?.title },
                { label: "Khách thuê", value: selected.tenant?.name },
                { label: "Số điện thoại", value: selected.tenant?.phone || "—" },
                { label: "Email khách", value: selected.tenant?.email || "—" },
                { label: "Ngày bắt đầu", value: formatDate(selected.startDate) },
                { label: "Ngày kết thúc", value: formatDate(selected.endDate) },
                { label: "Giá thuê", value: `${formatPrice(selected.price)} đ / tháng`, highlight: true },
                { label: "Tiền đặt cọc", value: `${formatPrice(selected.deposit)} đ` },
                { label: "Đơn giá điện", value: `${formatPrice(selected.electricPrice)} đ / kWh` },
                { label: "Đơn giá nước", value: `${formatPrice(selected.waterPrice)} đ / m³` },
              ].map((item, i) => (
                <div key={i} style={{ padding: "8px 0", borderBottom: "1px solid #f1f5f9" }}>
                  <div style={{ fontSize: 11.5, color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>{item.label}</div>
                  <div style={{ fontWeight: 800, fontSize: 13.5, color: item.highlight ? "#ff5a3c" : "#0f172a", marginTop: 2 }}>{item.value || "—"}</div>
                </div>
              ))}
            </div>

            {selected.note && (
              <div style={{ background: "#f8fafc", borderRadius: 12, padding: "12px 14px", marginBottom: 20, border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: 11.5, color: "#64748b", fontWeight: 700, marginBottom: 2 }}>Ghi chú điều khoản:</div>
                <div style={{ fontSize: 13, color: "#334155" }}>{selected.note}</div>
              </div>
            )}

            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                onClick={() => setShowDetailModal(false)}
                style={{
                  flex: 1,
                  padding: "11px",
                  borderRadius: 12,
                  border: "1.5px solid #e2e8f0",
                  background: "#ffffff",
                  color: "#475569",
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={() => handlePrintInvoice(selected)}
                style={{
                  flex: 1,
                  padding: "11px",
                  borderRadius: 12,
                  border: "none",
                  background: "#059669",
                  color: "#ffffff",
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                In Hợp Đồng
              </button>
              {selected.status === "active" && (
                <button
                  type="button"
                  onClick={() => { handleTerminate(selected.id); setShowDetailModal(false); }}
                  style={{
                    flex: 1,
                    padding: "11px",
                    borderRadius: 12,
                    border: "none",
                    background: "#dc2626",
                    color: "#ffffff",
                    fontWeight: 800,
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  Thanh Lý
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </LandlordSidebar>
  );
}
