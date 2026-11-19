import React from "react";
import { PROVINCES_FILTER, DISTRICTS_BY_PROVINCE, ROOM_TYPES_FILTER } from "../constants";
import { Filter, RotateCcw, Search, MapPin, Home, DollarSign } from "lucide-react";

const PROVINCES = PROVINCES_FILTER;
const TYPES = ROOM_TYPES_FILTER;

export default function FilterSidebar({
  search,
  setSearch,
  province,
  setProvince,
  district,
  setDistrict,
  type,
  setType,
  maxPrice,
  setMaxPrice,
  onReset,
}) {
  return (
    <div
      style={{
        background: "#ffffff",
        borderRadius: 20,
        border: "1px solid #e2e8f0",
        boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        maxHeight: "100%",
        overflow: "hidden",
      }}
    >
      {/* HEADER BỘ LỌC CỐ ĐỊNH Ở ĐỈNH */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "20px 20px 14px",
          borderBottom: "1px solid #f1f5f9",
          flexShrink: 0,
          background: "#ffffff",
          zIndex: 2,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: "#fff2ef",
              color: "#ff5a3c",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Filter size={16} />
          </div>
          <h3 style={{ margin: 0, fontWeight: 800, fontSize: 16, color: "#0f172a" }}>
            Bộ Lọc Tìm Kiếm
          </h3>
        </div>

        <button
          onClick={onReset}
          title="Xóa toàn bộ bộ lọc"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            fontSize: 12,
            color: "#ff5a3c",
            fontWeight: 700,
            padding: "4px 8px",
            borderRadius: 6,
            transition: "background 0.2s",
            background: "transparent",
            border: "none",
            cursor: "pointer",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "#fff2ef")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
        >
          <RotateCcw size={13} /> Đặt lại
        </button>
      </div>

      {/* NỘI DUNG BỘ LỌC CUỘN ĐỘC LẬP */}
      <div
        className="filter-scroll-body"
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "18px 20px 24px",
          overscrollBehavior: "contain",
        }}
      >
        {/* 1. TÌM THEO TÊN / ĐỊA CHỈ */}
        <div style={{ marginBottom: 22 }}>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 11,
              fontWeight: 800,
              color: "#64748b",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginBottom: 8,
            }}
          >
            <Search size={13} color="#94a3b8" /> Từ khóa
          </label>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nhập tên đường, địa chỉ..."
            style={{
              width: "100%",
              padding: "9px 12px",
              borderRadius: 10,
              border: "1.5px solid #e2e8f0",
              fontSize: 13,
              color: "#0f172a",
              fontWeight: 600,
              background: "#f8fafc",
              transition: "border-color 0.2s",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#ff5a3c")}
            onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
          />
        </div>

        {/* 2. THÀNH PHỐ */}
        <div style={{ marginBottom: 22 }}>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 11,
              fontWeight: 800,
              color: "#64748b",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginBottom: 10,
            }}
          >
            <MapPin size={13} color="#94a3b8" /> Thành phố
          </label>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {PROVINCES.map((p) => {
              const isSelected = province === p;
              return (
                <div
                  key={p}
                  onClick={() => {
                    setProvince(p);
                    setDistrict("Tất cả");
                  }}
                  style={{
                    padding: "7px 12px",
                    borderRadius: 10,
                    cursor: "pointer",
                    fontSize: 13,
                    fontWeight: isSelected ? 800 : 600,
                    background: isSelected ? "#fff2ef" : "transparent",
                    color: isSelected ? "#ff5a3c" : "#334155",
                    border: isSelected ? "1px solid #ffdcd6" : "1px solid transparent",
                    transition: "all 0.15s ease",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) e.currentTarget.style.background = "#f8fafc";
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) e.currentTarget.style.background = "transparent";
                  }}
                >
                  <span>{p}</span>
                  {isSelected && <span style={{ fontSize: 10 }}>●</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. PHƯỜNG / KHU VỰC (ĐỊA CHỈ MỚI) */}
        {province !== "Tất cả" && (
          <div style={{ marginBottom: 22 }}>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 11,
                fontWeight: 800,
                color: "#64748b",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: 10,
              }}
            >
              Phường / Xã
            </label>
            <div
              style={{
                maxHeight: 180,
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: 4,
                paddingRight: 4,
              }}
            >
              {["Tất cả", ...(DISTRICTS_BY_PROVINCE[province] || [])].map((d) => {
                const isSelected = district === d;
                return (
                  <div
                    key={d}
                    onClick={() => setDistrict(d)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 8,
                      cursor: "pointer",
                      fontSize: 13,
                      fontWeight: isSelected ? 800 : 600,
                      background: isSelected ? "#fff2ef" : "transparent",
                      color: isSelected ? "#ff5a3c" : "#475569",
                      transition: "all 0.15s ease",
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.background = "#f8fafc";
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.background = "transparent";
                    }}
                  >
                    {d}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. LOẠI HÌNH PHÒNG */}
        <div style={{ marginBottom: 22 }}>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 11,
              fontWeight: 800,
              color: "#64748b",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginBottom: 10,
            }}
          >
            <Home size={13} color="#94a3b8" /> Loại phòng
          </label>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {TYPES.map((t) => {
              const isSelected = type === t;
              return (
                <div
                  key={t}
                  onClick={() => setType(t)}
                  style={{
                    padding: "7px 12px",
                    borderRadius: 10,
                    cursor: "pointer",
                    fontSize: 13,
                    fontWeight: isSelected ? 800 : 600,
                    background: isSelected ? "#fff2ef" : "transparent",
                    color: isSelected ? "#ff5a3c" : "#334155",
                    border: isSelected ? "1px solid #ffdcd6" : "1px solid transparent",
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) e.currentTarget.style.background = "#f8fafc";
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) e.currentTarget.style.background = "transparent";
                  }}
                >
                  {t}
                </div>
              );
            })}
          </div>
        </div>

        {/* 5. KHOẢNG GIÁ TỐI ĐA */}
        <div>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 11,
              fontWeight: 800,
              color: "#64748b",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginBottom: 10,
            }}
          >
            <DollarSign size={13} color="#94a3b8" /> Mức giá tối đa
          </label>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <span style={{ fontSize: 12, color: "#94a3b8" }}>0đ</span>
            <span
              style={{
                fontSize: 13,
                fontWeight: 800,
                color: "#ff5a3c",
                background: "#fff2ef",
                padding: "2px 8px",
                borderRadius: 6,
              }}
            >
              {maxPrice
                ? `${(Number(maxPrice) / 1000000).toFixed(1).replace(".0", "")} triệu/tháng`
                : "Không giới hạn"}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={15000000}
            step={500000}
            value={maxPrice || 15000000}
            onChange={(e) =>
              setMaxPrice(e.target.value === "15000000" ? "" : e.target.value)
            }
            style={{
              width: "100%",
              accentColor: "#ff5a3c",
              cursor: "pointer",
            }}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 6,
              fontSize: 11,
              color: "#94a3b8",
            }}
          >
            <span>0</span>
            <span>15 triệu+</span>
          </div>
        </div>
      </div>

      {/* STYLE THANH CUỘN CHO BỘ LỌC */}
      <style>{`
        .filter-scroll-body::-webkit-scrollbar {
          width: 5px;
        }
        .filter-scroll-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .filter-scroll-body::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
        .filter-scroll-body::-webkit-scrollbar-thumb:hover {
          background: #ff5a3c;
        }
        .filter-scroll-body {
          scrollbar-width: thin;
          scrollbar-color: #cbd5e1 transparent;
        }
      `}</style>
    </div>
  );
}
