import { useRef, useState } from "react";
import { AlertTriangle, FileText, UploadCloud, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import PageHeading from "../components/PageHeading.jsx";
import { departments, semesters, subjects, units } from "../data/sampleData.js";
import { getMyMaterials } from "../utils/materials.js";
import { apiRequest } from "../utils/api.js";

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadMaterial() {
  const fileInput = useRef(null);
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [duplicate, setDuplicate] = useState(null);
  const [pendingData, setPendingData] = useState(null);

  function selectFile(nextFile) {
    setError(""); setSuccess("");
    if (!nextFile) return;
    if (nextFile.type !== "application/pdf" && !nextFile.name.toLowerCase().endsWith(".pdf")) {
      setError("Please choose a PDF file.");
      if (fileInput.current) fileInput.current.value = "";
      return;
    }
    setFile(nextFile);
  }

  async function saveMaterial(formValues, fileToSave, allowDuplicate = false) {
    const formData = new FormData();
    for (const [key, value] of Object.entries(formValues)) formData.set(key, value);
    formData.set("file", fileToSave);
    if (allowDuplicate) formData.set("allowDuplicate", "true");
    const { material } = await apiRequest("/api/materials", { method: "POST", body: formData });
    setSuccess(`“${material.title}” was added to your materials.`);
    setFile(null);
    setPendingData(null);
    setDuplicate(null);
    document.getElementById("upload-material-form")?.reset();
    if (fileInput.current) fileInput.current.value = "";
    setTimeout(() => setSuccess(""), 6000);
  }

  async function submit(event, allowDuplicate = false) {
    event?.preventDefault();
    if (!file) return setError("Choose a PDF file to upload.");
    const form = event?.currentTarget || document.getElementById("upload-material-form");
    const formValues = Object.fromEntries(new FormData(form));
    if (!formValues.title?.trim() || !formValues.semester || !formValues.department || !formValues.subject || !formValues.unit || !formValues.topic?.trim()) {
      return setError("Complete all required fields before uploading.");
    }
    if (formValues.share !== "on") formValues.share = false;
    else formValues.share = true;
    setError(""); setLoading(true);
    try {
      await saveMaterial({ ...formValues, title: formValues.title.trim(), description: formValues.description?.trim() || "", share: formValues.share === true ? "true" : "false" }, file, allowDuplicate);
    } catch (uploadError) {
      if (uploadError.status === 409) {
        setDuplicate({ title: formValues.title.trim() });
        setPendingData({ formValues: { ...formValues, title: formValues.title.trim(), description: formValues.description?.trim() || "", share: formValues.share === true ? "true" : "false" }, file });
      } else {
        setError(uploadError.message);
      }
    } finally {
      setLoading(false);
    }
  }

  async function continueDuplicate() {
    if (!pendingData) return;
    setDuplicate(null);
    setLoading(true);
    try {
      await saveMaterial(pendingData.formValues, pendingData.file, true);
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-stack">
      <PageHeading title="Upload Materials" description="Add a course PDF to your personal library." />
      {error && <div className="alert alert-error" role="alert">{error}<button onClick={() => setError("")} aria-label="Dismiss error"><X size={16} /></button></div>}
      {success && <div className="alert alert-success" role="status">{success}<button onClick={() => setSuccess("")} aria-label="Dismiss success"><X size={16} /></button><button className="text-link" onClick={() => navigate("/materials")}>View materials</button></div>}
      <form className="panel upload-form" id="upload-material-form" onSubmit={submit}>
        <div className="upload-section"><h3>PDF file</h3><p>Select the document you want to keep in your library.</p>
          <input ref={fileInput} className="sr-only" type="file" accept="application/pdf,.pdf" onChange={(event) => selectFile(event.target.files?.[0])} />
          {file ? <div className="selected-file"><span className="material-icon"><FileText size={20} /></span><div><strong>{file.name}</strong><small>PDF document · {formatBytes(file.size)}</small></div><button type="button" className="icon-button" aria-label="Remove selected file" onClick={() => { setFile(null); if (fileInput.current) fileInput.current.value = ""; }}><X size={17} /></button></div> :
            <button type="button" className="drop-zone" onClick={() => fileInput.current?.click()}><UploadCloud size={25} /><strong>Choose a PDF from your device</strong><span>PDF files only</span><span className="button button-outline button-small">Browse files</span></button>}
        </div>
        <div className="upload-section"><h3>Material details</h3><p>These details make your notes easier to search later.</p>
          <div className="form-grid-two">
            <label className="form-label">Material title <em>Required</em><input name="title" required maxLength="120" placeholder="e.g. Unit 3 lecture notes" /></label>
            <label className="form-label">Semester <em>Required</em><select name="semester" defaultValue="" required><option value="" disabled>Select semester</option>{semesters.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="form-label">Department <em>Required</em><select name="department" defaultValue="" required><option value="" disabled>Select department</option>{departments.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="form-label">Subject <em>Required</em><select name="subject" defaultValue="" required><option value="" disabled>Select subject</option>{subjects.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="form-label">Unit <em>Required</em><select name="unit" defaultValue="" required><option value="" disabled>Select unit</option>{units.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="form-label">Topic <em>Required</em><input name="topic" required maxLength="100" placeholder="e.g. Tree traversal" /></label>
          </div>
          <label className="form-label">Description <span className="optional-label">Optional</span><textarea name="description" rows="3" maxLength="500" placeholder="Add a short note about this material..." /></label>
          <label className="share-check"><input name="share" type="checkbox" /><span><strong>Share with students</strong><small>Allow other students to find this material in Shared Materials.</small></span></label>
        </div>
        <div className="form-footer"><span>Your PDF is stored in this browser for this demo.</span><button type="submit" className="button button-primary" disabled={loading || !file}>{loading ? <><span className="spinner" /> Saving...</> : <><UploadCloud size={16} /> Save material</>}</button></div>
      </form>
      {duplicate && <div className="modal-backdrop" role="presentation"><section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="duplicate-title"><div className="warning-icon"><AlertTriangle size={22} /></div><h2 id="duplicate-title">Possible duplicate PDF</h2><p>This file matches <strong>{duplicate.title}</strong> already in your library. You can cancel or continue and save another copy.</p>      <div className="modal-actions"><button className="button button-outline" onClick={() => { setDuplicate(null); setPendingData(null); setFile(null); if (fileInput.current) fileInput.current.value = ""; }}>Cancel</button><button className="button button-primary" onClick={continueDuplicate}>Continue upload</button></div></section></div>}
    </div>
  );
}
