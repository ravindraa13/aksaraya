import React, { useState } from "react";
import TestQuestion from "../../components/TestQuestion";

export default function AcademicTest({ questions, answers, onAnswer }) {
  const [index, setIndex] = useState(0);

  if (!Array.isArray(questions) || questions.length === 0) {
    return (
      <div className="text-center text-red-500">
        Soal akademik belum tersedia.
      </div>
    );
  }

  const currentQuestion = questions[index];

  return (
    <div>
      <div className="mb-4 text-sm text-slate-500">
        Soal {index + 1} / {questions.length}
      </div>

      <TestQuestion
        question={currentQuestion}
        selected={answers[currentQuestion._id]}
        onSelect={(qid, value) => onAnswer(qid, value)}
      />

      <div className="flex justify-between mt-8">
        <button
          disabled={index === 0}
          onClick={() => setIndex((i) => i - 1)}
          className="px-4 py-2 bg-slate-200 rounded disabled:opacity-50"
        >
          Sebelumnya
        </button>

        <button
          disabled={index === questions.length - 1}
          onClick={() => setIndex((i) => i + 1)}
          className="px-4 py-2 bg-slate-200 rounded disabled:opacity-50"
        >
          Berikutnya
        </button>
      </div>
    </div>
  );
}
