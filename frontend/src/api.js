// frontend/src/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

/* ===============================
   🟢 AUTO LOAD TOKEN SAAT APP LOAD
   (INI FIX UTAMA, TANPA MEROMBAK)
=============================== */
const savedToken = localStorage.getItem("authToken");
if (savedToken) {
  api.defaults.headers.common["Authorization"] = `Bearer ${savedToken}`;
}

/* ===============================
   TOKEN MANAGEMENT (SUDAH ADA)
=============================== */

// SET TOKEN KE HEADER (saat login)
export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem("authToken", token);
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  }
};

// HAPUS TOKEN (logout)
export const clearAuthToken = () => {
  localStorage.removeItem("authToken");
  delete api.defaults.headers.common["Authorization"];
};

/* ===============================
   SAFETY NET (TAMBAHAN AMAN)
   Pastikan token selalu kebawa
   (termasuk FormData / Upload)
=============================== */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/* ===============================
   PROFILE
=============================== */
export const getProfile = () => api.get("/profile");
export const updateProfile = (data) => api.put("/profile", data);

/* ===============================
   AVATAR
=============================== */
export const uploadAvatar = (formData) =>
  api.post("/auth/avatar", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export default api;