import React from "react";
import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, CheckCircle2, ShieldCheck, HelpCircle, FileText } from "lucide-react";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer
      style={{
        background: "#0b1329",
        color: "#94a3b8",
        paddingTop: 64,
        paddingBottom: 32,
        marginTop: 0,
        borderTop: "1px solid #1e293b",
      }}
    >
      <div className="container-custom">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 40,
            marginBottom: 48,
          }}
        >
          {/* CỘT 1: THƯƠNG HIỆU & LIÊN HỆ */}
          <div>
            <div style={{ marginBottom: 16 }}>
              <Logo light={true} size="md" />
            </div>

            <p style={{ fontSize: 13, lineHeight: 1.7, marginBottom: 20, color: "#94a3b8" }}>
              Nền tảng công nghệ thông minh hỗ trợ tìm kiếm, đặt lịch hẹn xem phòng và ký kết hợp đồng thuê trọ trực tuyến minh bạch, an toàn hàng đầu tại Việt Nam.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(255, 90, 60, 0.12)", color: "#ff5a3c", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Phone size={14} />
                </div>
                <span>Hotline: <strong style={{ color: "#ffffff" }}>0901.234.567</strong> (8:00 - 21:00)</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(255, 90, 60, 0.12)", color: "#ff5a3c", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Mail size={14} />
                </div>
                <span>Hỗ trợ: <strong style={{ color: "#ffffff" }}>support@trotot.vn</strong></span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(255, 90, 60, 0.12)", color: "#ff5a3c", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <MapPin size={14} />
                </div>
                <span>Văn phòng: Hà Nội, TP. Hồ Chí Minh & Đà Nẵng</span>
              </div>
            </div>
          </div>

          {/* CỘT 2: KHU VỰC THUÊ PHỔ BIẾN */}
          <div>
            <h4 style={{ color: "#ffffff", fontSize: 15, fontWeight: 800, marginBottom: 18, letterSpacing: "-0.01em" }}>
              Khu Vực Phổ Biến
            </h4>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10, fontSize: 13, padding: 0, margin: 0 }}>
              <li>
                <Link to="/" style={{ color: "#94a3b8", textDecoration: "none", transition: "color 0.2s" }} onMouseEnter={(e) => e.target.style.color = "#ff5a3c"} onMouseLeave={(e) => e.target.style.color = "#94a3b8"}>
                  Phòng trọ Cầu Giấy, Hà Nội
                </Link>
              </li>
              <li>
                <Link to="/" style={{ color: "#94a3b8", textDecoration: "none", transition: "color 0.2s" }} onMouseEnter={(e) => e.target.style.color = "#ff5a3c"} onMouseLeave={(e) => e.target.style.color = "#94a3b8"}>
                  Phòng trọ Bình Thạnh, TP.HCM
                </Link>
              </li>
              <li>
                <Link to="/" style={{ color: "#94a3b8", textDecoration: "none", transition: "color 0.2s" }} onMouseEnter={(e) => e.target.style.color = "#ff5a3c"} onMouseLeave={(e) => e.target.style.color = "#94a3b8"}>
                  Studio full nội thất Quận 10
                </Link>
              </li>
              <li>
                <Link to="/" style={{ color: "#94a3b8", textDecoration: "none", transition: "color 0.2s" }} onMouseEnter={(e) => e.target.style.color = "#ff5a3c"} onMouseLeave={(e) => e.target.style.color = "#94a3b8"}>
                  Chung cư mini Đống Đa & Thanh Xuân
                </Link>
              </li>
              <li>
                <Link to="/" style={{ color: "#94a3b8", textDecoration: "none", transition: "color 0.2s" }} onMouseEnter={(e) => e.target.style.color = "#ff5a3c"} onMouseLeave={(e) => e.target.style.color = "#94a3b8"}>
                  Căn hộ dịch vụ Hải Châu & Sơn Trà, Đà Nẵng
                </Link>
              </li>
            </ul>
          </div>

          {/* CỘT 3: TIÊU CHUẨN MINH BẠCH */}
          <div>
            <h4 style={{ color: "#ffffff", fontSize: 15, fontWeight: 800, marginBottom: 18, letterSpacing: "-0.01em" }}>
              Cam Kết & Tiêu Chuẩn
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, fontSize: 13 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <CheckCircle2 size={16} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>100% tin đăng được xác thực hình ảnh, vị trí và giá thực tế.</span>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <ShieldCheck size={16} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>Hợp đồng điện tử minh bạch quyền lợi khách thuê và chủ nhà.</span>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <HelpCircle size={16} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>Trợ lý AI tư vấn và giải đáp thủ tục thuê phòng 24/7 tức thì.</span>
              </div>
            </div>
          </div>

          {/* CỘT 4: CHÍNH SÁCH & ĐIỀU KHOẢN */}
          <div>
            <h4 style={{ color: "#ffffff", fontSize: 15, fontWeight: 800, marginBottom: 18, letterSpacing: "-0.01em" }}>
              Chính Sách & Hỗ Trợ
            </h4>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10, fontSize: 13, padding: 0, margin: 0 }}>
              <li>
                <span style={{ color: "#cbd5e1", display: "flex", alignItems: "center", gap: 6 }}>
                  <FileText size={14} color="#ff5a3c" /> Quy chế hoạt động sàn giao dịch
                </span>
              </li>
              <li>
                <span style={{ color: "#cbd5e1", display: "flex", alignItems: "center", gap: 6 }}>
                  <FileText size={14} color="#ff5a3c" /> Chính sách bảo mật thông tin
                </span>
              </li>
              <li>
                <span style={{ color: "#cbd5e1", display: "flex", alignItems: "center", gap: 6 }}>
                  <FileText size={14} color="#ff5a3c" /> Quy trình giải quyết khiếu nại
                </span>
              </li>
              <li>
                <span style={{ color: "#cbd5e1", display: "flex", alignItems: "center", gap: 6 }}>
                  <FileText size={14} color="#ff5a3c" /> Hướng dẫn đặt lịch & ký hợp đồng
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* BẢN QUYỀN TRỌTỐT CHÍNH THỨC */}
        <div
          style={{
            borderTop: "1px solid #1e293b",
            paddingTop: 24,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            fontSize: 12,
            color: "#64748b",
          }}
        >
          <div>
            © 2026 <strong>TrọTốt</strong> (trotot.vn). Toàn bộ quyền được bảo lưu.
          </div>
          <div>
            Nền tảng công nghệ tìm kiếm & quản lý phòng trọ trực tuyến hàng đầu.
          </div>
        </div>
      </div>
    </footer>
  );
}
