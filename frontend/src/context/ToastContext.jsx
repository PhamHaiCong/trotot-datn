import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from "lucide-react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "success", duration = 3500) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const getToastConfig = (type) => {
    switch (type) {
      case "error":
        return {
          bg: "#ffffff",
          border: "#fecaca",
          accent: "#ef4444",
          iconColor: "#ef4444",
          textColor: "#991b1b",
          icon: AlertCircle,
          shadow: "0 10px 30px -5px rgba(239, 68, 68, 0.2)",
        };
      case "warning":
        return {
          bg: "#ffffff",
          border: "#fef08a",
          accent: "#f59e0b",
          iconColor: "#f59e0b",
          textColor: "#92400e",
          icon: AlertTriangle,
          shadow: "0 10px 30px -5px rgba(245, 158, 11, 0.2)",
        };
      case "info":
        return {
          bg: "#ffffff",
          border: "#bae6fd",
          accent: "#0284c7",
          iconColor: "#0284c7",
          textColor: "#0369a1",
          icon: Info,
          shadow: "0 10px 30px -5px rgba(2, 132, 199, 0.2)",
        };
      default: // success
        return {
          bg: "#ffffff",
          border: "#a7f3d0",
          accent: "#10b981",
          iconColor: "#10b981",
          textColor: "#065f46",
          icon: CheckCircle2,
          shadow: "0 10px 30px -5px rgba(16, 185, 129, 0.2)",
        };
    }
  };

  return (
    <ToastContext.Provider value={{ showToast, removeToast }}>
      {children}

      {/* Global Toast Container */}
      <div
        style={{
          position: "fixed",
          top: 76,
          right: 16,
          zIndex: 100001,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          pointerEvents: "none",
          maxWidth: "min(380px, calc(100vw - 32px))",
          width: "calc(100vw - 32px)",
        }}
      >
        {toasts.map((t) => {
          const cfg = getToastConfig(t.type);
          const IconComp = cfg.icon;

          return (
            <div
              key={t.id}
              className="animate-slide-in-right"
              style={{
                pointerEvents: "auto",
                background: cfg.bg,
                border: `1px solid ${cfg.border}`,
                borderLeft: `5px solid ${cfg.accent}`,
                borderRadius: 14,
                padding: "14px 16px",
                display: "flex",
                alignItems: "center",
                gap: 12,
                boxShadow: cfg.shadow,
                animation: "toastSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: `${cfg.accent}15`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <IconComp size={18} color={cfg.iconColor} />
              </div>

              <div style={{ flex: 1, fontSize: 13, fontWeight: 600, color: "#1e293b", lineHeight: 1.5 }}>
                {t.message}
              </div>

              <button
                type="button"
                onClick={() => removeToast(t.id)}
                style={{
                  background: "transparent",
                  border: "none",
                  padding: 4,
                  borderRadius: 6,
                  color: "#94a3b8",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "color 0.15s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#475569")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#94a3b8")}
              >
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes toastSlideIn {
          from {
            opacity: 0;
            transform: translateX(50px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }
      `}</style>
    </ToastContext.Provider>
  );
}

export function useGlobalToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    // Fallback an toàn nếu chưa mount Provider
    return {
      showToast: (msg) => console.log("[Toast]", msg),
      removeToast: () => {},
    };
  }
  return ctx;
}

