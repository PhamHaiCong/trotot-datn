import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getImgUrl, handleImgError } from "../utils/getImgUrl";
import Logo from "./Logo";
import {
  LayoutDashboard,
  Building,
  FileText,
  Wrench,
  MessageSquare,
  PlusCircle,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ExternalLink
} from "lucide-react";

const menuItems = [
  { icon: LayoutDashboard, label: "Tổng quan", path: "/landlord/dashboard" },
  { icon: Building, label: "Quản lý phòng", path: "/landlord/rooms" },
  { icon: PlusCircle, label: "Đăng phòng mới", path: "/landlord/add-room" },
  { icon: FileText, label: "Quản lý hợp đồng", path: "/landlord/contracts" },
  { icon: Wrench, label: "Yêu cầu bảo trì", path: "/landlord/maintenance" },
  { icon: MessageSquare, label: "Tin nhắn khách", path: "/messages" },
  { icon: User, label: "Hồ sơ cá nhân", path: "/profile" },
];

export default function LandlordSidebar({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1100 : true
  );
  const navigate = useNavigate();
  const location = useLocation();
  const { user, requestLogout } = useAuth();

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1100) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isActive = (path) => location.pathname === path;

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        background: "#f8fafc",
        overflow: "hidden",
      }}
    >
      {/* SIDEBAR */}
      <aside
        style={{
          width: sidebarOpen ? 250 : 76,
          height: "100vh",
          background: "#0f172a",
          display: "flex",
          flexDirection: "column",
          transition: "width 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
          flexShrink: 0,
          position: "relative",
          zIndex: 30,
          borderRight: "1px solid #1e293b",
          boxShadow: "4px 0 24px rgba(15, 23, 42, 0.2)",
        }}
      >
        {/* LOGO & BRAND */}
        <div
          style={{
            padding: "20px 16px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: sidebarOpen ? "space-between" : "center",
          }}
        >
          <Link
            to="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              textDecoration: "none",
              overflow: "hidden",
            }}
          >
            {sidebarOpen ? (
              <Logo light={true} size="sm" to={null} />
            ) : (
              <Logo light={true} size="sm" to={null} showSubtitle={false} />
            )}
          </Link>
        </div>

        {/* MENU CHÍNH */}
        <nav style={{ flex: 1, padding: "14px 10px", overflowY: "auto" }}>
          {menuItems.map((item) => {
            const active = isActive(item.path);
            const Icon = item.icon;

            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                title={!sidebarOpen ? item.label : undefined}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: sidebarOpen ? "11px 14px" : "11px 0",
                  justifyContent: sidebarOpen ? "flex-start" : "center",
                  borderRadius: 12,
                  border: "none",
                  cursor: "pointer",
                  marginBottom: 6,
                  fontFamily: "inherit",
                  background: active
                    ? "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)"
                    : "transparent",
                  color: active ? "#ffffff" : "#94a3b8",
                  fontWeight: active ? 800 : 600,
                  fontSize: 13,
                  transition: "all 0.15s ease",
                  boxShadow: active ? "0 4px 12px rgba(255, 90, 60, 0.3)" : "none",
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = "rgba(255, 255, 255, 0.06)";
                    e.currentTarget.style.color = "#ffffff";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "#94a3b8";
                  }
                }}
              >
                <Icon size={19} flexShrink={0} />
                {sidebarOpen && (
                  <span style={{ whiteSpace: "nowrap", flex: 1, textAlign: "left" }}>
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}

          {/* XEM TRANG CHỦ NGOÀI */}
          <Link
            to="/"
            target="_blank"
            rel="noreferrer"
            title={!sidebarOpen ? "Xem trang chủ website" : undefined}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: sidebarOpen ? "11px 14px" : "11px 0",
              justifyContent: sidebarOpen ? "flex-start" : "center",
              borderRadius: 12,
              color: "#64748b",
              fontWeight: 600,
              fontSize: 13,
              textDecoration: "none",
              marginTop: 10,
              transition: "all 0.15s ease",
              boxSizing: "border-box",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
              e.currentTarget.style.color = "#cbd5e1";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "#64748b";
            }}
          >
            <ExternalLink size={18} flexShrink={0} />
            {sidebarOpen && (
              <span style={{ whiteSpace: "nowrap", flex: 1, textAlign: "left" }}>
                Xem trang khách
              </span>
            )}
          </Link>
        </nav>

        {/* THÔNG TIN TÀI KHOẢN & ĐĂNG XUẤT */}
        <div
          style={{
            padding: "14px 12px",
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              justifyContent: sidebarOpen ? "flex-start" : "center",
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                flexShrink: 0,
                background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                fontWeight: 800,
                fontSize: 14,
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
                user?.name?.charAt(0)?.toUpperCase() || "C"
              )}
            </div>
            {sidebarOpen && (
              <div style={{ overflow: "hidden" }}>
                <div
                  style={{
                    color: "#ffffff",
                    fontWeight: 700,
                    fontSize: 13,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    maxWidth: 140,
                  }}
                >
                  {user?.name || "Chủ nhà"}
                </div>
                <div style={{ color: "#94a3b8", fontSize: 11 }}>Chủ trọ xác thực</div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={requestLogout}
            title={!sidebarOpen ? "Đăng xuất" : undefined}
            style={{
              width: "100%",
              padding: sidebarOpen ? "9px 12px" : "9px 0",
              borderRadius: 10,
              background: "rgba(239, 68, 68, 0.12)",
              border: "1px solid rgba(239, 68, 68, 0.2)",
              color: "#f87171",
              fontWeight: 700,
              fontSize: 12,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            }}
          >
            <LogOut size={15} />
            {sidebarOpen && <span>Đăng xuất</span>}
          </button>
        </div>

        {/* NÚT THU GỌN / MỞ RỘNG SIDEBAR */}
        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          style={{
            position: "absolute",
            top: 24,
            right: -13,
            width: 26,
            height: 26,
            borderRadius: "50%",
            background: "#1e293b",
            border: "2px solid #334155",
            color: "#ffffff",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
            zIndex: 40,
          }}
        >
          {sidebarOpen ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
        </button>
      </aside>

      {/* KHÔNG GIAN NỘI DUNG CHÍNH */}
      <main
        style={{
          flex: 1,
          minWidth: 0,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          background: "#f8fafc",
        }}
      >
        {children}
      </main>
    </div>
  );
}
