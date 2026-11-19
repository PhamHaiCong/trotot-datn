import React from "react";
import { Link } from "react-router-dom";

export default function Logo({ light = false, size = "md", to = "/", showSubtitle = true }) {
  // Kích thước icon và chữ tương ứng
  const dimensions = {
    sm: { icon: 32, font: 17, sub: 9, gap: 8 },
    md: { icon: 42, font: 21, sub: 10, gap: 10 },
    lg: { icon: 52, font: 26, sub: 11, gap: 12 },
  };

  const dim = dimensions[size] || dimensions.md;

  const content = (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: dim.gap,
        textDecoration: "none",
        userSelect: "none",
      }}
    >
      {/* ICON BIỂU TƯỢNG ĐỘC QUYỀN TRỌTỐT */}
      <div
        style={{
          width: dim.icon,
          height: dim.icon,
          borderRadius: Math.round(dim.icon * 0.32),
          background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 50%, #ea580c 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: light
            ? "0 6px 20px rgba(255, 90, 60, 0.45)"
            : "0 6px 18px rgba(255, 90, 60, 0.35)",
          flexShrink: 0,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Họa tiết ánh sáng phản chiếu */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "45%",
            background: "linear-gradient(180deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 100%)",
            borderRadius: "inherit",
          }}
        />

        {/* SVG ICON KIẾN TRÚC THÔNG MINH CÁCH ĐIỆU CHỮ T */}
        <svg
          width={Math.round(dim.icon * 0.58)}
          height={Math.round(dim.icon * 0.58)}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ position: "relative", zIndex: 2 }}
        >
          {/* Mái nhà cách điệu đa giác */}
          <path
            d="M3 10.5L12 3L21 10.5"
            stroke="#ffffff"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Cột trụ thân nhà & Chữ T trung tâm */}
          <path
            d="M6 10V19C6 19.5523 6.44772 20 7 20H17C17.5523 20 18 19.5523 18 19V10"
            stroke="rgba(255,255,255,0.7)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Cửa vòm thông minh phát sáng */}
          <path
            d="M10 20V14C10 12.8954 10.8954 12 12 12C13.1046 12 14 12.8954 14 14V20"
            fill="#ffffff"
          />
          {/* Dấu chấm bảo chứng Smart Verified */}
          <circle cx="12" cy="7.5" r="1.3" fill="#ffffff" />
        </svg>
      </div>

      {/* TYPOGRAPHY TÊN THƯƠNG HIỆU */}
      <div style={{ display: "flex", flexDirection: "column", textAlign: "left" }}>
        <div
          style={{
            fontSize: dim.font,
            fontWeight: 900,
            letterSpacing: "-0.03em",
            lineHeight: 1.1,
            color: light ? "#ffffff" : "#0f172a",
          }}
        >
          Trọ
          <span
            style={{
              background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Tốt
          </span>
        </div>

        {showSubtitle && (
          <span
            style={{
              fontSize: dim.sub,
              fontWeight: 700,
              color: light ? "rgba(255,255,255,0.6)" : "#94a3b8",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              marginTop: 1,
            }}
          >
            Smart Living
          </span>
        )}
      </div>
    </div>
  );

  if (to) {
    return <Link to={to} style={{ textDecoration: "none" }}>{content}</Link>;
  }

  return content;
}

