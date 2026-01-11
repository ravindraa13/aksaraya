const express = require("express");
const PDFDocument = require("pdfkit");
const path = require("path");
const fs = require("fs");
const { ChartJSNodeCanvas } = require("chartjs-node-canvas");

const TestResult = require("../models/TestResult");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

const router = express.Router();

/* ================= BRAND ================= */
const BRAND = {
  PRIMARY: "#0b1220",
  SECONDARY: "#facc15",
  TEXT: "#1e293b",
  BG: "#f1f5f9",
  BORDER: "#e5e7eb",
};

const LOGO_PATH = path.join(__dirname, "../assets/logo-aksaraya.png");

/* ================= CHART ================= */
const chartCanvas = new ChartJSNodeCanvas({
  width: 520,
  height: 260,
  backgroundColour: "white",
});

/* ================= UTIL ================= */
const avg = (arr = []) =>
  arr.length
    ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1)
    : "0";

function evaluateTest(name, score) {
  if (score >= 80) return `${name}: performa sangat baik dan konsisten.`;
  if (score >= 60) return `${name}: cukup baik, perlu peningkatan fokus.`;
  return `${name}: perlu penguatan konsep dan latihan terarah.`;
}

/* ===== PSIKOTES NORMALIZER ===== */
function getPsikotesKey(test) {
  if (test.subTest !== "Psikotes") return null;
  if (!test.subCategory) return null;

  const sc = test.subCategory.toLowerCase();
  if (sc.includes("kecermatan")) return "Psikotes – Kecermatan";
  if (sc.includes("kecerdasan")) return "Psikotes – Kecerdasan";
  if (sc.includes("kepribadian")) return "Psikotes – Kepribadian";
  return null;
}

/* ================= PAGE ================= */
function renderFrame(doc, W, H, meta = {}) {
  doc.rect(0, 0, W, H).fill(BRAND.BG);
  doc.rect(0, 0, W, 110).fill(BRAND.PRIMARY);

  doc.fillColor(BRAND.SECONDARY)
    .font("Helvetica-Bold")
    .fontSize(18)
    .text("LAPORAN HASIL TES PESERTA", 50, 36);

  doc.fontSize(10)
    .fillColor("#e5e7eb")
    .text("AKSARAYA — Admin Dashboard", 50, 62);
      /* ===== META FILTER (STEP 8) ===== */
  const metaLines = [];

  if (meta.mode) {
    metaLines.push(`Mode Laporan : ${meta.mode}`);
  }

  const flags = [];
  flags.push(`Akademik ${meta.showAkademik ? "✔" : "✖"}`);
  flags.push(`Psikotes ${meta.showPsikotes ? "✔" : "✖"}`);

  if (meta.users && meta.users.length) {
    flags.push(`Peserta : ${meta.users.join(", ")}`);
  } else {
    flags.push("Peserta : Semua");
  }

  doc.font("Helvetica")
    .fontSize(9)
    .fillColor("#e5e7eb")
    .text(metaLines.join(" | "), 50, 80);

  doc.fontSize(9)
    .text(flags.join(" • "), 50, 94);


  if (fs.existsSync(LOGO_PATH)) {
    doc.image(LOGO_PATH, W - 140, 18, { width: 90 });
  }

  doc.roundedRect(40, 130, W - 80, H - 170, 20).fill("#ffffff");
  doc.roundedRect(40, 130, W - 80, H - 170, 20).stroke(BRAND.BORDER);

  return 150;
}

function ensureSpace(doc, y, need, W, H) {
  if (y + need > H - 60) {
    doc.addPage();
    return renderFrame(doc, W, H);
  }
  return y;
}

/* ================= CARD ================= */
function drawCard(doc, x, y, w, title, rows = []) {
  const pad = 18;
  const line = 17;
  const height = 42 + rows.length * line + pad;

  doc.roundedRect(x, y, w, height, 14).fill("#f8fafc");
  doc.roundedRect(x, y, w, height, 14).stroke(BRAND.BORDER);

  doc.font("Helvetica-Bold")
    .fontSize(11)
    .fillColor(BRAND.PRIMARY)
    .text(title, x + pad, y + 18);

  doc.moveTo(x + pad, y + 32)
    .lineTo(x + w - pad, y + 32)
    .stroke(BRAND.SECONDARY);

  let ty = y + 46;
  rows.forEach(([l, v]) => {
    const txt = l ? `• ${l} : ${v}` : `• ${v}`;
    doc.font("Helvetica")
      .fontSize(10.5)
      .fillColor(BRAND.TEXT)
      .text(txt, x + pad, ty, { width: w - pad * 2 });
    ty += line;
  });

  return y + height + 14;
}

function buildDateFilter(type, query) {
  const now = new Date();

  // default: semua data (global)
  if (!type) return {};

  // ===== HARIAN =====
  if (type === "harian") {
  const tanggal = query.tanggal
    ? new Date(query.tanggal)
    : new Date();

  const start = new Date(tanggal);
  start.setHours(0, 0, 0, 0);

  const end = new Date(tanggal);
  end.setHours(23, 59, 59, 999);

  return { createdAt: { $gte: start, $lte: end } };
}


  // ===== BULANAN =====
  if (type === "bulanan") {
    const bulan = Number(query.bulan); // 1–12
    const tahun = Number(query.tahun);

    if (!bulan || !tahun) return {};

    const start = new Date(tahun, bulan - 1, 1);
    const end = new Date(tahun, bulan, 0, 23, 59, 59, 999);

    return { createdAt: { $gte: start, $lte: end } };
  }

  return {};
}


/* ================= ROUTE ================= */
router.get("/global", auth, adminOnly, async (req, res) => {
  try {
    const dateFilter = buildDateFilter(req.query.type, req.query);
const results = await TestResult
  .find(dateFilter)
  .populate("user", "name email");
let filteredResults = results;

// 🟦 / 🟪 Filter Akademik / Psikotes
if (req.query.showAkademik === "false") {
  filteredResults = filteredResults.filter(
    r => r.subTest === "Psikotes"
  );
}

if (req.query.showPsikotes === "false") {
  filteredResults = filteredResults.filter(
    r => r.subTest !== "Psikotes"
  );
}

// 👤 Exclude user (GLOBAL visibility)
const excludeUsers = []
  .concat(req.query.excludeUsers || []);

if (excludeUsers.length > 0) {
  filteredResults = filteredResults.filter(
    r => !excludeUsers.includes(r.user?.name)
  );
}

// ⛔ ganti results → filteredResults DI BAWAH
    if (!filteredResults.length)
  return res.status(404).json({ message: "Data kosong" });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="laporan_global_simulasi_tes.pdf"'
    );

    const doc = new PDFDocument({ size: "A4", margin: 0 });
    doc.pipe(res);

    const W = doc.page.width;
    const H = doc.page.height;

    /* ===== GROUP PER USER ===== */
    const map = {};
    filteredResults.forEach(r => {
      if (!r.user) return;
      const id = r.user._id.toString();
      if (!map[id]) map[id] = { user: r.user, tests: [] };
      map[id].tests.push(r);
    });

    const metaInfo = {
  mode:
    req.query.type === "harian"
      ? "Harian"
      : req.query.type === "bulanan"
      ? `Bulanan (${req.query.bulan}-${req.query.tahun})`
      : "Global",

  showAkademik: req.query.showAkademik !== "false",
  showPsikotes: req.query.showPsikotes !== "false",

  users: excludeUsers.length ? excludeUsers : null,
};

for (const { user, tests } of Object.values(map)) {
  // ===== STEP 9.2 — FILTER VISIBILITY PER USER =====
let visibleTests = tests;

// 🟦 / 🟪 Filter Akademik / Psikotes (ULANGI DI LEVEL USER)
if (req.query.showAkademik === "false") {
  visibleTests = visibleTests.filter(t => t.subTest === "Psikotes");
}

if (req.query.showPsikotes === "false") {
  visibleTests = visibleTests.filter(t => t.subTest !== "Psikotes");
}

// ⛔ Jika setelah filter kosong, skip user
if (!visibleTests.length) continue;

  let y = renderFrame(doc, W, H, metaInfo);

      /* ===== IDENTITAS ===== */
      y = drawCard(doc, 60, y, W - 120, "IDENTITAS PESERTA", [
        ["Nama Peserta", user.name],
        ["Email", user.email],
        ["Jumlah Tes", tests.length],
      ]);

      /* ===== INIT DATA ===== */
      const akademik = [];
      const psikotesMap = {};

      visibleTests.forEach(t => {
        const score = Number(t.score) || 0;

        if (t.subTest === "Psikotes") {
            const key = getPsikotesKey(t);
            if (
              key &&
              (!psikotesMap[key] ||
                new Date(t.createdAt) > new Date(psikotesMap[key].createdAt))
            ) {
              psikotesMap[key] = {
                score,
                createdAt: t.createdAt,
              };
            }
          }

        else {
          akademik.push({
            name: t.subTest,
            score,
            createdAt: t.createdAt,
          });
        }
      });

      /* ===== 🔒 RINGKAS AKADEMIK (INI PERBAIKANNYA) ===== */
      const akademikMap = {};

      // pastikan urut berdasarkan waktu
      akademik
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        .forEach(a => {
          // override → yang tersisa nilai TERAKHIR
          akademikMap[a.name] = a.score;
        });

      const akademikRows = Object.entries(akademikMap).map(
        ([name, score]) => [name, score]
      );



      const allScores = visibleTests.map(t => Number(t.score) || 0);

      /* ===== RINGKASAN ===== */
      y = drawCard(doc, 60, y, W - 120, "RINGKASAN PERFORMA", [
        ["Rata-rata Skor", avg(allScores)],
        ["Skor Tertinggi", Math.max(...allScores)],
        ["Skor Terendah", Math.min(...allScores)],
      ]);

      /* ===== GRAFIK ===== */
      y = ensureSpace(doc, y, 300, W, H);

      const chartLabels = [
        ...akademikRows.map(a => a[0]),
        "Psikotes – Kecermatan",
        "Psikotes – Kecerdasan",
        "Psikotes – Kepribadian",
      ];

      const chartValues = [
        ...akademikRows.map(a => a[1]),
        psikotesMap["Psikotes – Kecermatan"]?.score ?? 0,
        psikotesMap["Psikotes – Kecerdasan"]?.score ?? 0,
        psikotesMap["Psikotes – Kepribadian"]?.score ?? 0,
      ];

      const chart = await chartCanvas.renderToBuffer({
        type: "bar",
        data: {
          labels: chartLabels,
          datasets: [{ data: chartValues, backgroundColor: BRAND.PRIMARY }],
        },
        options: {
          indexAxis: "y",
          responsive: false,
          plugins: { legend: { display: false } },
          scales: { x: { beginAtZero: true, max: 100 } },
        },
      });

      doc.image(chart, 90, y + 10, { width: W - 180 });
      y += 280;

      /* ===== HASIL AKADEMIK & PSIKOTES ===== */
      y = ensureSpace(doc, y, 240, W, H);
      const colW = (W - 160) / 2;

      drawCard(doc, 60, y, colW, "HASIL AKADEMIK", [
        ...akademikRows,
        ["Nilai Akhir Akademik", avg(akademikRows.map(r => Number(r[1])))],
      ]);

      const psikotesRows = Object.entries(psikotesMap).map(
          ([name, obj]) => [name, obj.score]
        );

        drawCard(doc, 80 + colW, y, colW, "HASIL PSIKOTES", [
          ...psikotesRows,
          [
            "Nilai Akhir Psikotes",
            avg(psikotesRows.map(r => Number(r[1]))),
          ],
        ]);


      y += 260;

      /* ===== EVALUASI ===== */
      y = ensureSpace(doc, y, 220, W, H);
      y = drawCard(
        doc,
        60,
        y,
        W - 120,
        "EVALUASI PER TES",
        visibleTests.map(t => [
          "",
          evaluateTest(
            t.subTest === "Psikotes"
              ? getPsikotesKey(t)
              : t.subTest,
            Number(t.score) || 0
          ),
        ])
      );

      /* ===== CATATAN ===== */
      y = ensureSpace(doc, y, 160, W, H);
      drawCard(doc, 60, y, W - 120, "CATATAN & REKOMENDASI", [
        ["", "Fokus pada tes dengan skor terendah."],
        ["", "Latihan rutin psikotes kecermatan."],
        ["", "Pertahankan performa unggulan."],
      ]);

      doc.addPage();
    }

    doc.end();
  } catch (e) {
    console.error("ADMIN REPORT ERROR:", e);
    if (!res.headersSent) {
      res.status(500).json({ message: "Gagal membuat laporan PDF" });
    }
  }
});

/* ================= USER REPORT ================= */
router.get("/user/:userId", auth, adminOnly, async (req, res) => {
  try {
    const { userId } = req.params;

    const results = await TestResult
      .find({ user: userId })
      .populate("user", "name email");

    if (!results.length) {
      return res.status(404).json({ message: "Data peserta kosong" });
    }

    const user = results[0].user;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="laporan_hasil_${user.name}.pdf"`
    );

    const doc = new PDFDocument({ size: "A4", margin: 0 });
    doc.pipe(res);

    const W = doc.page.width;
    const H = doc.page.height;

    let y = renderFrame(doc, W, H, {
      mode: "Per Peserta",
      showAkademik: true,
      showPsikotes: true,
      users: [user.name],
    });

    /* ===== IDENTITAS ===== */
    y = drawCard(doc, 60, y, W - 120, "IDENTITAS PESERTA", [
      ["Nama Peserta", user.name],
      ["Email", user.email],
      ["Jumlah Tes", results.length],
    ]);

    /* ===== DATA ===== */
    const akademik = [];
    const psikotesMap = {};

    results.forEach(t => {
      const score = Number(t.score) || 0;
      if (t.subTest === "Psikotes") {
          const key = getPsikotesKey(t);
          if (
            key &&
            (!psikotesMap[key] ||
              new Date(t.createdAt) > new Date(psikotesMap[key].createdAt))
          ) {
            psikotesMap[key] = {
              score,
              createdAt: t.createdAt,
            };
          }
        }
 
      
      else {
        akademik.push({
          name: t.subTest,
          score,
          createdAt: t.createdAt,
        });
      }
    });

    const akademikMap = {};

      // pastikan urut berdasarkan waktu
      akademik
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        .forEach(a => {
          // override → yang tersisa nilai TERAKHIR
          akademikMap[a.name] = a.score;
        });

      const akademikRows = Object.entries(akademikMap).map(
        ([name, score]) => [name, score]
      );

    const allScores = results.map(r => Number(r.score) || 0);

    /* ===== RINGKASAN ===== */
    y = drawCard(doc, 60, y, W - 120, "RINGKASAN PERFORMA", [
      ["Rata-rata Skor", avg(allScores)],
      ["Skor Tertinggi", Math.max(...allScores)],
      ["Skor Terendah", Math.min(...allScores)],
    ]);

    /* ===== BUAT CHART DULU (WAJIB) ===== */
    const chart = await chartCanvas.renderToBuffer({
      type: "bar",
      data: {
        labels: [
          ...akademikRows.map(a => a[0]),
          "Psikotes – Kecermatan",
          "Psikotes – Kecerdasan",
          "Psikotes – Kepribadian",
        ],
        datasets: [{
          data: [
              ...akademikRows.map(a => a[1]),
              psikotesMap["Psikotes – Kecermatan"]?.score ?? 0,
              psikotesMap["Psikotes – Kecerdasan"]?.score ?? 0,
              psikotesMap["Psikotes – Kepribadian"]?.score ?? 0,
            ],
          backgroundColor: BRAND.PRIMARY,
        }],
      },
      options: {
        indexAxis: "y",
        responsive: false,
        plugins: { legend: { display: false } },
        scales: { x: { beginAtZero: true, max: 100 } },
      },
    });

    /* ===== SATU BLOK: GRAFIK + HASIL ===== */
    const blockHeight = 300 + 240;
    y = ensureSpace(doc, y, blockHeight, W, H);

    doc.image(chart, 90, y + 10, { width: W - 180 });
    y += 300;

    const colW = (W - 160) / 2;

    drawCard(doc, 60, y, colW, "HASIL AKADEMIK", [
      ...akademikRows,
      ["Nilai Akhir Akademik", avg(akademikRows.map(r => Number(r[1])))],
    ]);

   const psikotesRows = Object.entries(psikotesMap).map(
        ([name, obj]) => [name, obj.score]
      );

      drawCard(doc, 80 + colW, y, colW, "HASIL PSIKOTES", [
        ...psikotesRows,
        [
          "Nilai Akhir Psikotes",
          avg(psikotesRows.map(r => Number(r[1]))),
        ],
      ]);


    doc.end();
  } catch (e) {
    console.error("USER REPORT ERROR:", e);
    if (!res.headersSent) {
      res.status(500).json({ message: "Gagal membuat laporan user" });
    }
  }
});



module.exports = router;
