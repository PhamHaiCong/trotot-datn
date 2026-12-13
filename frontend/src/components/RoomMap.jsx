import { useState, useEffect, useRef } from "react";
import { SkeletonBox } from "./Skeleton";

export default function RoomMap({ address, title }) {
  const [shouldLoad, setShouldLoad] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!address) return;
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const t = setTimeout(() => setShouldLoad(true), 250);
      return () => clearTimeout(t);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "150px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [address]);

  if (!address) return null;

  const query = encodeURIComponent(address + ", Việt Nam");
  const src = `https://maps.google.com/maps?q=${query}&output=embed&hl=vi&z=16`;

  return (
    <div
      ref={wrapRef}
      style={{
        borderRadius: 16,
        overflow: "hidden",
        border: "1.5px solid #e5e2da",
        position: "relative",
        minHeight: 260,
        background: "#f8fafc",
      }}
    >
      {!loaded && (
        <div style={{ position: "absolute", inset: 0, zIndex: 1 }}>
          <SkeletonBox height={260} borderRadius={0} />
        </div>
      )}
      {shouldLoad && (
        <iframe
          title={title}
          src={src}
          width="100%"
          height="260"
          style={{ border: 0, display: "block", position: "relative", zIndex: 2 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setLoaded(true)}
        />
      )}
    </div>
  );
}
