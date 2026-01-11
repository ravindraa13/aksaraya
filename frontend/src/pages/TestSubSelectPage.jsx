import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { SUB_TEST_OPTIONS, TEST_TYPES } from "../constants/tests";

export default function TestSubSelectPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // dari ParticipantDashboard: navigate("/test/select", { state: { testType } })
  const testType = location.state?.testType || "psikotest";

  const title =
    TEST_TYPES.find((t) => t.value === testType)?.label || "Tes";

  const subTests = SUB_TEST_OPTIONS[testType];

  const handleStartSubTest = (subTest) => {
    navigate("/test", {
      state: {
        testType,
        subTest,
      },
    });
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* HEADER */}
      <header className="bg-slate-900 text-white px-4 sm:px-6 py-3 sm:py-4 shadow-md flex justify-between items-center">
        <h1 className="text-lg sm:text-xl md:text-2xl font-semibold">
          Pilih Sub-Tes – {title}
        </h1>
        <div className="flex items-center gap-2 sm:gap-3">
          {user && (
            <span className="text-xs sm:text-sm">Halo, {user.name}</span>
          )}
          <button
            onClick={() => navigate("/")}
            className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white text-slate-900 text-xs sm:text-sm hover:bg-slate-100"
          >
            Kembali ke Dashboard
          </button>
        </div>
      </header>

      {/* DAFTAR KARTU SUB-TES */}
      <main className="px-3 sm:px-6 py-6">
        <p className="text-sm text-slate-600 mb-4">
          Silakan pilih sub-tes {title.toLowerCase()}. Setiap sub-tes memiliki
          bank soal dan grafik progresnya masing-masing.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {subTests.map((sub) => (
            <div
              key={sub.value}
              className="bg-white rounded-2xl shadow-md p-4 flex flex-col justify-between"
            >
              <div>
                <h2 className="text-base md:text-lg font-semibold mb-1">
                  {sub.label}
                </h2>
                {/* tempat statistik sub-tes kalau nanti ditambah */}
                <p className="text-xs text-slate-500 mb-4">
                  Total sesi: 0 · Rata-rata skor: 0
                </p>
                <p className="text-xs text-slate-500">
                  Belum ada data untuk sub-tes ini.
                </p>
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={() => handleStartSubTest(sub.value)}
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs sm:text-sm font-semibold hover:bg-slate-800"
                >
                  Mulai Tes
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
