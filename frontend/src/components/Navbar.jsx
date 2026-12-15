import { Bell, Menu, Search } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const pageTitles = {
  "/": "Dashboard",
  "/materials": "My Materials",
  "/upload": "Upload Materials",
  "/shared": "Shared Materials",
  "/assistant": "AI Study Assistant",
  "/exams": "Exam Preparation",
  "/answers": "Answer Generator",
  "/voice": "Voice Assistant",
  "/profile": "My Profile",
};

export default function Navbar({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const title = pageTitles[location.pathname] || "StudyVault";

  function submitSearch(event) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("q")?.toString().trim();
    if (query) navigate(`/materials?q=${encodeURIComponent(query)}`);
  }

  return (
    <header className="topbar">
      <div className="topbar-title">
        <button className="icon-button menu-button" aria-label="Open navigation" onClick={onMenuClick}><Menu size={21} /></button>
        <div><span className="eyebrow">STUDYVAULT / WORKSPACE</span><h1>{title}</h1></div>
      </div>
      <div className="topbar-actions">
        <form className="top-search" onSubmit={submitSearch}>
          <Search size={16} /><input name="q" placeholder="Search materials..." aria-label="Search materials" />
          <button type="submit" className="sr-only">Search</button>
        </form>
        <button className="icon-button notification-button" aria-label="Notifications" title="No new notifications"><Bell size={19} /><i /></button>
        <button className="profile-chip" onClick={() => navigate("/profile")} aria-label="Open profile">
          <span className="avatar">{(user?.name || "S").split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</span>
          <span className="profile-chip-name">{user?.name || "Student"}<small>Student</small></span>
        </button>
      </div>
    </header>
  );
}
