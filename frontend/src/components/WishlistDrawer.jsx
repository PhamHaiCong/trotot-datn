import React from "react";
import { useNavigate } from "react-router-dom";
import { getImgUrl, handleImgError } from "../utils/getImgUrl";
import { X, Heart, ArrowRight, Trash2 } from "lucide-react";

function formatPrice(p) {
  return p >= 1000000
    ? (p / 1000000).toFixed(1).replace(".0", "") + " triệu/tháng"
    : p.toLocaleString() + "đ/tháng";
}

export default function WishlistDrawer({ isOpen, onClose, wishlistItems = [], onRemove }) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        display: "flex",
        justifyContent: "flex-end",
        background: "rgba(15, 23, 42, 0.4)",
        backdropFilter: "blur(4px)",
      }}
      onClick={onClose}
    >
      <div
        className="animate-fade-in"
        style={{
          width: "100%",
          maxWidth: 420,
          height: "100%",
          background: "#ffffff",
          boxShadow: "-10px 0 40px rgba(0, 0, 0, 0.15)",
          display: "flex",
          flexDirection: "column",
          cursor: "default",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* DRAWER HEADER */}
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid #f1f5f9",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "#fff2ef",
                color: "#ff5a3c",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Heart size={20} fill="#ff5a3c" />
            </div>
            <div>
              <h3 style={{ fontSize: 17, fontWeight: 800, color: "#0f172a" }}>
                Phòng Yêu Thích
              </h3>
              <p style={{ fontSize: 12, color: "#64748b" }}>
                Đã lưu {wishlistItems.length} phòng trọ
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#64748b",
              background: "#f8fafc",
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* DRAWER BODY (ITEMS LIST) */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "16px 20px",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {wishlistItems.length === 0 ? (
            <div
              style={{
                margin: "auto",
                textAlign: "center",
                padding: "40px 20px",
                color: "#94a3b8",
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  background: "#f8fafc",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 16px",
                  color: "#cbd5e1",
                }}
              >
                <Heart size={32} />
              </div>
              <h4 style={{ fontSize: 16, fontWeight: 700, color: "#334155", marginBottom: 6 }}>
                Chưa có phòng yêu thích nào
              </h4>
              <p style={{ fontSize: 13, lineHeight: 1.5 }}>
                Bấm vào biểu tượng trái tim ở góc mỗi phòng để lưu lại và so sánh giá dễ dàng.
              </p>
            </div>
          ) : (
            wishlistItems.map((room) => (
              <div
                key={room.id}
                style={{
                  display: "flex",
                  gap: 14,
                  padding: 12,
                  borderRadius: 16,
                  border: "1px solid #f1f5f9",
                  background: "#ffffff",
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.03)",
                  transition: "all 0.2s ease",
                  position: "relative",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#fed7aa";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#f1f5f9";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                {/* ẢNH THUMBNAIL */}
                <div
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 12,
                    overflow: "hidden",
                    flexShrink: 0,
                    background: "#f1f5f9",
                    cursor: "pointer",
                  }}
                  onClick={() => {
                    navigate(`/rooms/${room.id}`);
                    onClose();
                  }}
                >
                  {room.images && room.images.length > 0 ? (
                    <img
                      src={getImgUrl(room.images[0])}
                      alt={room.title}
                      referrerPolicy="no-referrer"
                      onError={handleImgError}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 24,
                      }}
                    >
                      🏠
                    </div>
                  )}
                </div>

                {/* THÔNG TIN */}
                <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <h4
                      onClick={() => {
                        navigate(`/rooms/${room.id}`);
                        onClose();
                      }}
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#0f172a",
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        marginBottom: 4,
                      }}
                      title={room.title}
                    >
                      {room.title}
                    </h4>
                    <p style={{ fontSize: 12, color: "#64748b", margin: 0 }}>
                      📍 {room.district}, {room.province}
                    </p>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: 800, color: "#ff5a3c" }}>
                      {formatPrice(room.price)}
                    </span>
                    <button
                      onClick={() => onRemove && onRemove(room.id)}
                      title="Xóa khỏi yêu thích"
                      style={{
                        color: "#94a3b8",
                        padding: 4,
                        borderRadius: 6,
                        transition: "color 0.2s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = "#ef4444")}
                      onMouseLeave={(e) => (e.currentTarget.style.color = "#94a3b8")}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* DRAWER FOOTER */}
        {wishlistItems.length > 0 && (
          <div style={{ padding: "16px 24px", borderTop: "1px solid #f1f5f9" }}>
            <button
              onClick={() => {
                onClose();
                const first = wishlistItems[0];
                if (first) navigate(`/rooms/${first.id}`);
              }}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: 14,
                background: "linear-gradient(135deg, #ff5a3c, #f97316)",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                boxShadow: "0 6px 18px rgba(255, 90, 60, 0.3)",
              }}
            >
              Xem phòng đầu tiên <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

