import axios from "axios";
import { Capacitor } from "@capacitor/core";

let localApiUrl =
  import.meta.env.VITE_API_URL_LOCAL ||
  `http://localhost:${import.meta.env.VITE_PORT || 5000}/api`;
if (localApiUrl && !localApiUrl.endsWith("/api") && !localApiUrl.endsWith("/api/")) {
  localApiUrl = localApiUrl.replace(/\/+$/, "") + "/api";
}

let remoteApiUrl = import.meta.env.VITE_API_URL || "https://health-931r.onrender.com/api";
if (remoteApiUrl && !remoteApiUrl.endsWith("/api") && !remoteApiUrl.endsWith("/api/")) {
  remoteApiUrl = remoteApiUrl.replace(/\/+$/, "") + "/api";
}

const isNative = typeof Capacitor !== "undefined" && Capacitor.isNativePlatform && Capacitor.isNativePlatform();
const platform = typeof Capacitor !== "undefined" ? Capacitor.getPlatform() : 'web';

if (platform === 'android' && localApiUrl.includes('localhost')) {
  localApiUrl = localApiUrl.replace('localhost', '10.0.2.2');
}

const API_URL = isNative
  ? (import.meta.env.VITE_USE_LOCAL === 'true' ? localApiUrl : remoteApiUrl)
  : typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
    ? localApiUrl
    : remoteApiUrl;

const api = axios.create({
  baseURL: API_URL,
  timeout: 25000,
  withCredentials: !isNative,
  headers: {
    "Content-Type": "application/json",
  },
});

// Pre-warm cloud backend (non-blocking) to avoid cold-start stalls on mobile Login/Signup
export const wakeBackend = () => {
  try {
    const rootUrl = API_URL.replace(/\/api\/?$/, "");
    fetch(`${rootUrl}/health`, { method: "GET", keepalive: true }).catch(() => {});
  } catch {}
};

function getAuthToken(url) {
  if (url && url.startsWith("/admin")) {
    return localStorage.getItem("admin_token") || localStorage.getItem("token") || null;
  }
  return localStorage.getItem("token") || localStorage.getItem("admin_token") || null;
}

// Request interceptor for tokens
api.interceptors.request.use((config) => {
  const token = getAuthToken(config.url);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Response interceptor for easy data access and error handling
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    const method = error.config?.method?.toUpperCase();
    const url = error.config?.url;
    const status = error.response?.status;

    let rawData = error.response?.data;
    if (typeof rawData === "string") {
      try {
        rawData = JSON.parse(rawData);
      } catch {
        // Keep string as-is
      }
    }

    let message =
      (typeof rawData === "object" && (rawData?.error?.message || rawData?.error || rawData?.message || rawData?.errors?.[0]?.msg)) ||
      (error.code === "ECONNABORTED"
        ? "Server is taking longer to wake up. Please tap Sign In again."
        : error.message === "Network Error"
        ? "Cannot reach HealthPulse server. Check your internet connection."
        : error.message);

    if (typeof message !== "string") {
      message = JSON.stringify(message);
    }

    console.error(`[API Error] ${method} ${url} (${status || "NET"}):`, message);
    const enrichedError = new Error(message);
    enrichedError.status = status;
    enrichedError.code = error.code;
    return Promise.reject(enrichedError);
  }
);

export { api, API_URL };
export default api;