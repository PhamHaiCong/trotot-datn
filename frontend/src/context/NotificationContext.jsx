import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { io as socketIO } from "socket.io-client";
import api from "../utils/axiosInstance";
import { useAuth } from "./AuthContext";
import { useGlobalToast } from "./ToastContext";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const { showToast } = useGlobalToast();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const socketRef = useRef(null);
  const userId = user?.id || user?._id || null;

  const refreshNotifications = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await api.get("/api/notifications");
      const list = Array.isArray(res.data?.notifications) ? res.data.notifications : [];
      setNotifications(list);
      setUnreadCount(
        typeof res.data?.unreadCount === "number"
          ? res.data.unreadCount
          : list.filter((n) => !n.read).length
      );
    } catch {}
  }, [userId]);

  const refreshUnreadMessages = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await api.get("/api/messages/conversations");
      const total = (res.data || []).reduce((sum, conv) => {
        const count =
          conv.unreadCount?.[userId] ??
          conv.unreadCount?.[String(userId)] ??
          0;
        return sum + count;
      }, 0);
      setUnreadMessagesCount(total);
    } catch {}
  }, [userId]);

  const markAsRead = useCallback(async (id) => {
    if (!id) return;
    let wasUnread = false;
    setNotifications((prev) =>
      prev.map((n) => {
        if (String(n.id) === String(id)) {
          if (!n.read) wasUnread = true;
          return { ...n, read: true };
        }
        return n;
      })
    );
    if (wasUnread) {
      setUnreadCount((c) => Math.max(0, c - 1));
    }
    try {
      await api.put(`/api/notifications/${id}/read`, {});
    } catch {}
  }, []);

  const markAllAsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
    try {
      await api.put("/api/notifications/read-all", {});
    } catch {}
  }, []);

  useEffect(() => {
    if (!userId) {
      setNotifications([]);
      setUnreadCount(0);
      setUnreadMessagesCount(0);
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    refreshNotifications();
    refreshUnreadMessages();

    const socket = socketIO(API, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
      timeout: 6000,
    });
    socketRef.current = socket;

    const joinRoom = () => {
      socket.emit("join", userId);
    };

    socket.on("connect", joinRoom);
    socket.on("reconnect", () => {
      joinRoom();
      refreshNotifications();
      refreshUnreadMessages();
    });

    socket.on("new_notification", (notif) => {
      if (!notif) return;
      setNotifications((prev) => {
        const exists = prev.some((n) => String(n.id) === String(notif.id));
        if (exists) return prev;
        return [notif, ...prev].slice(0, 40);
      });
      setUnreadCount((c) => c + 1);
      const text = notif.body ? `${notif.title}: ${notif.body}` : notif.title || "Bạn có thông báo mới";
      showToast(text, "info", 5500);
      window.dispatchEvent(new CustomEvent("trotot:notification", { detail: notif }));
    });

    socket.on("new_message", (msg) => {
      if (!msg) return;
      if (String(msg.sender_id) === String(userId)) return;
      setUnreadMessagesCount((c) => c + 1);
      if (!window.location.pathname.startsWith("/messages")) {
        const senderName = msg.sender?.name || "Người dùng";
        const snippet = String(msg.content || "").slice(0, 60);
        showToast(`Tin nhắn mới từ ${senderName}: ${snippet}`, "info", 4500);
      }
    });

    return () => {
      socket.off("connect", joinRoom);
      socket.off("new_notification");
      socket.off("new_message");
      socket.disconnect();
      socketRef.current = null;
    };
  }, [userId, refreshNotifications, refreshUnreadMessages, showToast]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        unreadMessagesCount,
        setUnreadMessagesCount,
        markAsRead,
        markAllAsRead,
        refreshNotifications,
        refreshUnreadMessages,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    return {
      notifications: [],
      unreadCount: 0,
      unreadMessagesCount: 0,
      setUnreadMessagesCount: () => {},
      markAsRead: () => {},
      markAllAsRead: () => {},
      refreshNotifications: () => {},
      refreshUnreadMessages: () => {},
    };
  }
  return ctx;
}
