import { useEffect, useState } from "react";
import api from "../api";

export default function TestRunnerPage({ config, onFinish }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);

  /* ===============================
     FETCH SOAL
  =============================== */
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await api.post("/questions/start", {
          subTest: config.subTest,
          subCategory: config.subCategory || null,
        });

        // 🔑 PENGAMAN UTAMA
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.questions)
          ? res.data.questions
          : [];

        setQuestions(list);
      } catch (err) {
        console.error("FETCH QUESTIONS ERROR:", err);
        setQuestions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [config]);

  /* ===============================
     HANDLE JAWABAN
  =============================== */
  const handleAnswer = (qid, value) => {
    setAnswers((prev) => ({
      ...prev,
      [qid]: value,
    }));
  };

  /* ===============================
     SUBMIT
  =============================== */
  const handleSubmit = () => {
    const payload = Object.entries(answers).map(
      ([questionId, answer]) => ({
        questionId,
        answer,
      })
    );

    onFinish(payload);
  };

  /* ===============================
     RENDER
  =============================== */
  if (loading) {
    return <div className="p-6 text-slate-500">Memuat soal...</div>;
  }

  if (!Array.isArray(questions) || questions.length === 0) {
    return (
      <div className="p-6 text-red-500">
        Soal tidak tersedia atau gagal dimuat.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {questions.map((q, idx) => (
        <div
          key={q._id}
          className="border rounded-lg p-4 bg-white"
        >
          <p className="font-medium mb-3">
            {idx + 1}. {q.questionText}
          </p>

          {q.options?.map((opt) => (
            <label
              key={opt}
              className="flex items-center gap-2 mb-2 cursor-pointer"
            >
              <input
                type="radio"
                name={q._id}
                value={opt}
                checked={answers[q._id] === opt}
                onChange={() => handleAnswer(q._id, opt)}
              />
              <span>{opt}</span>
            </label>
          ))}
        </div>
      ))}

      <button
        onClick={handleSubmit}
        className="px-6 py-2 bg-blue-600 text-white rounded-lg"
      >
        Selesai Tes
      </button>
    </div>
  );
}