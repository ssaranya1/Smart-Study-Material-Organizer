import { NavLink, useNavigate } from "react-router-dom";
import {
  BookOpen, Bot, FileQuestion, FileText, FolderOpen, GraduationCap, LayoutDashboard,
  LogOut, Mic2, Share2, Upload, UserRound, X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "My Materials", to: "/materials", icon: FolderOpen },
  { label: "Upload Materials", to: "/upload", icon: Upload },
  { label: "Shared Materials", to: "/shared", icon: Share2 },
  { label: "AI Study Assistant", to: "/assistant", icon: Bot },
  { label: "Exam Preparation", to: "/exams", icon: GraduationCap },
  { label: "Answer Generator", to: "/answers", icon: FileQuestion },
  { label: "Voice Assistant", to: "/voice", icon: Mic2 },
  { label: "Profile", to: "/profile", icon: UserRound },
];

export default function Sidebar({ open, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function signOut() {
    onClose();
    logout();
  }

  return (
    <>
      {open && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={onClose} />}
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><BookOpen size={20} /></div>
          <div><strong>StudyVault</strong><span>STUDY ORGANIZER</span></div>
          <button className="icon-button sidebar-close" aria-label="Close navigation" onClick={onClose}><X size={19} /></button>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {links.map(({ label, to, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"} onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="demo-note"><FileText size={16} /><span>Frontend demo<br /><small>Your data stays in this browser.</small></span></div>
          <button className="nav-link logout-link" onClick={signOut}><LogOut size={18} /><span>Logout</span></button>
        </div>
      </aside>
    </>
  );
}
