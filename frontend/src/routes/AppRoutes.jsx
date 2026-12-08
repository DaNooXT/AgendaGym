import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "../pages/home";
import LoginPage from "../pages/login";
import AlunoDashboard from "../pages/studentDashboard";
import TeacherDashboard from "../pages/teacherDashboard";

export default function AppRoutes() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/aluno/dashboard" element={<AlunoDashboard />} />
        <Route path="/professor/dashboard" element={<TeacherDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
