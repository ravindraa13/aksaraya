import { createContext, useContext, useEffect, useState } from "react";
import api, { setAuthToken, clearAuthToken } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /* =========================
     LOAD USER DARI TOKEN
  ========================= */
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    setAuthToken(token);

    api
      .get("/auth/me") // ⬅️ SESUAI BACKEND
      .then((res) => {
        setUser(res.data.user);
      })
      .catch(() => {
        clearAuthToken();
        localStorage.removeItem("token");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  /* =========================
     LOGIN
  ========================= */
  const login = async (email, password) => {
    try {
      const res = await api.post("/auth/login", { email, password });

      // simpan token
      localStorage.setItem("token", res.data.token);
      setAuthToken(res.data.token);

      setUser(res.data.user);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        message: err?.response?.data?.message || "Login gagal",
      };
    }
  };

  /* =========================
     REGISTER
  ========================= */
  const register = async (name, email, password) => {
    try {
      await api.post("/auth/register", {
        name,
        email,
        password,
      });
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        message: err?.response?.data?.message || "Registrasi gagal",
      };
    }
  };

  /* =========================
     REFRESH PROFILE (WAJIB)
     Dipanggil setelah:
     - upload avatar
     - update nama
  ========================= */
  const refreshProfile = async () => {
    try {
      const res = await api.get("/auth/me"); // ⬅️ FIX
      setUser(res.data.user);
    } catch (err) {
      clearAuthToken();
      localStorage.removeItem("token");
      setUser(null);
    }
  };

  /* =========================
     LOGOUT
  ========================= */
  const logout = () => {
    clearAuthToken();
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        refreshProfile, // ⬅️ PENTING UNTUK AVATAR
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}