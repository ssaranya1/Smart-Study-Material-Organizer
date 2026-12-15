import { useEffect, useMemo, useState } from "react";
import { Share2 } from "lucide-react";
import MaterialCard from "../components/MaterialCard.jsx";
import PageHeading from "../components/PageHeading.jsx";
import PDFViewer from "../components/PDFViewer.jsx";
import SearchBar from "../components/SearchBar.jsx";
import { semesters } from "../data/sampleData.js";
import { downloadMaterial, getSharedMaterials, recordViewed } from "../utils/materials.js";
import { apiRequest } from "../utils/api.js";

export default function SharedMaterials() {
  const [search, setSearch] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");
  const [selected, setSelected] = useState(null);
  const [materials, setMaterials] = useState([]);
  useEffect(() => {
    apiRequest("/api/materials/shared").then((data) => setMaterials(data.materials)).catch(() => setMaterials(getSharedMaterials()));
  }, []);
  const subjectOptions = [...new Set(materials.map((item) => item.subject))].sort();
  const filtered = useMemo(() => materials.filter((item) =>
    (!semester || item.semester === semester) && (!subject || item.subject === subject) &&
    (!search || `${item.title} ${item.subject} ${item.description} ${item.uploader}`.toLowerCase().includes(search.trim().toLowerCase()))
  ), [materials, search, semester, subject]);

  function view(material) {
    setSelected(material);
    recordViewed(material);
  }

  return (
    <div className="page-stack">
      <PageHeading title="Shared Materials" description="Browse notes and revision resources shared by students." />
      <section className="panel material-browser">
        <div className="filter-toolbar shared-filter">
          <SearchBar value={search} onChange={setSearch} placeholder="Search title, subject, or student..." />
          <select aria-label="Filter by semester" value={semester} onChange={(event) => setSemester(event.target.value)}><option value="">All semesters</option>{semesters.map((value) => <option key={value}>{value}</option>)}</select>
          <select aria-label="Filter by subject" value={subject} onChange={(event) => setSubject(event.target.value)}><option value="">All subjects</option>{subjectOptions.map((value) => <option key={value}>{value}</option>)}</select>
        </div>
        <div className="results-caption"><span>{filtered.length} shared {filtered.length === 1 ? "material" : "materials"}</span></div>
        {filtered.length ? <div className="materials-grid shared-grid">{filtered.map((material) => <MaterialCard key={material.id} material={material} shared onView={view} onDownload={downloadMaterial} />)}</div> :
          <div className="empty-state"><div className="empty-icon"><Share2 size={22} /></div><h3>No shared materials found</h3><p>Try adjusting your search or filters.</p></div>}
      </section>
      {selected && <PDFViewer material={selected} onClose={() => setSelected(null)} onDownload={downloadMaterial} />}
    </div>
  );
}
