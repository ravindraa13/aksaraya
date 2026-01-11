import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

/* ===============================
   WARNA DEFAULT (ASLI)
=============================== */
const BASE_COLORS = {
  AKADEMIK: "#2563eb", // biru
  PSIKOTES: "#7c3aed", // ungu
};

/* ===============================
   WARNA DINAMIS PER USER
=============================== */
const colorFromString = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 70%, 50%)`;
};

export default function ProgressLineChart({ data = [] }) {
  if (!Array.isArray(data) || data.length === 0) {
    return (
      <div className="text-center text-slate-400">
        Tidak ada data untuk ditampilkan
      </div>
    );
  }

  /* ===============================
     NORMALISASI TANGGAL
  =============================== */
  const labels = [
    ...new Set(
      data.map((d) =>
        new Date(d.createdAt).toLocaleDateString("id-ID")
      )
    ),
  ].sort((a, b) => new Date(a) - new Date(b));

  /* ===============================
     DETEKSI MODE
     - TANPA userLabel → MODE LAMA
     - DENGAN userLabel → MODE PER USER
  =============================== */
  const hasUserLabel = data.some((d) => d.userLabel);

  /* =====================================================
     MODE 1 — GLOBAL (AKADEMIK vs PSIKOTES) [ASLI]
  ===================================================== */
  if (!hasUserLabel) {
    const akademikMap = {};
    const psikotesMap = {};

    labels.forEach((l) => {
      akademikMap[l] = [];
      psikotesMap[l] = [];
    });

    data.forEach((d) => {
      const label = new Date(d.createdAt).toLocaleDateString("id-ID");

      if (d.subTest === "AKADEMIK") akademikMap[label].push(d.score);
      if (d.subTest === "PSIKOTES") psikotesMap[label].push(d.score);
    });

    const avg = (arr) =>
      arr.length
        ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length)
        : null;

    const chartData = {
      labels,
      datasets: [
        {
          label: "Akademik",
          data: labels.map((l) => avg(akademikMap[l])),
          borderColor: BASE_COLORS.AKADEMIK,
          backgroundColor: "rgba(37, 99, 235, 0.2)",
          tension: 0.35,
          spanGaps: true,
        },
        {
          label: "Psikotes",
          data: labels.map((l) => avg(psikotesMap[l])),
          borderColor: BASE_COLORS.PSIKOTES,
          backgroundColor: "rgba(124, 58, 237, 0.2)",
          tension: 0.35,
          spanGaps: true,
        },
      ],
    };

    return (
      <div className="h-[320px]">
        <Line data={chartData} options={baseOptions} />
      </div>
    );
  }

  /* =====================================================
     MODE 2 — TREND GLOBAL PER USER (BARU)
  ===================================================== */
  const userMap = {};

  data.forEach((d) => {
    const date = new Date(d.createdAt).toLocaleDateString("id-ID");
    const key = `${d.userLabel}__${d.subTest}`;

    if (!userMap[key]) {
      userMap[key] = {
        label: `${d.userLabel} – ${d.subTest}`,
        color:
          BASE_COLORS[d.subTest] ||
          colorFromString(d.userLabel),
        values: {},
      };
    }

    userMap[key].values[date] = d.score;
  });

  const datasets = Object.values(userMap).map((u) => ({
    label: u.label,
    data: labels.map((l) => u.values[l] ?? null),
    borderColor: u.color,
    backgroundColor: u.color,
    tension: 0.35,
    spanGaps: true,
  }));

  return (
    <div className="h-[320px]">
      <Line
        data={{ labels, datasets }}
        options={baseOptions}
      />
    </div>
  );
}

/* ===============================
   OPTIONS (ASLI – DIPERTAHANKAN)
=============================== */
const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "bottom",
      labels: {
        usePointStyle: true,
        padding: 20,
      },
    },
    tooltip: {
      mode: "index",
      intersect: false,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      suggestedMax: 100,
      grace: "12%",          // ✅ RUANG ATAS (INI KUNCINYA)
      ticks: {
        padding: 10,          // jarak angka dengan garis
        stepSize: 8,
      },
    },
    x: {
      ticks: {
        padding: 6,
      },
    },
  },
};

