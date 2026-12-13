import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

function normalizeUser(u) {
  if (!u || typeof u !== "object") return null;
  const resolvedId = u.id ?? u._id ?? null;
  return resolvedId !== null ? { ...u, id: resolvedId, _id: resolvedId } : u;
}

function parseUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw && raw !== "undefined" ? normalizeUser(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(parseUser);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const login = (token, userData) => {
    const norm = normalizeUser(userData);
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(norm));
    setUser(norm);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setIsLogoutModalOpen(false);
  };

  const requestLogout = () => {
    setIsLogoutModalOpen(true);
  };

  const cancelLogout = () => {
    setIsLogoutModalOpen(false);
  };

  // Đồng bộ user khi cập nhật từ Profile
  const updateUser = (userData) => {
    const norm = normalizeUser(userData);
    localStorage.setItem("user", JSON.stringify(norm));
    setUser(norm);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        requestLogout,
        cancelLogout,
        isLogoutModalOpen,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth phải dùng trong AuthProvider");
  return ctx;
}