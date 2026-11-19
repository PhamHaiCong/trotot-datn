import { useState } from "react";

export function useToast() {
  const [toasts, setToasts] = useState([]);

  const toast = (message, type = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  };

  return { toasts, toast };
}

const COLORS = {
  success: { bg: "#059669", icon: "✅" },
  error:   { bg: "#dc2626", icon: "⚠️" },
  info:    { bg: "#ff5a3c", icon: "ℹ️" },
  warning: { bg: "#d97706", icon: "🔔" },
};

export default function ToastContainer({ toasts }) {
  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 99999, display: "flex", flexDirection: "column", gap: 10 }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          background: COLORS[t.type]?.bg || "#0f172a",
          color: "#fff", padding: "12px 20px", borderRadius: 14,
          fontFamily: "inherit", fontWeight: 700, fontSize: 13.5,
          boxShadow: "0 8px 24px rgba(15, 23, 42, 0.25)",
          display: "flex", alignItems: "center", gap: 10,
          animation: "slideIn 0.3s ease",
          maxWidth: 360,
        }}>
          <span>{COLORS[t.type]?.icon}</span>
          <span>{t.message}</span>
        </div>
      ))}
      <style>{`@keyframes slideIn { from { opacity:0; transform:translateX(60px); } to { opacity:1; transform:translateX(0); } }`}</style>
    </div>
  );
}
