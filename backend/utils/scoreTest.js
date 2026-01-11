const AnswerKey = require("../models/AnswerKey");
const Question = require("../models/Question");

const INDEX_TO_LABEL = ["A", "B", "C", "D"];

module.exports = async function scoreTest(answers, { subTest, subCategory }) {
  let correct = 0;

  for (const item of answers) {
    const { questionId, answer } = item;

    const key = await AnswerKey.findOne({ questionId });
    if (!key || !key.correctAnswer) continue;

    // Ambil soal untuk mapping opsi
    const question = await Question.findById(questionId).lean();
    if (!question || !question.options) continue;

    let userLabel = null;

    // ✅ KASUS 1: user kirim "A/B/C/D"
    if (typeof answer === "string" && INDEX_TO_LABEL.includes(answer)) {
      userLabel = answer;
    }

    // ✅ KASUS 2: user kirim isi opsi ("8")
    if (userLabel === null && typeof answer === "string") {
      const idx = question.options.findIndex(
        (opt) => String(opt).trim() === String(answer).trim()
      );
      if (idx !== -1) {
        userLabel = INDEX_TO_LABEL[idx];
      }
    }

    // ✅ KASUS 3: user kirim index (0,1,2,3)
    if (userLabel === null && typeof answer === "number") {
      userLabel = INDEX_TO_LABEL[answer] ?? null;
    }

    // 🔥 FINAL CHECK
    if (userLabel === key.correctAnswer) {
      correct++;
    }
  }

  return { correct };
};
