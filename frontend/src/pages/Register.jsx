import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../AuthContext";

import aksarayaLogo from "../assets/aksaraya-logo.png";
import aksarayaBg from "../assets/aksaraya-bg.jpg";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name || !email || !password) {
      setError("Semua field wajib diisi.");
      return;
    }

    setLoading(true);
    const result = await register(name, email, password);
    setLoading(false);

    if (!result.ok) {
      setError(result.message || "Registrasi gagal.");
      return;
    }

    navigate("/login");
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center relative"
      style={{ backgroundImage: `url(${aksarayaBg})` }}
    >
      {/* overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* CARD */}
      <div className="relative z-10 w-full max-w-5xl mx-4 grid grid-cols-1 md:grid-cols-2 rounded-3xl overflow-hidden shadow-2xl">

        {/* LEFT BRAND */}
        <div className="bg-gradient-to-br from-black/70 to-black/40 backdrop-blur-xl p-10 flex flex-col justify-center text-white">
          <img
            src={aksarayaLogo}
            alt="Aksaraya"
            className="w-24 mb-6"
          />

          <h1 className="text-3xl font-bold tracking-wide mb-3">
            AKSARAYA
          </h1>

          <p className="italic text-[#D4AF37] mb-6">
            Asah Akal, Jelajahi Cakrawala, Temukan Sejuta Makna
          </p>

          <p className="text-sm text-white/80 leading-relaxed">
            Platform evaluasi dan pengembangan kemampuan yang dirancang
            secara profesional, berwibawa, dan terpercaya untuk
            mendukung masa depan Anda.
          </p>
        </div>

        {/* RIGHT FORM */}
        <div className="bg-white/90 backdrop-blur-xl p-10 flex flex-col justify-center">
          <h2 className="text-2xl font-semibold text-slate-900 mb-1">
            Daftar Akun
          </h2>
          <p className="text-sm text-slate-600 mb-8">
            Buat akun untuk mulai menggunakan sistem AKSARAYA
          </p>

          <form onSubmit={handleSubmit} className="space-y-4 text-sm">
            <div>
              <label className="block mb-1 text-slate-700 font-medium">
                Nama Lengkap
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-2
                           bg-white text-slate-900 placeholder-slate-400
                           focus:outline-none focus:ring-2
                           focus:ring-[#D4AF37]"
                placeholder="Nama lengkap Anda"
              />
            </div>

            <div>
              <label className="block mb-1 text-slate-700 font-medium">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-2
                           bg-white text-slate-900 placeholder-slate-400
                           focus:outline-none focus:ring-2
                           focus:ring-[#D4AF37]"
                placeholder="email@domain.com"
              />
            </div>

            <div>
              <label className="block mb-1 text-slate-700 font-medium">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-2
                           bg-white text-slate-900 placeholder-slate-400
                           focus:outline-none focus:ring-2
                           focus:ring-[#D4AF37]"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="text-red-600 text-sm bg-red-50 p-2 rounded">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 rounded-lg font-semibold text-white
                         bg-gradient-to-r from-[#C9A227] to-[#D4AF37]
                         hover:brightness-110 transition"
            >
              {loading ? "Memproses..." : "Daftar"}
            </button>
          </form>

          <p className="mt-6 text-sm text-center text-slate-600">
            Sudah punya akun?{" "}
            <Link to="/login" className="font-semibold text-[#C9A227]">
              Masuk di sini
            </Link>
          </p>

          <p className="mt-6 text-xs text-center text-slate-400">
            © 2026 AKSARAYA · Sistem Evaluasi Profesional
          </p>
        </div>
      </div>
    </div>
  );
}
