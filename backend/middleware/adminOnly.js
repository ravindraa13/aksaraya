module.exports = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  // ⛔ ERROR PALING SERING: role tidak dicek benar
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Akses ditolak (Admin only)" });
  }

  next();
};
