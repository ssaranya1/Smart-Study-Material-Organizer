import { useEffect, useMemo, useState } from "react";
import { Grid2X2, List, Upload } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import MaterialCard from "../components/MaterialCard.jsx";
import PageHeading from "../components/PageHeading.jsx";
import PDFViewer from "../components/PDFViewer.jsx";
import SearchBar from "../components/SearchBar.jsx";
import { semesters, subjects, units } from "../data/sampleData.js";
import { downloadMaterial, getMyMaterials, recordViewed } from "../utils/materials.js";
import { apiRequest } from "../utils/api.js";

export default function MyMaterials() {
  const [searchParams] = useSearchParams();
  const [materials, setMaterials] = useState([]);
  useEffect(() => {
    apiRequest("/api/materials").then((data) => setMaterials(data.materials)).catch(() => setMaterials(getMyMaterials()));
  }, []);
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [semester, setSemester] = useState(searchParams.get("semester") || "");
  const [subject, setSubject] = useState(searchParams.get("subject") || "");
  const [unit, setUnit] = useState("");
  const [sort, setSort] = useState("newest");
  const [view, setView] = useState("grid");
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return materials.filter((item) =>
      (!term || `${item.title} ${item.subject} ${item.topic || ""} ${item.description || ""}`.toLowerCase().includes(term)) &&
      (!semester || item.semester === semester) && (!subject || item.subject === subject) && (!unit || item.unit === unit)
    ).sort((a, b) => sort === "name" ? a.title.localeCompare(b.title) : b.date.localeCompare(a.date));
  }, [materials, search, semester, subject, unit, sort]);

  async function remove(material) {
    if (!window.confirm(`Delete "${material.title}" from your materials? This cannot be undone.`)) return;
    try {
      await apiRequest(`/api/materials/${material.id}`, { method: "DELETE" });
      setMaterials((items) => items.filter((item) => item.id !== material.id));
    } catch (error) {
      window.alert(error.message);
    }
  }

  function viewMaterial(material) {
    setSelected(material);
    recordViewed(material);
  }

  function clearFilters() {
    setSearch(""); setSemester(""); setSubject(""); setUnit("");
  }

  return (
    <div className="page-stack">
      <PageHeading title="My Materials" description="Keep your course PDFs organized by semester, subject, and unit." action={<Link to="/upload" className="button button-primary"><Upload size={16} /> Upload PDF</Link>} />
      <section className="panel material-browser">
        <div className="filter-toolbar">
          <SearchBar value={search} onChange={setSearch} />
          <select aria-label="Filter by semester" value={semester} onChange={(event) => setSemester(event.target.value)}><option value="">All semesters</option>{semesters.map((value) => <option key={value}>{value}</option>)}</select>
          <select aria-label="Filter by subject" value={subject} onChange={(event) => setSubject(event.target.value)}><option value="">All subjects</option>{[...new Set([...subjects, ...materials.map((m) => m.subject)])].map((value) => <option key={value}>{value}</option>)}</select>
          <select aria-label="Filter by unit" value={unit} onChange={(event) => setUnit(event.target.value)}><option value="">All units</option>{[...new Set([...units, ...materials.map((m) => m.unit)])].map((value) => <option key={value}>{value}</option>)}</select>
          <select aria-label="Sort materials" value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Newest first</option><option value="name">Name A–Z</option></select>
          <div className="view-switch" aria-label="Display mode"><button className={view === "grid" ? "selected" : ""} aria-label="Grid view" onClick={() => setView("grid")}><Grid2X2 size={17} /></button><button className={view === "list" ? "selected" : ""} aria-label="List view" onClick={() => setView("list")}><List size={18} /></button></div>
        </div>
        <div className="results-caption"><span>{filtered.length} {filtered.length === 1 ? "material" : "materials"}</span>{(search || semester || subject || unit) && <button className="text-link" onClick={clearFilters}>Clear filters</button>}</div>
        {filtered.length ? <div className={view === "grid" ? "materials-grid" : "materials-list"}>{filtered.map((material) => <MaterialCard key={material.id} material={material} view={view} onView={viewMaterial} onDownload={downloadMaterial} onDelete={remove} />)}</div> :
          <div className="empty-state"><div className="empty-icon"><Upload size={21} /></div><h3>{materials.length ? "No materials match your filters" : "Your library is empty"}</h3><p>{materials.length ? "Try another search or clear the selected filters." : "Upload a PDF and add details to find it easily later."}</p>{materials.length ? <button className="button button-outline" onClick={clearFilters}>Clear filters</button> : <Link to="/upload" className="button button-primary"><Upload size={16} /> Upload your first PDF</Link>}</div>}
      </section>
      {selected && <PDFViewer material={selected} onClose={() => setSelected(null)} onDownload={downloadMaterial} />}
    </div>
  );
}
