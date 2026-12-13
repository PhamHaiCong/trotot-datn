import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { Bell, Calendar, Star, MessageSquare, FileText, Wrench, CheckCheck, Info } from "lucide-react";
import { useNotifications } from "../context/NotificationContext";

function formatRelativeTime(dateInput) {
  if (!dateInput) return "Vừa xong";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "Vừa xong";
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return "Vừa xong";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} phút trước`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} giờ trước`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)} ngày trước`;
  return date.toLocaleDateString("vi-VN");
}

function getNotifIcon(type) {
  switch (type) {
    case "booking":
      return { Icon: Calendar, bg: "#eff6ff", color: "#2563eb" };
    case "review":
      return { Icon: Star, bg: "#fefce8", color: "#d97706" };
    case "message":
      return { Icon: MessageSquare, bg: "#ecfdf5", color: "#059669" };
    case "contract":
      return { Icon: FileText, bg: "#eef2ff", color: "#4f46e5" };
    case "maintenance":
      return { Icon: Wrench, bg: "#fef2f2", color: "#dc2626" };
    default:
      return { Icon: Info, bg: "#fff7ed", color: "#ff5a3c" };
  }
}

export default function NotificationBell({ buttonSize = 42, align = "right" }) {
  const navigate = useNavigate();
  const { notifications, unreadCount, markAsRead, markAllAsRead, refreshNotifications } =
    useNotifications();
  const [open, setOpen] = useState(false);
  const [panelPos, setPanelPos] = useState({ top: 70, left: 12, width: 360, maxListHeight: 380 });
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const dropdownRef = useRef(null);

  const updatePosition = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 12;
    const width = Math.min(380, vw - margin * 2);

    let left = align === "left" ? rect.left : rect.right - width;
    left = Math.max(margin, Math.min(left, vw - width - margin));

    const top = Math.min(rect.bottom + 10, Math.max(margin, vh - 220));
    const maxListHeight = Math.max(160, Math.min(400, vh - top - 72));

    setPanelPos({ top, left, width, maxListHeight });
  }, [align]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      const insideBtn = containerRef.current && containerRef.current.contains(e.target);
      const insidePanel = dropdownRef.current && dropdownRef.current.contains(e.target);
      if (!insideBtn && !insidePanel) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, updatePosition]);

  const handleToggle = () => {
    const next = !open;
    if (next) {
      updatePosition();
      refreshNotifications();
    }
    setOpen(next);
  };

  const handleItemClick = (n) => {
    if (!n.read) markAsRead(n.id);
    setOpen(false);
    if (n.link) {
      navigate(n.link);
    }
  };

  return (
    <div ref={containerRef} style={{ position: "relative" }}>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        title="Thông báo"
        aria-label="Thông báo"
        style={{
          position: "relative",
          width: buttonSize,
          height: buttonSize,
          borderRadius: 12,
          background: "#ffffff",
          border: open ? "1.5px solid #ff5a3c" : "1.5px solid #e2e8f0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: unreadCount > 0 || open ? "#ff5a3c" : "#475569",
          transition: "all 0.2s ease",
          boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
          cursor: "pointer",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = "#ff5a3c";
          e.currentTarget.style.color = "#ff5a3c";
          e.currentTarget.style.transform = "translateY(-1px)";
        }}
        onMouseLeave={(e) => {
          if (!open) e.currentTarget.style.borderColor = "#e2e8f0";
          if (!open && unreadCount === 0) e.currentTarget.style.color = "#475569";
          e.currentTarget.style.transform = "translateY(0)";
        }}
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span
            style={{
              position: "absolute",
              top: -4,
              right: -4,
              minWidth: 18,
              height: 18,
              borderRadius: 9,
              background: "#ef4444",
              color: "#ffffff",
              fontSize: 10,
              fontWeight: 800,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 4px",
              boxShadow: "0 2px 8px rgba(239, 68, 68, 0.45)",
              border: "1.5px solid #ffffff",
            }}
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open &&
        createPortal(
          <div
            ref={dropdownRef}
            className="animate-fade-in"
            style={{
              position: "fixed",
              top: panelPos.top,
              left: panelPos.left,
              width: panelPos.width,
              background: "#ffffff",
              borderRadius: 18,
              boxShadow: "0 20px 50px -10px rgba(15, 23, 42, 0.25), 0 4px 16px rgba(15, 23, 42, 0.08)",
              border: "1px solid #e2e8f0",
              zIndex: 100000,
              overflow: "hidden",
            }}
          >
          {/* Header */}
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
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontWeight: 800, fontSize: 14, color: "#0f172a" }}>
                Thông Báo
              </span>
              {unreadCount > 0 && (
                <span
                  style={{
                    padding: "2px 8px",
                    borderRadius: 12,
                    background: "#fef2f2",
                    color: "#ef4444",
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  {unreadCount} mới
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                style={{
                  fontSize: 12,
                  color: "#ff5a3c",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <CheckCheck size={14} /> Đọc tất cả
              </button>
            )}
          </div>

          {/* List */}
          <div style={{ maxHeight: panelPos.maxListHeight, overflowY: "auto" }}>
            {notifications.length === 0 ? (
              <div style={{ padding: "44px 20px", textAlign: "center", color: "#94a3b8" }}>
                <Bell size={28} style={{ opacity: 0.35, marginBottom: 8 }} />
                <div style={{ fontSize: 13, fontWeight: 700, color: "#64748b" }}>
                  Chưa có thông báo nào
                </div>
                <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>
                  Thông báo mới sẽ xuất hiện ngay lập tức tại đây
                </div>
              </div>
            ) : (
              notifications.map((n) => {
                const { Icon, bg, color } = getNotifIcon(n.type);
                return (
                  <div
                    key={n.id}
                    onClick={() => handleItemClick(n)}
                    style={{
                      padding: "13px 16px",
                      borderBottom: "1px solid #f1f5f9",
                      cursor: "pointer",
                      background: n.read ? "#ffffff" : "#fff7ed",
                      transition: "background 0.15s ease",
                      display: "flex",
                      gap: 12,
                      alignItems: "flex-start",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = n.read ? "#f8fafc" : "#ffedd5";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = n.read ? "#ffffff" : "#fff7ed";
                    }}
                  >
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        background: bg,
                        color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        marginTop: 2,
                      }}
                    >
                      <Icon size={16} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: n.read ? 600 : 800,
                          fontSize: 13,
                          color: "#0f172a",
                          marginBottom: 3,
                          lineHeight: 1.35,
                        }}
                      >
                        {n.title}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "#475569",
                          lineHeight: 1.45,
                          wordBreak: "break-word",
                        }}
                      >
                        {n.body}
                      </div>
                      <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 5, fontWeight: 600 }}>
                        {formatRelativeTime(n.createdAt || n.created_at)}
                      </div>
                    </div>
                    {!n.read && (
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          background: "#ff5a3c",
                          flexShrink: 0,
                          marginTop: 6,
                        }}
                      />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
