const fs = require("fs");

module.exports = async (req, res) => {
  try {
    console.log("DEBUG req.file:", req.file);
    console.log("DEBUG body:", req.body);

    // ⛔ HARD GUARD (ANTI CRASH)
    if (!req.file) {
      return res.status(400).json({
        message: "File PDF tidak terkirim (field harus bernama 'pdf')",
      });
    }

    const { subTest, subCategory } = req.body;

    if (!subTest) {
      fs.unlinkSync(req.file.path); // bersihkan file
      return res.status(400).json({
        message: "subTest wajib diisi",
      });
    }

    // ⬇️ AMAN: req.file pasti ADA
    const pdfPath = req.file.path;

    // TODO (nanti):
    // - parse PDF
    // - simpan soal ke DB

    return res.json({
      ok: true,
      message: "PDF berhasil diupload",
      file: {
        filename: req.file.filename,
        path: pdfPath,
      },
    });
  } catch (err) {
    console.error("UPLOAD PDF ERROR:", err);
    return res.status(500).json({
      message: "Gagal upload PDF",
    });
  }
};
