import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Send, Volume2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import PageHeading from "../components/PageHeading.jsx";

export default function VoiceAssistant() {
  const [recognized, setRecognized] = useState("");
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [error, setError] = useState("");
  const recognitionRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => () => {
    if (recognitionRef.current) recognitionRef.current.stop();
  }, []);

  function toggleListening() {
    setError("");
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      setSupported(false);
      setError("Voice recognition isn't supported in this browser. You can type your question below instead.");
      return;
    }
    const recognition = new Recognition();
    recognition.lang = navigator.language || "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results).map((result) => result[0].transcript).join("");
      setRecognized(transcript);
    };
    recognition.onerror = (event) => {
      setError(event.error === "not-allowed" ? "Microphone access was denied. Allow microphone access in your browser settings and try again." : `Voice recognition stopped: ${event.error}.`);
      setListening(false);
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
      setSupported(true);
    } catch (recognitionError) {
      console.error("Could not start voice recognition", recognitionError);
      setError("Voice recognition could not start. Please try again or type your question.");
      setListening(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    if (!recognized.trim()) return setError("Say or type a question before continuing.");
    navigate("/assistant", { state: { question: recognized.trim() } });
  }

  return (
    <div className="page-stack">
      <PageHeading title="Voice Assistant" description="Speak a question, review the transcript, then send it to the study assistant." />
      {error && <div className={`alert ${supported ? "alert-error" : "alert-info"}`} role="alert">{error}</div>}
      <section className="panel voice-panel">
        <div className={`voice-orb ${listening ? "is-listening" : ""}`}><Volume2 size={28} /></div>
        <h2>{listening ? "Listening..." : "Ask with your voice"}</h2>
        <p>{listening ? "Speak clearly. Your words will appear below." : "Use your microphone or type a question in the transcript box."}</p>
        <button className={`button ${listening ? "button-stop" : "button-primary"} voice-button`} onClick={toggleListening}><span className="mic-round">{listening ? <MicOff size={19} /> : <Mic size={19} />}</span>{listening ? "Stop listening" : "Start listening"}</button>
        <span className="voice-hint">{supported ? "Speech recognition depends on browser and microphone permissions." : "Speech recognition unavailable here; manual input is still available."}</span>
        <form className="voice-transcript" onSubmit={submit}><label className="form-label" htmlFor="voice-question">Recognized text <span className="optional-label">Editable</span></label><textarea id="voice-question" rows="4" value={recognized} onChange={(event) => setRecognized(event.target.value)} placeholder="Your spoken words will appear here. You can also type a question..." /><button className="button button-primary" type="submit" disabled={!recognized.trim()}><Send size={16} /> Continue to assistant</button></form>
      </section>
    </div>
  );
}
