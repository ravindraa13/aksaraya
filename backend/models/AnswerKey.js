const mongoose = require("mongoose");

const AnswerKeySchema = new mongoose.Schema(
  {
    /* ===============================
       RELASI KE SOAL
    ================================ */
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Question",
      required: true,
      unique: true, // satu soal satu rule penilaian
    },

    /* ===============================
       JENIS PENILAIAN
       - binary  : akademik
       - scale   : kepribadian
       - pattern : kecermatan
    ================================ */
    scoringType: {
      type: String,
      enum: ["binary", "scale", "pattern"],
      required: true,
    },

    /* ===============================
       KUNCI JAWABAN (AKADEMIK)
       null untuk kecermatan
    ================================ */
    correctAnswer: {
      type: String,
      default: null,
    },

    /* ===============================
       SKALA NILAI (KEPRIBADIAN)
    ================================ */
    scaleMap: {
      type: Map,
      of: Number,
      default: null,
    },

    /* ===============================
       PEMBAHASAN (OPSIONAL)
    ================================ */
    explanation: {
      type: String,
      default: "",
    },

    /* ===============================
       BOBOT SOAL
    ================================ */
    weight: {
      type: Number,
      default: 1,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AnswerKey", AnswerKeySchema);