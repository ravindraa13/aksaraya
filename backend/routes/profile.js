const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const User = require("../models/user");

/* ===============================
   GET PROFILE USER LOGIN
=============================== */
router.get("/", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "name email role avatar"
    );

    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    res.json(user);
  } catch (err) {
    console.error("GET PROFILE ERROR:", err);
    res.status(500).json({ message: "Gagal mengambil profil" });
  }
});

/* ===============================
   UPDATE PROFILE (NAMA & AVATAR)
=============================== */
router.put("/", auth, async (req, res) => {
  try {
    const { name, avatar } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, avatar },
      { new: true }
    ).select("name email role avatar");

    res.json(user);
  } catch (err) {
    console.error("UPDATE PROFILE ERROR:", err);
    res.status(500).json({ message: "Gagal update profil" });
  }
});

module.exports = router;