import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../AuthContext";

/* ===== CHILD TEST ===== */
import AcademicTest from "./tests/AcademicTest";
import PsikotesKecerdasan from "./tests/PsikotesKecerdasan";
import PsikotesKepribadian from "./tests/PsikotesKepribadian";
import PsikotesKecermatan from "./tests/PsikotesKecermatan";

export default function TestPage() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const { subTest, subCategory } = location.state || {};

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [duration, setDuration] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);

  const submittedRef = useRef(false);

  /* ===============================
     FETCH SOAL (LOGIKA ASLI)
  =============================== */
  useEffect(() => {
    if (!subTest) {
      navigate("/", { replace: true });
      return;
    }

    const fetchQuestions = async () => {
      try {
        const res = await api.get("/tests/start", {
          params: { subTest, subCategory },
        });

        setQuestions(res.data || []);

        let defaultDuration = 7200;
        if (subTest === "Psikotes") {
          defaultDuration = subCategory === "Kecermatan" ? 60 : 3600;
        }

        setDuration(defaultDuration);
        setTimeLeft(defaultDuration);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [subTest, subCategory, navigate]);

  /* ===============================
     TIMER (ASLI)
  =============================== */
  useEffect(() => {
    if (loading || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          handleAutoSubmit();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, loading]);

  /* ===============================
     ANTI CHEAT (ASLI)
  =============================== */
  useEffect(() => {
    const block = (e) => e.preventDefault();
    ["copy", "cut", "contextmenu", "selectstart"].forEach((ev) =>
      document.addEventListener(ev, block)
    );
    return () =>
      ["copy", "cut", "contextmenu", "selectstart"].forEach((ev) =>
        document.removeEventListener(ev, block)
      );
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) handleAutoSubmit();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    const onBeforeUnload = (e) => {
      handleAutoSubmit();
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () =>
      window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  /* ===============================
     HANDLER (ASLI)
  =============================== */
  function handleAnswer(questionId, value) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }

  async function handleAutoSubmit() {
    if (submittedRef.current) return;
    submittedRef.current = true;

    try {
      const payload = {
        subTest,
        subCategory,
        answers: Object.entries(answers).map(([qid, answer]) => ({
          questionId: qid,
          answer,
        })),
        timeSpent: duration - timeLeft,
      };

      const res = await api.post("/tests", payload);

      navigate(`/test/result/${res.data.resultId}`, {
        state: res.data,
        replace: true,
      });
    } catch {
      navigate("/", { replace: true });
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Memuat tes…
      </div>
    );
  }

  /* ===============================
     RENDER TEST (ASLI)
  =============================== */
  function renderTest() {
    if (
      ["Matematika", "Bahasa Indonesia", "Bahasa Inggris", "Wawasan Kebangsaan"]
        .includes(subTest)
    ) {
      return (
        <AcademicTest
          questions={questions}
          answers={answers}
          onAnswer={handleAnswer}
        />
      );
    }

    if (subTest === "Psikotes") {
      if (subCategory === "Kecerdasan")
        return (
          <PsikotesKecerdasan
            questions={questions}
            answers={answers}
            onAnswer={handleAnswer}
          />
        );

      if (subCategory === "Kepribadian")
        return (
          <PsikotesKepribadian
            questions={questions}
            answers={answers}
            onAnswer={handleAnswer}
          />
        );

      if (subCategory === "Kecermatan")
        return (
          <PsikotesKecermatan
            questions={questions}
            onAnswer={handleAnswer}
          />
        );
    }

    return null;
  }

  /* ===============================
     UI UTAMA (DIPERINDAH)
  =============================== */
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-amber-50 p-6">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-xl border border-blue-100">

        {/* HEADER */}
        <div className="flex justify-between items-center px-8 py-5 border-b bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-2xl">
          <div>
            <h2 className="text-xl font-semibold tracking-wide">
              {subTest}
              {subCategory && (
                <span className="text-amber-300"> – {subCategory}</span>
              )}
            </h2>
            <p className="text-xs opacity-90">{user?.email}</p>
          </div>

          <div className="flex items-center gap-3 bg-white/10 px-4 py-2 rounded-xl">
            <span className="text-sm font-medium">Sisa Waktu</span>
            <span className="font-mono text-lg font-bold text-amber-300">
              {Math.floor(timeLeft / 60)}:
              {String(timeLeft % 60).padStart(2, "0")}
            </span>
          </div>
        </div>

        {/* CONTENT */}
        <div className="p-8">{renderTest()}</div>

        {/* FOOTER */}
        <div className="px-8 pb-8 text-right">
          <button
            onClick={handleAutoSubmit}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl
                       bg-blue-600 text-white font-semibold tracking-wide
                       hover:bg-amber-500 hover:text-slate-900
                       transition-all duration-300 shadow-lg"
          >
            Selesai & Simpan Tes
          </button>
        </div>
      </div>
    </div>
  );
}
