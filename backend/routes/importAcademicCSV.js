const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const csv = require("csv-parser");

const Question = require("../models/Question");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

/* ===============================
   MULTER CONFIG
=============================== */
const upload = multer({ dest: "uploads/csv" });

/* =====================================================
   IMPORT CSV AKADEMIK (FINAL & AMAN)
===================================================== */
router.post(
  "/academic",
  auth,
  adminOnly,
  upload.single("file"),
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "File CSV wajib diupload" });
    }

    const { subTest } = req.body;

    if (!subTest) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: "subTest wajib diisi" });
    }

    const questions = [];

    try {
      fs.createReadStream(req.file.path)
        .pipe(csv())
        .on("data", (row) => {
          if (
            !row.questionNumber ||
            !row.questionText ||
            !row.optionA ||
            !row.optionB ||
            !row.optionC ||
            !row.optionD
          ) {
            return;
          }

          questions.push({
            subTest,
            subCategory: null,
            questionNumber: Number(row.questionNumber),
            questionText: row.questionText.trim(),
            options: [
              row.optionA.trim(),
              row.optionB.trim(),
              row.optionC.trim(),
              row.optionD.trim(),
            ],
            correctAnswer: row.correctAnswer?.trim() || null,
            isActive: true,
          });
        })
        .on("end", async () => {
          fs.unlinkSync(req.file.path);

          if (!questions.length) {
            return res
              .status(400)
              .json({ message: "CSV kosong atau format salah" });
          }

          // 🔥 AMAN: hanya hapus soal akademik SESUAI subTest
          await Question.deleteMany({ subTest });

          await Question.insertMany(questions);

          return res.json({
            ok: true,
            inserted: questions.length,
            message: "Soal akademik berhasil diimport",
          });
        });
    } catch (err) {
      console.error("CSV IMPORT ERROR:", err);
      return res.status(500).json({ message: "Gagal import CSV" });
    }
  }
);

module.exports = router;
