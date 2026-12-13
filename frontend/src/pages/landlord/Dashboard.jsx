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
import NotificationBell from "../../components/NotificationBell";
import { SkeletonRow } from "../../components/Skeleton";
import {
  Building,
  CheckCircle2,
  Key,
  Wrench,
  DollarSign,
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
  const [contracts, setContracts] = useState([]);
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [occupancyView, setOccupancyView] = useState("year");

  // Loại bỏ toàn bộ phòng trạng thái "Ngừng kinh doanh" khỏi mọi biểu đồ & tỉ lệ lấp đầy
  const operatingRooms = rooms.filter((r) => r.status !== "Ngừng kinh doanh");
  const operatingRoomIds = new Set(operatingRooms.map((r) => r.id));

  // Danh sách các năm khả dụng (chỉ đến năm hiện tại, không đưa năm tương lai vào biểu đồ)
  const yearSet = new Set([currentYear - 2, currentYear - 1, currentYear]);
  contracts.forEach((c) => {
    if (c.startDate) {
      const y = new Date(c.startDate).getFullYear();
      if (!isNaN(y) && y <= currentYear) yearSet.add(y);
    }
    if (c.endDate) {
      const y = new Date(c.endDate).getFullYear();
      if (!isNaN(y) && y <= currentYear) yearSet.add(y);
    }
  });
  const availableYears = Array.from(yearSet).sort((a, b) => b - a);

  // Thống kê số liệu thẻ tổng quan
  const totalRooms = rooms.length;
  const operatingRoomsCount = operatingRooms.length;
  const occupiedRooms = operatingRooms.filter(
    (r) => r.status === "Đang thuê" || r.status === "Không còn trống"
  ).length;
  const emptyRooms = operatingRooms.filter((r) => r.status === "Còn trống").length;
  const pendingMaintenance = maintenance.filter((m) => m.status === "Chờ xử lý").length;
  const activeContracts = contracts.filter((c) => c.status === "active");
  const totalRevenue = activeContracts.reduce((s, c) => s + (Number(c.price) || 0), 0);

  // Lọc các hợp đồng thuộc phòng đang kinh doanh (không tính phòng ngừng kinh doanh)
  const operatingContracts = contracts.filter(
    (c) => !c.room_id || operatingRoomIds.has(c.room_id)
  );

  // Biểu đồ doanh thu thực theo tháng trong năm đã chọn (chỉ tính đến tháng hiện tại nếu là năm nay)
  const now = new Date();
  const revenueData = MONTHS.map((month, i) => {
    const monthStart = new Date(selectedYear, i, 1);
    const monthEnd = new Date(selectedYear, i + 1, 0, 23, 59, 59);
    if (selectedYear > currentYear || (selectedYear === currentYear && i > now.getMonth())) {
      return { month, revenue: 0 };
    }
    const monthRevenue = operatingContracts
      .filter((c) => {
        if (!c.startDate) return false;
        const start = new Date(c.startDate);
        const effectiveEnd =
          c.status === "terminated" && c.terminatedAt
            ? new Date(c.terminatedAt)
            : c.endDate
            ? new Date(c.endDate)
            : new Date(currentYear, 11, 31);
        return start <= monthEnd && effectiveEnd >= monthStart;
      })
      .reduce((s, c) => s + (Number(c.price) || 0), 0);
    return { month, revenue: monthRevenue };
  });

  // Thống kê tỉ lệ cho thuê theo năm (không tính phòng Ngừng kinh doanh)
  const yearStart = new Date(selectedYear, 0, 1);
  const yearEnd = new Date(selectedYear, 11, 31, 23, 59, 59);
  const rentedRoomIdsInYear = new Set();

  operatingContracts.forEach((c) => {
    if (!c.startDate || !c.room_id) return;
    const start = new Date(c.startDate);
    const effectiveEnd =
      c.status === "terminated" && c.terminatedAt
        ? new Date(c.terminatedAt)
        : c.endDate
        ? new Date(c.endDate)
        : new Date(9999, 11, 31);
    if (start <= yearEnd && effectiveEnd >= yearStart) {
      rentedRoomIdsInYear.add(c.room_id);
    }
  });

  if (selectedYear === currentYear) {
    operatingRooms.forEach((r) => {
      if (r.status === "Không còn trống" || r.status === "Đang thuê") {
        rentedRoomIdsInYear.add(r.id);
      }
    });
  }

  const rentedRoomsCount = rentedRoomIdsInYear.size;
  const vacantRoomsCount = Math.max(0, operatingRoomsCount - rentedRoomsCount);

  const occupancyRate = operatingRoomsCount > 0
    ? ((rentedRoomsCount / operatingRoomsCount) * 100).toFixed(1)
    : 0;

  const occupancyData = [
    { name: "Đã cho thuê", value: rentedRoomsCount, color: "#10b981" },
    { name: "Còn trống", value: vacantRoomsCount, color: "#ff5a3c" },
  ].filter((d) => d.value > 0);

  // Dữ liệu chi tiết tỉ lệ cho thuê 12 tháng trong năm đã chọn (chỉ tính đến tháng hiện tại)
  const monthlyOccupancyData = MONTHS.map((month, i) => {
    if (selectedYear > currentYear || (selectedYear === currentYear && i > now.getMonth())) {
      return { month, rented: 0, vacant: 0, rentedPct: 0, vacantPct: 0 };
    }
    const mStart = new Date(selectedYear, i, 1);
    const mEnd = new Date(selectedYear, i + 1, 0, 23, 59, 59);
    const monthRentedIds = new Set();
    operatingContracts.forEach((c) => {
      if (!c.startDate || !c.room_id) return;
      const start = new Date(c.startDate);
      const effectiveEnd =
        c.status === "terminated" && c.terminatedAt
          ? new Date(c.terminatedAt)
          : c.endDate
          ? new Date(c.endDate)
          : new Date(currentYear, 11, 31);
      if (start <= mEnd && effectiveEnd >= mStart) {
        monthRentedIds.add(c.room_id);
      }
    });
    const rented = monthRentedIds.size;
    const vacant = Math.max(0, operatingRoomsCount - rented);
    const rentedPct = operatingRoomsCount > 0 ? Number(((rented / operatingRoomsCount) * 100).toFixed(1)) : 0;
    const vacantPct = operatingRoomsCount > 0 ? Number(((vacant / operatingRoomsCount) * 100).toFixed(1)) : 0;
    return { month, rented, vacant, rentedPct, vacantPct };
  });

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
            padding: "0 clamp(14px, 2.5vw, 28px)",
            flexShrink: 0,
            position: "relative",
            zIndex: 20,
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
            {/* CHUÔNG THÔNG BÁO THỜI GIAN THỰC */}
            <NotificationBell buttonSize={40} />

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
        <div style={{ flex: 1, padding: "clamp(14px, 2.5vw, 28px)", minWidth: 0 }}>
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
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 175px), 1fr))",
                  gap: 14,
                  marginBottom: 24,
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
                    change: operatingRoomsCount ? `${Math.round((occupiedRooms / operatingRoomsCount) * 100)}% lấp đầy` : "0%",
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
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
                  gap: 18,
                  marginBottom: 24,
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
                        Doanh Thu Cho Thuê ({selectedYear})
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

                {/* BIỂU ĐỒ: TỈ LỆ CHO THUÊ PHÒNG THEO NĂM (KHÔNG TÍNH NGỪNG KINH DOANH) */}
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
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: "#0f172a" }}>
                        Tỉ Lệ Cho Thuê Phòng ({selectedYear}) 🎯
                      </h3>
                      <div style={{ fontSize: 12, color: "#64748b" }}>
                        Tính trên {operatingRoomsCount} phòng đang kinh doanh (không tính ngừng KD)
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        aria-label="Chọn năm thống kê"
                        style={{
                          padding: "4px 10px",
                          borderRadius: 10,
                          border: "1px solid #cbd5e1",
                          background: "#f8fafc",
                          color: "#0f172a",
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: "pointer",
                          outline: "none",
                        }}
                      >
                        {availableYears.map((y) => (
                          <option key={y} value={y}>
                            Năm {y}
                          </option>
                        ))}
                      </select>
                      <div style={{ display: "flex", background: "#f1f5f9", borderRadius: 10, padding: 2, gap: 2 }}>
                        {[
                          { key: "year", label: "Năm" },
                          { key: "month", label: "12 tháng" },
                        ].map((opt) => (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => setOccupancyView(opt.key)}
                            style={{
                              padding: "3px 8px",
                              borderRadius: 8,
                              border: "none",
                              cursor: "pointer",
                              fontSize: 11,
                              fontWeight: 700,
                              background: occupancyView === opt.key ? "#ffffff" : "transparent",
                              color: occupancyView === opt.key ? "#0f172a" : "#64748b",
                              boxShadow: occupancyView === opt.key ? "0 1px 3px rgba(15,23,42,0.08)" : "none",
                            }}
                          >
                            {opt.label}
                          </button>
                        ))}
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
                  </div>

                  {operatingRoomsCount === 0 ? (
                    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 230, color: "#94a3b8", fontSize: 13, fontWeight: 600 }}>
                      Chưa có phòng đang kinh doanh
                    </div>
                  ) : occupancyView === "year" ? (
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
                            `${value} phòng (${((value / (operatingRoomsCount || 1)) * 100).toFixed(1)}%)`,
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
                  ) : (
                    <ResponsiveContainer width="100%" height={230}>
                      <BarChart data={monthlyOccupancyData} margin={{ top: 6, right: 6, left: -16, bottom: 0 }} barGap={2}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                        <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
                        <Tooltip
                          formatter={(value, name, props) => {
                            const row = props?.payload;
                            if (!row) return [`${value}%`, name];
                            const cnt = props.dataKey === "rentedPct" ? row.rented : row.vacant;
                            return [`${value}% (${cnt}/${operatingRoomsCount} phòng)`, name];
                          }}
                          contentStyle={{
                            borderRadius: 12,
                            border: "1px solid #e2e8f0",
                            boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        />
                        <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: 12, fontWeight: 700, paddingTop: 4 }} />
                        <Bar dataKey="rentedPct" name="Đã cho thuê (%)" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={14} />
                        <Bar dataKey="vacantPct" name="Còn trống (%)" fill="#ff5a3c" radius={[4, 4, 0, 0]} maxBarSize={14} />
                      </BarChart>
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
