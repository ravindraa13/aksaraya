const express = require("express");
const router = express.Router();

const Question = require("../models/Question");
const auth = require("../middleware/auth");
const shuffleArray = require("../utils/shuffle"); // ✅ TAMBAHAN AMAN

/* =====================================================
   HELPER – AMBIL SOAL (FINAL FIX)
===================================================== */
async function getQuestions({ subTest, subCategory }) {
  if (!subTest) throw new Error("subTest wajib");

  const query = {
    subTest,
    isActive: true,
  };

  if (subTest === "Psikotes") {
    if (!subCategory) {
      throw new Error("subCategory wajib untuk Psikotes");
    }
    query.subCategory = subCategory;

    if (subCategory !== "Kecermatan") {
      query.options = { $exists: true, $ne: [] };
    }
  } else {
    query.options = { $exists: true, $ne: [] };
  }

  const questions = await Question.find(query)
    .sort({ questionNumber: 1 }) // ❗ TETAP URUT DI DB
    .limit(50)
    .select("_id questionText options questionNumber sourcePdf pageNumber");
  

  // ==================================================
  // 🔐 PENYESUAIAN AMAN: ACAK URUTAN SOAL (COPY ARRAY)
  // ==================================================
  const shuffledQuestions = shuffleArray(questions);

  let duration = 0;
  if (subTest === "Psikotes") {
    duration = subCategory === "Kecermatan" ? 60 : 3600;
  } else {
    duration = 7200;
  }

  // ⬇️ KIRIM YANG SUDAH DIACAK
  return { questions: shuffledQuestions, duration };
}

/* ===============================
   GET SOAL (FINAL – CLEAN)
=============================== */
router.get("/", auth, async (req, res) => {
  try {
    const data = await getQuestions(req.query);
    return res.json(data);
  } catch (err) {
    console.error("GET QUESTIONS ERROR:", err.message);
    return res.status(400).json({ message: err.message });
  }
});

module.exports = router;
