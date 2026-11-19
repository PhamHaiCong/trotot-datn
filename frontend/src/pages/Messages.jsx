import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { io as socketIO } from "socket.io-client";
import api from "../utils/axiosInstance";
import { useAuth } from "../context/AuthContext";
import ToastContainer, { useToast } from "../components/Toast";
import LandlordSidebar from "../components/LandlordSidebar";
import Navbar from "../components/Navbar";
import { getImgUrl, handleImgError } from "../utils/getImgUrl";
import {
  MessageSquare,
  Search,
  Send,
  ExternalLink,
  User,
  Building,
  CheckCheck,
  X,
  Sparkles
} from "lucide-react";

const API = process.env.REACT_APP_API_URL;

const QUICK_REPLIES = [
  "Phòng này còn cho thuê không ạ?",
  "Có video/hình ảnh thực tế không ạ?",
  "Có được nấu ăn trong phòng không ạ?",
  "Phòng ở được tối đa bao nhiêu người?",
  "Thời hạn thuê tối thiểu là bao lâu?",
  "Giá thuê đã bao gồm điện nước chưa ạ?",
  "Có chỗ để xe máy an toàn không ạ?",
  "Tôi có thể hẹn xem phòng trực tiếp khi nào?",
];

const Avatar = ({ name, role, size = 42, avatar }) => {
  const isLandlord = role === "landlord" || role === "admin";
  const imgUrl = avatar ? getImgUrl(avatar) : null;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        flexShrink: 0,
        overflow: "hidden",
        background: isLandlord
          ? "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)"
          : "linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#ffffff",
        fontWeight: 800,
        fontSize: Math.round(size * 0.38),
        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
      }}
    >
      {imgUrl ? (
        <img
          src={imgUrl}
          alt={name || ""}
          referrerPolicy="no-referrer"
          onError={handleImgError}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        name?.charAt(0)?.toUpperCase() || <User size={Math.round(size * 0.5)} />
      )}
    </div>
  );
};

export default function Messages() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toasts, toast } = useToast();

  const { user } = useAuth();
  const token = localStorage.getItem("token");

  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const [search, setSearch] = useState("");
  const messagesEndRef = useRef(null);
  const chatBodyRef = useRef(null);
  const socketRef = useRef(null);
  const activeConvRef = useRef(null);
  const openingRef = useRef(false);

  useEffect(() => {
    activeConvRef.current = activeConv;
  }, [activeConv]);

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const socket = socketIO(API, {
      transports: ["polling", "websocket"],
      reconnectionAttempts: 5,
      timeout: 5000,
    });
    socketRef.current = socket;
    const myId = user?._id || user?.id;
    socket.on("connect", () => socket.emit("join", myId));
    socket.on("connect_error", () => {});

    socket.on("new_message", (msg) => {
      const currentConv = activeConvRef.current;
      if (currentConv && String(msg.conversationId) === String(currentConv.id)) {
        setMessages((prev) => {
          const isDuplicate = prev.some((m) => String(m.id) === String(msg.id));
          if (isDuplicate) return prev;
          return [...prev, msg];
        });
      }
      setConversations((prev) =>
        prev.map((c) =>
          String(c.id) === String(msg.conversationId)
            ? { ...c, lastMessage: msg.content, lastMessageAt: msg.createdAt }
            : c
        )
      );
    });

    const withUser = searchParams.get("with");
    const roomId = searchParams.get("room");

    if (withUser) {
      openOrCreateConversation(withUser, roomId);
    } else {
      fetchConversations();
    }

    return () => socket.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const res = await api.get(`/api/messages/conversations`);
      const raw = Array.isArray(res.data) ? res.data : [];
      const myId = user?.id || user?._id;
      const seen = new Set();
      const unique = [];

      for (const c of raw) {
        const otherUser = c.participants?.find((p) => String(p.id) !== String(myId));
        const key = otherUser ? String(otherUser.id) : String(c.id);
        if (!seen.has(key)) {
          seen.add(key);
          unique.push(c);
        }
      }

      setConversations(unique);
      return unique;
    } catch {
      return [];
    } finally {
      setLoadingConvs(false);
    }
  };

  const openOrCreateConversation = async (userId, roomId) => {
    if (openingRef.current) return;
    openingRef.current = true;
    try {
      const res = await api.post(`/api/messages/conversations`, { userId, roomId });
      if (res.data) {
        setActiveConv(res.data);
        fetchMessages(res.data.id);
        await fetchConversations();
      }
    } catch {
      toast("Không thể mở hội thoại!", "error");
    } finally {
      openingRef.current = false;
    }
  };

  const selectConversation = (conv) => {
    setActiveConv(conv);
    fetchMessages(conv.id);
    api.put(`/api/messages/conversations/${conv.id}/read`).catch(() => {});
  };

  const fetchMessages = async (convId, showLoading = true) => {
    if (showLoading) setLoadingMsgs(true);
    try {
      const res = await api.get(`/api/messages/conversations/${convId}/messages`);
      setMessages(Array.isArray(res.data) ? res.data : []);
    } catch {
    } finally {
      if (showLoading) setLoadingMsgs(false);
    }
  };

  const sendMessage = async (text) => {
    const content = (text || input).trim();
    if (!content || !activeConv || sending) return;
    setSending(true);
    try {
      const res = await api.post(
        `/api/messages/conversations/${activeConv.id}/messages`,
        { content }
      );
      setMessages((prev) => {
        if (prev.some((m) => m.id === res.data.id)) return prev;
        return [...prev, res.data];
      });
      setInput("");
    } catch {
      toast("Gửi thất bại!", "error");
    } finally {
      setSending(false);
    }
  };

  const getOther = (conv) =>
    conv.participants?.find((p) => String(p.id) !== String(user?.id || user?._id));

  const formatTime = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    const diff = Date.now() - d.getTime();
    if (diff < 60000) return "Vừa xong";
    if (diff < 3600000) return `${Math.floor(diff / 60000)} phút`;
    if (diff < 86400000)
      return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    if (diff < 86400000 * 2) return "Hôm qua";
    return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
  };

  const other = activeConv ? getOther(activeConv) : null;

  const filteredConvs = (() => {
    const seen = new Set();
    const result = [];

    for (const conv of conversations) {
      if (search.trim().length >= 2) {
        const o = getOther(conv);
        const name = o?.name?.toLowerCase() || "";
        const room = conv.room?.title?.toLowerCase() || "";
        const s = search.toLowerCase();
        if (!name.includes(s) && !room.includes(s)) continue;
      }

      const o = getOther(conv);
      const key = o ? String(o.id) : String(conv.id);
      if (!seen.has(key)) {
        seen.add(key);
        result.push(conv);
      }
    }
    return result;
  })();

  const isLandlord = user?.role === "landlord" || user?.role === "admin";

  const chatContent = (
    <div style={{ display: "flex", flexDirection: "column", height: isLandlord ? "100%" : "calc(100vh - 72px)", overflow: "hidden", background: "#f8fafc" }}>
      <ToastContainer toasts={toasts} />

      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* CỘT TRÁI: DANH SÁCH CUỘC TRÒ CHUYỆN */}
        <div
          style={{
            width: "clamp(300px, 32%, 380px)",
            background: "#ffffff",
            display: "flex",
            flexDirection: "column",
            borderRight: "1px solid #e2e8f0",
            flexShrink: 0,
          }}
        >
          {/* Header cột trái & Thanh tìm kiếm */}
          <div style={{ padding: "18px 20px 14px", borderBottom: "1px solid #f1f5f9" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: "rgba(255, 90, 60, 0.1)",
                    color: "#ff5a3c",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <MessageSquare size={20} />
                </div>
                <div>
                  <h2 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", margin: 0 }}>Tin Nhắn</h2>
                  <div style={{ fontSize: 12, color: "#64748b" }}>
                    {conversations.length} cuộc hội thoại
                  </div>
                </div>
              </div>
            </div>

            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", display: "flex" }}>
                <Search size={16} />
              </div>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm theo người gửi hoặc phòng..."
                style={{
                  width: "100%",
                  padding: "9px 32px 9px 36px",
                  borderRadius: 12,
                  border: "1.5px solid #e2e8f0",
                  background: "#f8fafc",
                  fontSize: 13,
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  style={{
                    position: "absolute",
                    right: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "#94a3b8",
                    cursor: "pointer",
                    display: "flex",
                  }}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Danh sách hội thoại */}
          <div style={{ flex: 1, overflowY: "auto" }}>
            {loadingConvs ? (
              <div style={{ textAlign: "center", padding: 40, color: "#94a3b8", fontSize: 13 }}>
                Đang tải danh sách...
              </div>
            ) : filteredConvs.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 24px", color: "#94a3b8" }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 16,
                    background: "#f1f5f9",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 12,
                    color: "#94a3b8",
                  }}
                >
                  <MessageSquare size={26} />
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, color: "#475569", marginBottom: 4 }}>
                  {search ? "Không tìm thấy kết quả" : "Chưa có cuộc trò chuyện nào"}
                </div>
                <div style={{ fontSize: 12, color: "#94a3b8" }}>
                  {search ? "Thử tìm kiếm với tên khác" : "Bắt đầu nhắn tin từ trang chi tiết phòng trọ"}
                </div>
              </div>
            ) : (
              filteredConvs.map((conv) => {
                const o = getOther(conv);
                const isActive = activeConv?.id === conv.id;
                return (
                  <div
                    key={conv.id}
                    onClick={() => selectConversation(conv)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "14px 18px",
                      cursor: "pointer",
                      background: isActive ? "#fff7ed" : "transparent",
                      borderLeft: `3px solid ${isActive ? "#ff5a3c" : "transparent"}`,
                      borderBottom: "1px solid #f8fafc",
                      transition: "background 0.15s ease",
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) e.currentTarget.style.background = "#f8fafc";
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <Avatar name={o?.name} role={o?.role} size={44} avatar={o?.avatar} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                        <span
                          style={{
                            fontWeight: 800,
                            fontSize: 14,
                            color: "#0f172a",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            maxWidth: 160,
                          }}
                        >
                          {o?.name || "Người dùng"}
                        </span>
                        <span style={{ fontSize: 11, color: "#94a3b8", flexShrink: 0 }}>
                          {formatTime(conv.lastMessageAt)}
                        </span>
                      </div>

                      {conv.room?.title && (
                        <div
                          style={{
                            fontSize: 11,
                            color: "#ff5a3c",
                            fontWeight: 700,
                            marginBottom: 2,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <Building size={11} /> {conv.room.title}
                        </div>
                      )}

                      <div
                        style={{
                          fontSize: 12,
                          color: "#64748b",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {conv.lastMessage || "Chưa có tin nhắn nào"}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* CỘT PHẢI: KHÔNG GIAN CHAT */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: "#f8fafc" }}>
          {!activeConv ? (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                color: "#94a3b8",
                gap: 14,
                padding: 40,
              }}
            >
              <div
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 24,
                  background: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#ff5a3c",
                  boxShadow: "0 10px 30px -10px rgba(15, 23, 42, 0.1)",
                }}
              >
                <MessageSquare size={36} />
              </div>
              <div style={{ fontWeight: 800, fontSize: 18, color: "#0f172a" }}>
                Chọn một cuộc trò chuyện
              </div>
              <p style={{ color: "#64748b", fontSize: 14, maxWidth: 360, textAlign: "center", margin: 0 }}>
                Bạn có thể trò chuyện trực tiếp với chủ nhà hoặc khách thuê để trao đổi chi tiết về phòng trọ và thời gian xem phòng.
              </p>
            </div>
          ) : (
            <>
              {/* HEADER CHAT ACTIVE */}
              <div
                style={{
                  background: "#ffffff",
                  padding: "14px 24px",
                  borderBottom: "1px solid #e2e8f0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexShrink: 0,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <Avatar name={other?.name} role={other?.role} size={42} avatar={other?.avatar} />
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontWeight: 800, fontSize: 15, color: "#0f172a" }}>
                        {other?.name || "Người dùng"}
                      </span>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: "2px 8px",
                          borderRadius: 6,
                          background: other?.role === "landlord" ? "#fff7ed" : "#eff6ff",
                          color: other?.role === "landlord" ? "#ff5a3c" : "#3b82f6",
                        }}
                      >
                        {other?.role === "landlord" ? "Chủ nhà" : "Khách thuê"}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>
                      {activeConv.lastMessageAt
                        ? `Hoạt động gần nhất ${formatTime(activeConv.lastMessageAt)}`
                        : "Đang trực tuyến"}
                    </div>
                  </div>
                </div>
              </div>

              {/* MINI BANNER PHÒNG TRỌ ĐANG TRAO ĐỔI */}
              {activeConv.room?.title && (
                <div
                  style={{
                    background: "#ffffff",
                    borderBottom: "1px solid #e2e8f0",
                    padding: "10px 24px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                      background: "#f8fafc",
                      borderRadius: 12,
                      padding: "8px 14px",
                      border: "1px solid #e2e8f0",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 8,
                          overflow: "hidden",
                          background: "#e2e8f0",
                          flexShrink: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {activeConv.room?.images?.[0] ? (
                          <img
                            loading="lazy"
                            src={getImgUrl(activeConv.room.images[0])}
                            alt=""
                            referrerPolicy="no-referrer"
                            onError={handleImgError}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                        ) : (
                          <Building size={20} color="#94a3b8" />
                        )}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontWeight: 800,
                            fontSize: 13,
                            color: "#0f172a",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {activeConv.room.title}
                        </div>
                        {activeConv.room?.price && (
                          <div style={{ fontSize: 12, color: "#ff5a3c", fontWeight: 800 }}>
                            {(activeConv.room.price / 1000000).toFixed(1).replace(".0", "")} triệu/tháng
                          </div>
                        )}
                      </div>
                    </div>

                    {activeConv.room?.id && (
                      <Link
                        to={`/rooms/${activeConv.room.id}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "6px 12px",
                          borderRadius: 8,
                          background: "#ffffff",
                          border: "1px solid #cbd5e1",
                          color: "#334155",
                          fontSize: 12,
                          fontWeight: 700,
                          textDecoration: "none",
                          flexShrink: 0,
                        }}
                      >
                        Xem chi tiết <ExternalLink size={13} />
                      </Link>
                    )}
                  </div>
                </div>
              )}

              {/* DÒNG CHẢY TIN NHẮN */}
              <div
                ref={chatBodyRef}
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: "18px 24px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                {loadingMsgs ? (
                  <div style={{ textAlign: "center", padding: 40, color: "#94a3b8", fontSize: 13 }}>
                    Đang tải tin nhắn...
                  </div>
                ) : messages.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "40px 0", color: "#94a3b8" }}>
                    <div style={{ fontSize: 32, marginBottom: 8 }}>👋</div>
                    <div style={{ fontWeight: 800, fontSize: 15, color: "#0f172a" }}>
                      Bắt đầu cuộc trò chuyện!
                    </div>
                    <p style={{ fontSize: 13, color: "#64748b", margin: "4px 0 0" }}>
                      Gửi tin nhắn hoặc chọn gợi ý bên dưới để hỏi về tình trạng phòng.
                    </p>
                  </div>
                ) : (
                  messages.map((msg, i) => {
                    const isMe =
                      String(msg.sender?.id || msg.sender?._id || msg.sender) ===
                      String(user?.id || user?._id);
                    const showDate =
                      i === 0 ||
                      new Date(messages[i - 1].createdAt).toDateString() !==
                        new Date(msg.createdAt).toDateString();

                    return (
                      <div key={msg.id || i}>
                        {showDate && (
                          <div style={{ textAlign: "center", margin: "14px 0 10px" }}>
                            <span
                              style={{
                                background: "#e2e8f0",
                                color: "#475569",
                                fontSize: 11,
                                fontWeight: 700,
                                padding: "4px 12px",
                                borderRadius: 20,
                              }}
                            >
                              {new Date(msg.createdAt).toLocaleDateString("vi-VN", {
                                weekday: "long",
                                day: "2-digit",
                                month: "2-digit",
                              })}
                            </span>
                          </div>
                        )}

                        <div
                          style={{
                            display: "flex",
                            justifyContent: isMe ? "flex-end" : "flex-start",
                            alignItems: "flex-end",
                            gap: 8,
                          }}
                        >
                          {!isMe && <Avatar name={msg.sender?.name} role={other?.role} size={28} avatar={msg.sender?.avatar} />}
                          <div style={{ maxWidth: "65%" }}>
                            <div
                              style={{
                                padding: "10px 16px",
                                borderRadius: isMe
                                  ? "18px 18px 4px 18px"
                                  : "18px 18px 18px 4px",
                                background: isMe
                                  ? "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)"
                                  : "#ffffff",
                                color: isMe ? "#ffffff" : "#0f172a",
                                fontSize: 14,
                                lineHeight: 1.5,
                                boxShadow: isMe
                                  ? "0 4px 12px rgba(255, 90, 60, 0.25)"
                                  : "0 2px 8px rgba(15, 23, 42, 0.05)",
                                border: isMe ? "none" : "1px solid #e2e8f0",
                                wordBreak: "break-word",
                              }}
                            >
                              {msg.content}
                            </div>
                            <div
                              style={{
                                fontSize: 11,
                                color: "#94a3b8",
                                marginTop: 4,
                                textAlign: isMe ? "right" : "left",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: isMe ? "flex-end" : "flex-start",
                                gap: 4,
                                paddingInline: 4,
                              }}
                            >
                              <span>
                                {new Date(msg.createdAt).toLocaleTimeString("vi-VN", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                              {isMe && <CheckCheck size={13} color="#ff5a3c" />}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* GỢI Ý CÂU HỎI NHANH (QUICK REPLIES) */}
              <div
                style={{
                  background: "#ffffff",
                  borderTop: "1px solid #e2e8f0",
                  padding: "8px 20px",
                  overflowX: "auto",
                  display: "flex",
                  gap: 8,
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#ff5a3c",
                    flexShrink: 0,
                    marginRight: 4,
                  }}
                >
                  <Sparkles size={14} /> Gợi ý:
                </div>
                {QUICK_REPLIES.map((q, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => sendMessage(q)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 16,
                      border: "1px solid #e2e8f0",
                      background: "#f8fafc",
                      color: "#334155",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      transition: "all 0.15s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "#ff5a3c";
                      e.currentTarget.style.color = "#ff5a3c";
                      e.currentTarget.style.background = "#fff7ed";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "#e2e8f0";
                      e.currentTarget.style.color = "#334155";
                      e.currentTarget.style.background = "#f8fafc";
                    }}
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* THANH NHẬP LIỆU GỬI TIN NHẮN */}
              <div
                style={{
                  background: "#ffffff",
                  borderTop: "1px solid #e2e8f0",
                  padding: "14px 20px",
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-end", gap: 12 }}>
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    placeholder="Nhập nội dung tin nhắn (Nhấn Enter để gửi)..."
                    rows={1}
                    style={{
                      flex: 1,
                      padding: "11px 14px",
                      borderRadius: 12,
                      border: "1.5px solid #e2e8f0",
                      background: "#f8fafc",
                      fontSize: 14,
                      resize: "none",
                      maxHeight: 100,
                      lineHeight: 1.5,
                      color: "#0f172a",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#ff5a3c")}
                    onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
                  />

                  <button
                    type="button"
                    onClick={() => sendMessage()}
                    disabled={!input.trim() || sending}
                    style={{
                      height: 44,
                      padding: "0 20px",
                      borderRadius: 12,
                      border: "none",
                      background: input.trim()
                        ? "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)"
                        : "#e2e8f0",
                      color: input.trim() ? "#ffffff" : "#94a3b8",
                      fontSize: 14,
                      fontWeight: 800,
                      cursor: input.trim() ? "pointer" : "not-allowed",
                      transition: "all 0.15s ease",
                      boxShadow: input.trim()
                        ? "0 4px 12px rgba(255, 90, 60, 0.3)"
                        : "none",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      flexShrink: 0,
                    }}
                  >
                    {sending ? "Đang gửi..." : <>Gửi <Send size={16} /></>}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );

  if (isLandlord) {
    return <LandlordSidebar>{chatContent}</LandlordSidebar>;
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />
      <div style={{ flex: 1 }}>
        {chatContent}
      </div>
    </div>
  );
}
