import React from "react";

export default function TestQuestion({ question, selected, onSelect }) {
  if (!question) return null;

  const optionLabels = ["A", "B", "C", "D"];

  /* =====================================================
     🔥 NORMALISASI OPSI – FINAL & AMAN
     ===================================================== */
  let options = [];

  // 1️⃣ FORMAT RESMI (options[])
  if (Array.isArray(question.options) && question.options.length > 0) {
    options = question.options.map((v) => String(v).trim());
  }

  // 2️⃣ FORMAT optionA–D
  else if (
    question.optionA ||
    question.optionB ||
    question.optionC ||
    question.optionD
  ) {
    options = [
      question.optionA,
      question.optionB,
      question.optionC,
      question.optionD,
    ]
      .filter((v) => v !== undefined && v !== null)
      .map((v) => String(v).trim());
  }

  // 3️⃣ FORMAT CSV AKPOL (Pilihan_A / Jawaban_A / A / a)
  else {
    const detected = [
      question.Pilihan_A ?? question.pilihan_a ?? question.A ?? question.a,
      question.Pilihan_B ?? question.pilihan_b ?? question.B ?? question.b,
      question.Pilihan_C ?? question.pilihan_c ?? question.C ?? question.c,
      question.Pilihan_D ?? question.pilihan_d ?? question.D ?? question.d,
    ]
      .filter((v) => v !== undefined && v !== null)
      .map((v) => String(v).trim());

    options = detected;
  }

  /* =====================================================
     🚨 VALIDASI TERAKHIR
     ===================================================== */
  if (!options || options.length === 0) {
    console.error("❌ OPSI TIDAK DITEMUKAN (DATA):", question);
    return (
      <div className="text-red-600 text-sm">
        Opsi jawaban tidak tersedia untuk soal ini.
      </div>
    );
  }

  return (
    <div>
      {/* TEKS SOAL */}
      {question.questionText && (
        <div className="mb-4 text-base font-medium whitespace-pre-wrap text-slate-800">
          {question.questionText}
        </div>
      )}

      {/* OPSI */}
      <div className="space-y-2">
        {options.map((opt, index) => {
          const label = optionLabels[index];
          const isSelected = selected === label;

          return (
            <button
              key={index}
              type="button"
              onClick={() => onSelect(question._id, label)}
              className={`
                w-full text-left px-4 py-2 rounded-lg border transition-all duration-150
                ${
                  isSelected
                    ? "bg-blue-600 text-white border-blue-700 ring-2 ring-amber-400 shadow-md"
                    : "bg-white border-slate-300 hover:border-blue-400 hover:bg-blue-50"
                }
              `}
            >
              <strong className="mr-2">{label}.</strong>
              <span className="whitespace-pre-wrap">{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
