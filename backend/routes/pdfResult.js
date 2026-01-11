const express = require("express");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");
const router = express.Router();

const TestResult = require("../models/TestResult");
const auth = require("../middleware/auth");

router.get("/result/:id", auth, async (req, res) => {
  try {
    const result = await TestResult.findById(req.params.id).populate(
      "user",
      "name email"
    );

    if (!result) return res.status(404).json({ message: "Data tidak ditemukan" });
    if (result.user._id.toString() !== req.user.id)
      return res.status(403).json({ message: "Akses ditolak" });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=hasil-${result.subTest}.pdf`
    );

    const doc = new PDFDocument({ size: "A4", margin: 0 });
    doc.pipe(res);

    const W = doc.page.width;
    const H = doc.page.height;

    /* ================= BACKGROUND ================= */
    doc.rect(0, 0, W, H).fill("#f1f5f9");

    /* ================= HEADER ================= */
    doc.rect(0, 0, W, 120).fill("#1e3a8a");

    doc
      .fillColor("#ffffff")
      .font("Helvetica-Bold")
      .fontSize(19)
      .text("LAPORAN HASIL TES", 50, 36);

    doc
      .fontSize(11)
      .fillColor("#fde68a")
      .text(
        `AKSARAYA — ${result.subTest}${
          result.subCategory ? " – " + result.subCategory : ""
        }`,
        50,
        62
      );

    /* ===== LOGO (LEBIH TEGAS & PROPORSIONAL) ===== */
    const logoPath = path.join(__dirname, "../assets/logo-aksaraya.png");
    if (fs.existsSync(logoPath)) {
      doc.image(logoPath, W - 150, 14, { width: 100 });
    }

    /* ================= WATERMARK ================= */
    doc.save();
    doc.rotate(-30, { origin: [W / 2, H / 2] });
    doc
      .fontSize(85)
      .fillColor("#64748b")
      .opacity(0.045)
      .text("AKSARAYA", W / 2 - 300, H / 2 - 40);
    doc.restore();
    doc.opacity(1);

    /* ================= CONTAINER ================= */
    const containerX = 40;
    const containerY = 140;
    const containerW = W - 80;
    const containerH = 620;

    doc.roundedRect(containerX, containerY, containerW, containerH, 22).fill("#ffffff");
    doc.roundedRect(containerX, containerY, containerW, containerH, 22).stroke("#e5e7eb");

    let cursorY = containerY + 30;

    /* ================= IDENTITAS ================= */
    cursorY = drawCard(
      doc,
      containerX + 22,
      cursorY,
      containerW - 44,
      120,
      "IDENTITAS PESERTA",
      [
        ["Nama Peserta", result.user.name],
        ["Email", result.user.email],
        ["Tanggal Tes", new Date(result.createdAt).toLocaleString("id-ID")],
      ]
    );

    /* ================= RINGKASAN ================= */
    cursorY = drawCard(
      doc,
      containerX + 22,
      cursorY + 18,
      containerW - 44,
      150,
      "RINGKASAN TES",
      [
        ["Jenis Tes", result.subTest],
        ["Sub Tes", result.subCategory || "-"],
        ["Durasi", `${Math.round(result.duration / 60)} menit`],
        ["Waktu Digunakan", `${Math.round(result.timeSpent / 60)} menit`],
        ["Jumlah Soal", result.total],
      ]
    );

    /* ================= HASIL ================= */
    const KKM = result.subTest === "Psikotes" ? 63 : 70;
    const status = result.score >= KKM ? "LULUS" : "TIDAK LULUS";

    drawResultCard(
      doc,
      containerX + 22,
      cursorY + 18,
      containerW - 44,
      result,
      status,
      KKM
    );

    /* ================= FOOTER ================= */
    doc
      .roundedRect(containerX + 80, H - 60, containerW - 160, 34, 18)
      .fill("#e0e7ff");

    doc
      .fontSize(9)
      .fillColor("#334155")
      .text(
        "Dokumen ini dihasilkan secara otomatis oleh sistem AKSARAYA dan bersifat sah secara sistem.",
        containerX + 90,
        H - 48,
        { width: containerW - 180, align: "center" }
      );

    doc.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal membuat PDF" });
  }
});

/* ================= HELPERS ================= */

function drawCard(doc, x, y, w, h, title, rows) {
  doc.roundedRect(x, y, w, h, 16).fill("#f8fafc");
  doc.roundedRect(x, y, w, h, 16).stroke("#e2e8f0");

  let textY = y + 22;

  doc
    .font("Helvetica-Bold")
    .fontSize(11)
    .fillColor("#1e3a8a")
    .text(title, x + 20, textY);

  doc
    .moveTo(x + 20, textY + 14)
    .lineTo(x + w - 20, textY + 14)
    .lineWidth(1)
    .stroke("#facc15");

  textY += 30;

  rows.forEach(([label, value]) => {
    doc
      .font("Helvetica")
      .fontSize(10.5)
      .fillColor("#334155")
      .text(label, x + 20, textY, { continued: true })
      .font("Helvetica-Bold")
      .text(` : ${value}`);
    textY += 16;
  });

  return y + h;
}

function drawResultCard(doc, x, y, w, result, status, KKM) {
  const h = 160;

  doc.roundedRect(x, y, w, h, 16).fill("#f8fafc");
  doc.roundedRect(x, y, w, h, 16).stroke("#e2e8f0");

  let tY = y + 22;

  doc
    .font("Helvetica-Bold")
    .fontSize(11)
    .fillColor("#1e3a8a")
    .text("HASIL TES", x + 20, tY);

  doc
    .moveTo(x + 20, tY + 14)
    .lineTo(x + w - 20, tY + 14)
    .stroke("#facc15");

  tY += 36;

  doc
    .fontSize(44)
    .fillColor(status === "LULUS" ? "#15803d" : "#b91c1c")
    .text(result.score, x + 20, tY);

  doc
    .fontSize(14)
    .fillColor("#475569")
    .text(`(${status})`, x + 100, tY + 14);

  tY += 58;

  doc
    .fontSize(10.5)
    .fillColor("#334155")
    .text(`Jawaban Benar : ${result.correct} / ${result.total}`, x + 20, tY)
    .text(`KKM           : ${KKM}`, x + 20, tY + 16);
}

module.exports = router;
