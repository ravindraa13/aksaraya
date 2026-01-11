const TestSession = require("../models/TestSession");
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const PDFDocument = require("pdfkit");

const TestResult = require("../models/TestResult");
const Question = require("../models/Question");
const User = require("../models/user");

const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");
const scoreTest = require("../utils/scoreTest");

/* ===============================
   HELPER: DURASI TES
=============================== */
function getTestDuration(subTest, subCategory) {
  if (
    subTest === "Matematika" ||
    subTest === "Bahasa Indonesia" ||
    subTest === "Bahasa Inggris" ||
    subTest === "Wawasan Kebangsaan"
  ) {
    return 2 * 60 * 60; // 2 jam
  }

  if (subTest === "Psikotes") {
    if (subCategory === "Kecerdasan") return 60 * 60;
    if (subCategory === "Kepribadian") return 60 * 60;
    if (subCategory === "Kecermatan") return 60; // speed test
  }

  return 0;
}

/* =====================================================
   START TEST
===================================================== */
router.get("/start", auth, async (req, res) => {
  try {
    const { subTest, subCategory } = req.query;
    const userId = req.user.id;

    if (!subTest) {
      return res.status(400).json({ message: "subTest wajib diisi" });
    }

    // 1️⃣ Cek session aktif (agar soal tidak berubah)
    let session = await TestSession.findOne({
      userId,
      subTest,
      subCategory: subTest === "Psikotes" ? subCategory || null : null,
      finishedAt: null,
    });

    // 2️⃣ Jika BELUM ADA → acak SEKALI dari pool yang BENAR
    if (!session) {
      const match = { subTest, isActive: true };

      if (subTest === "Psikotes") {
        match.subCategory = subCategory;
      }

      const questions = await Question.aggregate([
        { $match: match },
        { $sample: { size: 50 } },
      ]);

      session = await TestSession.create({
        userId,
        subTest,
        subCategory: subTest === "Psikotes" ? subCategory || null : null,
        questionIds: questions.map((q) => q._id),
      });
    }

    // 3️⃣ Ambil soal SESUAI session (tanpa shuffle ulang)
    const questions = await Question.find({
      _id: { $in: session.questionIds },
      isActive: true,
    }).lean();

    res.json(questions);
  } catch (err) {
    console.error("START TEST ERROR:", err);
    res.status(500).json({ message: "Gagal memuat soal" });
  }
});


/* =====================================================
   HASIL TES PESERTA
===================================================== */
router.get("/my", auth, async (req, res) => {
  try {
    const results = await TestResult.find({ user: req.user.id })
      .sort({ createdAt: -1 });
    res.json(results);
  } catch (err) {
    console.error("GET MY TEST ERROR:", err);
    res.status(500).json({ message: "Gagal memuat hasil tes" });
  }
});

/* =====================================================
   SUBMIT TES (FINAL – AMAN SEMUA TES)
===================================================== */
router.post("/", auth, async (req, res) => {
  try {
    const { subTest, subCategory, kecermatanType, timeSpent } = req.body;

    if (!subTest) {
      return res.status(400).json({ message: "subTest wajib diisi" });
    }

    /* =================================================
       NORMALISASI JAWABAN
    ================================================= */
    let rawAnswers = req.body.answers;

    if (rawAnswers && rawAnswers.answers) {
      rawAnswers = rawAnswers.answers;
    }

    let normalizedAnswers = [];

    if (Array.isArray(rawAnswers)) {
      normalizedAnswers = rawAnswers;
    } else if (rawAnswers && typeof rawAnswers === "object") {
      normalizedAnswers = Object.entries(rawAnswers).map(
        ([questionId, answer]) => ({
          questionId,
          answer,
        })
      );
    }

    // ❗ KECERMATAN BOLEH TANPA JAWABAN
if (
  normalizedAnswers.length === 0 &&
  !(subTest === "Psikotes" && subCategory === "Kecermatan")
) {
  return res.status(400).json({
    message: "Jawaban tidak terbaca oleh sistem",
  });
}

    /* ===============================
       TOTAL SOAL (DEFAULT)
    =============================== */
    const totalQuestions = await Question.countDocuments({
      subTest,
      isActive: true,
      ...(subTest === "Psikotes" && { subCategory }),
    });

    /* ===============================
       DURASI & TIME SPENT
    =============================== */
    const duration = getTestDuration(subTest, subCategory);
    const safeTimeSpent =
      typeof timeSpent === "number"
        ? Math.min(timeSpent, duration)
        : duration;

    /* ===============================
       LOGIKA PENILAIAN (FINAL)
    =============================== */
    let score = 0;
    let correct = 0;
    let finalTotal = totalQuestions; // ⬅️ default, penting untuk frontend

    // =================================================
    // 1️⃣ AKADEMIK & PSIKOTES KECERDASAN (JANGAN DIUBAH)
    // =================================================
    if (
      subTest !== "Psikotes" ||
      subCategory === "Kecerdasan"
    ) {
      const result = await scoreTest(normalizedAnswers, {
        subTest,
        subCategory,
      });

      correct = result.correct;
      score =
        totalQuestions > 0
          ? Math.round((correct / totalQuestions) * 100)
          : 0;
    }

    // =================================================
    // 2️⃣ PSIKOTES KEPRIBADIAN
    //    NILAI = KELENGKAPAN (BUKAN BENAR/SALAH)
    // =================================================
    if (subTest === "Psikotes" && subCategory === "Kepribadian") {
      const answered = normalizedAnswers.length;

      correct = answered;        // jumlah terisi
      finalTotal = totalQuestions;
      score =
        totalQuestions > 0
          ? Math.round((answered / totalQuestions) * 100)
          : 0;
    }

    // =================================================
    // 3️⃣ PSIKOTES KECERMATAN (SPEED TEST)
    // =================================================
    if (subTest === "Psikotes" && subCategory === "Kecermatan") {
      const answered = normalizedAnswers.length;

      correct = answered;        // produktivitas
      finalTotal = answered;     // 🔥 INI KUNCI AGAR KOLUMN NILAI MUNCUL
      score =
        duration > 0
          ? Math.round((answered / duration) * 100)
          : 0;
    }

    /* ===============================
       SIMPAN RESULT
    =============================== */
    const result = await TestResult.create({
      user: req.user.id,
      subTest,
      subCategory: subTest === "Psikotes" ? subCategory || null : null,

      kecermatanType:
        subTest === "Psikotes" && subCategory === "Kecermatan"
          ? kecermatanType || null
          : null,

      duration,
      timeSpent: safeTimeSpent,
      score,
      correct,
      total: finalTotal,   // ⬅️ WAJIB
      answers: normalizedAnswers,
    });

    res.status(201).json({
      resultId: result._id,
      subTest,
      subCategory,
      score,
      correct,
      total: finalTotal,
      duration,
      timeSpent: safeTimeSpent,
      createdAt: result.createdAt,
    });
  } catch (err) {
    console.error("POST TEST ERROR:", err);
    res.status(500).json({ message: "Gagal menyimpan hasil tes" });
  }
});

/* =====================================================
   ADMIN RESULT
===================================================== */
router.get("/admin", auth, adminOnly, async (req, res) => {
  const results = await TestResult.find()
    .populate("user", "name email")
    .sort({ score: -1, timeSpent: 1 });
  res.json(results);
});

/* =====================================================
   GLOBAL PROGRESS (READ ONLY - AMAN)
===================================================== */
router.get("/global-progress", auth, adminOnly, async (req, res) => {
  try {
    const results = await TestResult.find()
      .select("subTest score createdAt")
      .lean();

    if (!results.length) {
      return res.json([]);
    }

    // GROUP BY TANGGAL
    const map = {};

    results.forEach(r => {
      const date = new Date(r.createdAt).toISOString().slice(0, 10);

      if (!map[date]) {
        map[date] = {
          date,
          akademik: [],
          psikotes: [],
        };
      }

      if (r.subTest === "Psikotes") {
        map[date].psikotes.push(r.score);
      } else {
        map[date].akademik.push(r.score);
      }
    });

    // FORMAT FINAL
    const response = Object.values(map)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map(d => ({
        date: d.date,
        akademik:
          d.akademik.length > 0
            ? Math.round(
                d.akademik.reduce((a, b) => a + b, 0) / d.akademik.length
              )
            : null,
        psikotes:
          d.psikotes.length > 0
            ? Math.round(
                d.psikotes.reduce((a, b) => a + b, 0) / d.psikotes.length
              )
            : null,
      }));

    res.json(response);
  } catch (err) {
    console.error("GLOBAL PROGRESS ERROR:", err);
    res.status(500).json({ message: "Gagal memuat progres global" });
  }
});


module.exports = router;
