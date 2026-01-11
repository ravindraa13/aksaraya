import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function UploadBankSoal() {
  const navigate = useNavigate();

  const [subTest, setSubTest] = useState("Matematika");
  const [subCategory, setSubCategory] = useState("Kecerdasan");

  const [pdfFile, setPdfFile] = useState(null);
  const [csvFile, setCsvFile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const isAkademik = [
      "Matematika",
      "Bahasa Indonesia",
      "Bahasa Inggris",
      "Wawasan Kebangsaan",
    ].includes(subTest);

    /* ===============================
       VALIDASI FINAL (TETAP)
    =============================== */
    if (isAkademik && !csvFile) {
      setError("CSV wajib diupload untuk tes akademik");
      return;
    }

    if (
      subTest === "Psikotes" &&
      subCategory === "Kecermatan" &&
      !pdfFile
    ) {
      setError("PDF stimulus wajib diupload untuk Kecermatan");
      return;
    }

    if (
      subTest === "Psikotes" &&
      subCategory !== "Kecermatan" &&
      !csvFile
    ) {
      setError("CSV wajib diupload untuk Psikotes");
      return;
    }

    try {
      setLoading(true);

      /* ===========================
         1️⃣ UPLOAD PDF (STIMULUS)
         FIELD HARUS: pdf
      =========================== */
      if (pdfFile) {
        const pdfForm = new FormData();
        pdfForm.append("pdf", pdfFile); // ⬅️ FIX UTAMA
        pdfForm.append("subTest", subTest);

        if (subTest === "Psikotes") {
          pdfForm.append("subCategory", subCategory);
        }

        await api.post("/admin/upload/upload", pdfForm);
      }

      /* ===========================
         2️⃣ UPLOAD CSV (SOAL + KEY)
         FIELD HARUS: csv
      =========================== */
      if (csvFile) {
        const csvForm = new FormData();
        csvForm.append("csv", csvFile); // ⬅️ FIX UTAMA
        csvForm.append("subTest", subTest);

        if (subTest === "Psikotes") {
          csvForm.append("subCategory", subCategory);
        }

        await api.post("/admin/upload/import-answerkey", csvForm);
      }

      setSuccess("✅ Paket soal berhasil diupload");

      setPdfFile(null);
      setCsvFile(null);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          "Gagal upload bank soal / answer key"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-xl mx-auto bg-white p-6 rounded shadow">
        <h2 className="text-lg font-semibold mb-4">
          Upload Bank Soal (Admin)
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          {/* JENIS TES */}
          <div>
            <label className="block font-medium mb-1">Jenis Tes</label>
            <select
              value={subTest}
              onChange={(e) => setSubTest(e.target.value)}
              className="w-full border p-2 rounded"
            >
              <option value="Matematika">Matematika</option>
              <option value="Bahasa Indonesia">Bahasa Indonesia</option>
              <option value="Bahasa Inggris">Bahasa Inggris</option>
              <option value="Wawasan Kebangsaan">Wawasan Kebangsaan</option>
              <option value="Psikotes">Psikotes</option>
            </select>
          </div>

          {/* SUB PSIKOTES */}
          {subTest === "Psikotes" && (
            <div>
              <label className="block font-medium mb-1">
                Sub Psikotes
              </label>
              <select
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                className="w-full border p-2 rounded"
              >
                <option value="Kecerdasan">Kecerdasan</option>
                <option value="Kecermatan">Kecermatan</option>
                <option value="Kepribadian">Kepribadian</option>
              </select>
            </div>
          )}

          {/* PDF */}
          <div>
            <label className="block font-medium mb-1">
              File PDF{" "}
              {subTest === "Psikotes" && subCategory === "Kecermatan"
                ? "(Stimulus – wajib)"
                : "(opsional)"}
            </label>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setPdfFile(e.target.files[0])}
            />
          </div>

          {/* CSV */}
          <div>
            <label className="block font-medium mb-1">
              AnswerKey / Bank Soal (CSV)
            </label>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setCsvFile(e.target.files[0])}
            />
          </div>

          {error && (
            <div className="text-red-600 text-xs">{error}</div>
          )}
          {success && (
            <div className="text-green-600 text-xs">{success}</div>
          )}

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="px-4 py-2 border rounded"
            >
              Kembali
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-slate-900 text-white rounded"
            >
              {loading ? "Uploading..." : "Upload Paket Soal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
