const configuredOrigin = import.meta.env.VITE_BACKEND_URL?.trim().replace(/\/+$/, "");

// A combined Docker deployment serves the web app and API on one origin.
export const API_BASE_URL = configuredOrigin || (import.meta.env.DEV ? "http://127.0.0.1:8000" : "");
