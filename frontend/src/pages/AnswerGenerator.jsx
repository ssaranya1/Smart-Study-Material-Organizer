import { useEffect, useState } from "react";
import { Check, Clipboard, Download, FileText, Save } from "lucide-react";
import PageHeading from "../components/PageHeading.jsx";
import { subjects, units } from "../data/sampleData.js";
import { readStorage, storageKeys, writeStorage } from "../utils/storage.js";
import { apiRequest } from "../utils/api.js";

const lengths = ["2 marks", "5 marks", "10 marks", "15 marks"];

export default function AnswerGenerator() {
  const [prompt, setPrompt] = useState("");
  const [subject, setSubject] = useState("Data Structures");
  const [unit, setUnit] = useState("Unit 3");
  const [length, setLength] = useState("5 marks");
  const [materials, setMaterials] = useState([]);
  const [materialId, setMaterialId] = useState("");
  const [materialsLoading, setMaterialsLoading] = useState(true);
  const [materialsError, setMaterialsError] = useState("");
  const [generating, setGenerating] = useState(false);
  const [answer, setAnswer] = useState("");
  const [answerSource, setAnswerSource] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeError, setNoticeError] = useState(false);
  const [saved, setSaved] = useState(() => readStorage(storageKeys.savedAnswers, []));

  useEffect(() => {
    let active = true;
    apiRequest("/api/materials")
      .then((data) => {
        if (active) setMaterials(data.materials);
      })
      .catch((error) => {
        if (active) {
          setMaterialsError(error.message);
          setNotice(error.message);
          setNoticeError(true);
        }
      })
      .finally(() => {
        if (active) setMaterialsLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function generate(event) {
    event.preventDefault();
    setNotice("");
    setNoticeError(false);
    if (!prompt.trim()) {
      setNotice("Enter a question or topic to continue.");
      setNoticeError(true);
      return;
    }
    if (!materialId) {
      setNotice("Upload and select a PDF before generating a PDF-based answer.");
      setNoticeError(true);
      return;
    }
    setGenerating(true);
    try {
      const data = await apiRequest("/api/ai/answer", {
        method: "POST",
        body: JSON.stringify({ prompt, subject, unit, length, materialId }),
      });
      setAnswer(data.answer);
      setAnswerSource(data.source?.title || "");
    } catch (error) {
      setAnswer("");
      setAnswerSource("");
      setNotice(error.message);
      setNoticeError(true);
    } finally {
      setGenerating(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(answer);
      setNotice("Answer copied to clipboard.");
      setNoticeError(false);
    } catch (error) {
      console.error("Could not copy answer", error);
      setNotice("Clipboard access is unavailable. Select and copy the answer manually.");
      setNoticeError(true);
    }
  }

  async function save() {
    const item = { id: Date.now(), prompt, subject, unit, length, answer, savedAt: new Date().toISOString() };
    const next = [item, ...saved];
    writeStorage(storageKeys.savedAnswers, next);
    setSaved(next);
    try {
      await apiRequest("/api/saved", { method: "POST", body: JSON.stringify({ kind: "answer", payload: item }) });
    } catch {}
    setNotice("Answer saved in this browser.");
    setNoticeError(false);
  }

  function download() {
    const blob = new Blob([answer], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `studyvault-answer-${subject.toLowerCase().replace(/\s+/g, "-")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page-stack">
      <PageHeading title="Answer Generator" description="Generate an answer grounded in one of your uploaded PDFs." />
      <form className="panel answer-form" onSubmit={generate}>
        <label className="form-label">Question or topic<textarea rows="3" maxLength="500" value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="e.g. Explain binary search tree deletion" required /></label>
        <label className="form-label">Study material
          <select value={materialId} onChange={(event) => setMaterialId(event.target.value)} disabled={materialsLoading || materials.length === 0}>
            <option value="">{materialsLoading ? "Loading your PDFs..." : "Select an uploaded PDF"}</option>
            {materials.map((material) => <option key={material.id} value={material.id}>{material.title} · {material.subject} · {material.unit}</option>)}
          </select>
        </label>
        <div className="form-grid-three">
          <label className="form-label">Subject<select value={subject} onChange={(event) => setSubject(event.target.value)}>{subjects.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="form-label">Unit<select value={unit} onChange={(event) => setUnit(event.target.value)}>{units.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="form-label">Answer length<select value={length} onChange={(event) => setLength(event.target.value)}>{lengths.map((item) => <option key={item}>{item}</option>)}</select></label>
        </div>
        <div className="answer-form-footer"><span>Uses selectable text in the PDF. Scanned PDFs require OCR.</span><button className="button button-primary" type="submit" disabled={generating || materialsLoading || materials.length === 0}>{generating ? <><span className="spinner" /> Generating...</> : <><FileText size={16} /> Generate answer</>}</button></div>
      </form>
      {materials.length === 0 && !materialsLoading && !materialsError && <div className="alert alert-error" role="status">No uploaded PDFs were found. Upload a PDF in Upload Materials first.</div>}
      {notice && <div className={`alert ${noticeError ? "alert-error" : "alert-success"}`} role="status">{notice}</div>}
      {answer && <section className="panel generated-answer"><div className="panel-heading"><div><h2>Answer from your PDF</h2><p>{answerSource} · {subject} · {unit} · {length}</p></div><div className="answer-actions"><button className="button button-outline button-small" onClick={copy}><Clipboard size={15} /> Copy</button><button className="button button-outline button-small" onClick={save}><Save size={15} /> Save</button><button className="button button-outline button-small" onClick={download}><Download size={15} /> Download</button></div></div><div className="answer-body">{answer.split("\n").map((paragraph, index) => paragraph ? <p key={index}>{paragraph}</p> : <br key={index} />)}</div></section>}
      {saved.length > 0 && <section className="panel saved-sets"><div className="panel-heading"><div><h2>Saved answers</h2><p>Keep useful revision drafts close</p></div></div><div className="saved-set-list">{saved.slice(0, 5).map((item) => <button className="saved-answer-row" key={item.id} onClick={() => { setPrompt(item.prompt); setSubject(item.subject); setUnit(item.unit); setLength(item.length); setAnswer(item.answer); }}><span><strong>{item.prompt}</strong><small>{item.subject} · {item.unit} · {item.length}</small></span><Check size={16} /></button>)}</div></section>}
    </div>
  );
}
