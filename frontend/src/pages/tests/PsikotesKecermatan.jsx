import { useState } from "react";

export default function PsikotesKecermatan({ questions, onAnswer }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);

  const q = questions[index];

  if (!q) {
    return (
      <div className="p-6 text-center text-slate-500">
        Soal tidak tersedia.
      </div>
    );
  }

  function choose(option) {
    setSelected(option);

    setTimeout(() => {
      onAnswer(q._id, option);
      setSelected(null);

      if (index + 1 < questions.length) {
        setIndex((i) => i + 1);
      }
    }, 200);
  }

  return (
    <div className="border rounded-xl p-6 bg-white">
      {/* HEADER */}
      <div className="mb-4 font-semibold text-slate-700">
        Item {index + 1} / {questions.length}
      </div>

      {/* STIMULUS */}
      <div className="text-center text-3xl tracking-widest mb-10 font-mono text-slate-800">
        {q.questionText}
      </div>

      {/* OPSI POSISI */}
      <div className="grid grid-cols-4 gap-6 max-w-xl mx-auto">
        {["A", "B", "C", "D"].map((opt) => {
          const isSelected = selected === opt;

          return (
            <button
              key={opt}
              onClick={() => choose(opt)}
              className={`py-4 rounded-xl border text-lg font-bold transition
                ${
                  isSelected
                    ? "bg-blue-600 text-white border-blue-700 ring-2 ring-amber-400 shadow-md"
                    : "bg-white hover:bg-blue-50 border-slate-300 hover:border-blue-400"
                }
              `}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
