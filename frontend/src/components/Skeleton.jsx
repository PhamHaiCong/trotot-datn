import React from "react";

const pulse = `
  @keyframes skeleton-shimmer {
    0% { background-position: -400px 0; }
    100% { background-position: calc(400px + 100%) 0; }
  }
`;

export function SkeletonBox({ width = "100%", height = 16, borderRadius = 8, style = {} }) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius,
        background: "linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)",
        backgroundSize: "400px 100%",
        animation: "skeleton-shimmer 1.4s ease-in-out infinite",
        ...style,
      }}
    />
  );
}

export function SkeletonCard() {
  return (
    <>
      <style>{pulse}</style>
      <div
        style={{
          background: "#ffffff",
          borderRadius: 20,
          overflow: "hidden",
          border: "1px solid #e2e8f0",
          boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
        }}
      >
        <SkeletonBox height={200} borderRadius={0} />
        <div style={{ padding: "18px 20px" }}>
          <SkeletonBox height={14} width="40%" style={{ marginBottom: 10 }} />
          <SkeletonBox height={18} width="85%" style={{ marginBottom: 12 }} />
          <SkeletonBox height={14} width="60%" style={{ marginBottom: 16 }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, borderTop: "1px solid #f1f5f9" }}>
            <SkeletonBox height={20} width="35%" />
            <SkeletonBox height={32} width="30%" borderRadius={10} />
          </div>
        </div>
      </div>
    </>
  );
}

export function SkeletonRow({ cols = 5 }) {
  return (
    <>
      <style>{pulse}</style>
      <tr>
        {Array.from({ length: cols }).map((_, i) => (
          <td key={i} style={{ padding: "14px 16px" }}>
            <SkeletonBox height={14} width={i === 0 ? "80%" : "60%"} />
            {i === 0 && <SkeletonBox height={11} width="50%" style={{ marginTop: 6 }} />}
          </td>
        ))}
      </tr>
    </>
  );
}

export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 8, padding: "24px 0 8px" }}>
      <button
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        style={{
          padding: "8px 16px",
          borderRadius: 10,
          border: "1.5px solid #e2e8f0",
          background: page === 1 ? "#f8fafc" : "#ffffff",
          color: page === 1 ? "#cbd5e1" : "#475569",
          fontWeight: 700,
          fontSize: 13,
          cursor: page === 1 ? "not-allowed" : "pointer",
        }}
      >
        ← Trước
      </button>

      {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            border: p === page ? "none" : "1.5px solid #e2e8f0",
            background: p === page ? "linear-gradient(135deg, #ff5a3c, #f97316)" : "#ffffff",
            color: p === page ? "#ffffff" : "#475569",
            fontWeight: 800,
            fontSize: 13,
            cursor: "pointer",
            boxShadow: p === page ? "0 4px 12px rgba(255, 90, 60, 0.3)" : "none",
          }}
        >
          {p}
        </button>
      ))}

      <button
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        style={{
          padding: "8px 16px",
          borderRadius: 10,
          border: "1.5px solid #e2e8f0",
          background: page === totalPages ? "#f8fafc" : "#ffffff",
          color: page === totalPages ? "#cbd5e1" : "#475569",
          fontWeight: 700,
          fontSize: 13,
          cursor: page === totalPages ? "not-allowed" : "pointer",
        }}
      >
        Sau →
      </button>
    </div>
  );
}

export default SkeletonBox;
