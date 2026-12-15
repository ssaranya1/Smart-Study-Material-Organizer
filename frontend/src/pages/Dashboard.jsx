import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, FileText, FolderOpen, Share2, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import StatCard from "../components/StatCard.jsx";
import MaterialCard from "../components/MaterialCard.jsx";
import PDFViewer from "../components/PDFViewer.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { sampleMaterials } from "../data/sampleData.js";
import { getMyMaterials, getSharedMaterials, downloadMaterial, recordViewed } from "../utils/materials.js";
import { readStorage, storageKeys } from "../utils/storage.js";
import { apiRequest } from "../utils/api.js";

export default function Dashboard() {
  const { user } = useAuth();
  const [selected, setSelected] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const [materials, setMaterials] = useState([]);
  const [shared, setShared] = useState([]);
  useEffect(() => {
    apiRequest("/api/materials").then((data) => setMaterials(data.materials)).catch(() => setMaterials(getMyMaterials()));
    apiRequest("/api/materials/shared").then((data) => setShared(data.materials)).catch(() => setShared(getSharedMaterials()));
  }, [refresh]);
  const recent = readStorage(storageKeys.recent, []);
  const subjectsCount = new Set([...materials, ...sampleMaterials].map((item) => item.subject)).size;
  const recentMaterials = [...materials].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  function view(material) {
    setSelected(material);
    recordViewed(material);
    setRefresh((value) => value + 1);
  }

  return (
    <div className="page-stack">
      <section className="welcome-strip">
        <div><span className="eyebrow">YOUR STUDY OVERVIEW</span><h2>Good to see you, {user?.name?.split(" ")[0] || "Student"}.</h2><p>Keep your notes close and your next exam in view.</p></div>
        <Link to="/upload" className="button button-primary"><Upload size={16} /> Upload material</Link>
      </section>
      <div className="stats-grid">
        <StatCard label="My materials" value={materials.length} note="PDFs in your library" icon={FileText} />
        <StatCard label="Subjects" value={subjectsCount} note="Across your workspace" icon={BookOpen} />
        <StatCard label="Shared materials" value={shared.length} note="Available to browse" icon={Share2} />
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading"><div><h2>Recent uploads</h2><p>Your latest additions to the library</p></div><Link to="/materials" className="text-link">View all <ArrowRight size={15} /></Link></div>
          {recentMaterials.length ? <div className="compact-materials">{recentMaterials.map((material) => <MaterialCard key={material.id} material={material} view="list" onView={view} onDownload={downloadMaterial} />)}</div> : <div className="empty-state compact-empty"><FolderOpen size={24} /><strong>Your library is ready</strong><p>Upload your first course PDF to see it here.</p><Link to="/upload" className="text-link">Add a material <ArrowRight size={15} /></Link></div>}
        </section>
        <section className="panel recently-panel">
          <div className="panel-heading"><div><h2>Recently viewed</h2><p>Pick up where you left off</p></div></div>
          {recent.length ? <div className="recent-list">{recent.slice(0, 4).map((item) => <Link key={item.id} to="/materials" className="recent-item"><span className="recent-file-icon"><FileText size={17} /></span><span><strong>{item.title}</strong><small>{item.subject} · {new Date(item.viewedAt).toLocaleDateString()}</small></span><ArrowRight size={15} /></Link>)}</div> : <div className="empty-state compact-empty"><BookOpen size={23} /><strong>No recent materials</strong><p>Viewed items will appear here.</p></div>}
          <div className="quick-links"><h3>Quick access</h3><div><Link to="/assistant"><BookOpen size={16} /> Ask about a PDF</Link><Link to="/exams"><FileText size={16} /> Prepare for an exam</Link></div></div>
        </section>
      </div>
      <section className="panel subject-overview">
        <div className="panel-heading"><div><h2>Subject overview</h2><p>Materials available in your workspace</p></div><Link to="/shared" className="text-link">Browse shared <ArrowRight size={15} /></Link></div>
        <div className="subject-list">{[...new Set([...materials, ...sampleMaterials].map((material) => material.subject))].slice(0, 5).map((subject) => {
          const count = [...materials, ...sampleMaterials].filter((material) => material.subject === subject).length;
          return <div className="subject-row" key={subject}><span className="subject-dot">{subject.slice(0, 1)}</span><strong>{subject}</strong><span>{count} {count === 1 ? "material" : "materials"}</span><Link to={`/materials?subject=${encodeURIComponent(subject)}`} aria-label={`View ${subject} materials`}><ArrowRight size={16} /></Link></div>;
        })}</div>
      </section>
      {selected && <PDFViewer material={selected} onClose={() => setSelected(null)} onDownload={downloadMaterial} />}
    </div>
  );
}
