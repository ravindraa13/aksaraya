const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

/* =======================
   ROUTES
======================= */
const authRoutes = require("./routes/auth");
const testRoutes = require("./routes/tests");
const questionRoutes = require("./routes/questions");
const profileRoutes = require("./routes/profile");
const adminRoutes = require("./routes/admin");
const adminUploadRoutes = require("./routes/adminUpload");
const pdfResultRoutes = require("./routes/pdfResult");
const adminReportRoutes = require("./routes/adminReport");
const importAnswerKeyRoutes = require("./routes/importAnswerKey");

const app = express();

/* =======================
   CONNECT MONGODB
======================= */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

/* =======================
   MIDDLEWARE
======================= */
app.use(cors());
app.use(express.json());

/* =======================
   STATIC FILES (FINAL FIX)
======================= */
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

/* =======================
   API ROUTES
======================= */
app.use("/api/auth", authRoutes);
app.use("/api/tests", testRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin/upload", adminUploadRoutes);
app.use("/api/admin/answerkey", importAnswerKeyRoutes); // ⬅️ DIPISAH
app.use("/api/admin", adminRoutes);
app.use("/api/import", require("./routes/importAcademicCSV"));
app.use("/api/pdf", pdfResultRoutes);
app.use("/api/admin/report", adminReportRoutes);

/* =======================
   HEALTH CHECK
======================= */
app.get("/", (req, res) => {
  res.send("Backend running");
});

/* =======================
   SERVER
======================= */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});