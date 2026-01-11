import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../AuthContext";

// ASSETS (WAJIB IMPORT UNTUK VITE)
import aksarayaLogo from "../assets/aksaraya-logo.png";
import aksarayaBg from "../assets/aksaraya-bg.jpg";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    const res = await login(email, password);
    setBusy(false);

    if (!res.ok) {
      setError(res.message);
      return;
    }

    navigate("/dashboard");
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center relative"
      style={{ backgroundImage: `url(${aksarayaBg})` }}
    >
      {/* OVERLAY */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      {/* CARD */}
      <div className="relative z-10 w-full max-w-6xl rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">

        {/* ================= LEFT BRAND ================= */}
        <div className="hidden md:flex flex-col justify-center px-14 py-16
                        bg-black/30 backdrop-blur-2xl text-white">

          {/* LOGO – DIPERBESAR */}
          <img
            src={aksarayaLogo}
            alt="Aksaraya"
            className="w-32 mb-8 drop-shadow-[0_0_25px_rgba(212,175,55,0.6)]"
          />

          <h1 className="text-4xl font-bold tracking-wide mb-4">
            AKSARAYA
          </h1>

          <p className="italic text-[#D4AF37] mb-6">
            Asah Akal, Jelajahi Cakrawala, Temukan Sejuta Makna
          </p>

          <p className="text-sm text-white/85 leading-relaxed">
            Platform evaluasi dan pengembangan kemampuan yang dirancang
            secara profesional, berwibawa, dan terpercaya untuk
            mendukung masa depan Anda.
          </p>
        </div>

        {/* ================= RIGHT LOGIN ================= */}
        <div className="bg-white/15 backdrop-blur-2xl px-12 py-16 text-slate-800">

          <h2 className="text-2xl font-semibold mb-1 text-white">
              Masuk ke Sistem
            </h2>
            <p className="text-sm text-[#D4AF37] mb-8">
              Silakan login untuk melanjutkan
            </p>

          <form onSubmit={handleSubmit} className="space-y-5 text-sm">
            <div>
              <label className="block mb-1 text-white/90 font-medium">
                Email
              </label>
              <input
                type="email"
                placeholder="email@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-2
                           bg-white/80 focus:outline-none focus:ring-2
                           focus:ring-[#D4AF37]"
                required
              />
            </div>

            <div>
              <label className="block mb-1 text-white/90 font-medium">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-2
                           bg-white/80 focus:outline-none focus:ring-2
                           focus:ring-[#D4AF37]"
                required
              />
            </div>

            {error && (
              <div className="text-red-700 bg-red-50/80 border border-red-200
                              p-2 rounded text-xs">
                {error}
              </div>
            )}

            {/* BUTTON GOLD */}
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-xl font-semibold text-black
                         bg-gradient-to-r from-[#D4AF37] to-[#F5D77A]
                         hover:from-[#E6C767] hover:to-[#F7E39A]
                         transition shadow-lg"
            >
              {busy ? "Memproses..." : "Masuk"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#ffffff]">
            Belum punya akun?{" "}
            <Link
              to="/register"
              className="font-semibold text-[#B8962E] hover:underline"
            >
              Daftar di sini
            </Link>
          </p>

          <p className="mt-10 text-xs text-center text-[#B8962E]">
            © 2026 AKSARAYA · Sistem Evaluasi Profesional
          </p>
        </div>
      </div>
    </div>
  );
}
