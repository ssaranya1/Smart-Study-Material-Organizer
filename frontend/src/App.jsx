import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import Navbar from "./components/Navbar.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import MyMaterials from "./pages/MyMaterials.jsx";
import UploadMaterial from "./pages/UploadMaterial.jsx";
import SharedMaterials from "./pages/SharedMaterials.jsx";
import AIAssistant from "./pages/AIAssistant.jsx";
import ExamPreparation from "./pages/ExamPreparation.jsx";
import AnswerGenerator from "./pages/AnswerGenerator.jsx";
import VoiceAssistant from "./pages/VoiceAssistant.jsx";
import Profile from "./pages/Profile.jsx";

function ProtectedRoute() {
  const { user } = useAuth();
  const location = useLocation();
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}

function Workspace() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="workspace">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Workspace />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/materials" element={<MyMaterials />} />
          <Route path="/upload" element={<UploadMaterial />} />
          <Route path="/shared" element={<SharedMaterials />} />
          <Route path="/assistant" element={<AIAssistant />} />
          <Route path="/exams" element={<ExamPreparation />} />
          <Route path="/answers" element={<AnswerGenerator />} />
          <Route path="/voice" element={<VoiceAssistant />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
