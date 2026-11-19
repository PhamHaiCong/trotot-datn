import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { PROVINCES_FILTER, ROOM_TYPES_FILTER } from "../constants";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import WishlistDrawer from "../components/WishlistDrawer";
import ChatBot from "../components/ChatBot";
import { SkeletonCard } from "../components/Skeleton";
import RoomCard from "../components/RoomCard";
import FilterSidebar from "../components/FilterSidebar";
import {
  Search,
  MapPin,
  Home as HomeIcon,
  DollarSign,
  Sparkles,
  Grid,
  List,
  CheckCircle2,
  ShieldCheck,
  ShieldAlert,
  Building2,
  Calendar,
  X
} from "lucide-react";

const PROVINCES = PROVINCES_FILTER;
const TYPES = ROOM_TYPES_FILTER;
const SORT_OPTIONS = [
  { label: "Mới nhất", value: "newest" },
  { label: "Giá thấp → cao", value: "price_asc" },
  { label: "Giá cao → thấp", value: "price_desc" },
];

const stats = [
  { value: "50+", label: "Phòng trọ thực tế", icon: Building2, color: "#ff5a3c" },
  { value: "20+", label: "Chủ trọ xác thực", icon: ShieldCheck, color: "#10b981" },
  { value: "100%", label: "Không phí môi giới", icon: CheckCircle2, color: "#3b82f6" },
  { value: "24/7", label: "Trợ lý AI tư vấn", icon: Sparkles, color: "#8b5cf6" },
];

const POPULAR_TAGS = [
  { label: "Tất cả thành phố", prov: "Tất cả" },
  { label: "Hà Nội", prov: "Hà Nội" },
  { label: "TP. Hồ Chí Minh", prov: "TP. Hồ Chí Minh" },
  { label: "Đà Nẵng", prov: "Đà Nẵng" },
  { label: "Phường Cầu Diễn, HN", prov: "Hà Nội", dist: "Phường Cầu Diễn" },
  { label: "Phường Bến Nghé, HCM", prov: "TP. Hồ Chí Minh", dist: "Phường Bến Nghé" },
  { label: "Phường Hải Châu 1, ĐN", prov: "Đà Nẵng", dist: "Phường Hải Châu 1" },
  { label: "Dưới 4 triệu", maxP: "4000000" },
];

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const roomsRef = useRef(null);
  const roomsColumnRef = useRef(null);
  const LIMIT = 9;

  const [search, setSearch] = useState("");
  const [province, setProvince] = useState("Tất cả");
  const [district, setDistrict] = useState("Tất cả");
  const [type, setType] = useState("Tất cả");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sort, setSort] = useState("newest");
  const [viewMode, setViewMode] = useState("grid");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [wishlistItems, setWishlistItems] = useState([]);
  const [showWishlistDrawer, setShowWishlistDrawer] = useState(false);
  const [showDenyModal, setShowDenyModal] = useState(false);

  useEffect(() => {
    fetchRooms(1);
    if (user) fetchWishlist();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    fetchRooms(1);
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, province, district, type, minPrice, maxPrice, sort]);

  const fetchRooms = async (p = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: p, limit: LIMIT });
      if (search && search.trim()) params.append("search", search.trim());
      if (province && province !== "Tất cả") params.append("province", province);
      if (district && district !== "Tất cả") params.append("district", district);
      if (type && type !== "Tất cả") params.append("type", type);
      if (minPrice) params.append("minPrice", minPrice);
      if (maxPrice) params.append("maxPrice", maxPrice);
      if (sort) params.append("sort", sort);

      const res = await api.get(`/api/rooms?${params}`);
      setRooms(res.data.rooms || []);
      setTotalPages(res.data.totalPages || 1);
      setTotal(res.data.total || 0);
      if (roomsColumnRef.current) {
        roomsColumnRef.current.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch {
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchWishlist = async () => {
    try {
      const res = await api.get("/api/wishlist");
      setWishlistItems(res.data.wishlist || []);
    } catch {}
  };

  const toggleWishlist = async (id) => {
    if (!user) return navigate("/login");
    const roomObj = rooms.find((r) => r.id === id);
    const isIn = wishlistItems.some((r) => r.id === id);
    setWishlistItems((prev) =>
      isIn ? prev.filter((r) => r.id !== id) : roomObj ? [...prev, roomObj] : prev
    );
    try {
      const res = await api.post("/api/wishlist/toggle", { roomId: id });
      setWishlistItems(res.data.wishlist || []);
    } catch {
      setWishlistItems((prev) =>
        isIn ? (roomObj ? [...prev, roomObj] : prev) : prev.filter((r) => r.id !== id)
      );
    }
  };

  const handleHeroSearch = () => {
    if (roomsRef.current) {
      const navOffset = 80;
      const elementPosition = roomsRef.current.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };

  const applyTag = (tag) => {
    if (tag.prov) setProvince(tag.prov);
    if (tag.dist) setDistrict(tag.dist);
    if (tag.type) setType(tag.type);
    if (tag.maxP) setMaxPrice(tag.maxP);
    if (tag.search) setSearch(tag.search);
    handleHeroSearch();
  };

  const handleLandlordPostClick = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.role === "landlord") {
      navigate("/landlord/add-room");
      return;
    }
    // Nếu là khách thuê hoặc vai trò khác: thông báo không được phép
    setShowDenyModal(true);
  };

  const filtered = sort === "newest" ? rooms : [...rooms].sort((a, b) => {
    if (sort === "price_asc") return a.price - b.price;
    if (sort === "price_desc") return b.price - a.price;
    return 0;
  });

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg-canvas)" }}>
      {/* 1. NAVBAR HIỆN ĐẠI (CHUNG CHO TOÀN TRANG) */}
      <Navbar
        onOpenWishlist={() => setShowWishlistDrawer(true)}
        wishlistCount={wishlistItems.length}
      />

      {/* DRAWER DANH SÁCH YÊU THÍCH */}
      <WishlistDrawer
        isOpen={showWishlistDrawer}
        onClose={() => setShowWishlistDrawer(false)}
        wishlistItems={wishlistItems}
        onRemove={toggleWishlist}
      />

      {/* 2. HERO SECTION & BỘ TÌM KIẾM ĐA NĂNG PRO MAX */}
      <section
        style={{
          position: "relative",
          background: "linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
          padding: "60px 20px 80px",
          borderBottom: "1px solid #e2e8f0",
          overflow: "hidden",
        }}
      >
        {/* Họa tiết nền mờ trang nhã */}
        <div
          style={{
            position: "absolute",
            top: "-15%",
            left: "50%",
            transform: "translateX(-50%)",
            width: "800px",
            height: "400px",
            background: "radial-gradient(circle, rgba(255,90,60,0.12) 0%, rgba(249,115,22,0.04) 50%, transparent 80%)",
            filter: "blur(60px)",
            pointerEvents: "none",
          }}
        />

        <div className="container-custom" style={{ position: "relative", zIndex: 2, textAlign: "center", maxWidth: 960 }}>
          {/* Badge nổi bật */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 16px",
              borderRadius: 30,
              background: "#fff2ef",
              border: "1px solid #ffdcd6",
              color: "#ff5a3c",
              fontSize: 13,
              fontWeight: 700,
              marginBottom: 20,
              boxShadow: "0 2px 10px rgba(255,90,60,0.08)",
            }}
          >
            <Sparkles size={16} /> <span>HỆ THỐNG PHÒNG TRỌ XÁC THỰC 100%</span>
          </div>

          {/* Tiêu đề chính ấn tượng */}
          <h1
            style={{
              fontSize: "clamp(2.4rem, 4.5vw, 3.8rem)",
              fontWeight: 800,
              color: "#0f172a",
              lineHeight: 1.15,
              letterSpacing: "-0.03em",
              marginBottom: 18,
            }}
          >
            Tìm Không Gian Sống <span className="gradient-text">Hoàn Hảo</span> Cho Bạn
          </h1>

          <p
            style={{
              fontSize: 17,
              color: "#64748b",
              maxWidth: 640,
              margin: "0 auto 36px",
              lineHeight: 1.6,
            }}
          >
            Khám phá phòng trọ, studio và chung cư mini giá tốt nhất tại Hà Nội, TP.HCM và Đà Nẵng — Trực tiếp chủ nhà, không phí môi giới.
          </p>

          {/* BỘ LỌC TÌM KIẾM TRUNG TÂM (SEARCH HUB) */}
          <div
            style={{
              background: "#ffffff",
              borderRadius: 24,
              padding: "20px 24px",
              boxShadow: "0 20px 50px -12px rgba(15, 23, 42, 0.12)",
              border: "1px solid #e2e8f0",
              textAlign: "left",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                gap: 16,
                alignItems: "center",
              }}
            >
              {/* TỪ KHÓA */}
              <div>
                <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: 6 }}>
                  <Search size={14} color="#ff5a3c" /> Từ khóa
                </label>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tên phòng, tên đường..."
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 12,
                    border: "1.5px solid #e2e8f0",
                    fontSize: 14,
                    color: "#0f172a",
                    fontWeight: 600,
                    background: "#f8fafc",
                    transition: "border-color 0.2s",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#ff5a3c")}
                  onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
                />
              </div>

              {/* THÀNH PHỐ */}
              <div>
                <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: 6 }}>
                  <MapPin size={14} color="#ff5a3c" /> Thành phố
                </label>
                <select
                  value={province}
                  onChange={(e) => {
                    setProvince(e.target.value);
                    setDistrict("Tất cả");
                  }}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 12,
                    border: "1.5px solid #e2e8f0",
                    fontSize: 14,
                    color: "#0f172a",
                    fontWeight: 600,
                    background: "#f8fafc",
                    cursor: "pointer",
                  }}
                >
                  {PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              {/* LOẠI PHÒNG */}
              <div>
                <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: 6 }}>
                  <HomeIcon size={14} color="#ff5a3c" /> Loại hình
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 12,
                    border: "1.5px solid #e2e8f0",
                    fontSize: 14,
                    color: "#0f172a",
                    fontWeight: 600,
                    background: "#f8fafc",
                    cursor: "pointer",
                  }}
                >
                  {TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* MỨC GIÁ */}
              <div>
                <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: 6 }}>
                  <DollarSign size={14} color="#ff5a3c" /> Ngân sách
                </label>
                <select
                  onChange={(e) => {
                    const v = e.target.value;
                    if (!v) {
                      setMinPrice("");
                      setMaxPrice("");
                    } else {
                      const [mn, mx] = v.split("-");
                      setMinPrice(mn);
                      setMaxPrice(mx);
                    }
                  }}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 12,
                    border: "1.5px solid #e2e8f0",
                    fontSize: 14,
                    color: "#0f172a",
                    fontWeight: 600,
                    background: "#f8fafc",
                    cursor: "pointer",
                  }}
                >
                  <option value="">Tất cả mức giá</option>
                  <option value="0-2500000">Dưới 2.5 triệu</option>
                  <option value="2500000-4500000">2.5 - 4.5 triệu</option>
                  <option value="4500000-7000000">4.5 - 7 triệu</option>
                  <option value="7000000-99999999">Trên 7 triệu</option>
                </select>
              </div>

              {/* NÚT TÌM KIẾM */}
              <div style={{ display: "flex", alignItems: "flex-end" }}>
                <button
                  onClick={handleHeroSearch}
                  style={{
                    width: "100%",
                    height: 44,
                    borderRadius: 12,
                    background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                    color: "#ffffff",
                    fontSize: 15,
                    fontWeight: 800,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    boxShadow: "0 8px 20px rgba(255, 90, 60, 0.35)",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-1px)")}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
                >
                  <Search size={18} /> Tìm phòng
                </button>
              </div>
            </div>

            {/* CÁC THẺ GỢI Ý NHANH (POPULAR TAGS) */}
            <div
              style={{
                marginTop: 18,
                paddingTop: 16,
                borderTop: "1px solid #f1f5f9",
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 8,
                fontSize: 13,
              }}
            >
              <span style={{ color: "#94a3b8", fontWeight: 700, fontSize: 12 }}>
                Gợi ý nhanh:
              </span>
              {POPULAR_TAGS.map((tag) => (
                <button
                  key={tag.label}
                  onClick={() => applyTag(tag)}
                  style={{
                    padding: "4px 12px",
                    borderRadius: 20,
                    background: "#f1f5f9",
                    color: "#475569",
                    fontSize: 12,
                    fontWeight: 600,
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#fff2ef";
                    e.currentTarget.style.color = "#ff5a3c";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "#f1f5f9";
                    e.currentTarget.style.color = "#475569";
                  }}
                >
                  {tag.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. KHỐI THỐNG KÊ ẤN TƯỢNG (STATS COUNTER) */}
      <section style={{ background: "#ffffff", borderBottom: "1px solid #e2e8f0", padding: "28px 20px" }}>
        <div className="container-custom">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 20,
            }}
          >
            {stats.map((s, idx) => {
              const IconComp = s.icon;
              return (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    padding: "12px 16px",
                    borderRadius: 16,
                    background: "#f8fafc",
                    border: "1px solid #f1f5f9",
                  }}
                >
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 12,
                      background: "#ffffff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: s.color,
                      boxShadow: "0 4px 12px rgba(0,0,0,0.04)",
                    }}
                  >
                    <IconComp size={24} />
                  </div>
                  <div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", lineHeight: 1.1 }}>
                      {s.value}
                    </div>
                    <div style={{ fontSize: 13, color: "#64748b", fontWeight: 600, marginTop: 2 }}>
                      {s.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. KHU VỰC DANH SÁCH PHÒNG TRỌ (MAIN LISTING SECTION) */}
      <section
        ref={roomsRef}
        style={{
          flex: 1,
          padding: "56px 20px 80px",
        }}
      >
        <div className="container-custom">
          {/* Header của danh sách */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 16,
              marginBottom: 32,
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 800,
                    color: "#ff5a3c",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                  }}
                >
                  Danh Sách Phòng
                </span>
                <span style={{ fontSize: 12, color: "#94a3b8" }}>•</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#64748b" }}>
                  Tìm thấy <strong style={{ color: "#0f172a" }}>{total}</strong> phòng trọ phù hợp
                </span>
              </div>
              <h2 style={{ fontSize: "clamp(1.6rem, 2.8vw, 2.2rem)", fontWeight: 800, color: "#0f172a" }}>
                Khám Phá Phòng Trọ Nổi Bật
              </h2>
            </div>

            {/* Sắp xếp và đổi chế độ xem */}
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                style={{
                  padding: "9px 16px",
                  borderRadius: 12,
                  border: "1.5px solid #e2e8f0",
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#334155",
                  background: "#ffffff",
                  cursor: "pointer",
                }}
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>

              <div
                style={{
                  display: "flex",
                  background: "#f1f5f9",
                  padding: 3,
                  borderRadius: 10,
                  border: "1px solid #e2e8f0",
                }}
              >
                <button
                  onClick={() => setViewMode("grid")}
                  title="Chế độ lưới"
                  style={{
                    padding: "6px 10px",
                    borderRadius: 8,
                    background: viewMode === "grid" ? "#ffffff" : "transparent",
                    color: viewMode === "grid" ? "#ff5a3c" : "#64748b",
                    boxShadow: viewMode === "grid" ? "0 2px 6px rgba(0,0,0,0.06)" : "none",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <Grid size={16} />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  title="Chế độ danh sách"
                  style={{
                    padding: "6px 10px",
                    borderRadius: 8,
                    background: viewMode === "list" ? "#ffffff" : "transparent",
                    color: viewMode === "list" ? "#ff5a3c" : "#64748b",
                    boxShadow: viewMode === "list" ? "0 2px 6px rgba(0,0,0,0.06)" : "none",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <List size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Bố cục 2 cột: Sidebar lọc + Grid phòng (Cuộn tách biệt) */}
          <div className="listing-grid-layout">
            {/* CỘT TRÁI: BỘ LỌC CHI TIẾT (CUỘN ĐỘC LẬP) */}
            <div className="home-filter-column">
              <FilterSidebar
                search={search}
                setSearch={setSearch}
                province={province}
                setProvince={setProvince}
                district={district}
                setDistrict={setDistrict}
                type={type}
                setType={setType}
                maxPrice={maxPrice}
                setMaxPrice={setMaxPrice}
                onReset={() => {
                  setSearch("");
                  setProvince("Tất cả");
                  setDistrict("Tất cả");
                  setType("Tất cả");
                  setMinPrice("");
                  setMaxPrice("");
                }}
              />
            </div>

            {/* CỘT PHẢI: LƯỚI PHÒNG TRỌ (CUỘN ĐỘC LẬP) */}
            <div ref={roomsColumnRef} className="home-rooms-column">
              {loading ? (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                    gap: 24,
                  }}
                >
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "80px 20px",
                    background: "#ffffff",
                    borderRadius: 24,
                    border: "1px dashed #cbd5e1",
                  }}
                >
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: "50%",
                      background: "#f1f5f9",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto 16px",
                      color: "#94a3b8",
                    }}
                  >
                    <Search size={32} />
                  </div>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", marginBottom: 8 }}>
                    Không tìm thấy phòng phù hợp
                  </h3>
                  <p style={{ fontSize: 14, color: "#64748b", maxWidth: 400, margin: "0 auto 20px" }}>
                    Hãy thử xóa bớt tiêu chí lọc hoặc tìm kiếm theo khu vực / phường khác xem sao nhé.
                  </p>
                  <button
                    onClick={() => {
                      setSearch("");
                      setProvince("Tất cả");
                      setDistrict("Tất cả");
                      setType("Tất cả");
                      setMinPrice("");
                      setMaxPrice("");
                    }}
                    style={{
                      padding: "10px 20px",
                      borderRadius: 12,
                      background: "#ff5a3c",
                      color: "#fff",
                      fontSize: 14,
                      fontWeight: 700,
                    }}
                  >
                    Xóa tất cả bộ lọc
                  </button>
                </div>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      viewMode === "grid" ? "repeat(auto-fill, minmax(280px, 1fr))" : "1fr",
                    gap: 24,
                  }}
                >
                  {filtered.map((room) => (
                    <RoomCard
                      key={room.id}
                      room={room}
                      viewMode={viewMode}
                      isWishlisted={wishlistItems.some((r) => r.id === room.id)}
                      onWishlistToggle={toggleWishlist}
                    />
                  ))}
                </div>
              )}

              {/* PHÂN TRANG HIỆN ĐẠI */}
              {totalPages > 1 && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: 8,
                    marginTop: 48,
                  }}
                >
                  <button
                    onClick={() => {
                      const p = page - 1;
                      setPage(p);
                      fetchRooms(p);
                    }}
                    disabled={page === 1}
                    style={{
                      padding: "9px 18px",
                      borderRadius: 12,
                      border: "1.5px solid #e2e8f0",
                      background: "#ffffff",
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: page === 1 ? "not-allowed" : "pointer",
                      color: page === 1 ? "#cbd5e1" : "#334155",
                    }}
                  >
                    ← Trước
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => {
                        setPage(p);
                        fetchRooms(p);
                      }}
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        border: page === p ? "none" : "1.5px solid #e2e8f0",
                        fontWeight: 800,
                        cursor: "pointer",
                        fontSize: 14,
                        background:
                          page === p
                            ? "linear-gradient(135deg, #ff5a3c, #f97316)"
                            : "#ffffff",
                        color: page === p ? "#ffffff" : "#475569",
                        boxShadow: page === p ? "0 4px 12px rgba(255,90,60,0.3)" : "none",
                      }}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      const p = page + 1;
                      setPage(p);
                      fetchRooms(p);
                    }}
                    disabled={page === totalPages}
                    style={{
                      padding: "9px 18px",
                      borderRadius: 12,
                      border: "1.5px solid #e2e8f0",
                      background: "#ffffff",
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: page === totalPages ? "not-allowed" : "pointer",
                      color: page === totalPages ? "#cbd5e1" : "#334155",
                    }}
                  >
                    Sau →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 5. QUY TRÌNH 3 BƯỚC THUÊ PHÒNG (HOW IT WORKS) */}
      <section
        style={{
          background: "#ffffff",
          padding: "80px 20px",
          borderTop: "1px solid #e2e8f0",
        }}
      >
        <div className="container-custom" style={{ textAlign: "center", maxWidth: 980 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 16px",
              borderRadius: 30,
              background: "#fff2ef",
              border: "1px solid #ffdcd6",
              color: "#ff5a3c",
              fontSize: 13,
              fontWeight: 800,
              marginBottom: 14,
            }}
          >
            <Sparkles size={15} /> QUY TRÌNH TINH GỌN
          </div>
          <h2
            style={{
              fontSize: "clamp(2rem, 3.2vw, 2.7rem)",
              fontWeight: 800,
              color: "#0f172a",
              lineHeight: 1.2,
              marginBottom: 16,
              letterSpacing: "-0.02em",
            }}
          >
            Trải Nghiệm Dễ Dàng — Thuê Phòng Nhanh Chóng Trong 3 Bước
          </h2>
          <p
            style={{
              color: "#64748b",
              fontSize: 16,
              maxWidth: 620,
              margin: "0 auto 52px",
              lineHeight: 1.6,
            }}
          >
            Nền tảng tối ưu mọi quy trình từ tìm kiếm, hẹn xem phòng thực tế đến ký kết hợp đồng minh bạch, bảo vệ tối đa quyền lợi khách thuê.
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 28,
            }}
          >
            {[
              {
                step: "01",
                icon: Search,
                title: "Khám Phá & So Sánh",
                desc: "Tìm phòng theo tỉnh thành toàn quốc, khoảng giá và các tiện nghi mong muốn như điều hòa, ban công, máy giặt.",
              },
              {
                step: "02",
                icon: Calendar,
                title: "Đặt Lịch Xem Phòng",
                desc: "Chọn khung giờ rảnh và đặt lịch trực tuyến. Chủ nhà sẽ xác nhận lịch hẹn tức thì qua hệ thống.",
              },
              {
                step: "03",
                icon: CheckCircle2,
                title: "Ký Hợp Đồng Minh Bạch",
                desc: "Ký hợp đồng thuê phòng điện tử rõ ràng tiền cọc, giá điện nước. Quản lý thời hạn thuê dễ dàng.",
              },
            ].map((item) => {
              const StepIcon = item.icon;
              return (
                <div
                  key={item.step}
                  style={{
                    background: "#ffffff",
                    borderRadius: 24,
                    padding: "36px 28px",
                    textAlign: "left",
                    border: "1.5px solid #e2e8f0",
                    boxShadow: "0 10px 30px -10px rgba(15, 23, 42, 0.06)",
                    transition: "all 0.25s ease",
                    position: "relative",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.borderColor = "#ff5a3c";
                    e.currentTarget.style.boxShadow = "0 18px 40px -10px rgba(255, 90, 60, 0.15)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.borderColor = "#e2e8f0";
                    e.currentTarget.style.boxShadow = "0 10px 30px -10px rgba(15, 23, 42, 0.06)";
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 22,
                    }}
                  >
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 16,
                        background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#ffffff",
                        boxShadow: "0 6px 16px rgba(255, 90, 60, 0.3)",
                      }}
                    >
                      <StepIcon size={26} />
                    </div>

                    <div
                      style={{
                        fontSize: 24,
                        fontWeight: 900,
                        color: "#ff5a3c",
                        background: "#fff2ef",
                        border: "1.5px solid #ffdcd6",
                        padding: "4px 14px",
                        borderRadius: 30,
                        lineHeight: 1,
                      }}
                    >
                      {item.step}
                    </div>
                  </div>

                  <h3 style={{ fontSize: 19, fontWeight: 800, color: "#0f172a", marginBottom: 10, lineHeight: 1.3 }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.6, margin: 0 }}>
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION (DÀNH CHO CHỦ TRỌ) */}
      <section
        style={{
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
          padding: "70px 20px",
          color: "#ffffff",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div className="container-custom" style={{ maxWidth: 720 }}>
          <h2 style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)", fontWeight: 800, color: "#fff", marginBottom: 16 }}>
            Bạn Đang Có Phòng Trọ Cho Thuê?
          </h2>
          <p style={{ fontSize: 16, color: "#94a3b8", lineHeight: 1.6, marginBottom: 36 }}>
            Đăng tin tiếp cận ngay hơn 5,000 sinh viên và người đi làm mỗi tháng. Quản lý phòng, lịch hẹn và hợp đồng chuyên nghiệp trên cùng một nền tảng.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>
            <button
              onClick={handleLandlordPostClick}
              style={{
                padding: "14px 34px",
                borderRadius: 14,
                background: "linear-gradient(135deg, #ff5a3c, #f97316)",
                color: "#ffffff",
                fontWeight: 800,
                fontSize: 15,
                boxShadow: "0 8px 24px rgba(255, 90, 60, 0.4)",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
            >
              Đăng Tin Cho Thuê Ngay
            </button>
          </div>
        </div>
      </section>

      {/* MODAL THÔNG BÁO QUYỀN HẠN (CHỈ CHỦ TRỌ MỚI ĐƯỢC ĐĂNG TIN) */}
      {showDenyModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: 20,
          }}
        >
          <div
            className="animate-fade-in"
            style={{
              background: "#ffffff",
              borderRadius: 24,
              padding: "36px 30px",
              maxWidth: 440,
              width: "100%",
              boxShadow: "0 25px 60px -15px rgba(15, 23, 42, 0.3)",
              textAlign: "center",
              border: "1px solid #e2e8f0",
              position: "relative",
            }}
          >
            <button
              onClick={() => setShowDenyModal(false)}
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                padding: 6,
                borderRadius: 8,
                background: "#f1f5f9",
                color: "#64748b",
                cursor: "pointer",
                border: "none",
              }}
            >
              <X size={18} />
            </button>

            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 20,
                background: "#fef2f2",
                color: "#ef4444",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 18,
                border: "1.5px solid #fecaca",
              }}
            >
              <ShieldAlert size={34} />
            </div>

            <h3 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", marginBottom: 12 }}>
              Không Thể Đăng Tin
            </h3>

            <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.6, marginBottom: 26 }}>
              Chức năng đăng tin cho thuê phòng chỉ dành riêng cho tài khoản <strong style={{ color: "#059669" }}>Chủ trọ</strong>. Bạn đang đăng nhập với tài khoản <strong style={{ color: "#0284c7" }}>Khách thuê</strong> nên không thể đăng tin phòng trọ!
            </p>

            <button
              type="button"
              onClick={() => setShowDenyModal(false)}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: 12,
                border: "none",
                background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                color: "#ffffff",
                fontWeight: 800,
                fontSize: 14,
                cursor: "pointer",
                boxShadow: "0 4px 14px rgba(255, 90, 60, 0.3)",
              }}
            >
              Đã hiểu
            </button>
          </div>
        </div>
      )}

      {/* 7. FOOTER CHUYÊN NGHIỆP */}
      <Footer />

      {/* 8. AI CHATBOT VẪN SẴN SÀNG */}
      <ChatBot />

      <style>{`
        @media (min-width: 1024px) {
          .listing-grid-layout {
            display: grid !important;
            grid-template-columns: 300px 1fr !important;
            gap: 28px !important;
            align-items: flex-start !important;
          }

          /* Cột bộ lọc bên trái: ghim đỉnh và cuộn độc lập */
          .home-filter-column {
            position: sticky !important;
            top: 86px !important;
            height: calc(100vh - 106px) !important;
            max-height: calc(100vh - 106px) !important;
            overflow: hidden !important;
          }

          /* Cột danh sách phòng bên phải: cuộn tách biệt độc lập */
          .home-rooms-column {
            height: calc(100vh - 106px) !important;
            max-height: calc(100vh - 106px) !important;
            overflow-y: auto !important;
            padding-right: 12px !important;
            scroll-behavior: smooth !important;
          }

          /* Tinh chỉnh thanh cuộn siêu mượt cho danh sách phòng */
          .home-rooms-column::-webkit-scrollbar {
            width: 6px;
          }
          .home-rooms-column::-webkit-scrollbar-track {
            background: rgba(241, 245, 249, 0.6);
            border-radius: 10px;
          }
          .home-rooms-column::-webkit-scrollbar-thumb {
            background: #cbd5e1;
            border-radius: 10px;
            transition: background 0.2s;
          }
          .home-rooms-column::-webkit-scrollbar-thumb:hover {
            background: #ff5a3c;
          }
          .home-rooms-column {
            scrollbar-width: thin;
            scrollbar-color: #cbd5e1 transparent;
          }
        }

        @media (max-width: 1023px) {
          .listing-grid-layout {
            display: flex !important;
            flex-direction: column !important;
            gap: 24px !important;
          }
          .home-filter-column {
            position: static !important;
            height: auto !important;
            max-height: none !important;
            overflow: visible !important;
          }
          .home-rooms-column {
            height: auto !important;
            max-height: none !important;
            overflow: visible !important;
            padding-right: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}
