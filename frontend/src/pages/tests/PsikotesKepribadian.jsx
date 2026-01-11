import { useState } from "react";

/* ======================================================
   PSIKOTES KEPRIBADIAN – FINAL (WARNA SAJA)
   - Logika, auto-next, dan data TIDAK DIUBAH
====================================================== */

export default function PsikotesKepribadian({
  questions,
  answers,
  onAnswer,
}) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);

  if (!Array.isArray(questions) || questions.length === 0) {
    return (
      <div className="p-6 text-red-600">
        Soal psikotes kepribadian tidak tersedia.
      </div>
    );
  }

  const q = questions[index];

  /* ===============================
     NORMALISASI OPSI (ASLI)
  =============================== */
  const options =
    Array.isArray(q.options) && q.options.length > 0
      ? q.options
      : [q.A, q.B, q.C, q.D].filter(Boolean);

  function choose(opt) {
    if (selected) return;

    setSelected(opt);

    setTimeout(() => {
      onAnswer(q._id, opt);
      setSelected(null);

      if (index + 1 < questions.length) {
        setIndex((i) => i + 1);
      }
    }, 200);
  }

  return (
    <div className="border rounded-xl p-6 bg-white">
      <div className="mb-4 flex justify-between items-center">
        <div className="font-semibold text-slate-700">
          Pernyataan {index + 1} / {questions.length}
        </div>
        <span className="text-xs text-blue-600 font-medium">
          Psikotes – Kepribadian
        </span>
      </div>

      <div className="mb-8 text-lg font-medium text-slate-800">
        {q.questionText}
      </div>

      {/* OPSI JAWABAN */}
      <div className="space-y-3">
        {options.map((opt, i) => (
          <button
            key={i}
            onClick={() => choose(opt)}
            className={`w-full text-left px-4 py-3 rounded-lg border transition-all
              ${
                selected === opt
                  ? "bg-blue-600 text-white border-blue-700 ring-2 ring-amber-400 shadow-sm"
                  : "bg-white hover:bg-blue-50 border-slate-300 hover:border-blue-400"
              }
            `}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
