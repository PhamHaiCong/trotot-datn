import { useEffect } from "react";
import { LogOut, X } from "lucide-react";

export default function LogoutModal({ isOpen, onClose, onConfirm, userName }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99998,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        background: "rgba(15, 23, 42, 0.55)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        animation: "modalFadeIn 0.2s ease-out",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="animate-scale-up"
        style={{
          width: "100%",
          maxWidth: 420,
          background: "#ffffff",
          borderRadius: 24,
          padding: "28px 24px 24px",
          boxShadow: "0 25px 60px -15px rgba(15, 23, 42, 0.25)",
          border: "1px solid #f1f5f9",
          position: "relative",
          textAlign: "center",
        }}
      >
        {/* Nút đóng góc phải */}
        <button
          type="button"
          onClick={onClose}
          style={{
            position: "absolute",
            top: 18,
            right: 18,
            width: 32,
            height: 32,
            borderRadius: "50%",
            border: "none",
            background: "#f1f5f9",
            color: "#64748b",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            transition: "all 0.15s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#e2e8f0";
            e.currentTarget.style.color = "#0f172a";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "#f1f5f9";
            e.currentTarget.style.color = "#64748b";
          }}
        >
          <X size={16} />
        </button>

        {/* Icon cảnh báo đăng xuất */}
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: 20,
            background: "#fef2f2",
            border: "1px solid #fee2e2",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ef4444",
            marginBottom: 16,
            boxShadow: "0 8px 16px -4px rgba(239, 68, 68, 0.15)",
          }}
        >
          <LogOut size={26} strokeWidth={2.2} />
        </div>

        {/* Tiêu đề & nội dung */}
        <h3
          style={{
            fontSize: "1.25rem",
            fontWeight: 800,
            color: "#0f172a",
            marginBottom: 8,
          }}
        >
          Xác nhận đăng xuất
        </h3>

        <p
          style={{
            fontSize: 14,
            color: "#64748b",
            lineHeight: 1.6,
            marginBottom: 24,
            padding: "0 8px",
          }}
        >
          Bạn có chắc chắn muốn đăng xuất khỏi tài khoản{" "}
          <strong style={{ color: "#0f172a" }}>{userName || "người dùng"}</strong>?
          Phiên làm việc hiện tại của bạn trên TrọTốt sẽ kết thúc.
        </p>

        {/* Nút hành động */}
        <div style={{ display: "flex", gap: 12 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              flex: 1,
              padding: "11px 18px",
              borderRadius: 12,
              background: "#f8fafc",
              border: "1.5px solid #e2e8f0",
              color: "#475569",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#f1f5f9";
              e.currentTarget.style.borderColor = "#cbd5e1";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "#f8fafc";
              e.currentTarget.style.borderColor = "#e2e8f0";
            }}
          >
            Hủy bỏ
          </button>

          <button
            type="button"
            onClick={onConfirm}
            style={{
              flex: 1.1,
              padding: "11px 18px",
              borderRadius: 12,
              border: "none",
              background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
              color: "#ffffff",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              boxShadow: "0 4px 14px rgba(239, 68, 68, 0.3)",
              transition: "all 0.15s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow = "0 6px 18px rgba(239, 68, 68, 0.4)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 14px rgba(239, 68, 68, 0.3)";
            }}
          >
            <LogOut size={16} /> Đăng xuất
          </button>
        </div>
      </div>

      <style>{`
        @keyframes modalFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

