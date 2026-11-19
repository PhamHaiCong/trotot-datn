import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";
import api from "../../utils/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import ToastContainer, { useToast } from "../../components/Toast";
import { getImgUrl, handleImgError } from "../../utils/getImgUrl";
import AdminSidebar from "../../components/AdminSidebar";
import { SkeletonRow } from "../../components/Skeleton";
import {
  Users,
  Building,
  UserCheck,
  Clock,
  Eye,
  Lock,
  Unlock,
  MapPin,
  Search
} from "lucide-react";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [active, setActive] = useState("dashboard");
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toasts, toast } = useToast();
  const { user } = useAuth();
  const [filterRoom, setFilterRoom] = useState("Tất cả");
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [userSearch, setUserSearch] = useState("");
  const [confirmLockTarget, setConfirmLockTarget] = useState(null);
  const [lockingUser, setLockingUser] = useState(false);

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/login");
      return;
    }
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, roomsRes] = await Promise.all([
        api.get(`/api/users`),
        api.get(`/api/rooms/all`),
      ]);
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
      setRooms(roomsRes.data.rooms || []);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const handleLockUser = async (id, currentStatus) => {
    setLockingUser(true);
    try {
      const action = currentStatus === "active" ? "lock" : "unlock";
      await api.put(`/api/users/${id}/${action}`, {});
      toast(
        currentStatus === "active"
          ? "Đã khóa tài khoản thành công!"
          : "Đã mở khóa tài khoản thành công!",
        "success"
      );
      setConfirmLockTarget(null);
      fetchData();
    } catch (err) {
      toast("Lỗi xử lý tài khoản: " + (err.response?.data?.message || err.message), "error");
    } finally {
      setLockingUser(false);
    }
  };

  const handleApproveRoom = async (id) => {
    try {
      await api.put(`/api/rooms/${id}/approve`, {});
      toast("Đã phê duyệt bài đăng phòng trọ!", "success");
      fetchData();
      if (selectedRoom?.id === id) {
        setSelectedRoom((prev) => ({ ...prev, postStatus: "approved" }));
      }
    } catch (err) {
      toast("Lỗi phê duyệt: " + err.message, "error");
    }
  };

  const handleRejectRoom = async (id) => {
    try {
      await api.put(`/api/rooms/${id}/reject`, {});
      toast("Đã từ chối bài đăng phòng trọ!", "error");
      fetchData();
      if (selectedRoom?.id === id) {
        setSelectedRoom((prev) => ({ ...prev, postStatus: "rejected" }));
      }
    } catch (err) {
      toast("Lỗi từ chối: " + err.message, "error");
    }
  };

  const filteredUsers = users.filter((u) => {
    if (userSearch.trim()) {
      const s = userSearch.toLowerCase();
      return (
        u.name?.toLowerCase().includes(s) ||
        u.email?.toLowerCase().includes(s) ||
        u.phone?.includes(s)
      );
    }
    return true;
  });

  const pendingRoomsCount = rooms.filter((r) => r.postStatus === "pending").length;

  // 1. Dữ liệu tỉ lệ phòng trống theo Phường / Khu vực (dành cho Admin)
  const availableRooms = rooms.filter(
    (r) => (r.status === "Còn trống" || !r.status) && r.postStatus === "approved"
  );
  const areaCountMap = {};
  availableRooms.forEach((r) => {
    const area = r.district || r.province || "Chưa phân loại";
    areaCountMap[area] = (areaCountMap[area] || 0) + 1;
  });

  const sortedAreas = Object.entries(areaCountMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  let emptyRoomsByArea = [];
  if (sortedAreas.length <= 5) {
    emptyRoomsByArea = sortedAreas;
  } else {
    const top4 = sortedAreas.slice(0, 4);
    const otherCount = sortedAreas.slice(4).reduce((sum, item) => sum + item.value, 0);
    emptyRoomsByArea = [...top4, { name: "Khu vực khác", value: otherCount }];
  }

  // 2. Dữ liệu phân bổ trạng thái toàn bộ phòng
  const statusCountMap = {
    "Còn trống": rooms.filter((r) => r.status === "Còn trống" && r.postStatus === "approved").length,
    "Không còn trống": rooms.filter((r) => r.status === "Không còn trống" || r.status === "Đang thuê").length,
    "Ngừng kinh doanh": rooms.filter((r) => r.status === "Ngừng kinh doanh").length,
    "Chờ duyệt": rooms.filter((r) => r.postStatus === "pending").length,
  };
  const roomStatusData = Object.entries(statusCountMap)
    .filter(([_, value]) => value > 0)
    .map(([name, value]) => ({ name, value }));

  const PIE_COLORS = ["#ff5a3c", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#06b6d4"];
  const STATUS_COLORS = {
    "Còn trống": "#10b981",
    "Không còn trống": "#f97316",
    "Ngừng kinh doanh": "#64748b",
    "Chờ duyệt": "#f59e0b",
  };

  const stats = [
    {
      label: "Tổng người dùng",
      value: users.length,
      icon: Users,
      color: "#6366f1",
      bg: "#eef2ff",
    },
    {
      label: "Khách thuê",
      value: users.filter((u) => u.role === "tenant").length,
      icon: UserCheck,
      color: "#06b6d4",
      bg: "#ecfeff",
    },
    {
      label: "Chủ nhà",
      value: users.filter((u) => u.role === "landlord").length,
      icon: Building,
      color: "#ff5a3c",
      bg: "#fff7ed",
    },
    {
      label: "Phòng chờ duyệt",
      value: pendingRoomsCount,
      icon: Clock,
      color: "#f59e0b",
      bg: "#fffbeb",
    },
  ];

  return (
    <>
      <ToastContainer toasts={toasts} />
      <AdminSidebar active={active} onMenuChange={setActive}>
        {/* TAB 1: TỔNG QUAN HỆ THỐNG */}
        {active === "dashboard" && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <h1 style={{ margin: "0 0 6px", fontWeight: 800, fontSize: "1.8rem", color: "#0f172a" }}>
                Trung Tâm Điều Hành Hệ Thống 🛡️
              </h1>
              <p style={{ color: "#64748b", margin: 0, fontSize: 14 }}>
                Chào mừng quản trị viên, <strong>{user?.name}</strong>. Giám sát toàn diện người dùng và nội dung nền tảng.
              </p>
            </div>

            {/* STATS CARDS */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 18, marginBottom: 32 }}>
              {stats.map((s, i) => {
                const Icon = s.icon;
                return (
                  <div
                    key={i}
                    className="card-hover-up"
                    style={{
                      background: "#ffffff",
                      borderRadius: 18,
                      padding: 22,
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                    }}
                  >
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 14,
                        background: s.bg,
                        color: s.color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={24} />
                    </div>
                    <div>
                      <div style={{ fontSize: 24, fontWeight: 900, color: "#0f172a" }}>
                        {s.value}
                      </div>
                      <div style={{ fontSize: 13, color: "#64748b", fontWeight: 700 }}>
                        {s.label}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* THỐNG KÊ BIỂU ĐỒ TRÒN CHO ADMIN */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: 20, marginBottom: 32 }}>
              {/* BIỂU ĐỒ 1: TỈ LỆ PHÒNG TRỐNG THEO KHU VỰC / PHƯỜNG */}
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
                <div style={{ marginBottom: 12 }}>
                  <h3 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 800, color: "#0f172a" }}>
                    Tỉ Lệ Phòng Trống Theo Khu Vực 📍
                  </h3>
                  <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>
                    Phân bổ các phòng sẵn sàng đón khách ({availableRooms.length} phòng đang trống)
                  </p>
                </div>

                {emptyRoomsByArea.length === 0 ? (
                  <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 240, color: "#94a3b8", fontSize: 13, fontWeight: 600 }}>
                    Chưa có dữ liệu phòng trống
                  </div>
                ) : (
                  <div style={{ width: "100%", height: 260 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={emptyRoomsByArea}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={95}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {emptyRoomsByArea.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value, name) => [
                            `${value} phòng (${((value / (availableRooms.length || 1)) * 100).toFixed(1)}%)`,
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
                          wrapperStyle={{ fontSize: 12, fontWeight: 700, paddingTop: 10 }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* BIỂU ĐỒ 2: PHÂN BỔ TRẠNG THÁI PHÒNG TOÀN HỆ THỐNG */}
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
                <div style={{ marginBottom: 12 }}>
                  <h3 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 800, color: "#0f172a" }}>
                    Cơ Cấu Trạng Thái Phòng Toàn Sàn 📊
                  </h3>
                  <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>
                    Tổng số {rooms.length} phòng đang được quản lý trên hệ thống
                  </p>
                </div>

                {roomStatusData.length === 0 ? (
                  <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 240, color: "#94a3b8", fontSize: 13, fontWeight: 600 }}>
                    Chưa có dữ liệu phòng
                  </div>
                ) : (
                  <div style={{ width: "100%", height: 260 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={roomStatusData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={95}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {roomStatusData.map((entry) => (
                            <Cell
                              key={`status-${entry.name}`}
                              fill={STATUS_COLORS[entry.name] || "#94a3b8"}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value, name) => [
                            `${value} phòng (${((value / (rooms.length || 1)) * 100).toFixed(1)}%)`,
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
                          wrapperStyle={{ fontSize: 12, fontWeight: 700, paddingTop: 10 }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            {/* THAO TÁC NHANH */}
            <div
              style={{
                background: "#ffffff",
                borderRadius: 20,
                padding: 28,
                border: "1px solid #e2e8f0",
                boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
              }}
            >
              <h2 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", marginBottom: 18 }}>
                Lối Tắt Quản Trị
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
                <button
                  type="button"
                  onClick={() => setActive("rooms")}
                  style={{
                    padding: "20px",
                    borderRadius: 16,
                    border: "1.5px solid #e2e8f0",
                    background: "#f8fafc",
                    textAlign: "left",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#f59e0b";
                    e.currentTarget.style.background = "#fffbeb";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "#e2e8f0";
                    e.currentTarget.style.background = "#f8fafc";
                  }}
                >
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: "#fef3c7", color: "#d97706", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Clock size={22} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#0f172a" }}>Duyệt bài đăng</div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>{pendingRoomsCount} phòng đang chờ kiểm duyệt</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActive("users")}
                  style={{
                    padding: "20px",
                    borderRadius: 16,
                    border: "1.5px solid #e2e8f0",
                    background: "#f8fafc",
                    textAlign: "left",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#6366f1";
                    e.currentTarget.style.background = "#eef2ff";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "#e2e8f0";
                    e.currentTarget.style.background = "#f8fafc";
                  }}
                >
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: "#e0e7ff", color: "#4f46e5", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Users size={22} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#0f172a" }}>Quản lý tài khoản</div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>{users.length} tài khoản thành viên</div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: QUẢN LÝ TÀI KHOẢN NGƯỜI DÙNG */}
        {active === "users" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 14 }}>
              <div>
                <h1 style={{ margin: "0 0 6px", fontWeight: 800, fontSize: "1.8rem", color: "#0f172a" }}>
                  Quản Lý Tài Khoản 👥
                </h1>
                <p style={{ color: "#64748b", margin: 0, fontSize: 14 }}>
                  Theo dõi trạng thái và kiểm soát quyền truy cập của người dùng trên toàn hệ thống.
                </p>
              </div>

              {/* TÌM KIẾM TÀI KHOẢN */}
              <div style={{ position: "relative", width: 280 }}>
                <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", display: "flex" }}>
                  <Search size={16} />
                </div>
                <input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Tìm theo tên, email, SĐT..."
                  style={{
                    width: "100%",
                    padding: "9px 12px 9px 36px",
                    borderRadius: 12,
                    border: "1.5px solid #e2e8f0",
                    background: "#ffffff",
                    fontSize: 13,
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            <div
              style={{
                background: "#ffffff",
                borderRadius: 20,
                border: "1px solid #e2e8f0",
                boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
                overflow: "hidden",
              }}
            >
              {loading ? (
                <div style={{ padding: 24 }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <tbody>
                      {[1, 2, 3, 4, 5].map((i) => (
                        <SkeletonRow key={i} cols={6} />
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                    <thead>
                      <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                        {["Người dùng", "Email", "Số điện thoại", "Vai trò", "Trạng thái", "Thao tác"].map((h) => (
                          <th key={h} style={{ padding: "12px 18px", fontSize: 12, fontWeight: 800, color: "#64748b" }}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((u, i) => {
                        const isLocked = u.status === "locked";
                        return (
                          <tr
                            key={u.id || i}
                            style={{
                              borderBottom: "1px solid #f1f5f9",
                              background: i % 2 === 0 ? "#ffffff" : "#fcfdfe",
                            }}
                          >
                            <td style={{ padding: "14px 18px" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <div
                                  style={{
                                    width: 34,
                                    height: 34,
                                    borderRadius: "50%",
                                    background:
                                      u.role === "admin"
                                        ? "#6366f1"
                                        : u.role === "landlord"
                                        ? "#ff5a3c"
                                        : "#06b6d4",
                                    color: "#ffffff",
                                    fontWeight: 800,
                                    fontSize: 13,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                  }}
                                >
                                  {u.name?.charAt(0)?.toUpperCase() || "U"}
                                </div>
                                <span style={{ fontWeight: 800, fontSize: 13, color: "#0f172a" }}>
                                  {u.name}
                                </span>
                              </div>
                            </td>
                            <td style={{ padding: "14px 18px", fontSize: 13, color: "#64748b" }}>{u.email}</td>
                            <td style={{ padding: "14px 18px", fontSize: 13, color: "#64748b" }}>{u.phone || "—"}</td>
                            <td style={{ padding: "14px 18px" }}>
                              <span
                                style={{
                                  padding: "3px 10px",
                                  borderRadius: 12,
                                  fontSize: 11,
                                  fontWeight: 800,
                                  background:
                                    u.role === "admin"
                                      ? "#eef2ff"
                                      : u.role === "landlord"
                                      ? "#fff7ed"
                                      : "#ecfeff",
                                  color:
                                    u.role === "admin"
                                      ? "#4f46e5"
                                      : u.role === "landlord"
                                      ? "#ff5a3c"
                                      : "#0891b2",
                                }}
                              >
                                {u.role === "admin" ? "Quản trị viên" : u.role === "landlord" ? "Chủ nhà" : "Khách thuê"}
                              </span>
                            </td>
                            <td style={{ padding: "14px 18px" }}>
                              <span
                                style={{
                                  padding: "3px 10px",
                                  borderRadius: 12,
                                  fontSize: 11,
                                  fontWeight: 800,
                                  background: isLocked ? "#fef2f2" : "#ecfdf5",
                                  color: isLocked ? "#dc2626" : "#059669",
                                }}
                              >
                                {isLocked ? "Đã khóa" : "Hoạt động"}
                              </span>
                            </td>
                            <td style={{ padding: "14px 18px" }}>
                              {u.role !== "admin" && (
                                <button
                                  type="button"
                                  onClick={() => setConfirmLockTarget(u)}
                                  style={{
                                    padding: "6px 14px",
                                    borderRadius: 8,
                                    border: isLocked ? "1px solid #a7f3d0" : "1px solid #fecaca",
                                    background: isLocked ? "#ecfdf5" : "#fef2f2",
                                    color: isLocked ? "#059669" : "#dc2626",
                                    fontWeight: 700,
                                    fontSize: 12,
                                    cursor: "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 6,
                                  }}
                                >
                                  {isLocked ? (
                                    <>
                                      <Unlock size={13} /> Mở khóa
                                    </>
                                  ) : (
                                    <>
                                      <Lock size={13} /> Khóa
                                    </>
                                  )}
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                      {filteredUsers.length === 0 && (
                        <tr>
                          <td colSpan={6} style={{ textAlign: "center", padding: 40, color: "#94a3b8" }}>
                            Không tìm thấy tài khoản phù hợp
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: KIỂM DUYỆT BÀI ĐĂNG PHÒNG TRỌ */}
        {active === "rooms" && (
          <div>
            <div style={{ marginBottom: 20 }}>
              <h1 style={{ margin: "0 0 6px", fontWeight: 800, fontSize: "1.8rem", color: "#0f172a" }}>
                Kiểm Duyệt Bài Đăng Phòng Trọ 🏠
              </h1>
              <p style={{ color: "#64748b", margin: 0, fontSize: 14 }}>
                Phê duyệt hoặc từ chối các tin đăng cho thuê phòng từ chủ trọ trước khi hiển thị công khai.
              </p>
            </div>

            {/* TAB LỌC */}
            <div style={{ display: "flex", gap: 8, marginBottom: 20, overflowX: "auto" }}>
              {[
                { key: "Tất cả", label: `Tất cả (${rooms.length})` },
                {
                  key: "pending",
                  label: `⏳ Chờ duyệt (${rooms.filter((r) => r.postStatus === "pending").length})`,
                },
                {
                  key: "approved",
                  label: `✓ Đã duyệt (${rooms.filter((r) => r.postStatus === "approved").length})`,
                },
                {
                  key: "rejected",
                  label: `✕ Từ chối (${rooms.filter((r) => r.postStatus === "rejected").length})`,
                },
              ].map((tab) => {
                const isSelected = filterRoom === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilterRoom(tab.key)}
                    style={{
                      padding: "8px 18px",
                      borderRadius: 20,
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: "pointer",
                      border: isSelected ? "1.5px solid #ff5a3c" : "1.5px solid #e2e8f0",
                      background: isSelected ? "#fff7ed" : "#ffffff",
                      color: isSelected ? "#ff5a3c" : "#64748b",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div
              style={{
                background: "#ffffff",
                borderRadius: 20,
                border: "1px solid #e2e8f0",
                boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
                overflow: "hidden",
              }}
            >
              {loading ? (
                <div style={{ padding: 24 }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <tbody>
                      {[1, 2, 3, 4, 5].map((i) => (
                        <SkeletonRow key={i} cols={6} />
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                    <thead>
                      <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                        {["Phòng trọ", "Chủ trọ", "Giá thuê", "Loại phòng", "Trạng thái", "Hành động"].map((h) => (
                          <th key={h} style={{ padding: "12px 18px", fontSize: 12, fontWeight: 800, color: "#64748b" }}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(filterRoom === "Tất cả"
                        ? rooms
                        : rooms.filter((r) => r.postStatus === filterRoom)
                      ).map((r, i) => (
                        <tr
                          key={r.id || i}
                          style={{
                            borderBottom: "1px solid #f1f5f9",
                            background: i % 2 === 0 ? "#ffffff" : "#fcfdfe",
                          }}
                        >
                          <td style={{ padding: "14px 18px", maxWidth: 240 }}>
                            <div style={{ fontWeight: 800, fontSize: 13, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                              {r.title}
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "#64748b", marginTop: 2 }}>
                              <MapPin size={11} color="#ff5a3c" flexShrink={0} />
                              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {r.address}
                              </span>
                            </div>
                          </td>
                          <td style={{ padding: "14px 18px" }}>
                            <div style={{ fontWeight: 700, fontSize: 13, color: "#0f172a" }}>
                              {r.owner?.name || "—"}
                            </div>
                            <div style={{ fontSize: 11, color: "#94a3b8" }}>{r.owner?.phone || ""}</div>
                          </td>
                          <td style={{ padding: "14px 18px", fontWeight: 800, color: "#ff5a3c", fontSize: 13 }}>
                            {new Intl.NumberFormat("vi-VN").format(r.price)} đ
                          </td>
                          <td style={{ padding: "14px 18px", fontSize: 13, color: "#475569" }}>
                            {r.type}
                          </td>
                          <td style={{ padding: "14px 18px" }}>
                            <span
                              style={{
                                padding: "4px 10px",
                                borderRadius: 12,
                                fontSize: 11,
                                fontWeight: 800,
                                background:
                                  r.postStatus === "approved"
                                    ? "#ecfdf5"
                                    : r.postStatus === "rejected"
                                    ? "#fef2f2"
                                    : "#fffbeb",
                                color:
                                  r.postStatus === "approved"
                                    ? "#059669"
                                    : r.postStatus === "rejected"
                                    ? "#dc2626"
                                    : "#d97706",
                              }}
                            >
                              {r.postStatus === "approved"
                                ? "Đã duyệt"
                                : r.postStatus === "rejected"
                                ? "Từ chối"
                                : "Chờ duyệt"}
                            </span>
                          </td>
                          <td style={{ padding: "14px 18px" }}>
                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                              <button
                                type="button"
                                onClick={() => setSelectedRoom(r)}
                                style={{
                                  padding: "5px 12px",
                                  borderRadius: 8,
                                  border: "1px solid #cbd5e1",
                                  background: "#ffffff",
                                  color: "#334155",
                                  fontWeight: 700,
                                  fontSize: 12,
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                }}
                              >
                                <Eye size={13} /> Xem
                              </button>
                              {r.postStatus === "pending" && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleApproveRoom(r.id)}
                                    style={{
                                      padding: "5px 12px",
                                      borderRadius: 8,
                                      border: "none",
                                      background: "#10b981",
                                      color: "#ffffff",
                                      fontWeight: 700,
                                      fontSize: 12,
                                      cursor: "pointer",
                                    }}
                                  >
                                    Duyệt
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRejectRoom(r.id)}
                                    style={{
                                      padding: "5px 12px",
                                      borderRadius: 8,
                                      border: "none",
                                      background: "#fee2e2",
                                      color: "#ef4444",
                                      fontWeight: 700,
                                      fontSize: 12,
                                      cursor: "pointer",
                                    }}
                                  >
                                    Từ chối
                                  </button>
                                </>
                              )}
                              {r.postStatus === "approved" && (
                                <button
                                  type="button"
                                  onClick={() => handleRejectRoom(r.id)}
                                  style={{
                                    padding: "5px 12px",
                                    borderRadius: 8,
                                    border: "none",
                                    background: "#fee2e2",
                                    color: "#ef4444",
                                    fontWeight: 700,
                                    fontSize: 12,
                                    cursor: "pointer",
                                  }}
                                >
                                  Gỡ xuống
                                </button>
                              )}
                              {r.postStatus === "rejected" && (
                                <button
                                  type="button"
                                  onClick={() => handleApproveRoom(r.id)}
                                  style={{
                                    padding: "5px 12px",
                                    borderRadius: 8,
                                    border: "none",
                                    background: "#10b981",
                                    color: "#ffffff",
                                    fontWeight: 700,
                                    fontSize: 12,
                                    cursor: "pointer",
                                  }}
                                >
                                  Duyệt lại
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                      {rooms.length === 0 && (
                        <tr>
                          <td colSpan={6} style={{ textAlign: "center", padding: 40, color: "#94a3b8" }}>
                            Chưa có bài đăng phòng nào
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </AdminSidebar>

      {/* MODAL XEM CHI TIẾT PHÒNG DUYỆT */}
      {selectedRoom && (
        <div
          onClick={() => setSelectedRoom(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-in"
            style={{
              background: "#ffffff",
              borderRadius: 24,
              width: "100%",
              maxWidth: 520,
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
          >
            {(() => {
              const imgs =
                typeof selectedRoom.images === "string"
                  ? JSON.parse(selectedRoom.images || "[]")
                  : selectedRoom.images || [];
              return imgs[0] ? (
                <img
                  loading="lazy"
                  src={getImgUrl(imgs[0])}
                  alt=""
                  referrerPolicy="no-referrer"
                  onError={handleImgError}
                  style={{ width: "100%", height: 220, objectFit: "cover", borderRadius: "24px 24px 0 0" }}
                />
              ) : null;
            })()}

            <div style={{ padding: 26 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 8 }}>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: "#0f172a" }}>
                  {selectedRoom.title}
                </h3>
                <span style={{ color: "#ff5a3c", fontWeight: 800, fontSize: 16, whiteSpace: "nowrap" }}>
                  {Number(selectedRoom.price).toLocaleString("vi-VN")} đ/tháng
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#64748b", fontSize: 13, marginBottom: 16 }}>
                <MapPin size={14} color="#ff5a3c" flexShrink={0} />
                <span>{selectedRoom.address}{selectedRoom.district ? ", " + selectedRoom.district : ""}</span>
              </div>

              {/* GRID THÔNG SỐ */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                {[
                  { label: "Loại phòng", value: selectedRoom.type },
                  { label: "Diện tích", value: `${selectedRoom.area} m²` },
                  { label: "Tiền điện", value: `${Number(selectedRoom.electricPrice).toLocaleString("vi-VN")} đ/kWh` },
                  { label: "Tiền nước", value: `${Number(selectedRoom.waterPrice).toLocaleString("vi-VN")} đ/m³` },
                ].map((item, i) => (
                  <div key={i} style={{ background: "#f8fafc", borderRadius: 12, padding: "10px 14px", border: "1px solid #f1f5f9" }}>
                    <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700, marginBottom: 2 }}>{item.label}</div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#0f172a" }}>{item.value}</div>
                  </div>
                ))}
              </div>

              {selectedRoom.description && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", marginBottom: 6 }}>
                    Mô tả phòng
                  </div>
                  <div style={{ fontSize: 13, color: "#475569", lineHeight: 1.6, background: "#f8fafc", borderRadius: 12, padding: "12px 14px", border: "1px solid #f1f5f9" }}>
                    {selectedRoom.description}
                  </div>
                </div>
              )}

              {/* ACTION FOOTER */}
              <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                {selectedRoom.postStatus === "pending" && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleApproveRoom(selectedRoom.id)}
                      style={{
                        flex: 1,
                        padding: "12px",
                        borderRadius: 12,
                        border: "none",
                        background: "#10b981",
                        color: "#ffffff",
                        fontWeight: 800,
                        fontSize: 14,
                        cursor: "pointer",
                      }}
                    >
                      ✓ Phê Duyệt Ngay
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRejectRoom(selectedRoom.id)}
                      style={{
                        flex: 1,
                        padding: "12px",
                        borderRadius: 12,
                        border: "none",
                        background: "#fee2e2",
                        color: "#ef4444",
                        fontWeight: 800,
                        fontSize: 14,
                        cursor: "pointer",
                      }}
                    >
                      ✕ Từ Chối
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedRoom(null)}
                  style={{
                    padding: "12px 20px",
                    borderRadius: 12,
                    border: "1.5px solid #e2e8f0",
                    background: "#ffffff",
                    color: "#64748b",
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: "pointer",
                  }}
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL XÁC NHẬN KHÓA / MỞ KHÓA TÀI KHOẢN */}
      {confirmLockTarget && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.55)",
            backdropFilter: "blur(4px)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
          onClick={() => !lockingUser && setConfirmLockTarget(null)}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: 20,
              maxWidth: 440,
              width: "100%",
              padding: "26px 26px 22px",
              boxShadow: "0 24px 60px rgba(15, 23, 42, 0.28)",
              border: "1px solid #e2e8f0",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: confirmLockTarget.status === "active" ? "#fef2f2" : "#ecfdf5",
                  color: confirmLockTarget.status === "active" ? "#dc2626" : "#059669",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {confirmLockTarget.status === "active" ? <Lock size={20} /> : <Unlock size={20} />}
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: "#0f172a" }}>
                  {confirmLockTarget.status === "active"
                    ? "Xác nhận khóa tài khoản"
                    : "Xác nhận mở khóa tài khoản"}
                </h3>
                <div style={{ fontSize: 12.5, color: "#64748b", marginTop: 2 }}>
                  Thao tác quản trị hệ thống TrọTốt
                </div>
              </div>
            </div>

            <div
              style={{
                background: "#f8fafc",
                border: "1px solid #e2e8f0",
                borderRadius: 12,
                padding: "12px 14px",
                marginBottom: 16,
                fontSize: 13.5,
                color: "#334155",
                lineHeight: 1.6,
              }}
            >
              <div>
                Tài khoản: <strong>{confirmLockTarget.name}</strong> ({confirmLockTarget.email})
              </div>
              <div style={{ marginTop: 4, color: "#64748b", fontSize: 13 }}>
                {confirmLockTarget.status === "active"
                  ? "Sau khi khóa, người dùng này sẽ không thể đăng nhập và mọi phiên làm việc hiện tại sẽ bị từ chối truy cập."
                  : "Sau khi mở khóa, người dùng này có thể đăng nhập và sử dụng lại các chức năng của hệ thống."}
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button
                type="button"
                disabled={lockingUser}
                onClick={() => setConfirmLockTarget(null)}
                style={{
                  padding: "10px 18px",
                  borderRadius: 10,
                  border: "1.5px solid #cbd5e1",
                  background: "#ffffff",
                  color: "#475569",
                  fontWeight: 700,
                  fontSize: 13.5,
                  cursor: lockingUser ? "not-allowed" : "pointer",
                }}
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={lockingUser}
                onClick={() => handleLockUser(confirmLockTarget.id, confirmLockTarget.status)}
                style={{
                  padding: "10px 18px",
                  borderRadius: 10,
                  border: "none",
                  background: confirmLockTarget.status === "active" ? "#dc2626" : "#059669",
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: 13.5,
                  cursor: lockingUser ? "not-allowed" : "pointer",
                  opacity: lockingUser ? 0.7 : 1,
                }}
              >
                {lockingUser
                  ? "Đang xử lý..."
                  : confirmLockTarget.status === "active"
                  ? "Xác nhận khóa"
                  : "Xác nhận mở khóa"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
