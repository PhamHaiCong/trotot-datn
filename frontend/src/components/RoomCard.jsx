import React from "react";
import { useNavigate } from "react-router-dom";
import { getImgUrl, handleImgError } from "../utils/getImgUrl";
import {
  MapPin,
  Star,
  Maximize2,
  Heart,
  ArrowRight
} from "lucide-react";

function formatPrice(p) {
  return p >= 1000000
    ? (p / 1000000).toFixed(1).replace(".0", "") + " triệu/tháng"
    : p.toLocaleString() + "đ/tháng";
}

export default function RoomCard({ room, viewMode, isWishlisted, onWishlistToggle }) {
  const navigate = useNavigate();

  const isAvailable = room.status === "Còn trống";

  return (
    <div
      onClick={() => navigate(`/rooms/${room.id}`)}
      style={{
        background: "#ffffff",
        borderRadius: 20,
        overflow: "hidden",
        border: "1px solid #e2e8f0",
        boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
        transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
        cursor: "pointer",
        display: viewMode === "list" ? "flex" : "flex",
        flexDirection: viewMode === "list" ? "row" : "column",
        position: "relative",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-4px)";
        e.currentTarget.style.boxShadow = "0 18px 36px -6px rgba(15, 23, 42, 0.1)";
        e.currentTarget.style.borderColor = "#fed7aa";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 4px 16px rgba(15, 23, 42, 0.04)";
        e.currentTarget.style.borderColor = "#e2e8f0";
      }}
    >
      {/* ẢNH PHÒNG */}
      <div
        style={{
          width: viewMode === "list" ? 240 : "100%",
          height: viewMode === "list" ? "auto" : 200,
          minHeight: viewMode === "list" ? 180 : "auto",
          position: "relative",
          flexShrink: 0,
          background: "#f1f5f9",
          overflow: "hidden",
        }}
      >
        {room.images && room.images.length > 0 ? (
          <img
            loading="lazy"
            decoding="async"
            src={getImgUrl(room.images[0])}
            alt={room.title}
            referrerPolicy="no-referrer"
            onError={handleImgError}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transition: "transform 0.4s ease",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.06)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 48,
              background: "linear-gradient(135deg, #f8fafc, #e2e8f0)",
            }}
          >
            🏠
          </div>
        )}

        {/* BADGE TRẠNG THÁI */}
        <div
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            display: "flex",
            gap: 6,
          }}
        >
          <span
            style={{
              padding: "4px 10px",
              borderRadius: 20,
              fontSize: 11,
              fontWeight: 800,
              background: isAvailable ? "#10b981" : room.status === "Bảo trì" ? "#f59e0b" : "#64748b",
              color: "#ffffff",
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
              letterSpacing: "0.02em",
            }}
          >
            {room.status}
          </span>
          <span
            style={{
              padding: "4px 10px",
              borderRadius: 20,
              fontSize: 11,
              fontWeight: 700,
              background: "rgba(15, 23, 42, 0.75)",
              color: "#ffffff",
              backdropFilter: "blur(6px)",
            }}
          >
            {room.type}
          </span>
        </div>

        {/* NÚT THẢ TIM (YÊU THÍCH) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onWishlistToggle(room.id);
          }}
          title={isWishlisted ? "Bỏ lưu phòng" : "Lưu vào yêu thích"}
          style={{
            position: "absolute",
            top: 12,
            right: 12,
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(8px)",
            border: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: isWishlisted ? "#ff5a3c" : "#64748b",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.15)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          <Heart size={18} fill={isWishlisted ? "#ff5a3c" : "none"} strokeWidth={isWishlisted ? 0 : 2} />
        </button>
      </div>

      {/* NỘI DUNG CHI TIẾT */}
      <div
        style={{
          padding: "18px 20px 20px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flex: 1,
        }}
      >
        <div>
          {/* ĐỊA CHỈ */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              color: "#64748b",
              fontSize: 12,
              fontWeight: 600,
              marginBottom: 6,
            }}
          >
            <MapPin size={14} color="#ff5a3c" />
            <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {room.district}, {room.province}
            </span>
          </div>

          {/* TIÊU ĐỀ */}
          <h3
            style={{
              fontSize: 15,
              fontWeight: 800,
              color: "#0f172a",
              lineHeight: 1.4,
              marginBottom: 10,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
            title={room.title}
          >
            {room.title}
          </h3>

          {/* DIỆN TÍCH & ĐÁNH GIÁ */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 14,
              fontSize: 12,
              color: "#64748b",
              fontWeight: 600,
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <Maximize2 size={13} color="#94a3b8" /> {room.area} m²
            </span>
            <span>•</span>
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <Star size={13} fill="#f59e0b" color="#f59e0b" />
              <strong style={{ color: "#0f172a" }}>{room.rating || 5.0}</strong>
              <span style={{ color: "#94a3b8" }}>({room.reviewCount || 1})</span>
            </span>
          </div>

          {/* TIỆN ÍCH CHÍNH */}
          {room.amenities && room.amenities.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
              {room.amenities.slice(0, 3).map((a) => (
                <span
                  key={a}
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    color: "#475569",
                    padding: "3px 8px",
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                >
                  {a}
                </span>
              ))}
              {room.amenities.length > 3 && (
                <span
                  style={{
                    color: "#94a3b8",
                    fontSize: 11,
                    fontWeight: 600,
                    alignSelf: "center",
                  }}
                >
                  +{room.amenities.length - 3}
                </span>
              )}
            </div>
          )}
        </div>

        {/* GIÁ TIỀN & NÚT CHI TIẾT */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 14,
            borderTop: "1px solid #f1f5f9",
          }}
        >
          <div>
            <span style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", display: "block" }}>
              Giá thuê
            </span>
            <span style={{ fontSize: 16, fontWeight: 800, color: "#ff5a3c" }}>
              {formatPrice(room.price)}
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/rooms/${room.id}`);
            }}
            style={{
              padding: "8px 16px",
              borderRadius: 10,
              background: "#fff2ef",
              color: "#ff5a3c",
              fontSize: 12,
              fontWeight: 800,
              display: "flex",
              alignItems: "center",
              gap: 4,
              border: "1px solid #ffdcd6",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#ff5a3c";
              e.currentTarget.style.color = "#ffffff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "#fff2ef";
              e.currentTarget.style.color = "#ff5a3c";
            }}
          >
            Chi tiết <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
