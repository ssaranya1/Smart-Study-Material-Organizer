import { useEffect, useMemo, useRef, useState } from "react";
import { Bot, FileText, Send, Sparkles, Trash2 } from "lucide-react";
import { useLocation } from "react-router-dom";
import PageHeading from "../components/PageHeading.jsx";
import PDFViewer from "../components/PDFViewer.jsx";
import { semesters, subjects } from "../data/sampleData.js";
import { downloadMaterial, recordViewed } from "../utils/materials.js";
import { apiRequest } from "../utils/api.js";

const suggestions = [
  "Summarize the main concepts in this unit",
  "Explain a key concept from these notes",
  "What should I focus on for revision?",
];

export default function AIAssistant() {
  const location = useLocation();
  const [semester, setSemester] = useState("Semester 4");
  const [subject, setSubject] = useState("Data Structures");
  const [pdfId, setPdfId] = useState("");
  const [question, setQuestion] = useState(location.state?.question || "");
  const [messages, setMessages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [sending, setSending] = useState(false);
  const [materials, setMaterials] = useState([]);
  const [materialsLoading, setMaterialsLoading] = useState(true);
  const [materialsError, setMaterialsError] = useState("");
  const endRef = useRef(null);
  const relevant = useMemo(
    () => materials.filter((item) => item.subject === subject && item.semester === semester),
    [materials, subject, semester],
  );
  const selectedMaterial = relevant.find((item) => String(item.id) === pdfId);

  useEffect(() => {
    let active = true;
    apiRequest("/api/materials")
      .then((data) => {
        if (active) setMaterials(data.materials);
      })
      .catch((error) => {
        if (active) setMaterialsError(error.message);
      })
      .finally(() => {
        if (active) setMaterialsLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, sending]);
  useEffect(() => {
    if (location.state?.question) setQuestion(location.state.question);
  }, [location.state]);
  useEffect(() => {
    if (pdfId && !relevant.some((item) => String(item.id) === pdfId)) setPdfId("");
  }, [pdfId, relevant]);

  async function send(event) {
    event.preventDefault();
    const prompt = question.trim();
    if (!prompt || sending) return;
    const source = selectedMaterial;
    setMessages((items) => [...items, { id: `${Date.now()}-user`, role: "user", text: prompt }]);
    setQuestion("");
    setSending(true);
    try {
      const data = await apiRequest("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          message: prompt,
          subject,
          unit: source?.unit || "the selected unit",
          ...(source ? { materialId: source.id } : {}),
        }),
      });
      setMessages((items) => [...items, {
        id: `${Date.now()}-answer`,
        role: "assistant",
        text: data.reply,
        source: source ? { title: source.title, material: source } : null,
      }]);
    } catch (error) {
      setMessages((items) => [...items, {
        id: `${Date.now()}-error`,
        role: "assistant",
        text: `Could not generate the response: ${error.message}`,
      }]);
    } finally {
      setSending(false);
    }
  }

  function openSource(message) {
    setSelected({ material: message.source.material, page: 1 });
    recordViewed(message.source.material);
  }

  function clearChat() { setMessages([]); }

  return (
    <div className="page-stack">
      <PageHeading
        title="AI Study Assistant"
        description="Select one of your uploaded PDFs to ground answers in its extracted text."
        action={messages.length > 0 && <button className="button button-outline" onClick={clearChat}><Trash2 size={15} /> Clear chat</button>}
      />
      <section className="assistant-panel">
        <div className="assistant-controls">
          <label className="form-label">Semester<select value={semester} onChange={(event) => { setSemester(event.target.value); setPdfId(""); }}>{[...new Set([...semesters, ...materials.map((item) => item.semester)])].map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="form-label">Subject<select value={subject} onChange={(event) => { setSubject(event.target.value); setPdfId(""); }}>{[...new Set([...subjects, ...materials.map((item) => item.subject)])].map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="form-label">Study material<select value={pdfId} onChange={(event) => setPdfId(event.target.value)} disabled={materialsLoading || relevant.length === 0}>
            <option value="">{materialsLoading ? "Loading your PDFs..." : "General response (no PDF)"}</option>
            {relevant.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select></label>
        </div>
        {materialsError
          ? <div className="demo-disclaimer"><Sparkles size={16} /><span><strong>Could not load PDFs</strong> — {materialsError}</span></div>
          : <div className="demo-disclaimer"><Sparkles size={16} /><span><strong>{selectedMaterial ? "PDF-grounded answers" : "General response"}</strong> — {selectedMaterial ? "The selected PDF's text is used as the answer source. Scanned PDFs require OCR." : "Choose a PDF to get answers based on your notes."}</span></div>}
        <div className="chat-window" aria-live="polite">
          {messages.length === 0 ? <div className="chat-welcome"><div className="assistant-icon"><Bot size={23} /></div><h3>What are you studying today?</h3><p>Choose an uploaded PDF and ask a question about its contents.</p><div className="suggested-questions">{suggestions.map((item) => <button key={item} onClick={() => setQuestion(item)}>{item}</button>)}</div></div> :
            <div className="message-list">{messages.map((message) => <article key={message.id} className={`chat-message ${message.role === "user" ? "user-message" : ""}`}><span className="message-avatar">{message.role === "user" ? "You" : <Bot size={17} />}</span><div className="message-content"><strong>{message.role === "user" ? "You" : "Study assistant"}</strong><p>{message.text}</p>{message.source && <button className="source-link" onClick={() => openSource(message)}><FileText size={15} /> {message.source.title}</button>}</div></article>)}
              {sending && <div className="typing-indicator"><span className="spinner" /> Reading the selected PDF and preparing an answer...</div>}<div ref={endRef} />
            </div>}
        </div>
        <form className="chat-composer" onSubmit={send}><textarea value={question} onChange={(event) => setQuestion(event.target.value)} rows="2" maxLength="500" placeholder="Ask a question about your materials..." aria-label="Your question" /><button className="button button-primary" type="submit" disabled={!question.trim() || sending}><Send size={16} /> Send</button></form>
        <p className="chat-footnote">For learning support only. Verify important details against the original PDF.</p>
      </section>
      {selected && <PDFViewer material={selected.material} page={selected.page} onClose={() => setSelected(null)} onDownload={downloadMaterial} />}
    </div>
  );
}
