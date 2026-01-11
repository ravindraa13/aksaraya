module.exports = (subTest, subCategory = null) => {
  // TES AKADEMIK
  if (
    [
      "Matematika",
      "Bahasa Indonesia",
      "Bahasa Inggris",
      "Wawasan Kebangsaan",
    ].includes(subTest)
  ) {
    return 120 * 60; // 2 jam (detik)
  }

  // PSIKOTES
  if (subTest === "Psikotes") {
    if (subCategory === "Kecermatan") {
      return 60; // 1 menit
    }
    return 60 * 60; // 1 jam
  }

  // DEFAULT AMAN
  return 60 * 60;
};