const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

const TestResult = require("../models/TestResult");
const User = require("../models/user");

/* ===============================
   ADMIN BASE ROUTES
=============================== */

/**
 * Health check admin
 * GET /api/admin/health
 */
router.get("/health", auth, adminOnly, (req, res) => {
  res.json({
    ok: true,
    message: "Admin route aktif",
  });
});

/* ===============================
   LIST USER (ADMIN)
=============================== */
router.get("/users", auth, adminOnly, async (req, res) => {
  try {
    const users = await User.find()
      .select("_id name email role isActive createdAt")
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (err) {
    console.error("GET USERS ERROR:", err);
    res.status(500).json({ message: "Gagal memuat user" });
  }
});
router.patch("/users/:id/status", auth, adminOnly, async (req, res) => {
  try {
    const { isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    res.json({
      ok: true,
      user: {
        _id: user._id,
        isActive: user.isActive,
      },
    });
  } catch (err) {
    console.error("UPDATE USER STATUS ERROR:", err);
    res.status(500).json({ message: "Gagal update status user" });
  }
});


/* ===============================
   DASHBOARD HARIAN / BULANAN
=============================== */
router.get("/dashboard", auth, adminOnly, async (req, res) => {
  try {
    const { type = "global", tanggal, bulan, tahun } = req.query;

    let dateFilter = {};

    if (type === "harian" && tanggal) {
      const start = new Date(tanggal);
      const end = new Date(tanggal);
      end.setHours(23, 59, 59, 999);
      dateFilter = { createdAt: { $gte: start, $lte: end } };
    }

    if (type === "bulanan" && bulan && tahun) {
      const start = new Date(tahun, bulan - 1, 1);
      const end = new Date(tahun, bulan, 0, 23, 59, 59, 999);
      dateFilter = { createdAt: { $gte: start, $lte: end } };
    }

    const results = await TestResult.find(dateFilter);

    const akademik = {};
    const psikotes = {
      Kecermatan: [],
      Kecerdasan: [],
      Kepribadian: [],
    };

    const getPsikotesKey = (subCategory) => {
      if (!subCategory) return null;
      const sc = subCategory.toLowerCase();
      if (sc.includes("kecermatan")) return "Kecermatan";
      if (sc.includes("kecerdasan")) return "Kecerdasan";
      if (sc.includes("kepribadian")) return "Kepribadian";
      return null;
    };

    const avg = (arr) =>
      arr.length
        ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1))
        : 0;

    results.forEach((r) => {
      const score = Number(r.score) || 0;

      if (r.subTest === "Psikotes") {
        const key = getPsikotesKey(r.subCategory);
        if (key) psikotes[key].push(score);
      } else {
        if (!akademik[r.subTest]) akademik[r.subTest] = [];
        akademik[r.subTest].push(score);
      }
    });

    const akademikAvg = {};
    Object.keys(akademik).forEach((k) => {
      akademikAvg[k] = avg(akademik[k]);
    });

    const psikotesAvg = {
      Kecermatan: avg(psikotes.Kecermatan),
      Kecerdasan: avg(psikotes.Kecerdasan),
      Kepribadian: avg(psikotes.Kepribadian),
    };

    res.json({
      meta: {
        type,
        range:
          type === "harian"
            ? tanggal
            : type === "bulanan"
            ? `${bulan}-${tahun}`
            : "global",
        totalData: results.length,
      },
      akademik: akademikAvg,
      psikotes: psikotesAvg,
    });
  } catch (err) {
    console.error("ADMIN DASHBOARD ERROR:", err);
    res.status(500).json({ message: "Gagal memuat dashboard" });
  }
});

/* ===============================
   TREND GLOBAL (AGREGAT)
=============================== */
router.get("/dashboard/trend", auth, adminOnly, async (req, res) => {
  try {
    const { mode = "harian" } = req.query;

    let groupId;
    let labelBuilder;

    if (mode === "bulanan") {
      groupId = {
        year: { $year: "$createdAt" },
        month: { $month: "$createdAt" },
        kategori: {
          $cond: [
            { $eq: ["$subTest", "Psikotes"] },
            "PSIKOTES",
            "AKADEMIK",
          ],
        },
      };
      labelBuilder = (d) => `${d._id.month}-${d._id.year}`;
    } else {
      groupId = {
        year: { $year: "$createdAt" },
        month: { $month: "$createdAt" },
        day: { $dayOfMonth: "$createdAt" },
        kategori: {
          $cond: [
            { $eq: ["$subTest", "Psikotes"] },
            "PSIKOTES",
            "AKADEMIK",
          ],
        },
      };
      labelBuilder = (d) =>
        `${String(d._id.day).padStart(2, "0")}/${String(
          d._id.month
        ).padStart(2, "0")}/${d._id.year}`;
    }

    const agg = await TestResult.aggregate([
      {
        $group: {
          _id: groupId,
          avgScore: { $avg: "$score" },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
          "_id.day": 1,
        },
      },
    ]);

    const map = {};
    agg.forEach((d) => {
      const label = labelBuilder(d);
      if (!map[label]) map[label] = { AKADEMIK: 0, PSIKOTES: 0 };
      map[label][d._id.kategori] = Number(d.avgScore.toFixed(1));
    });

    const labels = Object.keys(map);
    const akademik = labels.map((l) => map[l].AKADEMIK);
    const psikotes = labels.map((l) => map[l].PSIKOTES);

    res.json({
      meta: {
        mode,
        totalPoint: labels.length,
      },
      labels,
      datasets: {
        AKADEMIK: akademik,
        PSIKOTES: psikotes,
      },
    });
  } catch (err) {
    console.error("ADMIN TREND ERROR:", err);
    res.status(500).json({ message: "Gagal memuat tren global" });
  }
});

module.exports = router;
