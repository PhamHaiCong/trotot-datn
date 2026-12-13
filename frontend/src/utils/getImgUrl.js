const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

export const DEFAULT_ROOM_IMAGE =
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80";

export const DEFAULT_AVATAR =
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80";

export function getImgUrl(path) {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const baseApi = API ? (API.endsWith("/") ? API.slice(0, -1) : API) : "http://localhost:5000";
  return `${baseApi}${cleanPath}`;
}

export function handleImgError(e, fallback = DEFAULT_ROOM_IMAGE) {
  if (e?.currentTarget && e.currentTarget.src !== fallback) {
    e.currentTarget.onerror = null;
    e.currentTarget.src = fallback;
  }
}
