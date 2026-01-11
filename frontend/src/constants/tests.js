export const TEST_TYPES = [
  { value: "psikotest", label: "Psikotest Polri" },
  { value: "akademik", label: "Tes Akademik" },
  { value: "keswa", label: "Tes Kesehatan Jiwa (Keswa)" },
];

// Sub-tes per jenis tes (penting: value ini akan disimpan di DB)
export const SUB_TEST_OPTIONS = {
  psikotest: [
    { value: "kecermatan", label: "Tes Kecermatan" },
    { value: "kecerdasan", label: "Tes Kecerdasan" },
    { value: "angka_hilang", label: "Angka Hilang" },
    { value: "simbol_hilang", label: "Simbol Hilang" },
  ],
  akademik: [
    { value: "bindo", label: "Bahasa Indonesia" },
    { value: "bing", label: "Bahasa Inggris" },
    { value: "matematika", label: "Matematika" },
    { value: "twk", label: "TWK (Kewarganegaraan)" },
  ],
  keswa: [
    { value: "skala_sikap", label: "Skala Sikap" },
    { value: "inventori_kepribadian", label: "Inventori Kepribadian" },
    { value: "skala_stres", label: "Skala Stres" },
  ],
};
