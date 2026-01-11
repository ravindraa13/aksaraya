const mongoose = require("mongoose");

const QuestionSchema = new mongoose.Schema(
  {
    /* ===============================
       IDENTITAS TES
    ================================ */
    subTest: {
      type: String,
      enum: [
        "Matematika",
        "Bahasa Indonesia",
        "Bahasa Inggris",
        "Wawasan Kebangsaan",
        "Psikotes",
      ],
      required: true,
    },

    // KHUSUS PSIKOTES
    subCategory: {
      type: String,
      enum: ["Kecerdasan", "Kepribadian", "Kecermatan"],
      default: null,
    },

    /* ===============================
       KONTEN SOAL
       KECERMATAN = TIDAK PUNYA TEKS
    ================================ */
    questionNumber: {
      type: Number,
      required: function () {
        return this.subCategory !== "Kecermatan";
      },
    },

    questionText: {
      type: String,
      required: function () {
        return this.subCategory !== "Kecermatan";
      },
    },

    // OPSI JAWABAN (UNTUK SOAL NON-KERMATAN)
    options: {
      type: [String],
      default: [],
    },

    /* ===============================
       PDF STIMULUS / SUMBER
    ================================ */
    sourcePdf: {
        type: String,
        required: function () {
          return (
            this.subTest === "Psikotes" &&
            this.subCategory === "Kecermatan"
          );
        },
      },

    pageNumber: {
      type: Number,
      default: 1,
    },

    /* ===============================
       STATUS
    ================================ */
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Question", QuestionSchema);
