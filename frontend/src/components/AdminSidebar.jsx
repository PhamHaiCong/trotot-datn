import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";
import NotificationBell from "./NotificationBell";
import {
  LayoutDashboard,
  Users,
  CheckSquare,
  LogOut,
  Home,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

const MENU = [
  { key: "dashboard", label: "Tổng quan hệ thống", icon: LayoutDashboard },
  { key: "users", label: "Quản lý tài khoản", icon: Users },
  { key: "rooms", label: "Kiểm duyệt phòng", icon: CheckSquare },
];

export default function AdminSidebar({ active, onMenuChange, children }) {
  const { user, requestLogout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1100 : true
  );
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 1100 : false
  );

  useEffect(() => {
    const handleResize = () => {
      const compact = window.innerWidth < 1100;
      setIsCompact(compact);
      setSidebarOpen(!compact);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const sidebarWidth = sidebarOpen ? 250 : 76;

  const handleLogout = () => {
    requestLogout();
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      {/* SIDEBAR CỐ ĐỊNH */}
      <aside
        style={{
          width: sidebarWidth,
          background: "#0f172a",
          color: "#ffffff",
          display: "flex",
          flexDirection: "column",
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 50,
          borderRight: "1px solid #1e293b",
          boxShadow: "4px 0 24px rgba(15, 23, 42, 0.2)",
          transition: "width 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        {/* BRAND */}
        <div
          style={{
            padding: "20px 14px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: sidebarOpen ? "flex-start" : "center",
            overflow: "hidden",
          }}
        >
          {sidebarOpen ? (
            <Logo light={true} size="sm" to="/admin/dashboard" />
          ) : (
            <Logo light={true} size="sm" to="/admin/dashboard" showSubtitle={false} />
          )}
        </div>

        {/* MENU ĐIỀU HƯỚNG */}
        <nav style={{ flex: 1, padding: "16px 10px" }}>
          {MENU.map((m) => {
            const isCurrent = active === m.key;
            const Icon = m.icon;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => onMenuChange(m.key)}
                title={!sidebarOpen ? m.label : undefined}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: sidebarOpen ? "flex-start" : "center",
                  gap: 12,
                  padding: sidebarOpen ? "11px 14px" : "11px 0",
                  borderRadius: 12,
                  marginBottom: 6,
                  border: "none",
                  cursor: "pointer",
                  fontWeight: isCurrent ? 800 : 600,
                  fontSize: 13,
                  fontFamily: "inherit",
                  background: isCurrent
                    ? "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)"
                    : "transparent",
                  color: isCurrent ? "#ffffff" : "#94a3b8",
                  transition: "all 0.15s ease",
                  textAlign: "left",
                  boxShadow: isCurrent ? "0 4px 12px rgba(99, 102, 241, 0.35)" : "none",
                }}
                onMouseEnter={(e) => {
                  if (!isCurrent) {
                    e.currentTarget.style.background = "rgba(255, 255, 255, 0.06)";
                    e.currentTarget.style.color = "#ffffff";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isCurrent) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "#94a3b8";
                  }
                }}
              >
                <Icon size={18} style={{ flexShrink: 0 }} />
                {sidebarOpen && <span style={{ whiteSpace: "nowrap" }}>{m.label}</span>}
              </button>
            );
          })}

          <Link
            to="/"
            target="_blank"
            rel="noreferrer"
            title={!sidebarOpen ? "Về trang chủ" : undefined}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: sidebarOpen ? "flex-start" : "center",
              gap: 12,
              padding: sidebarOpen ? "11px 14px" : "11px 0",
              borderRadius: 12,
              marginTop: 10,
              color: "#64748b",
              fontWeight: 600,
              fontSize: 13,
              textDecoration: "none",
              boxSizing: "border-box",
              transition: "all 0.15s ease",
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
            <Home size={18} style={{ flexShrink: 0 }} />
            {sidebarOpen && <span style={{ whiteSpace: "nowrap" }}>Về trang chủ</span>}
          </Link>
        </nav>

        {/* THÔNG TIN ADMIN & ĐĂNG XUẤT */}
        <div style={{ padding: "14px 12px", borderTop: "1px solid rgba(255, 255, 255, 0.08)" }}>
          {sidebarOpen && (
            <div
              style={{
                padding: "12px 14px",
                marginBottom: 10,
                borderRadius: 12,
                background: "rgba(255, 255, 255, 0.04)",
                border: "1px solid rgba(255, 255, 255, 0.06)",
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 800, color: "#ffffff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {user?.name || "Administrator"}
              </div>
              <div style={{ fontSize: 11, color: "#818cf8", fontWeight: 700 }}>Toàn quyền hệ thống</div>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            title={!sidebarOpen ? "Đăng xuất" : undefined}
            style={{
              width: "100%",
              padding: sidebarOpen ? "10px" : "10px 0",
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
            <LogOut size={15} /> {sidebarOpen && <span>Đăng xuất</span>}
          </button>
        </div>

        {/* NÚT THU GỌN / MỞ RỘNG SIDEBAR */}
        <button
          type="button"
          onClick={() => setSidebarOpen((prev) => !prev)}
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
            zIndex: 60,
          }}
        >
          {sidebarOpen ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
        </button>
      </aside>

      {/* VÙNG NỘI DUNG CHÍNH */}
      <div
        style={{
          marginLeft: sidebarWidth,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          transition: "margin-left 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <header
          style={{
            height: 60,
            background: "#ffffff",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: isCompact ? "0 18px" : "0 36px",
            position: "sticky",
            top: 0,
            zIndex: 40,
            boxShadow: "0 1px 3px rgba(15, 23, 42, 0.04)",
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            Hệ thống quản trị <span style={{ color: "#0f172a", fontWeight: 800 }}>TrọTốt</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
            <NotificationBell buttonSize={38} />
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
                color: "#ffffff",
                fontWeight: 800,
                fontSize: 13,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              title={user?.name || "Quản trị viên"}
            >
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>
          </div>
        </header>
        <main style={{ flex: 1, padding: isCompact ? "18px 16px" : "28px 36px", overflowY: "auto", minWidth: 0 }}>
          {children}
        </main>
      </div>
    </div>
  );
}
