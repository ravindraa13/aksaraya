import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

import LandingPage from "./pages/LandingPage.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import ParticipantDashboard from "./pages/ParticipantDashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import TestPage from "./pages/TestPage.jsx";
import UploadBankSoal from "./pages/UploadBankSoal.jsx";
import TestSelectionPage from "./pages/TestSelectionPage.jsx";
import TestResultPage from "./pages/TestResultPage.jsx";

/* =========================
   PROTECTED ROUTE
========================= */
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="p-6">Memuat...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

/* =========================
   DASHBOARD SELECTOR
========================= */
function DashboardSelector() {
  const { user } = useAuth();

  if (user?.role === "admin") {
    return <AdminDashboard />;
  }

  return <ParticipantDashboard />;
}

export default function App() {
  return (
    <Routes>
      {/* ================= PUBLIC ================= */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ================= DASHBOARD ================= */}
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <DashboardSelector />
          </PrivateRoute>
        }
      />

      {/* ================= TEST ================= */}
      <Route
        path="/test/select"
        element={
          <PrivateRoute>
            <TestSelectionPage />
          </PrivateRoute>
        }
      />

      <Route
        path="/test"
        element={
          <PrivateRoute>
            <TestPage />
          </PrivateRoute>
        }
      />

      <Route
        path="/test/result/:id"
        element={
          <PrivateRoute>
            <TestResultPage />
          </PrivateRoute>
        }
      />

      {/* ================= ADMIN ================= */}
      <Route
        path="/upload"
        element={
          <PrivateRoute>
            <UploadBankSoal />
          </PrivateRoute>
        }
      />

      {/* ================= FALLBACK ================= */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
