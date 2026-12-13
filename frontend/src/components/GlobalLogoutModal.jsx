import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useGlobalToast } from "../context/ToastContext";
import LogoutModal from "./LogoutModal";

export default function GlobalLogoutModal() {
  const { user, isLogoutModalOpen, cancelLogout, logout } = useAuth();
  const { showToast } = useGlobalToast();
  const navigate = useNavigate();

  const handleConfirm = () => {
    logout();
    showToast("Đã đăng xuất thành công! Hẹn gặp lại bạn.", "info");
    navigate("/login");
  };

  return (
    <LogoutModal
      isOpen={isLogoutModalOpen}
      onClose={cancelLogout}
      onConfirm={handleConfirm}
      userName={user?.name}
    />
  );
}

