import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname, search } = useLocation();

  useLayoutEffect(() => {
    if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const forceScrollTop = () => {
      try {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      } catch {
        window.scrollTo(0, 0);
      }
      if (document.documentElement) document.documentElement.scrollTop = 0;
      if (document.body) document.body.scrollTop = 0;

      // Đồng thời đưa mọi vùng cuộn nội bộ (LandlordSidebar/AdminSidebar main, danh sách phòng) lên đỉnh
      document.querySelectorAll("main, .home-rooms-column").forEach((el) => {
        if (el && typeof el.scrollTop === "number") {
          el.scrollTop = 0;
        }
      });
    };

    forceScrollTop();

    const rafId = requestAnimationFrame(forceScrollTop);
    const timer1 = setTimeout(forceScrollTop, 60);
    const timer2 = setTimeout(forceScrollTop, 180);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [pathname, search]);

  return null;
}
