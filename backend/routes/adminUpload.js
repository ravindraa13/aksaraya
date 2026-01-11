const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const csv = require("csv-parser");

const Question = require("../models/Question");
const AnswerKey = require("../models/AnswerKey");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

const upload = multer({ dest: "uploads/tmp" });

/* =====================================================
   RULE ENGINE (LOCKED – JANGAN DIUBAH)
===================================================== */
function validateUpload({ subTest, subCategory, hasCSV, hasPDF }) {
  const akademik = [
    "Matematika",
    "Bahasa Indonesia",
    "Bahasa Inggris",
    "Wawasan Kebangsaan",
  ];

  if (akademik.includes(subTest)) {
    if (!hasCSV) return "Akademik wajib CSV";
    return null;
  }

  if (subTest === "Psikotes") {
    if (subCategory === "Kecermatan") {
      if (!hasPDF) return "Kecermatan wajib PDF stimulus";
      return null;
    }
    if (!hasCSV) return "Psikotes wajib CSV";
    return null;
  }

  return "Jenis tes tidak dikenali";
}

/* =====================================================
   CORE HANDLER (FIX FINAL – TANPA ROMBAK)
===================================================== */
async function uploadHandler(req, res) {
  try {
    const { subTest, subCategory } = req.body;
    const isImportCSVOnly = req.isImportAnswerKey === true;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "File tidak ditemukan" });
    }

    const pdfFile = req.files.find(
      (f) => f.mimetype === "application/pdf"
    );

    const csvFile = req.files.find(
      (f) =>
        f.mimetype === "text/csv" ||
        f.originalname.toLowerCase().endsWith(".csv")
    );

    /* ===============================
       VALIDASI
    =============================== */
    const error = isImportCSVOnly
      ? validateUpload({
          subTest,
          subCategory,
          hasCSV: !!csvFile,
          hasPDF: true,
        })
      : validateUpload({
          subTest,
          subCategory,
          hasCSV: !!csvFile,
          hasPDF: !!pdfFile,
        });

    if (error) {
      req.files.forEach((f) => fs.unlinkSync(f.path));
      return res.status(400).json({ message: error });
    }

    /* ===============================
       PDF SAJA (KECERMATAN)
    =============================== */
    if (pdfFile && !csvFile) {
      fs.unlinkSync(pdfFile.path);
      return res.json({
        ok: true,
        message: "PDF stimulus kecermatan berhasil diupload",
      });
    }

    if (!csvFile) {
      return res.status(400).json({
        message: "CSV bank soal tidak ditemukan",
      });
    }

    const questions = [];
    const INDEX_TO_LABEL = ["A", "B", "C", "D"];

    await new Promise((resolve, reject) => {
      fs.createReadStream(csvFile.path)
        .pipe(csv())
        .on("data", (row) => {
          if (!row.questionNumber || !row.questionText) {
            reject(new Error("Format CSV tidak valid"));
            return;
          }

          /* ===============================
             OPSI (AMAN SEMUA FORMAT CSV)
          =============================== */
          const options = [
            row.A ?? row.a ?? row.optionA ?? row.pilihanA,
            row.B ?? row.b ?? row.optionB ?? row.pilihanB,
            row.C ?? row.c ?? row.optionC ?? row.pilihanC,
            row.D ?? row.d ?? row.optionD ?? row.pilihanD,
          ]
            .map((v) => (v ? String(v).trim() : null))
            .filter(Boolean);

          /* ===============================
             AMBIL KUNCI JAWABAN DARI CSV
          =============================== */
          let correctLabel = null;

          const rawCorrect =
            row.correctAnswer ??
            row.correct ??
            row.jawaban ??
            row.answer ??
            null;

          if (rawCorrect) {
            const trimmed = String(rawCorrect).trim().toUpperCase();

            if (INDEX_TO_LABEL.includes(trimmed)) {
              correctLabel = trimmed;
            } else {
              const idx = options.findIndex(
                (opt) => opt === String(rawCorrect).trim()
              );
              if (idx !== -1) {
                correctLabel = INDEX_TO_LABEL[idx];
              }
            }
          }

          questions.push({
            subTest,
            subCategory: subTest === "Psikotes" ? subCategory : null,
            questionNumber: Number(row.questionNumber),
            questionText: String(row.questionText).trim(),
            options,
            isActive: true,

            // ❗ DISIMPAN DI MEMORY SAJA, BUKAN DI SCHEMA
            __correctAnswer: correctLabel,

            sourcePdf:
              subTest === "Psikotes" && subCategory === "Kecermatan"
                ? `${subTest}_${subCategory}.pdf`
                : null,
          });
        })
        .on("end", resolve)
        .on("error", reject);
    });

    fs.unlinkSync(csvFile.path);
    if (pdfFile) fs.unlinkSync(pdfFile.path);

    /* ===============================
       INSERT QUESTION (SCHEMA AMAN)
    =============================== */
    const inserted = await Question.insertMany(
      questions.map(({ __correctAnswer, ...q }) => q)
    );

    /* ===============================
       ANSWER KEY (FIX UTAMA)
       🔥 AMBIL DARI questions[index]
    =============================== */
    for (let i = 0; i < inserted.length; i++) {
      const q = inserted[i];
      const source = questions[i];

      await AnswerKey.create({
        questionId: q._id,
        scoringType:
          subTest === "Psikotes" && subCategory === "Kepribadian"
            ? "scale"
            : "binary",
        correctAnswer:
          subTest === "Psikotes" && subCategory === "Kepribadian"
            ? null
            : source.__correctAnswer ?? null,
        weight: 1,
      });
    }

    return res.json({
      ok: true,
      total: inserted.length,
      message: "Soal & jawaban berhasil diupload (FIX FINAL)",
    });
  } catch (err) {
    console.error("ADMIN UPLOAD ERROR:", err);
    return res.status(500).json({
      message: err.message || "Gagal upload soal",
    });
  }
}

/* =====================================================
   ROUTES (TIDAK DIUBAH)
===================================================== */
router.post("/upload", auth, adminOnly, upload.any(), uploadHandler);

router.post(
  "/import-answerkey",
  auth,
  adminOnly,
  upload.any(),
  (req, res) => {
    req.isImportAnswerKey = true;
    uploadHandler(req, res);
  }
);

module.exports = router;
