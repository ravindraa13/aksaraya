const mongoose = require("mongoose");

const TestResultSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    subTest: {
      type: String,
      required: true,
      enum: [
        "Matematika",
        "Bahasa Indonesia",
        "Bahasa Inggris",
        "Wawasan Kebangsaan",
        "Psikotes",
      ],
    },

    subCategory: {
      type: String,
      default: null,
      enum: ["Kecerdasan", "Kepribadian", "Kecermatan", null],
    },

    kecermatanType: {
      type: String,
      default: null,
      enum: [
        "Angka Hilang",
        "Huruf Hilang",
        "Simbol Hilang",
        "Simbol + Huruf",
        null,
      ],
    },

    duration: {
      type: Number,
      required: true,
      min: 1,
    },

    timeSpent: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: function (v) {
          return v <= this.duration;
        },
        message: "timeSpent tidak boleh melebihi duration",
      },
    },

    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    correct: {
      type: Number,
      required: true,
      min: 0,
    },

    total: {
      type: Number,
      required: true,
      min: 1,
    },

    answers: [
      {
        questionId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Question",
        },
        answer: mongoose.Schema.Types.Mixed,
      },
    ],
  },
  {
    timestamps: true,
  }
);

/* ===============================
   HARD GUARD (FIX FINAL KECERMATAN)
=============================== */
TestResultSchema.pre("save", function (next) {
  // ⛔ GUARD UMUM (SEMUA TES)
  if (this.correct > this.total) {
    return next(
      new Error("Jumlah jawaban benar tidak boleh melebihi total soal")
    );
  }

  /**
   * ===============================
   * 🔥 PENGECUALIAN KECERMATAN
   * - Skor TIDAK dihitung dari correct / total
   * - Skor berasal dari speed test
   * ===============================
   */
  if (
    this.subTest === "Psikotes" &&
    this.subCategory === "Kecermatan"
  ) {
    return next(); // ⬅️ STOP DI SINI (AMAN)
  }

  /**
   * ===============================
   * VALIDASI NORMAL (TES LAIN)
   * ===============================
   */
  const expectedScore = Math.round((this.correct / this.total) * 100);

  if (this.score !== expectedScore) {
    return next(
      new Error(
        `Skor tidak konsisten. Seharusnya ${expectedScore}, diterima ${this.score}`
      )
    );
  }

  next();
});

module.exports = mongoose.model("TestResult", TestResultSchema);
