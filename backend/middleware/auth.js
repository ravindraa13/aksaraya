const jwt = require("jsonwebtoken");
const User = require("../models/user");

module.exports = async (req, res, next) => {
  try {
    /* =========================
       AMBIL TOKEN
    ========================= */
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Token tidak ada" });
    }

    const token = authHeader.split(" ")[1];

    /* =========================
       VERIFY TOKEN
    ========================= */
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    /* =========================
       AMBIL USER DARI DB
       (WAJIB FULL USER, BUKAN PAYLOAD)
    ========================= */
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "User tidak ditemukan" });
    }

    /* =========================
       🔒 BLOK USER NON-AKTIF (WAJIB)
       ⛔ TIDAK MENGGANGGU ADMIN
    ========================= */
    if (user.isActive === false) {
      return res.status(401).json({
        message: "Akun Anda telah dinonaktifkan oleh admin",
      });
    }

    /* =========================
       SET req.user
       ⬅️ INI KUNCI ADMIN & AUTH
    ========================= */
    req.user = user;

    next();
  } catch (err) {
    console.error("AUTH ERROR:", err.message);
    return res.status(401).json({ message: "Token tidak valid" });
  }
};
