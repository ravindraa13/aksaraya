import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../AuthContext";

import SubTestBarChart from "../components/SubTestBarChart";
import ProgressLineChart from "../components/ProgressLineChart";
import PsikotesBarChart from "../components/PsikotesBarChart";

/* ===============================
   MASTER DATA
=============================== */
const TESTS = [
  { key: "Matematika", type: "akademik", subTest: "Matematika" },
  { key: "Bahasa Indonesia", type: "akademik", subTest: "Bahasa Indonesia" },
  { key: "Bahasa Inggris", type: "akademik", subTest: "Bahasa Inggris" },
  { key: "Wawasan Kebangsaan", type: "akademik", subTest: "Wawasan Kebangsaan" },
];

const PSIKOTES_SUBTESTS = [
  { label: "Kecerdasan", type: "psikotes", subCategory: "Kecerdasan" },
  { label: "Kecermatan", type: "psikotes", subCategory: "Kecermatan" },
  { label: "Kepribadian", type: "psikotes", subCategory: "Kepribadian" },
];

export default function ParticipantDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [results, setResults] = useState([]);

  /* ===============================
     FETCH DATA
  =============================== */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/tests/my");
        setResults(Array.isArray(res.data) ? res.data : []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  /* ===============================
     UTIL STATUS
  =============================== */
  const hasDoneTest = (test) => results.some((r) => r.subTest === test);
  const hasDonePsikotes = (sub) =>
    results.some((r) => r.subTest === "Psikotes" && r.subCategory === sub);

  /* ===============================
     START TEST
  =============================== */
  const handleStartTest = (payload) => {
    if (starting) return;
    setStarting(true);
    navigate("/test", { state: payload });
  };

  /* ===============================
     RATA-RATA AKADEMIK
  =============================== */
  const avgScorePerTest = useMemo(() => {
    const map = {};
    results.forEach((r) => {
      if (!map[r.subTest]) map[r.subTest] = { sum: 0, count: 0 };
      map[r.subTest].sum += Number(r.score) || 0;
      map[r.subTest].count += 1;
    });

    return Object.keys(map).map((k) => ({
      subTest: k,
      avgScore: Math.round(map[k].sum / map[k].count),
    }));
  }, [results]);

  /* ===============================
     PERKEMBANGAN SKOR (LINE CHART)
  =============================== */
  const progressData = useMemo(() => {
    return results
      .filter((r) => r.createdAt && r.score !== undefined)
      .map((r) => ({
        createdAt: r.createdAt,
        score: Number(r.score) || 0,
        subTest: r.subTest === "Psikotes" ? "PSIKOTES" : "AKADEMIK",
      }));
  }, [results]);

  /* ===============================
     PSIKOTES PER SUB TES
  =============================== */
  const psikotesBreakdown = useMemo(() => {
    const map = {
      Kecerdasan: [],
      Kecermatan: [],
      Kepribadian: [],
    };

    results.forEach((r) => {
      if (r.subTest === "Psikotes" && map[r.subCategory]) {
        map[r.subCategory].push(Number(r.score) || 0);
      }
    });

    return Object.entries(map).map(([key, values]) => ({
      label: key,
      value:
        values.length > 0
          ? Math.round(values.reduce((a, b) => a + b, 0) / values.length)
          : 0,
    }));
  }, [results]);

  /* ===============================
   SUMMARY CARDS (AMAN)
=============================== */
const summaryStats = useMemo(() => {
  let akademikScores = [];
  let psikotesScores = [];

  results.forEach((r) => {
    if (r.subTest === "Psikotes") {
      psikotesScores.push(Number(r.score) || 0);
    } else {
      akademikScores.push(Number(r.score) || 0);
    }
  });

  const avg = (arr) =>
    arr.length > 0
      ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length)
      : 0;

  return {
    totalTests: results.length,
    avgAkademik: avg(akademikScores),
    avgPsikotes: avg(psikotesScores),
  };
}, [results]);


  /* ===============================
     LOADING
  =============================== */
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Memuat dashboard peserta...
      </div>
    );
  }

  /* ===============================
     RENDER
  =============================== */
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* ================= HEADER ================= */}
            <div className="rounded-2xl shadow-lg bg-gradient-to-r from-blue-700 to-blue-600 text-white px-8 py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-wide">
                  Dashboard Peserta
                </h2>
                <p className="text-sm text-blue-100 mt-1">
                  {user?.email}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <span className="hidden md:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  Realtime Aktif
                </span>

                <button
                  onClick={() => {
                    logout();
                    navigate("/login");
                  }}
                  className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition text-sm font-semibold"
                >
                  Keluar
                </button>
              </div>
            </div>


        {/* ================= SUMMARY ================= */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl shadow p-6">
                <p className="text-sm text-slate-500">Total Tes Dikerjakan</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">
                  {summaryStats.totalTests}
                </p>
              </div>

              <div className="bg-white rounded-2xl shadow p-6">
                <p className="text-sm text-slate-500">Rata-rata Akademik</p>
                <p className="text-3xl font-bold text-indigo-600 mt-2">
                  {summaryStats.avgAkademik}
                </p>
              </div>

              <div className="bg-white rounded-2xl shadow p-6">
                <p className="text-sm text-slate-500">Rata-rata Psikotes</p>
                <p className="text-3xl font-bold text-purple-600 mt-2">
                  {summaryStats.avgPsikotes}
                </p>
              </div>
            </div>


        {/* TES AKADEMIK */}
        <Section title="Tes Akademik">
          <div className="grid md:grid-cols-3 gap-4">
            {TESTS.map((t) => (
              <TestCard
                key={t.key}
                title={t.key}
                status={hasDoneTest(t.subTest)}
                disabled={starting}
                starting={starting}
                onClick={() =>
                  handleStartTest({ type: t.type, subTest: t.subTest })
                }
              />
            ))}
          </div>
        </Section>

        {/* PSIKOTES */}
        <Section title="Psikotes">
          <div className="grid md:grid-cols-3 gap-4">
            {PSIKOTES_SUBTESTS.map((s) => (
              <TestCard
                key={s.label}
                title={s.label}
                status={hasDonePsikotes(s.subCategory)}
                disabled={starting}
                starting={starting}
                onClick={() =>
                  handleStartTest({
                    type: s.type,
                    subTest: "Psikotes",
                    subCategory: s.subCategory,
                  })
                }
              />
            ))}
          </div>
        </Section>

        {/* GRAFIK */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Section title="Rata-rata Skor Akademik">
              {avgScorePerTest.length === 0 ? (
                <Empty text="Belum ada data tes." />
              ) : (
                <div className="h-[280px] rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <SubTestBarChart data={avgScorePerTest} />
                </div>
              )}
            </Section>

            <Section title="Psikotes – Per Sub Tes">
              {psikotesBreakdown.every((p) => p.value === 0) ? (
                <Empty text="Belum ada data psikotes." />
              ) : (
                <div className="h-[280px] rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <PsikotesBarChart data={psikotesBreakdown} />
                </div>
              )}
            </Section>
          </div>

        <Section title="Perkembangan Skor">
          {progressData.length === 0 ? (
            <Empty text="Belum ada progres tes." />
          ) : (
            <div className="h-[300px] rounded-xl border border-slate-200 bg-slate-50 p-4">
            <ProgressLineChart data={progressData} />
          </div>
          )}
        </Section>

      </div>
    </div>
  );
}

/* ===============================
   UI COMPONENTS
=============================== */
function Section({ title, children }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
      <div className="flex items-center justify-between mb-5">
       <h4 className="font-semibold text-slate-800 mb-5 flex items-center gap-2">
        <span className="w-1.5 h-5 rounded-full bg-blue-600" />
          {title}
        </h4>
      </div>
      {children}
    </div>
  );
}

function TestCard({ title, status, disabled, starting, onClick }) {
  return (
    <div className="rounded-xl border border-slate-200 p-5 flex justify-between items-center hover:shadow-md transition bg-white">
      <div>
        <p className="font-semibold text-slate-800">{title}</p>
        <span
          className={`mt-2 inline-block text-xs px-3 py-1 rounded-full ${
            status
              ? "bg-emerald-50 text-emerald-700"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          {status ? "Sudah dikerjakan" : "Belum dikerjakan"}
        </span>
      </div>

      <button
        onClick={onClick}
        disabled={disabled}
        className={`px-4 py-2 text-xs rounded-lg font-semibold transition ${
          disabled
            ? "bg-slate-300 text-white cursor-not-allowed"
            : "bg-blue-600 text-white hover:bg-blue-700"
        }`}
      >
        {starting ? "Memuat..." : "Mulai"}
      </button>
    </div>
  );
}


function Empty({ text }) {
  return (
    <div className="py-12 text-center text-slate-500 text-sm italic">
      {text}
    </div>
  );
}

