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

export function SkeletonListCard({ count = 3 }) {
  return (
    <>
      <style>{pulse}</style>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            style={{
              background: "#ffffff",
              borderRadius: 20,
              padding: 22,
              border: "1px solid #e2e8f0",
              display: "flex",
              gap: 18,
              alignItems: "center",
            }}
          >
            <SkeletonBox width={96} height={82} borderRadius={14} style={{ flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <SkeletonBox height={18} width="55%" style={{ marginBottom: 10 }} />
              <SkeletonBox height={13} width="78%" style={{ marginBottom: 10 }} />
              <div style={{ display: "flex", gap: 10 }}>
                <SkeletonBox height={24} width={96} borderRadius={12} />
                <SkeletonBox height={24} width={110} borderRadius={12} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function SkeletonRoomDetail() {
  return (
    <>
      <style>{pulse}</style>
      <div className="container-custom" style={{ maxWidth: 1180, padding: "32px 20px 60px" }}>
        <SkeletonBox height={14} width={280} style={{ marginBottom: 20 }} />
        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          <SkeletonBox height={26} width={90} borderRadius={20} />
          <SkeletonBox height={26} width={100} borderRadius={20} />
        </div>
        <SkeletonBox height={34} width="65%" style={{ marginBottom: 12 }} />
        <SkeletonBox height={16} width="45%" style={{ marginBottom: 28 }} />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 380px",
            gap: 36,
            alignItems: "flex-start",
          }}
          className="room-detail-grid"
        >
          <div>
            <SkeletonBox height={420} borderRadius={24} style={{ marginBottom: 24 }} />
            <div style={{ background: "#fff", borderRadius: 24, padding: 24, border: "1px solid #e2e8f0", marginBottom: 24, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
              {[1, 2, 3, 4].map((i) => (
                <div key={i}>
                  <SkeletonBox height={12} width="60%" style={{ marginBottom: 8 }} />
                  <SkeletonBox height={18} width="80%" />
                </div>
              ))}
            </div>
            <div style={{ background: "#fff", borderRadius: 24, padding: 28, border: "1px solid #e2e8f0" }}>
              <SkeletonBox height={20} width={180} style={{ marginBottom: 14 }} />
              <SkeletonBox height={14} width="100%" style={{ marginBottom: 8 }} />
              <SkeletonBox height={14} width="92%" style={{ marginBottom: 8 }} />
              <SkeletonBox height={14} width="76%" />
            </div>
          </div>

          <div style={{ background: "#fff", borderRadius: 24, padding: 28, border: "1px solid #e2e8f0" }}>
            <SkeletonBox height={14} width={120} style={{ marginBottom: 10 }} />
            <SkeletonBox height={36} width="70%" style={{ marginBottom: 24 }} />
            <SkeletonBox height={48} borderRadius={14} style={{ marginBottom: 12 }} />
            <SkeletonBox height={44} borderRadius={14} style={{ marginBottom: 12 }} />
            <SkeletonBox height={44} borderRadius={14} />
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

  const handleSelect = (e, targetPage) => {
    if (e?.currentTarget) e.currentTarget.blur();
    onChange(targetPage);
    // Đưa vùng cuộn bảng/trang lên đầu trang khi chuyển trang trên các màn hình quản lý
    requestAnimationFrame(() => {
      document.querySelectorAll("main").forEach((el) => {
        if (el && el.scrollTop > 0) el.scrollTop = 0;
      });
    });
  };

  const getPages = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = [1];
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    if (start > 2) pages.push("...");
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages - 1) pages.push("...");
    pages.push(totalPages);
    return pages;
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 8, padding: "24px 0 8px", flexWrap: "wrap" }}>
      <button
        type="button"
        onClick={(e) => handleSelect(e, page - 1)}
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

      {getPages().map((p, idx) =>
        p === "..." ? (
          <span key={`dots-${idx}`} style={{ padding: "0 6px", color: "#94a3b8", fontWeight: 700 }}>
            ...
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={(e) => handleSelect(e, p)}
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
        )
      )}

      <button
        type="button"
        onClick={(e) => handleSelect(e, page + 1)}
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
