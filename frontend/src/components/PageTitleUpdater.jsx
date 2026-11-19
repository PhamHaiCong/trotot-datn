import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function PageTitleUpdater() {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;

    if (path === "/" || path === "/rooms") {
      document.title = "Trang chủ | TrọTốt";
    } else if (path === "/login") {
      document.title = "Đăng nhập | TrọTốt";
    } else if (path === "/register") {
      document.title = "Đăng ký tài khoản | TrọTốt";
    } else if (path === "/forgot-password") {
      document.title = "Quên mật khẩu | TrọTốt";
    } else if (path === "/messages") {
      document.title = "Tin nhắn | TrọTốt";
    } else if (path === "/my-bookings") {
      document.title = "Lịch hẹn thuê phòng | TrọTốt";
    } else if (path === "/my-contracts") {
      document.title = "Hợp đồng của tôi | TrọTốt";
    } else if (path === "/my-maintenance") {
      document.title = "Yêu cầu bảo trì | TrọTốt";
    } else if (path === "/profile") {
      document.title = "Thông tin cá nhân | TrọTốt";
    } else if (path === "/admin/dashboard") {
      document.title = "Dashboard Quản trị | TrọTốt";
    } else if (path === "/landlord/dashboard") {
      document.title = "Dashboard Chủ trọ | TrọTốt";
    } else if (path === "/landlord/rooms") {
      document.title = "Quản lý phòng trọ | TrọTốt";
    } else if (path === "/landlord/add-room") {
      document.title = "Đăng tin cho thuê phòng | TrọTốt";
    } else if (path === "/landlord/maintenance") {
      document.title = "Yêu cầu bảo trì | TrọTốt";
    } else if (path === "/landlord/contracts") {
      document.title = "Quản lý hợp đồng | TrọTốt";
    } else if (path.startsWith("/rooms/")) {
      document.title = "Chi tiết phòng trọ | TrọTốt";
    } else {
      document.title = "TrọTốt - Thuê trọ & Căn hộ trực tuyến";
    }
  }, [location.pathname]);

  return null;
}

