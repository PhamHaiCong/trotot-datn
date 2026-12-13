import { useState, useEffect } from "react";
import { MapPin, X } from "lucide-react";
import api from "../utils/axiosInstance";
import { getImgUrl, handleImgError } from "../utils/getImgUrl";
import { PRIVATE_AMENITIES, SHARED_AMENITIES, classifyAmenities, ALL_DISTRICTS, ROOM_TYPES } from "../constants";

const TYPES = ROOM_TYPES;
const DISTRICTS = ALL_DISTRICTS;

export default function RoomDetailModal({ selectedRoom, initialEditMode = false, onClose, onRoomUpdated, toast }) {
  const [editMode, setEditMode] = useState(initialEditMode);
  const [editForm, setEditForm] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    if (selectedRoom) {
      setEditMode(initialEditMode);
      setEditForm({
        title: selectedRoom.title || "",
        description: selectedRoom.description || "",
        price: selectedRoom.price || "",
        area: selectedRoom.area || "",
        address: selectedRoom.address || "",
        district: selectedRoom.district || "",
        type: selectedRoom.type || "Phòng trọ",
        electricPrice: selectedRoom.electricPrice || 3500,
        waterPrice: selectedRoom.waterPrice || 15000,
        internetPrice: selectedRoom.internetPrice || 0,
        amenities: selectedRoom.amenities || [],
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRoom]);

  const toggleAmenityEdit = (a) => {
    setEditForm(prev => ({
      ...prev,
      amenities: prev.amenities.includes(a)
        ? prev.amenities.filter(x => x !== a)
        : [...prev.amenities, a],
    }));
  };

  const handleSaveEdit = async () => {
    setSavingEdit(true);
    try {
      const res = await api.put(`/api/rooms/${selectedRoom.id}`, {
        ...editForm,
        price: Number(editForm.price),
        area: Number(editForm.area),
        electricPrice: Number(editForm.electricPrice),
        waterPrice: Number(editForm.waterPrice),
        internetPrice: Number(editForm.internetPrice),
      });
      onRoomUpdated(res.data.room);
      setEditMode(false);
      toast("Cập nhật phòng thành công!", "success");
    } catch {
      toast("Lỗi cập nhật phòng!", "error");
    } finally {
      setSavingEdit(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 14px",
    borderRadius: 12,
    border: "1.5px solid #e2e8f0",
    fontSize: 13.5,
    outline: "none",
    boxSizing: "border-box",
    background: "#f8fafc",
    color: "#0f172a",
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.6)",
        backdropFilter: "blur(4px)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="animate-fade-in"
        style={{
          background: "#ffffff",
          borderRadius: 24,
          width: "100%",
          maxWidth: 580,
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
        }}
      >
        {/* Ảnh */}
        <div style={{ position: "relative", height: 210, background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)", borderRadius: "24px 24px 0 0", overflow: "hidden" }}>
          {selectedRoom.images?.length > 0 ? (
            <img
              loading="lazy"
              src={getImgUrl(selectedRoom.images[0])}
              alt=""
              referrerPolicy="no-referrer"
              onError={handleImgError}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: 64 }}>🏠</div>
          )}
          <button
            onClick={onClose}
            type="button"
            style={{
              position: "absolute",
              top: 14,
              right: 14,
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: "rgba(15, 23, 42, 0.6)",
              border: "none",
              color: "#fff",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backdropFilter: "blur(4px)",
            }}
          >
            <X size={18} />
          </button>
          <span
            style={{
              position: "absolute",
              bottom: 14,
              left: 16,
              background: selectedRoom.status === "Còn trống" ? "#059669" : selectedRoom.status === "Đang thuê" || selectedRoom.status === "Không còn trống" ? "#ea580c" : "#64748b",
              color: "#fff",
              padding: "4px 12px",
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 800,
              boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
            }}
          >
            {selectedRoom.status}
          </span>
        </div>

        <div style={{ padding: "24px 28px" }}>
          <h3 style={{ margin: "0 0 18px", fontSize: 17, fontWeight: 800, color: "#0f172a" }}>
            {editMode ? "✏️ Chỉnh Sửa Thông Tin Phòng" : "📋 Chi Tiết Phòng Trọ"}
          </h3>

          {/* CHẾ ĐỘ XEM */}
          {!editMode && (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10, gap: 12 }}>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#0f172a", flex: 1 }}>{selectedRoom.title}</h2>
                <span style={{ fontSize: 18, fontWeight: 800, color: "#ff5a3c", whiteSpace: "nowrap" }}>
                  {(selectedRoom.price / 1000000).toFixed(1)} tr/tháng
                </span>
              </div>

              <p style={{ margin: "0 0 16px", fontSize: 13, color: "#64748b", display: "flex", alignItems: "center", gap: 6 }}>
                <MapPin size={14} color="#ff5a3c" />
                <span>{selectedRoom.address}</span>
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                {[
                  { label: "Loại phòng", value: selectedRoom.type },
                  { label: "Diện tích", value: `${selectedRoom.area} m²` },
                  { label: "Phường / Khu vực", value: selectedRoom.district },
                  { label: "Trạng thái duyệt", value: selectedRoom.postStatus === "approved" ? "✅ Đã duyệt" : selectedRoom.postStatus === "pending" ? "⏳ Chờ duyệt" : "❌ Từ chối" },
                  { label: "Tiền điện", value: `${(selectedRoom.electricPrice || 3500).toLocaleString()}đ/kWh` },
                  { label: "Tiền nước", value: `${(selectedRoom.waterPrice || 15000).toLocaleString()}đ/m³` },
                ].map((item) => (
                  <div key={item.label} style={{ background: "#f8fafc", borderRadius: 12, padding: "10px 14px", border: "1px solid #f1f5f9" }}>
                    <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>{item.label}</div>
                    <div style={{ fontSize: 13.5, fontWeight: 800, color: "#0f172a", marginTop: 2 }}>{item.value}</div>
                  </div>
                ))}
              </div>

              {selectedRoom.description && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", marginBottom: 6 }}>Mô tả chi tiết</div>
                  <p style={{ margin: 0, fontSize: 13, color: "#334155", lineHeight: 1.6, background: "#f8fafc", borderRadius: 12, padding: 14, border: "1px solid #f1f5f9" }}>
                    {selectedRoom.description}
                  </p>
                </div>
              )}

              {selectedRoom.amenities?.length > 0 && (() => {
                const { privateAmenities, sharedAmenities } = classifyAmenities(selectedRoom.amenities);
                return (
                  <div style={{ marginBottom: 22 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", marginBottom: 8 }}>
                      Tiện nghi có sẵn trong phòng
                    </div>
                    {privateAmenities.length > 0 && (
                      <div style={{ marginBottom: 8 }}>
                        <div style={{ fontSize: 11.5, fontWeight: 700, color: "#ea580c", marginBottom: 5 }}>Dùng riêng:</div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {privateAmenities.map((a) => (
                            <span key={a} style={{ background: "#fff2ef", color: "#ff5a3c", padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700, border: "1px solid #ffdcd6" }}>
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {sharedAmenities.length > 0 && (
                      <div>
                        <div style={{ fontSize: 11.5, fontWeight: 700, color: "#2563eb", marginBottom: 5 }}>Dùng chung:</div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {sharedAmenities.map((a) => (
                            <span key={a} style={{ background: "#eff6ff", color: "#2563eb", padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700, border: "1px solid #bfdbfe" }}>
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              <button
                type="button"
                onClick={onClose}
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
                Đóng
              </button>
            </>
          )}

          {/* CHẾ ĐỘ SỬA */}
          {editMode && (
            <>
              {[
                { label: "Tên phòng trọ", field: "title" },
                { label: "Địa chỉ chi tiết", field: "address" },
              ].map(({ label, field }) => (
                <div key={field} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>{label}</label>
                  <input
                    value={editForm[field]}
                    onChange={e => setEditForm(p => ({ ...p, [field]: e.target.value }))}
                    style={inputStyle}
                  />
                </div>
              ))}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>Loại phòng</label>
                  <select
                    value={editForm.type}
                    onChange={e => setEditForm(p => ({ ...p, type: e.target.value }))}
                    style={inputStyle}
                  >
                    {TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>Phường / Khu vực</label>
                  <select
                    value={editForm.district}
                    onChange={e => setEditForm(p => ({ ...p, district: e.target.value }))}
                    style={inputStyle}
                  >
                    {DISTRICTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                {[
                  { label: "Giá thuê (đ/tháng)", field: "price" },
                  { label: "Diện tích (m²)", field: "area" },
                  { label: "Giá điện (đ/kWh)", field: "electricPrice" },
                  { label: "Giá nước (đ/m³)", field: "waterPrice" },
                ].map(({ label, field }) => (
                  <div key={field}>
                    <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>{label}</label>
                    <input
                      type="number"
                      value={editForm[field]}
                      onChange={e => setEditForm(p => ({ ...p, [field]: e.target.value }))}
                      style={inputStyle}
                    />
                  </div>
                ))}
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 6 }}>Mô tả chi tiết</label>
                <textarea
                  value={editForm.description}
                  onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))}
                  rows={3}
                  style={{ ...inputStyle, resize: "none" }}
                />
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", display: "block", marginBottom: 8 }}>
                  Tiện nghi có sẵn trong phòng
                </label>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: "#ea580c", marginBottom: 6 }}>Dùng riêng:</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                  {PRIVATE_AMENITIES.map(a => {
                    const sel = editForm.amenities?.includes(a);
                    return (
                      <span
                        key={a}
                        onClick={() => toggleAmenityEdit(a)}
                        style={{
                          padding: "5px 12px",
                          borderRadius: 20,
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: "pointer",
                          border: `1.5px solid ${sel ? "#ff5a3c" : "#e2e8f0"}`,
                          background: sel ? "#fff2ef" : "#ffffff",
                          color: sel ? "#ff5a3c" : "#64748b",
                          transition: "all 0.15s ease",
                        }}
                      >
                        {a}
                      </span>
                    );
                  })}
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: "#2563eb", marginBottom: 6 }}>Dùng chung:</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {SHARED_AMENITIES.map(a => {
                    const sel = editForm.amenities?.includes(a);
                    return (
                      <span
                        key={a}
                        onClick={() => toggleAmenityEdit(a)}
                        style={{
                          padding: "5px 12px",
                          borderRadius: 20,
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: "pointer",
                          border: `1.5px solid ${sel ? "#2563eb" : "#e2e8f0"}`,
                          background: sel ? "#eff6ff" : "#ffffff",
                          color: sel ? "#2563eb" : "#64748b",
                          transition: "all 0.15s ease",
                        }}
                      >
                        {a}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setEditMode(false)}
                  style={{
                    flex: 1,
                    padding: "11px",
                    borderRadius: 12,
                    border: "1.5px solid #e2e8f0",
                    background: "#ffffff",
                    color: "#475569",
                    fontWeight: 700,
                    fontSize: 13.5,
                    cursor: "pointer",
                  }}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  disabled={savingEdit}
                  style={{
                    flex: 2,
                    padding: "11px",
                    borderRadius: 12,
                    border: "none",
                    background: savingEdit ? "#cbd5e1" : "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
                    color: "#ffffff",
                    fontWeight: 800,
                    fontSize: 13.5,
                    cursor: savingEdit ? "not-allowed" : "pointer",
                    boxShadow: "0 4px 14px rgba(255, 90, 60, 0.3)",
                  }}
                >
                  {savingEdit ? "Đang lưu..." : "Lưu Thay Đổi"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
