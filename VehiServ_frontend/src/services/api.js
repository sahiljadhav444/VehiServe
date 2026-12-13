import axios from "axios";

/**
 * Only the JWT session token lives in the browser. Every piece of application
 * data (users, bookings, service centres, ratings, payments) is read from and
 * written to the Spring Boot + PostgreSQL backend.
 */
const TOKEN_KEY = "vehiserve_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8081/api").replace(/\/+$/, "");
const baseURL = rawBaseUrl.endsWith("/api") ? rawBaseUrl : `${rawBaseUrl}/api`;

const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  timeout: 60000,
});

api.interceptors.request.use((cfg) => {
  const t = getToken();
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err?.response?.status === 401) clearToken();
    return Promise.reject(err);
  },
);

export const apiErrorMessage = (err, fallback = "Something went wrong.") => {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.response?.data?.error) return err.response.data.error;
  if (err?.response?.status === 401) return "Invalid email or password.";
  if (err?.response?.status === 403) return "You are not allowed to do that.";
  if (err?.code === "ECONNABORTED") return "Server is waking up (timeout). Please try again in a few seconds.";
  if (err?.code === "ERR_NETWORK") return "Cannot reach the server. Is the backend running?";
  return fallback;
};

export default api;
