import axios from "axios";

// The backend base URL is injected at build time via VITE_API_URL.
// Falls back to localhost for local development without Docker.
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

// Normalise backend error messages so the UI can show something useful.
export function getErrorMessage(error) {
  const detail = error?.response?.data?.detail;
  if (Array.isArray(detail)) {
    return detail.map((d) => d.msg || JSON.stringify(d)).join(", ");
  }
  if (typeof detail === "string") return detail;
  return error?.message || "An unexpected error occurred.";
}

export default api;
