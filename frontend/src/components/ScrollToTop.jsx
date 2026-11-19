import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname, search } = useLocation();

  useLayoutEffect(() => {
    // 1. Tắt cơ chế tự động ghi nhớ và khôi phục scroll cũ của trình duyệt
    if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    // Hàm cưỡng chế cuộn đỉnh
    const forceScrollTop = () => {
      try {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      } catch {
        window.scrollTo(0, 0);
      }
      if (document.documentElement) document.documentElement.scrollTop = 0;
      if (document.body) document.body.scrollTop = 0;
    };

    // 2. Cuộn ngay lập tức khi route thay đổi
    forceScrollTop();

    // 3. Khung hình tiếp theo và độ trễ ngắn nhằm ngăn trình duyệt nhảy vị trí do nội dung load API async
    const rafId = requestAnimationFrame(forceScrollTop);
    const timerId = setTimeout(forceScrollTop, 50);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    };
  }, [pathname, search]);

  return null;
}
