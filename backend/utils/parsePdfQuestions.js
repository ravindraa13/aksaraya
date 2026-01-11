module.exports = (text) => {
  const questions = [];

  // Normalisasi teks
  const cleanText = text
    .replace(/\r/g, "")
    .replace(/\n{2,}/g, "\n");

  // Ambil bagian soal saja (setelah [SOAL])
  const soalIndex = cleanText.indexOf("[SOAL]");
  if (soalIndex === -1) return [];

  const soalText = cleanText.slice(soalIndex + 6);

  // Pisahkan per soal (berdasarkan nomor)
  const blocks = soalText.split(/\n(?=\d+\.)/);

  for (const block of blocks) {
    const lines = block.split("\n").map(l => l.trim()).filter(Boolean);

    if (lines.length < 6) continue;

    const questionText = lines[0].replace(/^\d+\.\s*/, "");

    const options = lines
      .filter(l => /^[A-D]\./.test(l))
      .map(l => l.replace(/^[A-D]\.\s*/, ""));

    const answerLine = lines.find(l => l.startsWith("KUNCI:"));
    if (!answerLine) continue;

    const correctOption = answerLine.replace("KUNCI:", "").trim();

    questions.push({
      questionText,
      options,
      correctOption,
    });
  }

  return questions;
};