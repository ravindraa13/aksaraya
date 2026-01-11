const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const csv = require("csv-parser");

const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");
const AnswerKey = require("../models/AnswerKey");
const Question = require("../models/Question");

const upload = multer({ dest: "uploads/csv" });

router.post(
  "/",
  auth,
  adminOnly,
  upload.single("csv"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "File CSV tidak ditemukan" });
      }

      const { subTest, subCategory } = req.body;
      if (!subTest) {
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ message: "subTest wajib diisi" });
      }

      const rows = [];

      fs.createReadStream(req.file.path)
        .pipe(csv())
        .on("data", (row) => {
          if (row.questionNumber && row.questionText) {
            rows.push(row);
          }
        })
        .on("end", async () => {
          let inserted = 0;

          for (const row of rows) {
            const qNumber = Number(row.questionNumber);
            if (!qNumber) continue;

            const question = await Question.findOneAndUpdate(
              {
                subTest,
                subCategory: subTest === "Psikotes" ? subCategory : null,
                questionNumber: qNumber,
              },
              {
                subTest,
                subCategory: subTest === "Psikotes" ? subCategory : null,
                questionNumber: qNumber,
                questionText: row.questionText.trim(),
                options: [
                  row.optionA,
                  row.optionB,
                  row.optionC,
                  row.optionD,
                ].filter(Boolean),
                isActive: true,
              },
              { upsert: true, new: true }
            );

            await AnswerKey.findOneAndUpdate(
              { questionId: question._id },
              {
                questionId: question._id,
                scoringType:
                  subTest === "Psikotes" && subCategory === "Kepribadian"
                    ? "scale"
                    : "binary",
                correctAnswer: row.correctAnswer?.trim() || null,
                weight: 1,
              },
              { upsert: true }
            );

            inserted++;
          }

          fs.unlinkSync(req.file.path);

          res.json({
            ok: true,
            total: inserted,
            message: "Soal & AnswerKey berhasil diimport",
          });
        });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Gagal import answer key" });
    }
  }
);

module.exports = router;
