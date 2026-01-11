import { useNavigate } from "react-router-dom";

export default function TestSelectionPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* ================= KEMBALI ================= */}
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
        >
          ← Kembali ke Dashboard
        </button>

        {/* ================= PILIH JENIS TES ================= */}
        <div className="bg-white p-6 rounded-lg shadow space-y-6">
          <h3 className="text-lg font-semibold">Pilih Jenis Tes</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                key: "Matematika",
                desc: "Latihan kemampuan numerik dan logika hitung",
              },
              {
                key: "Bahasa Indonesia",
                desc: "Pemahaman bahasa, sinonim, antonim, dan wacana",
              },
              {
                key: "Bahasa Inggris",
                desc: "Vocabulary, grammar, dan reading comprehension",
              },
              {
                key: "Wawasan Kebangsaan",
                desc: "Pancasila, UUD 1945, NKRI, dan Bhinneka Tunggal Ika",
              },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() =>
                  navigate("/test", {
                    state: { subTest: t.key },
                  })
                }
                className="border rounded-lg p-5 text-left hover:bg-slate-50"
              >
                <div className="font-medium">{t.key}</div>
                <div className="text-sm text-slate-500">{t.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* ================= PSIKOTES ================= */}
        <div className="bg-white p-6 rounded-lg shadow space-y-4">
          <h3 className="text-lg font-semibold">Psikotes</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                key: "Kecerdasan",
                desc: "Kemampuan berpikir logis, verbal, analitis, dan spasial",
              },
              {
                key: "Kepribadian",
                desc: "Stabilitas emosi, integritas, motivasi, dan penyesuaian diri",
              },
              {
                key: "Kecermatan",
                desc: "Ketelitian, kecepatan, dan ketahanan kerja di bawah tekanan",
              },
            ].map((p) => (
              <button
                key={p.key}
                onClick={() =>
                  navigate("/test", {
                    state: {
                      subTest: "Psikotes",
                      subCategory: p.key,
                    },
                  })
                }
                className="border rounded-lg p-5 text-left hover:bg-slate-50"
              >
                <div className="font-medium">{p.key}</div>
                <div className="text-sm text-slate-500">{p.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
