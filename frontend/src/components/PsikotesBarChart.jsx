import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

export default function PsikotesBarChart({ data }) {
  const labels = data.map((d) => d.label);
  const values = data.map((d) => d.value);

  // 🔹 MAX DINAMIS (HILANGKAN BAGAN KOSONG)
  const maxValue =
    Math.max(...values, 10) + 5;

  const chartData = {
    labels,
    datasets: [
      {
        label: "Rata-rata Skor Psikotes",
        data: values,
        backgroundColor: "#7C3AED", // 🟣 UNGU (BEDA DENGAN AKADEMIK)
        borderRadius: 8,
        barThickness: 42,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => `Skor: ${ctx.raw}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: maxValue, // 🔥 FIX UTAMA DI SINI
        ticks: {
          stepSize: Math.ceil(maxValue / 4),
        },
        grid: {
          color: "rgba(0,0,0,0.05)",
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  return (
    <div className="h-[260px]">
      <Bar data={chartData} options={options} />
    </div>
  );
}
