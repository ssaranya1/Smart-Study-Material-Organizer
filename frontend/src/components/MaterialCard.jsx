import { Download, Eye, FileText, Trash2 } from "lucide-react";

export default function MaterialCard({ material, view = "grid", onView, onDownload, onDelete, shared = false }) {
  return (
    <article className={`material-card ${view === "list" ? "material-row" : ""}`}>
      <div className="material-icon"><FileText size={21} /></div>
      <div className="material-main">
        <h3 title={material.title}>{material.title}</h3>
        <p>{material.subject} <span>·</span> {material.unit}</p>
        <div className="material-meta"><span>{material.semester}</span><span>{new Date(`${material.date}T00:00:00`).toLocaleDateString()}</span></div>
        {shared && <p className="uploader-line">Shared by {material.uploader}</p>}
        {shared && <p className="material-description">{material.description}</p>}
      </div>
      <div className="material-actions">
        <button className="button button-outline button-small" onClick={() => onView(material)}><Eye size={15} /> View</button>
        <button className="icon-button small-action" aria-label="Download PDF" title="Download PDF" onClick={() => onDownload(material)}><Download size={17} /></button>
        {onDelete && <button className="icon-button small-action danger-action" aria-label={`Delete ${material.title}`} title="Delete material" onClick={() => onDelete(material)}><Trash2 size={17} /></button>}
      </div>
    </article>
  );
}
