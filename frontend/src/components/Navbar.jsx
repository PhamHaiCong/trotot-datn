import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../utils/axiosInstance";
import { getImgUrl, handleImgError } from "../utils/getImgUrl";
import Logo from "./Logo";
import {
  Home,
  Building2,
  Calendar,
  FileText,
  Wrench,
  Heart,
  MessageSquare,
  PlusCircle,
  LayoutDashboard,
  Shield,
  User,
  LogOut,
  Menu,
  X,
  ChevronDown
} from "lucide-react";

export default function Navbar({ onOpenWishlist, wishlistCount = 0 }) {
  const { user, requestLogout } = useAuth();
  const location = useLocation();

  const [isScrolled, setIsScrolled] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const dropdownRef = useRef(null);

  // Hiệu ứng kính mờ và thu gọn nhẹ khi cuộn trang
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Đóng dropdown khi click bên ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Lấy số lượng tin nhắn chưa đọc
  useEffect(() => {
    if (!user) return;
    const fetchUnread = () => {
      api
        .get("/api/messages/conversations")
        .then((res) => {
          const total = (res.data || []).reduce((sum, conv) => {
            const count =
              conv.unreadCount?.[user.id] ??
              conv.unreadCount?.[String(user.id)] ??
              0;
            return sum + count;
          }, 0);
          setUnreadCount(total);
        })
        .catch(() => {});
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 20000);
    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = () => {
    setShowDropdown(false);
    requestLogout();
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case "admin":
        return { text: "Quản trị viên", color: "#8b5cf6", bg: "#f5f3ff", border: "#ddd6fe", icon: Shield };
      case "landlord":
        return { text: "Chủ trọ", color: "#059669", bg: "#ecfdf5", border: "#a7f3d0", icon: Home };
      default:
        return { text: "Khách thuê", color: "#0284c7", bg: "#f0f9ff", border: "#bae6fd", icon: User };
    }
  };

  const roleInfo = user ? getRoleBadge(user.role) : null;

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        width: "100%",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        background: isScrolled
          ? "rgba(255, 255, 255, 0.95)"
          : "rgba(255, 255, 255, 0.88)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: isScrolled
          ? "1px solid rgba(226, 232, 240, 0.9)"
          : "1px solid rgba(241, 245, 249, 0.7)",
        boxShadow: isScrolled
          ? "0 10px 30px -10px rgba(15, 23, 42, 0.08)"
          : "0 2px 10px -2px rgba(15, 23, 42, 0.02)",
      }}
    >
      <div
        className="container-custom"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: isScrolled ? 68 : 74,
          transition: "height 0.3s ease",
        }}
      >
        {/* 1. LOGO THƯƠNG HIỆU */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Logo size="md" />
        </div>

        {/* 2. MENU ĐIỀU HƯỚNG TRUNG TÂM (DESKTOP) */}
        <nav
          style={{
            display: "none",
            alignItems: "center",
            gap: 6,
            background: "rgba(241, 245, 249, 0.6)",
            padding: "4px 8px",
            borderRadius: 30,
            border: "1px solid rgba(226, 232, 240, 0.7)",
          }}
          className="desktop-nav"
        >
          {/* Trang chủ */}
          <Link
            to="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 14px",
              borderRadius: 20,
              fontSize: 13.5,
              fontWeight: 700,
              color: isActive("/") ? "#ff5a3c" : "#475569",
              background: isActive("/") ? "#ffffff" : "transparent",
              boxShadow: isActive("/") ? "0 2px 8px rgba(255, 90, 60, 0.12)" : "none",
              transition: "all 0.2s ease",
            }}
          >
            <Home size={15} color={isActive("/") ? "#ff5a3c" : "#64748b"} />
            Trang chủ
          </Link>

          {/* Tìm phòng trọ (kèm badge HOT) */}
          <Link
            to="/rooms"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 14px",
              borderRadius: 20,
              fontSize: 13.5,
              fontWeight: 700,
              color: isActive("/rooms") ? "#ff5a3c" : "#475569",
              background: isActive("/rooms") ? "#ffffff" : "transparent",
              boxShadow: isActive("/rooms") ? "0 2px 8px rgba(255, 90, 60, 0.12)" : "none",
              transition: "all 0.2s ease",
              position: "relative",
            }}
          >
            <Building2 size={15} color={isActive("/rooms") ? "#ff5a3c" : "#64748b"} />
            Tìm phòng trọ
            <span
              style={{
                fontSize: 9.5,
                fontWeight: 800,
                color: "#ff5a3c",
                background: "#fff2ef",
                border: "1px solid #ffdcd6",
                borderRadius: 12,
                padding: "1px 6px",
                letterSpacing: "0.04em",
                textTransform: "uppercase",
              }}
            >
              Hot
            </span>
          </Link>

          {/* Điều hướng nghiệp vụ cho Khách thuê */}
          {user?.role === "tenant" && (
            <>
              <Link
                to="/my-bookings"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 14px",
                  borderRadius: 20,
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: isActive("/my-bookings") ? "#ff5a3c" : "#475569",
                  background: isActive("/my-bookings") ? "#ffffff" : "transparent",
                  boxShadow: isActive("/my-bookings") ? "0 2px 8px rgba(255, 90, 60, 0.12)" : "none",
                  transition: "all 0.2s ease",
                }}
              >
                <Calendar size={15} color={isActive("/my-bookings") ? "#ff5a3c" : "#64748b"} />
                Lịch hẹn
              </Link>
              <Link
                to="/my-contracts"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 14px",
                  borderRadius: 20,
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: isActive("/my-contracts") ? "#ff5a3c" : "#475569",
                  background: isActive("/my-contracts") ? "#ffffff" : "transparent",
                  boxShadow: isActive("/my-contracts") ? "0 2px 8px rgba(255, 90, 60, 0.12)" : "none",
                  transition: "all 0.2s ease",
                }}
              >
                <FileText size={15} color={isActive("/my-contracts") ? "#ff5a3c" : "#64748b"} />
                Hợp đồng
              </Link>
              <Link
                to="/my-maintenance"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 14px",
                  borderRadius: 20,
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: isActive("/my-maintenance") ? "#ff5a3c" : "#475569",
                  background: isActive("/my-maintenance") ? "#ffffff" : "transparent",
                  boxShadow: isActive("/my-maintenance") ? "0 2px 8px rgba(255, 90, 60, 0.12)" : "none",
                  transition: "all 0.2s ease",
                }}
              >
                <Wrench size={15} color={isActive("/my-maintenance") ? "#ff5a3c" : "#64748b"} />
                Bảo trì
              </Link>
            </>
          )}

          {/* Điều hướng nghiệp vụ cho Chủ trọ */}
          {user?.role === "landlord" && (
            <>
              <Link
                to="/landlord/dashboard"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 14px",
                  borderRadius: 20,
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: isActive("/landlord/dashboard") ? "#059669" : "#475569",
                  background: isActive("/landlord/dashboard") ? "#ffffff" : "transparent",
                  boxShadow: isActive("/landlord/dashboard") ? "0 2px 8px rgba(5, 150, 105, 0.15)" : "none",
                  transition: "all 0.2s ease",
                }}
              >
                <LayoutDashboard size={15} color={isActive("/landlord/dashboard") ? "#059669" : "#64748b"} />
                Tổng quan
              </Link>
              <Link
                to="/landlord/rooms"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 14px",
                  borderRadius: 20,
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: isActive("/landlord/rooms") ? "#059669" : "#475569",
                  background: isActive("/landlord/rooms") ? "#ffffff" : "transparent",
                  boxShadow: isActive("/landlord/rooms") ? "0 2px 8px rgba(5, 150, 105, 0.15)" : "none",
                  transition: "all 0.2s ease",
                }}
              >
                <Building2 size={15} color={isActive("/landlord/rooms") ? "#059669" : "#64748b"} />
                Phòng trọ
              </Link>
              <Link
                to="/landlord/contracts"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 14px",
                  borderRadius: 20,
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: isActive("/landlord/contracts") ? "#059669" : "#475569",
                  background: isActive("/landlord/contracts") ? "#ffffff" : "transparent",
                  boxShadow: isActive("/landlord/contracts") ? "0 2px 8px rgba(5, 150, 105, 0.15)" : "none",
                  transition: "all 0.2s ease",
                }}
              >
                <FileText size={15} color={isActive("/landlord/contracts") ? "#059669" : "#64748b"} />
                Hợp đồng & Cọc
              </Link>
            </>
          )}

          {/* Điều hướng cho Admin */}
          {user?.role === "admin" && (
            <Link
              to="/admin/dashboard"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 14px",
                borderRadius: 20,
                fontSize: 13.5,
                fontWeight: 700,
                color: isActive("/admin") ? "#8b5cf6" : "#475569",
                background: isActive("/admin") ? "#ffffff" : "transparent",
                boxShadow: isActive("/admin") ? "0 2px 8px rgba(139, 92, 246, 0.15)" : "none",
                transition: "all 0.2s ease",
              }}
            >
              <Shield size={15} color={isActive("/admin") ? "#8b5cf6" : "#64748b"} />
              Bảng Quản trị
            </Link>
          )}
        </nav>

        {/* 3. KHU VỰC THAO TÁC BÊN PHẢI (USER & CTA) */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* Nút Yêu thích (Wishlist) */}
          <button
            onClick={onOpenWishlist}
            title="Danh sách phòng yêu thích"
            style={{
              position: "relative",
              width: 42,
              height: 42,
              borderRadius: 12,
              background: "#ffffff",
              border: "1.5px solid #e2e8f0",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: wishlistCount > 0 ? "#ff5a3c" : "#475569",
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
              e.currentTarget.style.borderColor = "#e2e8f0";
              e.currentTarget.style.color = wishlistCount > 0 ? "#ff5a3c" : "#475569";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <Heart size={19} fill={wishlistCount > 0 ? "#ff5a3c" : "none"} />
            {wishlistCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: -4,
                  right: -4,
                  minWidth: 18,
                  height: 18,
                  borderRadius: 9,
                  background: "#ff5a3c",
                  color: "#ffffff",
                  fontSize: 10,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0 4px",
                  boxShadow: "0 2px 8px rgba(255,90,60,0.5)",
                }}
              >
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Nút Tin nhắn (Chỉ hiển thị khi đã đăng nhập) */}
          {user && (
            <Link
              to="/messages"
              title="Tin nhắn trực tiếp"
              style={{
                position: "relative",
                width: 42,
                height: 42,
                borderRadius: 12,
                background: "#ffffff",
                border: "1.5px solid #e2e8f0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: unreadCount > 0 ? "#0284c7" : "#475569",
                transition: "all 0.2s ease",
                boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#0284c7";
                e.currentTarget.style.color = "#0284c7";
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#e2e8f0";
                e.currentTarget.style.color = unreadCount > 0 ? "#0284c7" : "#475569";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <MessageSquare size={19} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: -4,
                    right: -4,
                    minWidth: 18,
                    height: 18,
                    borderRadius: 9,
                    background: "#0284c7",
                    color: "#ffffff",
                    fontSize: 10,
                    fontWeight: 800,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0 4px",
                    boxShadow: "0 2px 8px rgba(2,132,199,0.4)",
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </Link>
          )}

          {/* Nút Đăng phòng nổi bật dành cho Chủ trọ */}
          {user?.role === "landlord" && (
            <Link
              to="/landlord/add-room"
              style={{
                display: "none",
                alignItems: "center",
                gap: 7,
                padding: "8px 16px",
                borderRadius: 12,
                background: "linear-gradient(135deg, #059669 0%, #10b981 100%)",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: 13,
                boxShadow: "0 4px 14px rgba(5, 150, 105, 0.3)",
                transition: "all 0.2s ease",
              }}
              className="desktop-add-btn"
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.boxShadow = "0 6px 18px rgba(5, 150, 105, 0.4)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 4px 14px rgba(5, 150, 105, 0.3)";
              }}
            >
              <PlusCircle size={16} /> Đăng phòng mới
            </Link>
          )}

          {/* Khu vực Người dùng hoặc Đăng ký / Đăng nhập */}
          {user ? (
            <div style={{ position: "relative" }} ref={dropdownRef}>
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "4px 12px 4px 5px",
                  borderRadius: 30,
                  background: "#ffffff",
                  border: "1.5px solid #e2e8f0",
                  transition: "all 0.2s ease",
                  cursor: "pointer",
                  boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#cbd5e1")}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#e2e8f0")}
              >
                {/* Avatar kèm chấm xanh online */}
                <div style={{ position: "relative" }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      overflow: "hidden",
                      background: "linear-gradient(135deg, #ff5a3c, #f97316)",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 800,
                      fontSize: 14,
                    }}
                  >
                    {user.avatar ? (
                      <img
                        src={getImgUrl(user.avatar)}
                        alt={user.name}
                        referrerPolicy="no-referrer"
                        onError={handleImgError}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      user.name?.charAt(0)?.toUpperCase() || "U"
                    )}
                  </div>
                  <span
                    style={{
                      position: "absolute",
                      bottom: 0,
                      right: 0,
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: "#10b981",
                      border: "2px solid #ffffff",
                    }}
                  />
                </div>

                {/* Tên & Vai trò */}
                <div style={{ textAlign: "left", display: "none" }} className="desktop-user-info">
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: "#0f172a",
                      maxWidth: 120,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      lineHeight: 1.2,
                    }}
                  >
                    {user.name}
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: roleInfo.color, marginTop: 2 }}>
                    {roleInfo.text}
                  </div>
                </div>

                <ChevronDown
                  size={14}
                  color="#64748b"
                  style={{
                    transform: showDropdown ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.2s ease",
                  }}
                />
              </button>

              {/* DROPDOWN MENU PHÂN CẤP SANG TRỌNG */}
              {showDropdown && (
                <div
                  className="animate-fade-in"
                  style={{
                    position: "absolute",
                    top: "calc(100% + 10px)",
                    right: 0,
                    width: 260,
                    background: "#ffffff",
                    borderRadius: 18,
                    padding: 8,
                    boxShadow: "0 20px 45px -10px rgba(15,23,42,0.18), 0 4px 16px rgba(15,23,42,0.06)",
                    border: "1px solid #e2e8f0",
                    zIndex: 200,
                  }}
                >
                  {/* Header trong dropdown */}
                  <div
                    style={{
                      padding: "12px 14px",
                      borderRadius: 12,
                      background: "#f8fafc",
                      border: "1px solid #f1f5f9",
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      marginBottom: 6,
                    }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        overflow: "hidden",
                        flexShrink: 0,
                        background: "linear-gradient(135deg, #ff5a3c, #f97316)",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 800,
                        fontSize: 15,
                      }}
                    >
                      {user.avatar ? (
                        <img
                          src={getImgUrl(user.avatar)}
                          alt={user.name}
                          referrerPolicy="no-referrer"
                          onError={handleImgError}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        user.name?.charAt(0)?.toUpperCase() || "U"
                      )}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontWeight: 800,
                          fontSize: 13.5,
                          color: "#0f172a",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {user.name}
                      </div>
                      <div
                        style={{
                          fontSize: 11.5,
                          color: "#64748b",
                          margin: "1px 0 4px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {user.email}
                      </div>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "2px 8px",
                          borderRadius: 20,
                          fontSize: 10.5,
                          fontWeight: 800,
                          background: roleInfo.bg,
                          color: roleInfo.color,
                          border: `1px solid ${roleInfo.border}`,
                        }}
                      >
                        {roleInfo.text}
                      </span>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div style={{ padding: "4px 0", display: "flex", flexDirection: "column", gap: 2 }}>
                    <Link
                      to="/profile"
                      onClick={() => setShowDropdown(false)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "9px 12px",
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#334155",
                        borderRadius: 10,
                        transition: "all 0.15s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "#fff2ef";
                        e.currentTarget.style.color = "#ff5a3c";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "transparent";
                        e.currentTarget.style.color = "#334155";
                      }}
                    >
                      <User size={16} /> Hồ sơ cá nhân
                    </Link>

                    {user.role === "tenant" && (
                      <>
                        <Link
                          to="/my-bookings"
                          onClick={() => setShowDropdown(false)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            padding: "9px 12px",
                            fontSize: 13,
                            fontWeight: 600,
                            color: "#334155",
                            borderRadius: 10,
                            transition: "all 0.15s ease",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = "#fff2ef";
                            e.currentTarget.style.color = "#ff5a3c";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = "transparent";
                            e.currentTarget.style.color = "#334155";
                          }}
                        >
                          <Calendar size={16} /> Lịch hẹn xem phòng
                        </Link>
                        <Link
                          to="/my-contracts"
                          onClick={() => setShowDropdown(false)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            padding: "9px 12px",
                            fontSize: 13,
                            fontWeight: 600,
                            color: "#334155",
                            borderRadius: 10,
                            transition: "all 0.15s ease",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = "#fff2ef";
                            e.currentTarget.style.color = "#ff5a3c";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = "transparent";
                            e.currentTarget.style.color = "#334155";
                          }}
                        >
                          <FileText size={16} /> Hợp đồng thuê phòng
                        </Link>
                        <Link
                          to="/my-maintenance"
                          onClick={() => setShowDropdown(false)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            padding: "9px 12px",
                            fontSize: 13,
                            fontWeight: 600,
                            color: "#334155",
                            borderRadius: 10,
                            transition: "all 0.15s ease",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = "#fff2ef";
                            e.currentTarget.style.color = "#ff5a3c";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = "transparent";
                            e.currentTarget.style.color = "#334155";
                          }}
                        >
                          <Wrench size={16} /> Yêu cầu bảo trì
                        </Link>
                      </>
                    )}

                    {user.role === "landlord" && (
                      <>
                        <Link
                          to="/landlord/dashboard"
                          onClick={() => setShowDropdown(false)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            padding: "9px 12px",
                            fontSize: 13,
                            fontWeight: 600,
                            color: "#334155",
                            borderRadius: 10,
                            transition: "all 0.15s ease",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = "#ecfdf5";
                            e.currentTarget.style.color = "#059669";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = "transparent";
                            e.currentTarget.style.color = "#334155";
                          }}
                        >
                          <LayoutDashboard size={16} /> Tổng quan quản lý
                        </Link>
                        <Link
                          to="/landlord/rooms"
                          onClick={() => setShowDropdown(false)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            padding: "9px 12px",
                            fontSize: 13,
                            fontWeight: 600,
                            color: "#334155",
                            borderRadius: 10,
                            transition: "all 0.15s ease",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = "#ecfdf5";
                            e.currentTarget.style.color = "#059669";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = "transparent";
                            e.currentTarget.style.color = "#334155";
                          }}
                        >
                          <Building2 size={16} /> Danh sách phòng trọ
                        </Link>
                      </>
                    )}

                    {user.role === "admin" && (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setShowDropdown(false)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          padding: "9px 12px",
                          fontSize: 13,
                          fontWeight: 600,
                          color: "#334155",
                          borderRadius: 10,
                          transition: "all 0.15s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#f5f3ff";
                          e.currentTarget.style.color = "#8b5cf6";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "transparent";
                          e.currentTarget.style.color = "#334155";
                        }}
                      >
                        <Shield size={16} /> Quản trị viên hệ thống
                      </Link>
                    )}
                  </div>

                  {/* Nút Đăng xuất */}
                  <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: 4, marginTop: 4 }}>
                    <button
                      onClick={handleLogout}
                      style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "9px 12px",
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#ef4444",
                        borderRadius: 10,
                        textAlign: "left",
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        transition: "all 0.15s ease",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#fef2f2")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                      <LogOut size={16} /> Đăng xuất
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Link
                to="/login"
                style={{
                  padding: "9px 16px",
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: "#475569",
                  borderRadius: 12,
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#ff5a3c")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#475569")}
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                style={{
                  padding: "9px 20px",
                  fontSize: 13.5,
                  fontWeight: 800,
                  color: "#ffffff",
                  background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                  borderRadius: 12,
                  boxShadow: "0 6px 16px rgba(255, 90, 60, 0.3)",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-1px)";
                  e.currentTarget.style.boxShadow = "0 8px 22px rgba(255, 90, 60, 0.4)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 6px 16px rgba(255, 90, 60, 0.3)";
                }}
              >
                Đăng ký
              </Link>
            </div>
          )}

          {/* MOBILE MENU TOGGLE BUTTON */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 40,
              height: 40,
              borderRadius: 10,
              color: "#334155",
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              cursor: "pointer",
            }}
            className="mobile-toggle"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* MOBILE MENU DRAWER */}
      {mobileMenuOpen && (
        <div
          className="animate-fade-in"
          style={{
            background: "#ffffff",
            borderBottom: "1px solid #e2e8f0",
            padding: "16px 20px 24px",
            boxShadow: "0 20px 30px rgba(0,0,0,0.06)",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: 14.5,
                fontWeight: 700,
                color: isActive("/") ? "#ff5a3c" : "#0f172a",
                padding: "8px 12px",
                borderRadius: 10,
                background: isActive("/") ? "#fff2ef" : "transparent",
              }}
            >
              <Home size={18} /> Trang chủ
            </Link>

            <Link
              to="/rooms"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: 14.5,
                fontWeight: 700,
                color: isActive("/rooms") ? "#ff5a3c" : "#0f172a",
                padding: "8px 12px",
                borderRadius: 10,
                background: isActive("/rooms") ? "#fff2ef" : "transparent",
              }}
            >
              <Building2 size={18} /> Tìm phòng trọ
            </Link>

            {user?.role === "tenant" && (
              <>
                <Link
                  to="/my-bookings"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: 14.5,
                    fontWeight: 700,
                    color: isActive("/my-bookings") ? "#ff5a3c" : "#0f172a",
                    padding: "8px 12px",
                    borderRadius: 10,
                    background: isActive("/my-bookings") ? "#fff2ef" : "transparent",
                  }}
                >
                  <Calendar size={18} /> Lịch hẹn xem phòng
                </Link>
                <Link
                  to="/my-contracts"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: 14.5,
                    fontWeight: 700,
                    color: isActive("/my-contracts") ? "#ff5a3c" : "#0f172a",
                    padding: "8px 12px",
                    borderRadius: 10,
                    background: isActive("/my-contracts") ? "#fff2ef" : "transparent",
                  }}
                >
                  <FileText size={18} /> Hợp đồng thuê phòng
                </Link>
                <Link
                  to="/my-maintenance"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: 14.5,
                    fontWeight: 700,
                    color: isActive("/my-maintenance") ? "#ff5a3c" : "#0f172a",
                    padding: "8px 12px",
                    borderRadius: 10,
                    background: isActive("/my-maintenance") ? "#fff2ef" : "transparent",
                  }}
                >
                  <Wrench size={18} /> Yêu cầu bảo trì
                </Link>
              </>
            )}

            {user?.role === "landlord" && (
              <>
                <Link
                  to="/landlord/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: 14.5,
                    fontWeight: 700,
                    color: "#059669",
                    padding: "8px 12px",
                    borderRadius: 10,
                    background: "#ecfdf5",
                  }}
                >
                  <LayoutDashboard size={18} /> Tổng quan Chủ trọ
                </Link>
                <Link
                  to="/landlord/rooms"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: 14.5,
                    fontWeight: 700,
                    color: "#059669",
                    padding: "8px 12px",
                    borderRadius: 10,
                  }}
                >
                  <Building2 size={18} /> Quản lý danh sách phòng
                </Link>
                <Link
                  to="/landlord/add-room"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: 14.5,
                    fontWeight: 800,
                    color: "#ffffff",
                    background: "linear-gradient(135deg, #059669 0%, #10b981 100%)",
                    padding: "10px 14px",
                    borderRadius: 12,
                    marginTop: 6,
                  }}
                >
                  <PlusCircle size={18} /> Đăng phòng mới ngay
                </Link>
              </>
            )}

            {user?.role === "admin" && (
              <Link
                to="/admin/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 14.5,
                  fontWeight: 700,
                  color: "#8b5cf6",
                  padding: "8px 12px",
                  borderRadius: 10,
                  background: "#f5f3ff",
                }}
              >
                <Shield size={18} /> Bảng Điều khiển Admin
              </Link>
            )}

            {!user && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12, paddingTop: 12, borderTop: "1px solid #f1f5f9" }}>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    textAlign: "center",
                    padding: "10px",
                    borderRadius: 10,
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    fontWeight: 700,
                    fontSize: 14,
                    color: "#334155",
                  }}
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    textAlign: "center",
                    padding: "10px",
                    borderRadius: 10,
                    background: "linear-gradient(135deg, #ff5a3c, #f97316)",
                    fontWeight: 700,
                    fontSize: 14,
                    color: "#ffffff",
                  }}
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Responsive Inline CSS */}
      <style>{`
        @media (min-width: 900px) {
          .desktop-nav { display: flex !important; }
          .desktop-add-btn { display: inline-flex !important; }
          .desktop-user-info { display: block !important; }
          .mobile-toggle { display: none !important; }
        }
      `}</style>
    </header>
  );
}
