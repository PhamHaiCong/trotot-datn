import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";
import {
  LayoutDashboard,
  Users,
  CheckSquare,
  LogOut,
  Home
} from "lucide-react";

const MENU = [
  { key: "dashboard", label: "Tổng quan hệ thống", icon: LayoutDashboard },
  { key: "users", label: "Quản lý tài khoản", icon: Users },
  { key: "rooms", label: "Kiểm duyệt phòng", icon: CheckSquare },
];

export default function AdminSidebar({ active, onMenuChange, children }) {
  const { user, requestLogout } = useAuth();

  const handleLogout = () => {
    requestLogout();
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      {/* SIDEBAR CỐ ĐỊNH */}
      <aside
        style={{
          width: 250,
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
        }}
      >
        {/* BRAND */}
        <div
          style={{
            padding: "20px 18px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Logo light={true} size="sm" to="/admin/dashboard" />
        </div>

        {/* MENU ĐIỀU HƯỚNG */}
        <nav style={{ flex: 1, padding: "16px 12px" }}>
          {MENU.map((m) => {
            const isCurrent = active === m.key;
            const Icon = m.icon;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => onMenuChange(m.key)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "11px 14px",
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
                <Icon size={18} flexShrink={0} />
                <span>{m.label}</span>
              </button>
            );
          })}

          <Link
            to="/"
            target="_blank"
            rel="noreferrer"
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "11px 14px",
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
            <Home size={18} flexShrink={0} />
            <span>Về trang chủ</span>
          </Link>
        </nav>

        {/* THÔNG TIN ADMIN & ĐĂNG XUẤT */}
        <div style={{ padding: "16px 14px", borderTop: "1px solid rgba(255, 255, 255, 0.08)" }}>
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

          <button
            type="button"
            onClick={handleLogout}
            style={{
              width: "100%",
              padding: "10px",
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
            <LogOut size={15} /> Đăng xuất
          </button>
        </div>
      </aside>

      {/* VÙNG NỘI DUNG CHÍNH */}
      <main style={{ marginLeft: 250, flex: 1, padding: "32px 36px", overflowY: "auto" }}>
        {children}
      </main>
    </div>
  );
}
