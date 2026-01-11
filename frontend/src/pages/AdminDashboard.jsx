import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

import SubTestBarChart from "../components/SubTestBarChart";
import PsikotesBarChart from "../components/PsikotesBarChart";
import ProgressLineChart from "../components/ProgressLineChart";
import EmptyState from "../components/EmptyState";
import SkeletonCard from "../components/SkeletonCard";

/* ===============================
   KONFIGURASI (ASLI – TIDAK DIUBAH)
=============================== */
const ALL_SUBTESTS = [
  "Matematika",
  "Bahasa Indonesia",
  "Bahasa Inggris",
  "Wawasan Kebangsaan",
  "Psikotes",
];

const PSIKOTES_VALID = ["Kecerdasan", "Kecermatan", "Kepribadian"];
const POLLING_INTERVAL = 10000;

/* ===============================
   FRONTEND LOCK MAPPING (ASLI)
=============================== */
const TEST_CLASSIFICATION = {
  Matematika: "AKADEMIK",
  "Bahasa Indonesia": "AKADEMIK",
  "Bahasa Inggris": "AKADEMIK",
  "Wawasan Kebangsaan": "AKADEMIK",
  Logika: "AKADEMIK",

  Kecerdasan: "PSIKOTES",
  Kecermatan: "PSIKOTES",
  Kepribadian: "PSIKOTES",
};

export default function AdminDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState([]);
  const [trendData, setTrendData] = useState(null);
  const [globalProgress, setGlobalProgress] = useState([]);
  const [usersList, setUsersList] = useState([]);


  const [timeMode, setTimeMode] = useState("ALL"); // ALL | DAILY | MONTHLY
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [showAkademik, setShowAkademik] = useState(true);
  const [showPsikotes, setShowPsikotes] = useState(true);
  const [visibleUsers, setVisibleUsers] = useState({});


  const [viewMode, setViewMode] = useState("GLOBAL");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [openGroups, setOpenGroups] = useState({});
  const trendCacheRef = useRef({
    key: null,
    data: null,
    time: 0,
  });

  /* =========================
     FETCH ADMIN (REALTIME)
  ========================= */
  const fetchAdminData = useCallback(async (showLoader = false) => {
  if (showLoader) setLoading(true);

  try {
    const params = {};

    if (timeMode === "DAILY" && selectedDate) {
      params.mode = "daily";
      params.date = selectedDate;
    }

    if (timeMode === "MONTHLY" && selectedMonth && selectedYear) {
      params.mode = "monthly";
      params.month = selectedMonth;
      params.year = selectedYear;
    }

    const res = await api.get("/tests/admin", { params });
    setResults(Array.isArray(res.data) ? res.data : []);
  } finally {
    if (showLoader) setLoading(false);
  }
}, [timeMode, selectedDate, selectedMonth, selectedYear]);

/* ===============================
   TREND CACHE KEY (AMAN)
=============================== */
const hashTrendKey = (mode, timeMode, date, month, year) =>
  `${mode}-${timeMode}-${date || ""}-${month || ""}-${year || ""}`;

/* ===============================
   TREND GLOBAL PER USER (AGREGAT)
=============================== */
const trendPerUserData = useMemo(() => {
  if (!Array.isArray(results) || results.length === 0) return [];

  const map = {};

  results.forEach((r) => {
    if (!r.user || !r.createdAt) return;

    const userId = r.user._id;
    const userName = r.user.name || "User";

    if (!map[userId]) {
      map[userId] = {
        name: userName,
        akademik: {},
        psikotes: {},
      };
    }

    const dateLabel = new Date(r.createdAt).toLocaleDateString("id-ID");
    const score = Number(r.score) || 0;

    if (r.subTest === "Psikotes") {
      if (!map[userId].psikotes[dateLabel])
        map[userId].psikotes[dateLabel] = [];
      map[userId].psikotes[dateLabel].push(score);
    } else {
      if (!map[userId].akademik[dateLabel])
        map[userId].akademik[dateLabel] = [];
      map[userId].akademik[dateLabel].push(score);
    }
  });

  const avg = (arr) =>
    arr.length
      ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length)
      : null;

  const finalData = [];

  Object.values(map).forEach((u) => {
    Object.entries(u.akademik).forEach(([date, scores]) => {
      finalData.push({
        createdAt: date,
        score: avg(scores),
        subTest: "AKADEMIK",
        userLabel: u.name,
      });
    });

    Object.entries(u.psikotes).forEach(([date, scores]) => {
      finalData.push({
        createdAt: date,
        score: avg(scores),
        subTest: "PSIKOTES",
        userLabel: u.name,
      });
    });
  });

  return finalData;
}, [results]);

/* ===============================
   FILTER TREND (GLOBAL ONLY)
=============================== */
const filteredTrendPerUserData = useMemo(() => {
  return trendPerUserData.filter((d) => {
    if (d.subTest === "AKADEMIK" && !showAkademik) return false;
    if (d.subTest === "PSIKOTES" && !showPsikotes) return false;

    if (d.userLabel && visibleUsers[d.userLabel] === false) {
      return false;
    }

    return true;
  });
}, [trendPerUserData, showAkademik, showPsikotes, visibleUsers]);

/* =========================
   FETCH TREND GLOBAL
========================= */
const fetchTrendData = useCallback(async () => {
  if (viewMode !== "GLOBAL") return;

  const key = hashTrendKey(
    "GLOBAL",
    timeMode,
    selectedDate,
    selectedMonth,
    selectedYear
  );

  // 🔒 CACHE HIT
  if (trendCacheRef.current.key === key) {
    setTrendData(trendCacheRef.current.data);
    return;
  }

  try {
    let mode = "harian";
    if (timeMode === "MONTHLY") mode = "bulanan";

    const res = await api.get("/admin/dashboard/trend", {
      params: { mode },
    });

    trendCacheRef.current = {
      key,
      data: res.data,
      time: Date.now(),
    };

    setTrendData(res.data);
  } catch (e) {
    console.error("Gagal memuat trend global", e);
  }
}, [viewMode, timeMode, selectedDate, selectedMonth, selectedYear]);


  useEffect(() => {
  fetchAdminData(true);
  const i = setInterval(() => fetchAdminData(false), POLLING_INTERVAL);
  return () => clearInterval(i);
}, [fetchAdminData]);

useEffect(() => {
  const t = setTimeout(() => {
    fetchTrendData();
  }, 500); // debounce 500ms

  return () => clearTimeout(t);
}, [fetchTrendData]);

useEffect(() => {
  const fetchGlobalProgress = async () => {
    try {
      const res = await api.get("/tests/global-progress");
      console.log("GLOBAL PROGRESS RAW:", res.data); // 🔴 WAJIB
      setGlobalProgress(res.data);
    } catch {
      setGlobalProgress([]);
    }
  };

  fetchGlobalProgress();
}, []);

useEffect(() => {
  const fetchUsers = async () => {
    try {
      const res = await api.get("/admin/users");
      setUsersList(Array.isArray(res.data) ? res.data : []);
    } catch {
      setUsersList([]);
    }
  };

  fetchUsers();
}, []);


/* =========================
   NORMALISASI GLOBAL PROGRESS (WAJIB)
========================= */
const mappedGlobalProgress = useMemo(() => {
  if (!Array.isArray(globalProgress)) return [];

  const rows = [];

  globalProgress.forEach(d => {
    if (d.akademik !== null && d.akademik !== undefined) {
      rows.push({
        createdAt: d.date,
        score: Number(d.akademik),
        subTest: "AKADEMIK",
      });
    }

    if (d.psikotes !== null && d.psikotes !== undefined) {
      rows.push({
        createdAt: d.date,
        score: Number(d.psikotes),
        subTest: "PSIKOTES",
      });
    }
  });

  return rows;
}, [globalProgress]);



  /* =========================
     USER LIST
  ========================= */
  const users = useMemo(() => {
    const map = {};
    results.forEach((r) => r.user && (map[r.user._id] = r.user));
    return Object.values(map);
  }, [results]);
  
  /* =========================
   INSIGHT: TOP & LOWEST PERFORMER
========================= */
const performerStats = useMemo(() => {
  if (!Array.isArray(results) || results.length === 0) return [];

  const map = {};

  results.forEach((r) => {
    if (!r.user?._id) return;

    if (!map[r.user._id]) {
      map[r.user._id] = {
        userId: r.user._id,
        name: r.user.name || "User",
        total: 0,
        count: 0,
      };
    }

    map[r.user._id].total += Number(r.score) || 0;
    map[r.user._id].count += 1;
  });

  return Object.values(map)
    .map((u) => ({
      ...u,
      avg: u.count ? Math.round(u.total / u.count) : 0,
    }))
    .sort((a, b) => b.avg - a.avg);
}, [results]);

const topPerformers = useMemo(
  () => performerStats.slice(0, 3),
  [performerStats]
);

const lowestPerformers = useMemo(
  () => performerStats.slice(-3).reverse(),
  [performerStats]
);

  /* =========================
     USER RESULTS
  ========================= */
  const userResults = useMemo(() => {
    return selectedUserId
      ? results.filter((r) => r.user?._id === selectedUserId)
      : [];
  }, [results, selectedUserId]);

  /* =========================
     LOCKED USER RESULTS
  ========================= */
  const lockedUserResults = useMemo(() => {
    return userResults.map((r) => {
      let label = r.subTest;

      if (r.subTest === "Psikotes") {
        label = PSIKOTES_VALID.includes(r.subCategory)
          ? r.subCategory
          : "Logika";
      }

      return {
        ...r,
        __lockedLabel: label,
        __lockedType: TEST_CLASSIFICATION[label] || "AKADEMIK",
      };
    });
  }, [userResults]);

  /* =========================
     GROUPING PER USER
  ========================= */
  const groupedResults = useMemo(() => {
    const g = {};
    lockedUserResults.forEach((r) => {
      const key =
        r.__lockedType === "PSIKOTES"
          ? `Psikotes – ${r.__lockedLabel}`
          : r.__lockedLabel;

      if (!g[key]) g[key] = [];
      g[key].push(r);
    });
    return g;
  }, [lockedUserResults]);

  /* =========================
     REALTIME SUMMARY (INI FIX UTAMA)
  ========================= */
  const realtimeSummarySubTest = useMemo(() => {
    const map = {};
    results.forEach((r) => {
      if (!map[r.subTest]) map[r.subTest] = { sum: 0, count: 0 };
      map[r.subTest].sum += r.score || 0;
      map[r.subTest].count += 1;
    });

    return ALL_SUBTESTS.map((t) => ({
      subTest: t,
      avgScore: map[t]
        ? Math.round(map[t].sum / map[t].count)
        : 0,
    }));
  }, [results]);

  const realtimeSummaryPsikotes = useMemo(() => {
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
    label: key, // 🔑 INI YANG DIBUTUHKAN CHART
    value:
      values.length > 0
        ? Math.round(values.reduce((a, b) => a + b, 0) / values.length)
        : 0,
  }));
}, [results]);


  /* =========================
     DOWNLOAD PDF
  ========================= */
  const downloadPdf = async (url, filename) => {
    const res = await api.get(url, { responseType: "blob" });
    const blob = new Blob([res.data], { type: "application/pdf" });
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(link.href);
  };

  const toggleUserStatus = async (userId, currentStatus) => {
  try {
    await api.patch(`/admin/users/${userId}/status`, {
      isActive: !currentStatus,
    });

    // update lokal (TANPA refetch)
    setUsersList((prev) =>
      prev.map((u) =>
        u._id === userId ? { ...u, isActive: !currentStatus } : u
      )
    );
  } catch (err) {
    alert("Gagal mengubah status user");
  }
};


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Memuat dashboard admin...
      </div>
    );
  }

  /* =========================
     RENDER
  ========================= */
  /* =========================
   RENDER
========================= */
return (
  <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 p-6">
    <div className="max-w-7xl mx-auto space-y-6">

      {/* ================= HEADER ================= */}
      <div className="rounded-2xl shadow-lg bg-gradient-to-r from-blue-800 to-blue-700 text-white px-8 py-6 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Admin Dashboard</h2>
          <p className="text-sm text-blue-100">
            Monitoring progres peserta (Realtime)
          </p>
        </div>
        <button
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20"
        >
          Keluar
        </button>
      </div>

      {/* ================= MODE + ACTION BAR ================= */}
      <div className="bg-white rounded-2xl shadow p-4 flex justify-between items-center">
        <div className="flex gap-2">
          <button
            onClick={() => {
              setViewMode("GLOBAL");
              setSelectedUserId("");
            }}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              viewMode === "GLOBAL"
                ? "bg-blue-600 text-white"
                : "border border-slate-300 text-slate-700 hover:bg-slate-50"
            }`}
          >
            🌐 Global
          </button>

          <button
            onClick={() => setViewMode("USER")}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              viewMode === "USER"
                ? "bg-blue-600 text-white"
                : "border border-slate-300 text-slate-700 hover:bg-slate-50"
            }`}
          >
            👤 Per Peserta
          </button>

                  {viewMode === "GLOBAL" && (
          <div className="flex items-center gap-3 ml-6">
            <select
              value={timeMode}
              onChange={(e) => setTimeMode(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm"
            >
              <option value="ALL">Semua Waktu</option>
              <option value="DAILY">Harian</option>
              <option value="MONTHLY">Bulanan</option>
            </select>

            {timeMode === "DAILY" && (
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm"
              />
            )}

            {timeMode === "MONTHLY" && (
              <>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="border rounded-lg px-3 py-2 text-sm"
                >
                  {[...Array(12)].map((_, i) => (
                    <option key={i} value={i + 1}>
                      {new Date(0, i).toLocaleString("id-ID", { month: "long" })}
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  placeholder="Tahun"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="border rounded-lg px-3 py-2 text-sm w-24"
                />
              </>
            )}
          </div>
        )}
        </div>

        {/* ACTION BUTTON */}
        <div className="flex gap-3">
          {viewMode === "GLOBAL" && (
            <button
              onClick={() => {
                const pdfParams = new URLSearchParams();

                if (timeMode === "DAILY" && selectedDate) {
                  pdfParams.append("type", "harian");
                  pdfParams.append("tanggal", selectedDate);
                }

                if (timeMode === "MONTHLY") {
                  pdfParams.append("type", "bulanan");
                  pdfParams.append("bulan", selectedMonth);
                  pdfParams.append("tahun", selectedYear);
                }

                pdfParams.append("showAkademik", showAkademik);
                pdfParams.append("showPsikotes", showPsikotes);

                Object.entries(visibleUsers).forEach(([name, visible]) => {
                  if (visible === false) {
                    pdfParams.append("excludeUsers", name);
                  }
                });

                downloadPdf(
                  `/admin/report/global?${pdfParams.toString()}`,
                  "laporan_global_simulasi_tes.pdf"
                );
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl shadow-md transition"
            >
              📄 Unduh Laporan Global
            </button>
          )}

          <button
            onClick={() => navigate("/upload")}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl shadow transition"
          >
            Upload Bank Soal
          </button>
        </div>
      </div>

      {viewMode === "GLOBAL" && (
  <section className="space-y-6">

    {/* ================= TOP METRICS (3 KOLOM) ================= */}
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <DashboardCard title="Peserta Aktif">
        {loading ? (
          <SkeletonCard lines={2} />
        ) : (
          <p className="text-3xl font-bold text-blue-600">{users.length}</p>
        )}
      </DashboardCard>

      <DashboardCard title="Total Tes">
        <p className="text-3xl font-bold text-indigo-600">{results.length}</p>
      </DashboardCard>

      <DashboardCard title="Status Sistem">
        <p className="text-green-600 font-semibold">Realtime Aktif</p>
      </DashboardCard>
    </div>

    {/* ================= INSIGHT ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DashboardCard title="🏆 Top Performer">
            {loading ? (
              <SkeletonCard lines={4} />
            ) : topPerformers.length === 0 ? (
              <EmptyState message="Belum ada data performa peserta" />
            ) : (
              <ul className="space-y-3">
                {topPerformers.map((u, i) => (
                  <li
                    key={u.userId}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-bold">
                        {i + 1}
                      </span>
                      <span className="font-medium">{u.name}</span>
                    </div>
                    <span className="font-semibold text-emerald-700">
                      {u.avg}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </DashboardCard>

          <DashboardCard title="⚠️ Lowest Performer">
            {loading ? (
              <SkeletonCard lines={4} />
            ) : lowestPerformers.length === 0 ? (
              <EmptyState message="Belum ada data performa peserta" />
            ) : (
              <ul className="space-y-3">
                {lowestPerformers.map((u, i) => (
                  <li
                    key={u.userId}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-sm font-bold">
                        {i + 1}
                      </span>
                      <span className="font-medium">{u.name}</span>
                    </div>
                    <span className="font-semibold text-amber-700">
                      {u.avg}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </DashboardCard>
        </div>

    {/* ================= ANALYTICS (2 KOLOM) ================= */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <DashboardCard title="Rata-rata Skor per Tes">
        {loading ? (
          <SkeletonCard lines={6} />
        ) : realtimeSummarySubTest.length === 0 ? (
          <EmptyState message="Belum ada data tes tersedia" />
        ) : (
          <SubTestBarChart data={realtimeSummarySubTest} />
        )}
      </DashboardCard>

      <DashboardCard title="Psikotes per Tipe">
        <PsikotesBarChart
          key={`psikotes-${results.length}`}
          data={realtimeSummaryPsikotes}
        />
      </DashboardCard>
    </div>

   {/* ================= TREND GLOBAL ================= */}
        <DashboardCard
          title={`Tren Global ${
            timeMode === "MONTHLY" ? "Bulanan" : "Harian"
          }`}
        >
          {loading ? (
            <SkeletonCard lines={8} />
          ) : trendData ? (
            <ProgressLineChart
              data={[
                ...trendData.labels.map((label, i) => ({
                  createdAt: label,
                  score: trendData.datasets.AKADEMIK[i],
                  subTest: "AKADEMIK",
                })),
                ...trendData.labels.map((label, i) => ({
                  createdAt: label,
                  score: trendData.datasets.PSIKOTES[i],
                  subTest: "PSIKOTES",
                })),
              ]}
            />
          ) : (
            <EmptyState message="Data tren global belum tersedia untuk periode ini" />
          )}
        </DashboardCard>    

    {/* ================= TREND PER PESERTA ================= */}
    <DashboardCard title="Trend Global per Peserta">
      <div className="flex gap-4 mb-4 flex-wrap text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={showAkademik}
            onChange={() => setShowAkademik(v => !v)}
          />
          Akademik
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={showPsikotes}
            onChange={() => setShowPsikotes(v => !v)}
          />
          Psikotes
        </label>
      </div>

      <ProgressLineChart data={filteredTrendPerUserData} />
    </DashboardCard>

    {/* ================= PROGRES ================= */}
      <DashboardCard title="Progres Seluruh Peserta">
        {loading ? (
          <SkeletonCard lines={8} />
        ) : mappedGlobalProgress.length === 0 ? (
          <EmptyState message="Belum ada progres peserta" />
        ) : (
          <div className="h-[320px]">
            <ProgressLineChart data={mappedGlobalProgress} />
          </div>
        )}
      </DashboardCard>

      {/* ================= AKTIF/NON AKTIF ================= */}

          <DashboardCard title="Manajemen Akun Peserta">
      {usersList.length === 0 ? (
        <EmptyState message="Belum ada user terdaftar" />
      ) : (
        <div className="space-y-3">
          {usersList.map((u) => (
            <div
              key={u._id}
              className="flex items-center justify-between p-4 border border-slate-200 rounded-xl bg-slate-50"
            >
              <div>
                <p className="font-semibold text-slate-800">{u.name}</p>
                <p className="text-sm text-slate-500">{u.email}</p>
              </div>

              <button
                onClick={() => toggleUserStatus(u._id, u.isActive)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                  u.isActive
                    ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                    : "bg-red-100 text-red-700 hover:bg-red-200"
                }`}
              >
                {u.isActive ? "Aktif" : "Nonaktif"}
              </button>
            </div>
          ))}
        </div>
      )}
    </DashboardCard>

  </section>
)}

        
{/* ================= USER MODE ================= */}
{viewMode === "USER" && (
  <>
    {/* ===== PILIH PESERTA ===== */}
    <DashboardCard title="Pilih Peserta">
      <select
        className="border px-4 py-2 rounded-lg w-full"
        value={selectedUserId}
        onChange={(e) => setSelectedUserId(e.target.value)}
      >
        <option value="">-- Pilih Peserta --</option>
        {users.map((u) => (
          <option key={u._id} value={u._id}>
            {u.name} ({u.email})
          </option>
        ))}
      </select>
    </DashboardCard>

    {/* ===== DETAIL HASIL PESERTA ===== */}
    {selectedUserId && (
      <DashboardCard title="Detail Hasil Tes Peserta">

        {/* ===== HEADER PESERTA ===== */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <p className="font-semibold text-slate-800 text-lg">
              {users.find(u => u._id === selectedUserId)?.name}
            </p>
            <p className="text-sm text-slate-500">
              {users.find(u => u._id === selectedUserId)?.email}
            </p>
          </div>

          <button
            onClick={() =>
              downloadPdf(
                `/admin/report/user/${selectedUserId}`,
                `laporan_hasil_${users.find(u => u._id === selectedUserId)?.name}.pdf`
              )
            }
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow"
          >
            📄 Unduh Laporan
          </button>
        </div>

        {/* ===== GRAFIK TREN NILAI (SEMUA TES) ===== */}
        {userResults.length === 0 ? (
          <EmptyState message="Belum ada hasil tes untuk peserta ini" />
        ) : (
          <>
            <h4 className="font-semibold mb-3 text-slate-700">
              Tren Nilai Peserta (Keseluruhan)
            </h4>

            <ProgressLineChart
              data={lockedUserResults.map((r) => ({
                createdAt: r.createdAt,
                score: r.score,
                subTest: r.__lockedType, // 🔒 SUDAH TERKUNCI
              }))}
            />
          </>
        )}

        {/* ===== GRAFIK PER SUBTES ===== */}
            {Object.keys(groupedResults).length > 0 && (
              <>
                <h4 className="font-semibold mt-10 mb-4 text-slate-700">
                  Tren Nilai per Subtes
                </h4>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {Object.entries(groupedResults).map(([label, items]) => (
                    <DashboardCard key={label} title={label}>
                      <ProgressLineChart
                        data={items.map((r) => ({
                          createdAt: r.createdAt,
                          score: r.score,
                          subTest: r.__lockedType,
                        }))}
                      />
                    </DashboardCard>
                  ))}
                </div>
              </>
            )}


      </DashboardCard>
    )}
  </>
)}
    </div>
  </div>
);
}

/* ===============================
   UI CARD
=============================== */
function DashboardCard({ title, children }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
      <h4 className="font-semibold mb-4 text-slate-700">
        {title}
      </h4>
      {children}
    </div>
  );
}

