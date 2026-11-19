import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import api from "../../utils/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import { getImgUrl, handleImgError } from "../../utils/getImgUrl";
import ToastContainer, { useToast } from "../../components/Toast";
import LandlordSidebar from "../../components/LandlordSidebar";
import { SkeletonRow } from "../../components/Skeleton";
import {
  Building,
  CheckCircle2,
  Key,
  Wrench,
  DollarSign,
  Bell,
  Calendar,
  MessageSquare,
  TrendingUp,
  ChevronRight
} from "lucide-react";

function formatMoney(n) {
  if (!n || isNaN(n)) return "0 tr";
  return (n / 1000000).toFixed(1) + " tr";
}

const MONTHS = ["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10", "T11", "T12"];

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toasts } = useToast();
  const [rooms, setRooms] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [contracts, setContracts] = useState([]);

  // Thống kê số liệu
  const totalRooms = rooms.length;
  const occupiedRooms = rooms.filter((r) => r.status === "Đang thuê" || r.status === "Không còn trống").length;
  const emptyRooms = rooms.filter((r) => r.status === "Còn trống").length;
  const pendingMaintenance = maintenance.filter((m) => m.status === "Chờ xử lý").length;
  const activeContracts = contracts.filter((c) => c.status === "active");
  const totalRevenue = activeContracts.reduce((s, c) => s + (Number(c.price) || 0), 0);

  // Biểu đồ doanh thu thực theo tháng
  const currentYear = new Date().getFullYear();
  const revenueData = MONTHS.map((month, i) => {
    const monthStart = new Date(currentYear, i, 1);
    const monthEnd = new Date(currentYear, i + 1, 0, 23, 59, 59);
    const monthRevenue = contracts
      .filter((c) => {
        if (!c.startDate) return false;
        const start = new Date(c.startDate);
        const effectiveEnd =
          c.status === "terminated" && c.terminatedAt
            ? new Date(c.terminatedAt)
            : c.endDate
            ? new Date(c.endDate)
            : new Date(9999, 11, 31);
        return start <= monthEnd && effectiveEnd >= monthStart;
      })
      .reduce((s, c) => s + (Number(c.price) || 0), 0);
    return { month, revenue: monthRevenue };
  });

  // Thống kê tỉ lệ cho thuê (Occupancy Rate)
  const totalRoomsCount = rooms.length;
  const rentedRoomsCount = rooms.filter(
    (r) => r.status === "Không còn trống" || r.status === "Đang thuê"
  ).length;
  const vacantRoomsCount = rooms.filter(
    (r) => r.status === "Còn trống" || (!r.status && r.status !== "Ngừng kinh doanh")
  ).length;
  const pausedRoomsCount = rooms.filter(
    (r) => r.status === "Ngừng kinh doanh"
  ).length;

  const occupancyRate = totalRoomsCount > 0
    ? ((rentedRoomsCount / totalRoomsCount) * 100).toFixed(1)
    : 0;

  const occupancyData = [
    { name: "Đã cho thuê", value: rentedRoomsCount, color: "#10b981" },
    { name: "Còn trống", value: vacantRoomsCount, color: "#ff5a3c" },
    ...(pausedRoomsCount > 0 ? [{ name: "Ngừng KD", value: pausedRoomsCount, color: "#94a3b8" }] : []),
  ].filter(d => d.value > 0);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchAll();
    fetchNotifications();
    const interval = setInterval(() => {
      fetchNotifications();
    }, 15000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get(`/api/notifications`);
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await api.put(`/api/notifications/read-all`, {});
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {}
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [roomsRes, maintenanceRes, , contractsRes] = await Promise.all([
        api.get(`/api/rooms/my`),
        api.get(`/api/maintenance`),
        api.get(`/api/bookings/landlord`),
        api.get(`/api/contracts`),
      ]);
      setRooms(roomsRes.data.rooms || []);
      setMaintenance(maintenanceRes.data || []);
      setContracts(Array.isArray(contractsRes.data) ? contractsRes.data : []);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ToastContainer toasts={toasts} />
      <LandlordSidebar>
        {/* TOPBAR */}
        <header
          style={{
            height: 64,
            background: "#ffffff",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 28px",
            flexShrink: 0,
            boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.04)",
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#0f172a" }}>
              Tổng Quan Quản Lý
            </h1>
            <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>
              Chào mừng trở lại, {user?.name || "Chủ nhà"}!
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {/* CHUÔNG THÔNG BÁO */}
            <div style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => {
                  setShowNotifications((v) => !v);
                  if (!showNotifications && unreadCount > 0) markAllRead();
                }}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: "#f1f5f9",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#475569",
                  position: "relative",
                }}
              >
                <Bell size={19} />
                {unreadCount > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: 4,
                      right: 4,
                      minWidth: 16,
                      height: 16,
                      borderRadius: 8,
                      background: "#ef4444",
                      color: "#ffffff",
                      fontSize: 10,
                      fontWeight: 800,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "0 3px",
                    }}
                  >
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div
                  style={{
                    position: "absolute",
                    top: 48,
                    right: 0,
                    width: 360,
                    background: "#ffffff",
                    borderRadius: 18,
                    boxShadow: "0 20px 40px rgba(15, 23, 42, 0.15)",
                    border: "1px solid #e2e8f0",
                    zIndex: 999,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      padding: "14px 18px",
                      borderBottom: "1px solid #f1f5f9",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      background: "#f8fafc",
                    }}
                  >
                    <span style={{ fontWeight: 800, fontSize: 14, color: "#0f172a" }}>
                      Thông Báo Mới
                    </span>
                    <button
                      type="button"
                      onClick={markAllRead}
                      style={{
                        fontSize: 12,
                        color: "#ff5a3c",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        fontWeight: 700,
                      }}
                    >
                      Đã đọc tất cả
                    </button>
                  </div>

                  <div style={{ maxHeight: 360, overflowY: "auto" }}>
                    {notifications.length === 0 ? (
                      <div style={{ padding: "40px 0", textAlign: "center", color: "#94a3b8" }}>
                        <Bell size={28} style={{ opacity: 0.4, marginBottom: 8 }} />
                        <div style={{ fontSize: 13, fontWeight: 600 }}>Không có thông báo nào</div>
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => {
                            setShowNotifications(false);
                            if (n.link) navigate(n.link);
                          }}
                          style={{
                            padding: "12px 18px",
                            borderBottom: "1px solid #f8fafc",
                            cursor: "pointer",
                            background: n.read ? "#ffffff" : "#fff7ed",
                            transition: "background 0.15s",
                            display: "flex",
                            gap: 12,
                            alignItems: "flex-start",
                          }}
                        >
                          <div
                            style={{
                              width: 34,
                              height: 34,
                              borderRadius: 10,
                              background: n.type === "booking" ? "#eff6ff" : "#fff7ed",
                              color: n.type === "booking" ? "#3b82f6" : "#ff5a3c",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            {n.type === "booking" ? (
                              <Calendar size={16} />
                            ) : (
                              <MessageSquare size={16} />
                            )}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: n.read ? 600 : 800, fontSize: 13, color: "#0f172a", marginBottom: 2 }}>
                              {n.title}
                            </div>
                            <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.4 }}>
                              {n.body}
                            </div>
                            <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>
                              {new Date(n.createdAt).toLocaleTimeString("vi-VN", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </div>
                          </div>
                          {!n.read && (
                            <div
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                background: "#ff5a3c",
                                flexShrink: 0,
                                marginTop: 4,
                              }}
                            />
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* AVATAR USER */}
            <div
              onClick={() => navigate("/profile")}
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                fontWeight: 800,
                fontSize: 14,
                cursor: "pointer",
                boxShadow: "0 2px 8px rgba(255, 90, 60, 0.3)",
                overflow: "hidden",
              }}
            >
              {user?.avatar ? (
                <img
                  src={getImgUrl(user.avatar)}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  onError={handleImgError}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || "U"
              )}
            </div>
          </div>
        </header>

        {/* NỘI DUNG CHÍNH CỦA DASHBOARD */}
        <div style={{ flex: 1, padding: "28px" }}>
          {loading ? (
            <div style={{ background: "#ffffff", borderRadius: 20, padding: 24, border: "1px solid #e2e8f0" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <tbody>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <SkeletonRow key={i} cols={5} />
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <>
              {/* THẺ THỐNG KÊ (5 STATS CARDS) */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: 16,
                  marginBottom: 28,
                }}
              >
                {[
                  {
                    label: "Tổng số phòng",
                    value: totalRooms,
                    icon: Building,
                    color: "#3b82f6",
                    bg: "#eff6ff",
                    change: "phòng đang quản lý",
                  },
                  {
                    label: "Đang cho thuê",
                    value: occupiedRooms,
                    icon: CheckCircle2,
                    color: "#10b981",
                    bg: "#ecfdf5",
                    change: totalRooms ? `${Math.round((occupiedRooms / totalRooms) * 100)}% lấp đầy` : "0%",
                  },
                  {
                    label: "Phòng còn trống",
                    value: emptyRooms,
                    icon: Key,
                    color: "#f59e0b",
                    bg: "#fffbeb",
                    change: "sẵn sàng đón khách",
                  },
                  {
                    label: "Chờ bảo trì",
                    value: pendingMaintenance,
                    icon: Wrench,
                    color: "#ef4444",
                    bg: "#fef2f2",
                    change: "yêu cầu cần xử lý",
                  },
                  {
                    label: "Doanh thu dự kiến",
                    value: formatMoney(totalRevenue),
                    icon: DollarSign,
                    color: "#ff5a3c",
                    bg: "#fff7ed",
                    change: "/ tháng",
                  },
                ].map((card, i) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={i}
                      className="card-hover-up"
                      style={{
                        background: "#ffffff",
                        borderRadius: 18,
                        padding: "20px",
                        border: "1px solid #e2e8f0",
                        boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                        <div
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 12,
                            background: card.bg,
                            color: card.color,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Icon size={20} />
                        </div>
                        <span
                          style={{
                            background: card.bg,
                            color: card.color,
                            fontSize: 11,
                            fontWeight: 700,
                            padding: "3px 8px",
                            borderRadius: 12,
                          }}
                        >
                          {card.change}
                        </span>
                      </div>
                      <div>
                        <div style={{ fontSize: 13, color: "#64748b", fontWeight: 700, marginBottom: 4 }}>
                          {card.label}
                        </div>
                        <div style={{ fontSize: 24, fontWeight: 900, color: "#0f172a" }}>
                          {card.value}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* BIỂU ĐỒ DOANH THU & MINI FEED BẢO TRÌ */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
                  gap: 20,
                  marginBottom: 28,
                }}
              >
                {/* BIỂU ĐỒ DOANH THU */}
                <div
                  style={{
                    background: "#ffffff",
                    borderRadius: 20,
                    padding: 24,
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: "#0f172a" }}>
                        Doanh Thu Cho Thuê ({currentYear})
                      </h3>
                      <div style={{ fontSize: 12, color: "#64748b" }}>
                        Tính toán dựa trên hợp đồng thuê thực tế theo tháng
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, color: "#10b981", fontSize: 12, fontWeight: 700 }}>
                      <TrendingUp size={14} /> Hoạt động ổn định
                    </div>
                  </div>

                  <ResponsiveContainer width="100%" height={230}>
                    <BarChart data={revenueData} barSize={20}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <YAxis tickFormatter={(v) => formatMoney(v)} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <Tooltip
                        formatter={(v) => [formatMoney(v), "Doanh thu"]}
                        contentStyle={{
                          borderRadius: 12,
                          border: "1px solid #e2e8f0",
                          boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                          fontSize: 12,
                        }}
                      />
                      <Bar dataKey="revenue" fill="url(#coralGrad)" radius={[6, 6, 0, 0]} />
                      <defs>
                        <linearGradient id="coralGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#ff5a3c" />
                          <stop offset="100%" stopColor="#f97316" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* BIỂU ĐỒ TRÒN: TỈ LỆ CHO THUÊ (OCCUPANCY RATE) */}
                <div
                  style={{
                    background: "#ffffff",
                    borderRadius: 20,
                    padding: 24,
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: "#0f172a" }}>
                        Tỉ Lệ Cho Thuê Phòng 🎯
                      </h3>
                      <div style={{ fontSize: 12, color: "#64748b" }}>
                        Hiệu suất lấp đầy {totalRoomsCount} phòng quản lý
                      </div>
                    </div>
                    <div
                      style={{
                        padding: "4px 10px",
                        borderRadius: 12,
                        background: Number(occupancyRate) >= 70 ? "#ecfdf5" : "#fff7ed",
                        color: Number(occupancyRate) >= 70 ? "#059669" : "#ea580c",
                        fontSize: 12,
                        fontWeight: 800,
                      }}
                    >
                      {occupancyRate}% Lấp đầy
                    </div>
                  </div>

                  {occupancyData.length === 0 ? (
                    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 230, color: "#94a3b8", fontSize: 13, fontWeight: 600 }}>
                      Chưa có phòng nào
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={230}>
                      <PieChart>
                        <Pie
                          data={occupancyData}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={85}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {occupancyData.map((entry, index) => (
                            <Cell key={`occ-cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value, name) => [
                            `${value} phòng (${((value / (totalRoomsCount || 1)) * 100).toFixed(1)}%)`,
                            name,
                          ]}
                          contentStyle={{
                            borderRadius: 12,
                            border: "1px solid #e2e8f0",
                            boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        />
                        <Legend
                          verticalAlign="bottom"
                          iconType="circle"
                          wrapperStyle={{ fontSize: 12, fontWeight: 700, paddingTop: 6 }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>

                {/* BẢO TRÌ GẦN ĐÂY & LỊCH HẸN */}
                <div
                  style={{
                    background: "#ffffff",
                    borderRadius: 20,
                    padding: 24,
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: "#0f172a" }}>
                        Yêu Cầu Bảo Trì Gần Đây
                      </h3>
                      <div style={{ fontSize: 12, color: "#64748b" }}>
                        Phản hồi sự cố phòng thuê
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate("/landlord/maintenance")}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#ff5a3c",
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                      }}
                    >
                      Tất cả <ChevronRight size={14} />
                    </button>
                  </div>

                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                    {maintenance.slice(0, 4).map((m) => {
                      const isPending = m.status === "Chờ xử lý";
                      return (
                        <div
                          key={m.id}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            padding: "10px 14px",
                            borderRadius: 12,
                            background: isPending ? "#fff7ed" : "#f8fafc",
                            border: `1px solid ${isPending ? "#ffedd5" : "#f1f5f9"}`,
                          }}
                        >
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: 8,
                              background: isPending ? "#ff5a3c" : "#64748b",
                              color: "#ffffff",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            <Wrench size={16} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 800, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {m.title}
                            </div>
                            <div style={{ fontSize: 11, color: "#64748b" }}>
                              {m.room?.title || "Phòng"} · <span style={{ fontWeight: 700, color: isPending ? "#ff5a3c" : "#10b981" }}>{m.status}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {maintenance.length === 0 && (
                      <div style={{ textAlign: "center", padding: 30, color: "#94a3b8", fontSize: 13 }}>
                        Không có yêu cầu bảo trì nào
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </LandlordSidebar>
    </>
  );
}
