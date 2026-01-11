import { useState } from "react";

export default function PsikotesKecerdasan({ questions, answers, onAnswer }) {
  const [index, setIndex] = useState(0);

  if (!Array.isArray(questions) || questions.length === 0) {
    return (
      <div className="text-center text-red-500">
        Soal psikotes kecerdasan belum tersedia.
      </div>
    );
  }

  const q = questions[index];

  // ✅ AMBIL OPSI DARI FIELD YANG BENAR (MongoDB)
  const options = Array.isArray(q.options) ? q.options : [];

  const labels = ["A", "B", "C", "D"];

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="text-sm text-slate-500">
        Soal {index + 1} / {questions.length}
      </div>

      {/* TEKS SOAL */}
      <div className="text-base font-semibold text-slate-800">
        {q.questionText}
      </div>

      {/* OPSI JAWABAN */}
      <div className="space-y-3">
        {options.map((opt, i) => {
          const label = labels[i];
          const selected = answers[q._id] === label;

          return (
            <button
              key={i}
              onClick={() => onAnswer(q._id, label)}
              className={`w-full text-left px-4 py-3 rounded border transition
                ${
                  selected
                    ? "bg-blue-600 text-white border-blue-700 ring-2 ring-amber-400 shadow-md"
                    : "bg-white hover:bg-blue-50 border-slate-300 hover:border-blue-400"
                }
              `}
            >
              <strong className="mr-2">{label}.</strong> {opt}
            </button>
          );
        })}
      </div>

      {/* NAVIGASI */}
      <div className="flex justify-between pt-6">
        <button
          disabled={index === 0}
          onClick={() => setIndex((i) => i - 1)}
          className="px-4 py-2 rounded bg-slate-200 disabled:opacity-50"
        >
          Sebelumnya
        </button>

        <button
          disabled={index === questions.length - 1}
          onClick={() => setIndex((i) => i + 1)}
          className="px-4 py-2 rounded bg-slate-200 disabled:opacity-50"
        >
          Berikutnya
        </button>
      </div>
    </div>
  );
}
