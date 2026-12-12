const configuredOrigin = import.meta.env.VITE_BACKEND_URL?.trim().replace(/\/+$/, "");
const isPublicVercelSite = typeof window !== "undefined" && window.location.hostname === "analyzer-101.vercel.app";

// The public frontend proxies API traffic through Vercel. Docker serves both on one origin.
export const API_BASE_URL = import.meta.env.DEV
  ? configuredOrigin || "http://127.0.0.1:8000"
  : isPublicVercelSite ? "/aia-api" : configuredOrigin || "";
