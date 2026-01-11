import { useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

export default function TestResultPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const result = location.state;

  /* =========================
     VALIDASI AKSES
  ========================= */
  useEffect(() => {
    if (!result || !id) {
      navigate("/", { replace: true });
    }
  }, [result, id, navigate]);

  if (!result || !id) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Memuat hasil tes...
      </div>
    );
  }

  const {
    subTest,
    subCategory,
    kecermatanType,
    score,        // ⬅️ NILAI AKHIR (0–100)
    total,
    duration,
    timeSpent,
    createdAt,
  } = result;

  /* =========================
     FORMAT WAKTU
  ========================= */
  const formatTime = (sec = 0) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;

    if (h > 0) return `${h} jam ${m} menit ${s} detik`;
    return `${m} menit ${s} detik`;
  };

  /* =========================
     KKM & STATUS
  ========================= */
  const KKM = subTest === "Psikotes" ? 63 : 70;
  const isPassed = score >= KKM;

  /* =========================
     DOWNLOAD PDF
  ========================= */
  const downloadPDF = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `http://localhost:5000/api/pdf/result/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        alert("Gagal mengunduh PDF");
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `hasil-${subTest}${subCategory ? "-" + subCategory : ""}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);
    } catch {
      alert("Terjadi kesalahan saat download PDF");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-xl mx-auto bg-white p-6 rounded-lg shadow space-y-4">

        <h3 className="text-lg font-semibold text-center">
          Hasil Tes Peserta
        </h3>

        {/* DETAIL */}
        <div className="border rounded-lg p-4 space-y-2 text-sm">
          <div><b>Jenis Tes:</b> {subTest}</div>

          {subCategory && (
            <div><b>Sub Tes:</b> {subCategory}</div>
          )}

          {kecermatanType && (
            <div><b>Tipe Kecermatan:</b> {kecermatanType}</div>
          )}

          <div><b>Nilai:</b> {score}</div>
          <div><b>Jumlah Soal:</b> {total}</div>
          <div><b>KKM:</b> {KKM}</div>
          <div><b>Waktu Digunakan:</b> {formatTime(timeSpent)}</div>
          <div><b>Durasi Tes:</b> {formatTime(duration)}</div>
          <div>
            <b>Tanggal:</b>{" "}
            {new Date(createdAt || Date.now()).toLocaleString("id-ID")}
          </div>
        </div>

        {/* STATUS */}
        <div
          className={`p-4 rounded text-center font-semibold ${
            isPassed
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {isPassed ? "LULUS ✅" : "TIDAK LULUS ❌"}
        </div>

        {/* ACTION */}
        <div className="flex justify-between pt-4">
          <button
            onClick={() => navigate("/")}
            className="px-4 py-2 border rounded hover:bg-slate-50"
          >
            ⬅ Kembali ke Dashboard
          </button>

          <button
            onClick={downloadPDF}
            className="px-4 py-2 bg-slate-900 text-white rounded hover:bg-slate-800"
          >
            Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}
