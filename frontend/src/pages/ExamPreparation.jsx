import { useMemo, useState } from "react";
import { Bookmark, RefreshCw, Sparkles } from "lucide-react";
import PageHeading from "../components/PageHeading.jsx";
import { sampleQuestions, semesters, subjects, units } from "../data/sampleData.js";
import { readStorage, storageKeys, writeStorage } from "../utils/storage.js";
import { apiRequest } from "../utils/api.js";

const marksOrder = ["2-mark", "5-mark", "10-mark", "15-mark"];

function questionBank(subject, unit) {
  const chosen = sampleQuestions[subject]?.[unit] || {};
  const additional = {
    "2-mark": [
      `State two important properties of ${subject} in ${unit}.`,
      `What is the purpose of a key concept introduced in ${unit}?`,
      `Give one example of a concept used in ${subject}, ${unit}.`,
    ],
    "5-mark": [
      `Explain a key process from ${subject}, ${unit}, with a suitable example.`,
      `Compare two concepts covered in ${subject}, ${unit}.`,
      `Outline the main steps involved in a method from ${unit}.`,
      `Describe one practical application of ${subject} concepts in ${unit}.`,
    ],
    "10-mark": [
      `Describe an important method from ${subject}, ${unit}, and illustrate its use with an example.`,
      `Compare the approaches covered in ${subject}, ${unit}, discussing their advantages and limitations.`,
      `Explain the main concepts in ${unit} and how they relate to one another.`,
      `Discuss a practical problem addressed by ${subject}, ${unit}, and outline a solution.`,
    ],
    "15-mark": [
      `Discuss the major concepts in ${subject}, ${unit}, including their applications and limitations.`,
      `Provide a detailed account of the methods covered in ${subject}, ${unit}, with suitable examples.`,
      `Evaluate the approaches introduced in ${unit}, considering their strengths and trade-offs.`,
      `Explain how the concepts in ${subject}, ${unit}, can be applied to solve a real-world problem.`,
    ],
  };
  return Object.fromEntries(marksOrder.map((category) => {
    const questions = [...(chosen[category] || [])];
    for (const prompt of additional[category]) {
      if (questions.length >= 4) break;
      questions.push(prompt);
    }
    return [category, questions];
  }));
}

export default function ExamPreparation() {
  const [semester, setSemester] = useState("Semester 4");
  const [subject, setSubject] = useState("Data Structures");
  const [unit, setUnit] = useState("Unit 3");
  const [count, setCount] = useState("5");
  const [questions, setQuestions] = useState([]);
  const [notice, setNotice] = useState("");
  const [generation, setGeneration] = useState(0);
  const [saved, setSaved] = useState(() => readStorage(storageKeys.savedQuestions, []));

  const grouped = useMemo(() => marksOrder.map((category) => ({ category, items: questions.filter((item) => item.category === category) })).filter((group) => group.items.length), [questions]);

  function generate() {
    const bank = questionBank(subject, unit);
    const all = marksOrder.flatMap((category) => bank[category].map((text) => ({ category, text })));
    const offset = generation % all.length;
    const rotated = [...all.slice(offset), ...all.slice(0, offset)];
    setQuestions(rotated.slice(0, Number(count)));
    setGeneration((value) => value + 1);
    setNotice("");
  }

  async function save() {
    if (!questions.length) return;
    const entry = { id: Date.now(), subject, unit, semester, questions, savedAt: new Date().toISOString() };
    const next = [entry, ...saved];
    writeStorage(storageKeys.savedQuestions, next);
    setSaved(next);
    try {
      await apiRequest("/api/saved", { method: "POST", body: JSON.stringify({ kind: "question-set", payload: entry }) });
    } catch {}
    setNotice("Question set saved in this browser.");
  }

  return (
    <div className="page-stack">
      <PageHeading title="Exam Preparation" description="Build a focused practice set for your next exam." />
      <section className="panel exam-builder">
        <div className="panel-heading"><div><h2>Question set</h2><p>Choose a subject and generate a sample set by mark value.</p></div><span className="sample-badge"><Sparkles size={14} /> Sample content</span></div>
        <div className="exam-controls">
          <label className="form-label">Semester<select value={semester} onChange={(event) => setSemester(event.target.value)}>{semesters.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="form-label">Subject<select value={subject} onChange={(event) => setSubject(event.target.value)}>{subjects.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="form-label">Unit<select value={unit} onChange={(event) => setUnit(event.target.value)}>{units.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="form-label">Number of questions<select value={count} onChange={(event) => setCount(event.target.value)}>{["5", "10", "15"].map((item) => <option key={item} value={item}>{item} questions</option>)}</select></label>
          <button className="button button-primary" onClick={generate}><Sparkles size={16} /> Generate questions</button>
        </div>
      </section>
      {notice && <div className="alert alert-success" role="status">{notice}</div>}
      {questions.length > 0 ? <section className="panel questions-panel">
        <div className="panel-heading"><div><h2>{subject} · {unit}</h2><p>{semester} · {questions.length} sample questions</p></div><div className="question-actions"><button className="button button-outline" onClick={save}><Bookmark size={15} /> Save set</button><button className="button button-outline" onClick={generate}><RefreshCw size={15} /> Regenerate</button></div></div>
        {grouped.map((group) => <div className="question-group" key={group.category}><h3>{group.category}</h3><ol>{group.items.map((item, index) => <li key={`${item.text}-${index}`}>{item.text}</li>)}</ol></div>)}
      </section> : <div className="empty-state panel"><div className="empty-icon"><Sparkles size={21} /></div><h3>Your practice set starts here</h3><p>Select a subject and unit, then generate sample exam questions.</p></div>}
      {saved.length > 0 && <section className="panel saved-sets"><div className="panel-heading"><div><h2>Saved question sets</h2><p>Stored in this browser</p></div></div><div className="saved-set-list">{saved.slice(0, 5).map((item) => <div className="saved-set-row" key={item.id}><span><strong>{item.subject} · {item.unit}</strong><small>{item.semester} · {item.questions.length} questions · {new Date(item.savedAt).toLocaleDateString()}</small></span><button className="button button-outline button-small" onClick={() => { setSubject(item.subject); setUnit(item.unit); setSemester(item.semester); setQuestions(item.questions); }}>Open set</button></div>)}</div></section>}
    </div>
  );
}
