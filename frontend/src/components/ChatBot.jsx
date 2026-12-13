import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/axiosInstance";
import {
  Sparkles,
  X,
  Send,
  RotateCcw,
  Bot,
  ExternalLink,
  MessageCircle
} from "lucide-react";

const INITIAL_MSG = "Xin chào! 👋 Tôi là trợ lý AI của TrọTốt. Tôi có thể giúp bạn tìm phòng chi tiết theo Thành phố, Phường/Xã, mức giá (gợi ý tối đa 10 phòng tốt nhất) hoặc hướng dẫn đặt lịch xem phòng, nhắn tin chủ trọ. Bạn cần hỗ trợ gì?";

const SUGGESTIONS = [
  "Tìm phòng trọ ở Hà Nội dưới 4 triệu",
  "Tìm phòng ở Phường Dịch Vọng Hậu",
  "Cách đặt lịch xem phòng trên website như thế nào?",
];

export default function ChatBot() {
  const navigate = useNavigate();
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMsg, setChatMsg] = useState("");
  const [chatTyping, setChatTyping] = useState(false);
  const scrollRef = useRef(null);

  const [chatHistory, setChatHistory] = useState(() => {
    try {
      const saved = localStorage.getItem("chatHistory");
      return saved ? JSON.parse(saved) : [{ role: "bot", text: INITIAL_MSG }];
    } catch {
      return [{ role: "bot", text: INITIAL_MSG }];
    }
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
    localStorage.setItem("chatHistory", JSON.stringify(chatHistory));
  }, [chatHistory, chatTyping]);

  const sendChat = async (textToSend) => {
    const message = (textToSend || chatMsg).trim();
    if (!message || chatTyping) return;

    const newHistory = [...chatHistory, { role: "user", text: message }];
    setChatHistory(newHistory);
    setChatMsg("");
    setChatTyping(true);

    try {
      const res = await api.post(
        "/api/chat",
        {
          messages: newHistory.map((m) => ({
            role: m.role === "user" ? "user" : "bot",
            text: m.text,
          })),
        },
        { timeout: 25000 }
      );
      const cleanReply = (res.data?.reply || "")
        .replace(/\*\*(.*?)\*\*/g, '"$1"')
        .replace(/\*(.*?)\*/g, '"$1"')
        .replace(/\*/g, "");
      setChatHistory((prev) => [...prev, { role: "bot", text: cleanReply }]);
    } catch {
      setChatHistory((prev) => [
        ...prev,
        { role: "bot", text: "Xin lỗi, trợ lý tạm thời bận hoặc chưa nhận được phản hồi. Bạn vui lòng thử lại sau nhé! 🙏" },
      ]);
    } finally {
      setChatTyping(false);
    }
  };

  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 999 }}>
      {chatOpen && (
        <div
          className="animate-fade-in"
          style={{
            position: "absolute",
            bottom: 70,
            right: 0,
            width: "min(450px, calc(100vw - 32px))",
            height: "min(580px, calc(100vh - 110px))",
            background: "#ffffff",
            borderRadius: 24,
            boxShadow: "0 20px 50px -10px rgba(15, 23, 42, 0.25), 0 0 0 1px rgba(226, 232, 240, 0.8)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* HEADER CHAT */}
          <div
            style={{
              background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
              padding: "16px 18px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              color: "#ffffff",
              borderBottom: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  background: "linear-gradient(135deg, #ff5a3c, #f97316)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 12px rgba(255, 90, 60, 0.4)",
                }}
              >
                <Sparkles size={18} color="#fff" />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 14, color: "#fff" }}>
                  Trợ Lý AI TrọTốt
                </div>
                <div style={{ color: "#10b981", fontSize: 11, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "#10b981" }} />
                  Sẵn sàng tư vấn trực tuyến
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <button
                onClick={() => setChatHistory([{ role: "bot", text: INITIAL_MSG }])}
                title="Xóa lịch sử trò chuyện"
                style={{
                  color: "#94a3b8",
                  padding: 6,
                  borderRadius: 8,
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#94a3b8")}
              >
                <RotateCcw size={16} />
              </button>
              <button
                onClick={() => setChatOpen(false)}
                style={{
                  color: "#94a3b8",
                  padding: 6,
                  borderRadius: 8,
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#94a3b8")}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* CHAT BODY */}
          <div
            ref={scrollRef}
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              gap: 12,
              background: "#f8fafc",
            }}
          >
            {chatHistory.map((msg, i) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    justifyContent: isUser ? "flex-end" : "flex-start",
                    gap: 8,
                  }}
                >
                  {!isUser && (
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        background: "#fff2ef",
                        color: "#ff5a3c",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        marginTop: 4,
                      }}
                    >
                      <Bot size={16} />
                    </div>
                  )}

                  <div
                    style={{
                      maxWidth: "80%",
                      padding: "10px 14px",
                      borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                      background: isUser
                        ? "linear-gradient(135deg, #ff5a3c, #f97316)"
                        : "#ffffff",
                      color: isUser ? "#ffffff" : "#1e293b",
                      fontSize: 13,
                      lineHeight: 1.5,
                      boxShadow: isUser
                        ? "0 4px 12px rgba(255, 90, 60, 0.25)"
                        : "0 2px 8px rgba(15, 23, 42, 0.05)",
                      border: isUser ? "none" : "1px solid #e2e8f0",
                    }}
                  >
                    {msg.text.split("\n").map((line, j) => {
                      const m = line.match(
                        /(?:^|(?:\d+\.\s*)|[-*•\s]*)(?:\*{0,2}PHONG:?\*{0,2})\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(\/rooms\/\d+)/i
                      );
                      if (m) {
                        return (
                          <div
                            key={j}
                            style={{
                              background: "#f8fafc",
                              borderRadius: 12,
                              padding: 10,
                              marginTop: 8,
                              border: "1px solid #e2e8f0",
                            }}
                          >
                            <div style={{ fontWeight: 800, color: "#0f172a", fontSize: 13 }}>
                              {m[1]}
                            </div>
                            <div style={{ color: "#ff5a3c", fontWeight: 800, fontSize: 13, marginTop: 2 }}>
                              {m[2]}
                            </div>
                            <div style={{ color: "#64748b", fontSize: 11, marginTop: 2 }}>
                              {m[3]} • {m[4]}
                            </div>
                            <button
                              onClick={() => {
                                navigate(m[5]);
                                setChatOpen(false);
                              }}
                              style={{
                                marginTop: 8,
                                width: "100%",
                                padding: "6px 0",
                                borderRadius: 8,
                                background: "#fff2ef",
                                color: "#ff5a3c",
                                fontSize: 11,
                                fontWeight: 700,
                                border: "1px solid #ffdcd6",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 4,
                                cursor: "pointer",
                              }}
                            >
                              Xem phòng này <ExternalLink size={12} />
                            </button>
                          </div>
                        );
                      }
                      const cleanLine = line
                        .replace(/\*\*(.*?)\*\*/g, '"$1"')
                        .replace(/\*(.*?)\*/g, '"$1"')
                        .replace(/\*/g, "");
                      return (
                        <span key={j}>
                          {cleanLine}
                          <br />
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {chatTyping && (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    background: "#fff2ef",
                    color: "#ff5a3c",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Bot size={16} />
                </div>
                <div
                  style={{
                    background: "#ffffff",
                    borderRadius: "16px 16px 16px 4px",
                    padding: "8px 14px",
                    fontSize: 12,
                    color: "#64748b",
                    border: "1px solid #e2e8f0",
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <span>AI đang tìm dữ liệu phòng...</span>
                </div>
              </div>
            )}
          </div>

          {/* GỢI Ý CÂU HỎI NHANH */}
          {chatHistory.length <= 2 && (
            <div
              style={{
                padding: "8px 14px",
                background: "#ffffff",
                borderTop: "1px solid #f1f5f9",
                display: "flex",
                gap: 6,
                overflowX: "auto",
              }}
            >
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => sendChat(s)}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 20,
                    background: "#f1f5f9",
                    color: "#334155",
                    fontSize: 11,
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* INPUT FORM */}
          <div
            style={{
              padding: "12px 14px",
              borderTop: "1px solid #e2e8f0",
              display: "flex",
              gap: 8,
              background: "#ffffff",
            }}
          >
            <input
              value={chatMsg}
              onChange={(e) => setChatMsg(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendChat()}
              placeholder="Hỏi AI về phòng trọ, giá, khu vực..."
              style={{
                flex: 1,
                padding: "9px 14px",
                borderRadius: 20,
                border: "1.5px solid #e2e8f0",
                fontSize: 13,
                outline: "none",
                background: "#f8fafc",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#ff5a3c")}
              onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
            />
            <button
              onClick={() => sendChat()}
              disabled={chatTyping || !chatMsg.trim()}
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                background:
                  chatTyping || !chatMsg.trim()
                    ? "#e2e8f0"
                    : "linear-gradient(135deg, #ff5a3c, #f97316)",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow:
                  chatTyping || !chatMsg.trim()
                    ? "none"
                    : "0 4px 12px rgba(255, 90, 60, 0.3)",
                transition: "all 0.2s ease",
              }}
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}

      {/* NÚT BẬT TRỢ LÝ AI (FLOATING BUTTON) */}
      <button
        onClick={() => setChatOpen((v) => !v)}
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          background: "linear-gradient(135deg, #ff5a3c 0%, #f97316 100%)",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 10px 25px rgba(255, 90, 60, 0.4)",
          transition: "transform 0.2s ease, box-shadow 0.2s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.08)";
          e.currentTarget.style.boxShadow = "0 14px 30px rgba(255, 90, 60, 0.5)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.boxShadow = "0 10px 25px rgba(255, 90, 60, 0.4)";
        }}
      >
        {chatOpen ? <X size={26} /> : <MessageCircle size={26} />}
      </button>
    </div>
  );
}
