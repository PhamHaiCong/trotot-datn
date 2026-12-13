import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import ToastContainer, { useToast } from "../../components/Toast";
import RoomDetailModal from "../../components/RoomDetailModal";
import LandlordSidebar from "../../components/LandlordSidebar";
import NotificationBell from "../../components/NotificationBell";
import { SkeletonRow, Pagination } from "../../components/Skeleton";
import {
  Building,
  Calendar,
  PlusCircle,
  Eye,
  Edit2,
  MapPin,
  Power,
  PowerOff
} from "lucide-react";

export default function RoomsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toasts, toast } = useToast();

  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("rooms");
  const [bookingFilter, setBookingFilter] = useState("all");
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [openInEditMode, setOpenInEditMode] = useState(false);
  const [roomPage, setRoomPage] = useState(1);
  const [bookingPage, setBookingPage] = useState(1);
  const PAGE_SIZE = 8;

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchAll();
    const onLiveNotif = () => fetchAll();
    window.addEventListener("trotot:notification", onLiveNotif);
    return () => window.removeEventListener("trotot:notification", onLiveNotif);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [roomsRes, bookingsRes] = await Promise.all([
        api.get("/api/rooms/my"),
        api.get("/api/bookings/landlord"),
      ]);
      setRooms(roomsRes.data.rooms || []);
      setBookings(Array.isArray(bookingsRes.data) ? bookingsRes.data : []);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await api.put(`/api/rooms/${id}`, { status: newStatus });
      setRooms((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
      );
      toast(`Đã cập nhật trạng thái: ${newStatus}`, "success");
    } catch {
      toast("Lỗi cập nhật trạng thái phòng!", "error");
    }
  };

  const handleToggleBusinessStatus = async (room) => {
    if (room.status === "Đang thuê" || room.status === "Không còn trống") {
      toast("Phòng đang có khách thuê hoạt động. Vui lòng kết thúc hợp đồng trước khi ngừng kinh doanh!", "error");
      return;
    }

    const isPausing = room.status !== "Ngừng kinh doanh";
    const msg = isPausing
      ? `Xác nhận tạm NGỪNG KINH DOANH phòng "${room.title}"?\n(Dữ liệu hợp đồng, hóa đơn và lịch sử thuê vẫn được bảo toàn nguyên vẹn trong hệ thống)`
      : `Xác nhận MỞ LẠI KINH DOANH cho phòng "${room.title}"?`;

    if (!window.confirm(msg)) return;

    try {
      const res = await api.delete(`/api/rooms/${room.id}`);
      fetchAll();
      toast(res.data?.message || (isPausing ? "Đã ngừng kinh doanh phòng!" : "Đã mở lại kinh doanh!"), "success");
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Lỗi thao tác trạng thái kinh doanh!";
      toast(errorMsg, "error");
    }
  };

  const handleUpdateBooking = async (id, status) => {
    try {
      await api.put(`/api/bookings/${id}`, { status });
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status } : b))
      );
      toast(
        status === "confirmed" ? "Đã xác nhận lịch hẹn!" : "Đã hủy lịch hẹn!",
        status === "confirmed" ? "success" : "error"
      );
    } catch {
      toast("Lỗi cập nhật lịch hẹn!", "error");
    }
  };

  const BSTATUS = {
    pending: { label: "Chờ xác nhận", color: "#d97706", bg: "#fffbeb" },
    confirmed: { label: "Đã xác nhận", color: "#059669", bg: "#ecfdf5" },
    cancelled: { label: "Đã hủy", color: "#dc2626", bg: "#fef2f2" },
  };

  const filteredBookings =
    bookingFilter === "all"
      ? bookings
      : bookings.filter((b) => b.status === bookingFilter);

  const totalRoomPages = Math.ceil(rooms.length / PAGE_SIZE) || 1;
  const totalBookingPages = Math.ceil(filteredBookings.length / PAGE_SIZE) || 1;
  const pagedRooms = rooms.slice((roomPage - 1) * PAGE_SIZE, roomPage * PAGE_SIZE);
  const shownBookings = filteredBookings.slice(
    (bookingPage - 1) * PAGE_SIZE,
    bookingPage * PAGE_SIZE
  );

  const pendingBookingsCount = bookings.filter((b) => b.status === "pending").length;

  return (
    <>
      <ToastContainer toasts={toasts} />
      <LandlordSidebar>
        <div style={{ padding: "32px 36px", flex: 1 }}>
          {/* HEADER TRANG */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 14 }}>
            <div>
              <h1 style={{ margin: "0 0 6px", fontSize: "1.8rem", fontWeight: 800, color: "#0f172a" }}>
                Quản Lý Phòng Trọ 🏠
              </h1>
              <p style={{ margin: 0, fontSize: 14, color: "#64748b" }}>
                Kiểm soát trạng thái phòng, chỉnh sửa thông tin và xử lý các cuộc hẹn xem phòng.
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <NotificationBell buttonSize={42} />
              <button
                type="button"
                onClick={() => navigate("/landlord/add-room")}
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
                <PlusCircle size={18} /> Đăng Phòng Mới
              </button>
            </div>
          </div>

          {/* TAB CHUYỂN ĐỔI: PHÒNG / LỊCH HẸN */}
          <div
            style={{
              background: "#ffffff",
              borderRadius: 20,
              padding: 24,
              border: "1px solid #e2e8f0",
              boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
            }}
          >
            <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
              {[
                { key: "rooms", label: "Danh Sách Phòng", count: rooms.length, icon: Building },
                { key: "bookings", label: "Lịch Hẹn Xem Phòng", count: pendingBookingsCount, icon: Calendar, badgeColor: "#ff5a3c" },
              ].map((t) => {
                const active = tab === t.key;
                const Icon = t.icon;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTab(t.key)}
                    style={{
                      padding: "10px 20px",
                      borderRadius: 14,
                      border: active ? "1.5px solid #ff5a3c" : "1.5px solid #e2e8f0",
                      background: active ? "#fff7ed" : "#f8fafc",
                      color: active ? "#ff5a3c" : "#475569",
                      fontWeight: 800,
                      fontSize: 13,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      transition: "all 0.15s ease",
                    }}
                  >
                    <Icon size={16} />
                    <span>{t.label}</span>
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: 12,
                        fontSize: 11,
                        background: active ? "#ff5a3c" : "#e2e8f0",
                        color: active ? "#ffffff" : "#64748b",
                      }}
                    >
                      {t.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {loading ? (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <tbody>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <SkeletonRow key={i} cols={6} />
                  ))}
                </tbody>
              </table>
            ) : (
              <>
                {/* TAB 1: DANH SÁCH PHÒNG */}
                {tab === "rooms" && (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                      <thead>
                        <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                          {["Tên phòng", "Khu vực", "Giá thuê", "Trạng thái phòng", "Phê duyệt", "Thao tác"].map((h) => (
                            <th key={h} style={{ padding: "12px 16px", fontSize: 12, fontWeight: 800, color: "#64748b" }}>
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {pagedRooms.map((room, i) => (
                          <tr
                            key={room.id || i}
                            style={{
                              borderBottom: "1px solid #f1f5f9",
                              background: i % 2 === 0 ? "#ffffff" : "#fcfdfe",
                            }}
                          >
                            <td style={{ padding: "14px 16px", maxWidth: 220 }}>
                              <div style={{ fontWeight: 800, fontSize: 13, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                {room.title}
                              </div>
                              <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{room.type} · {room.area}m²</div>
                            </td>
                            <td style={{ padding: "14px 16px", fontSize: 13, color: "#475569" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                <MapPin size={12} color="#ff5a3c" />
                                <span>{room.district}</span>
                              </div>
                            </td>
                            <td style={{ padding: "14px 16px", fontSize: 13, fontWeight: 800, color: "#ff5a3c" }}>
                              {(room.price / 1000000).toFixed(1)} tr/tháng
                            </td>
                            <td style={{ padding: "14px 16px" }}>
                              <select
                                value={room.status === "Đang thuê" ? "Không còn trống" : room.status}
                                onChange={(e) => handleUpdateStatus(room.id, e.target.value)}
                                style={{
                                  padding: "5px 10px",
                                  borderRadius: 12,
                                  fontSize: 11,
                                  fontWeight: 800,
                                  border: "1px solid #e2e8f0",
                                  cursor: "pointer",
                                  outline: "none",
                                  background:
                                    room.status === "Còn trống"
                                      ? "#ecfdf5"
                                      : room.status === "Ngừng kinh doanh"
                                      ? "#f1f5f9"
                                      : "#fff7ed",
                                  color:
                                    room.status === "Còn trống"
                                      ? "#059669"
                                      : room.status === "Ngừng kinh doanh"
                                      ? "#64748b"
                                      : "#ea580c",
                                }}
                              >
                                <option value="Còn trống">🟢 Còn trống</option>
                                <option value="Không còn trống">🔴 Không còn trống</option>
                                <option value="Ngừng kinh doanh">⏸️ Ngừng kinh doanh</option>
                              </select>
                            </td>
                            <td style={{ padding: "14px 16px" }}>
                              <span
                                style={{
                                  padding: "4px 10px",
                                  borderRadius: 12,
                                  fontSize: 11,
                                  fontWeight: 800,
                                  background:
                                    room.postStatus === "approved"
                                      ? "#ecfdf5"
                                      : room.postStatus === "pending"
                                      ? "#fffbeb"
                                      : "#fef2f2",
                                  color:
                                    room.postStatus === "approved"
                                      ? "#059669"
                                      : room.postStatus === "pending"
                                      ? "#d97706"
                                      : "#dc2626",
                                }}
                              >
                                {room.postStatus === "approved"
                                  ? "Đã duyệt"
                                  : room.postStatus === "pending"
                                  ? "Chờ duyệt"
                                  : "Từ chối"}
                              </span>
                              {room.postStatus === "rejected" && room.rejectReason && (
                                <div
                                  title={room.rejectReason}
                                  style={{
                                    marginTop: 5,
                                    fontSize: 11.5,
                                    color: "#b91c1c",
                                    maxWidth: 200,
                                    lineHeight: 1.35,
                                    wordBreak: "break-word",
                                  }}
                                >
                                  Lý do: {room.rejectReason}
                                </div>
                              )}
                            </td>
                            <td style={{ padding: "14px 16px" }}>
                              <div style={{ display: "flex", gap: 6 }}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenInEditMode(false);
                                    setSelectedRoom(room);
                                  }}
                                  style={{
                                    padding: "6px 10px",
                                    borderRadius: 8,
                                    border: "1px solid #e2e8f0",
                                    background: "#ffffff",
                                    fontSize: 12,
                                    cursor: "pointer",
                                    color: "#475569",
                                    fontWeight: 700,
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 4,
                                  }}
                                >
                                  <Eye size={13} /> Xem
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenInEditMode(true);
                                    setSelectedRoom(room);
                                  }}
                                  style={{
                                    padding: "6px 10px",
                                    borderRadius: 8,
                                    border: "1px solid #bfdbfe",
                                    background: "#eff6ff",
                                    fontSize: 12,
                                    cursor: "pointer",
                                    color: "#2563eb",
                                    fontWeight: 700,
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 4,
                                  }}
                                >
                                  <Edit2 size={13} /> Sửa
                                </button>
                                {room.status === "Ngừng kinh doanh" ? (
                                  <button
                                    type="button"
                                    onClick={() => handleToggleBusinessStatus(room)}
                                    title="Kích hoạt mở lại kinh doanh phòng này"
                                    style={{
                                      padding: "6px 10px",
                                      borderRadius: 8,
                                      fontSize: 12,
                                      fontWeight: 700,
                                      cursor: "pointer",
                                      border: "1px solid #bbf7d0",
                                      background: "#f0fdf4",
                                      color: "#16a34a",
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: 4,
                                    }}
                                  >
                                    <Power size={13} /> Mở KD
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleToggleBusinessStatus(room)}
                                    disabled={room.status === "Đang thuê" || room.status === "Không còn trống"}
                                    title={
                                      room.status === "Đang thuê" || room.status === "Không còn trống"
                                        ? "Phòng đang có hợp đồng hoạt động, không thể ngừng kinh doanh"
                                        : "Tạm ngừng kinh doanh phòng này (bảo toàn lịch sử dữ liệu)"
                                    }
                                    style={{
                                      padding: "6px 10px",
                                      borderRadius: 8,
                                      fontSize: 12,
                                      fontWeight: 700,
                                      cursor:
                                        room.status === "Đang thuê" || room.status === "Không còn trống"
                                          ? "not-allowed"
                                          : "pointer",
                                      border:
                                        room.status === "Đang thuê" || room.status === "Không còn trống"
                                          ? "1px solid #e2e8f0"
                                          : "1px solid #fed7aa",
                                      background:
                                        room.status === "Đang thuê" || room.status === "Không còn trống"
                                          ? "#f1f5f9"
                                          : "#fff7ed",
                                      color:
                                        room.status === "Đang thuê" || room.status === "Không còn trống"
                                          ? "#94a3b8"
                                          : "#c2410c",
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: 4,
                                    }}
                                  >
                                    <PowerOff size={13} /> Ngừng KD
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                        {rooms.length === 0 && (
                          <tr>
                            <td colSpan={6} style={{ textAlign: "center", padding: 40, color: "#94a3b8" }}>
                              Bạn chưa đăng phòng trọ nào. Hãy nhấn Đăng Phòng Mới để bắt đầu!
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                    <Pagination page={roomPage} totalPages={totalRoomPages} onChange={(p) => setRoomPage(p)} />
                  </div>
                )}

                {/* TAB 2: LỊCH HẸN XEM PHÒNG */}
                {tab === "bookings" && (
                  <div>
                    {/* BỘ LỌC LỊCH HẸN */}
                    <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                      {[
                        { key: "all", label: "Tất cả" },
                        { key: "pending", label: "Chờ xác nhận" },
                        { key: "confirmed", label: "Đã xác nhận" },
                        { key: "cancelled", label: "Đã hủy" },
                      ].map((f) => (
                        <button
                          key={f.key}
                          type="button"
                          onClick={() => {
                            setBookingFilter(f.key);
                            setBookingPage(1);
                          }}
                          style={{
                            padding: "6px 14px",
                            borderRadius: 20,
                            fontWeight: 700,
                            fontSize: 12,
                            cursor: "pointer",
                            border: bookingFilter === f.key ? "1.5px solid #ff5a3c" : "1.5px solid #e2e8f0",
                            background: bookingFilter === f.key ? "#fff7ed" : "#ffffff",
                            color: bookingFilter === f.key ? "#ff5a3c" : "#64748b",
                          }}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    {shownBookings.length === 0 ? (
                      <div style={{ textAlign: "center", padding: 48, color: "#94a3b8" }}>
                        <Calendar size={36} style={{ opacity: 0.4, marginBottom: 8 }} />
                        <div style={{ fontWeight: 700, fontSize: 14 }}>Không có lịch hẹn nào</div>
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        {shownBookings.map((b) => {
                          const st = BSTATUS[b.status] || BSTATUS.pending;
                          return (
                            <div
                              key={b.id}
                              style={{
                                borderRadius: 16,
                                padding: "16px 20px",
                                border: "1px solid #e2e8f0",
                                display: "flex",
                                gap: 16,
                                alignItems: "center",
                                background: "#ffffff",
                                flexWrap: "wrap",
                              }}
                            >
                              <div
                                style={{
                                  width: 44,
                                  height: 44,
                                  borderRadius: "50%",
                                  background: "linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  color: "#ffffff",
                                  fontWeight: 800,
                                  fontSize: 16,
                                  flexShrink: 0,
                                }}
                              >
                                {b.tenant?.name?.[0]?.toUpperCase() || "K"}
                              </div>

                              <div style={{ flex: 1, minWidth: 240 }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                                  <span style={{ fontWeight: 800, fontSize: 14, color: "#0f172a" }}>
                                    {b.tenant?.name || "Khách thuê"}
                                  </span>
                                  <span
                                    style={{
                                      padding: "3px 10px",
                                      borderRadius: 12,
                                      fontSize: 11,
                                      fontWeight: 800,
                                      background: st.bg,
                                      color: st.color,
                                    }}
                                  >
                                    {st.label}
                                  </span>
                                </div>

                                <div style={{ fontSize: 13, color: "#ff5a3c", fontWeight: 700, marginBottom: 4 }}>
                                  🏠 {b.room?.title || "Phòng trọ"}
                                </div>

                                <div style={{ display: "flex", gap: 16, fontSize: 12, color: "#64748b" }}>
                                  <span>📅 {b.date}</span>
                                  <span>🕐 {b.time}</span>
                                  {b.tenant?.phone && <span>📞 {b.tenant.phone}</span>}
                                </div>

                                {b.note && (
                                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 4, fontStyle: "italic" }}>
                                    Ghi chú: {b.note}
                                  </div>
                                )}
                              </div>

                              {b.status === "pending" && (
                                <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateBooking(b.id, "confirmed")}
                                    style={{
                                      padding: "7px 14px",
                                      borderRadius: 8,
                                      border: "none",
                                      background: "#10b981",
                                      color: "#ffffff",
                                      fontWeight: 800,
                                      fontSize: 12,
                                      cursor: "pointer",
                                    }}
                                  >
                                    ✓ Xác nhận
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateBooking(b.id, "cancelled")}
                                    style={{
                                      padding: "7px 14px",
                                      borderRadius: 8,
                                      border: "1px solid #fecaca",
                                      background: "#fef2f2",
                                      color: "#ef4444",
                                      fontWeight: 800,
                                      fontSize: 12,
                                      cursor: "pointer",
                                    }}
                                  >
                                    ✕ Hủy
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                    <Pagination page={bookingPage} totalPages={totalBookingPages} onChange={(p) => setBookingPage(p)} />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </LandlordSidebar>

      {selectedRoom && (
        <RoomDetailModal
          key={`${selectedRoom.id}-${openInEditMode}`}
          selectedRoom={selectedRoom}
          initialEditMode={openInEditMode}
          onClose={() => setSelectedRoom(null)}
          onRoomUpdated={(updated) => {
            setRooms((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
            setSelectedRoom(updated);
          }}
          toast={toast}
        />
      )}
    </>
  );
}
