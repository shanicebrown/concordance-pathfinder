import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { interviewFeedback, interviewQuestion, interviewScorecard } from "@/lib/ai.functions";
import { Markdown } from "@/components/Markdown";
import { Loader2, Mic, MicOff, Square, Award } from "lucide-react";
import { downloadTextAsPdf } from "@/lib/pdf";

export const Route = createFileRoute("/mock-interview")({
  head: () => ({ meta: [{ title: "Mock Interview — Concordance" }] }),
  component: Page,
});

type Turn = { q: string; a: string; feedback?: string };

const STYLES = [
  "Behavioral", "STAR Method", "Customer Service", "Warehouse",
  "Construction", "Manufacturing", "Office", "Leadership",
];

function Page() {
  const askFn = useServerFn(interviewQuestion);
  const fbFn = useServerFn(interviewFeedback);
  const scoreFn = useServerFn(interviewScorecard);

  const [jobTitle, setJobTitle] = useState("");
  const [industry, setIndustry] = useState("");
  const [level, setLevel] = useState("Entry-level");
  const [style, setStyle] = useState("Behavioral");
  const [started, setStarted] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [currentQ, setCurrentQ] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [scorecard, setScorecard] = useState<string | null>(null);

  // Voice
  const [listening, setListening] = useState(false);
  const recRef = useRef<any>(null);

  function speak(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1; u.pitch = 1;
    window.speechSynthesis.speak(u);
  }

  function startListen() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice input not supported in this browser. Use Chrome, Edge, or Safari."); return; }
    const r = new SR();
    r.continuous = true; r.interimResults = true; r.lang = "en-US";
    r.onresult = (e: any) => {
      let txt = "";
      for (let i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript + " ";
      setAnswer(txt.trim());
    };
    r.onend = () => setListening(false);
    r.start();
    recRef.current = r;
    setListening(true);
  }
  function stopListen() {
    recRef.current?.stop();
    setListening(false);
  }

  async function nextQ() {
    setBusy("q");
    setAnswer("");
    try {
      const { question } = await askFn({ data: {
        jobTitle, industry, experienceLevel: level, style,
        askedSoFar: turns.map((t) => t.q),
      }});
      setCurrentQ(question);
      speak(question);
    } finally { setBusy(null); }
  }

  async function start() {
    if (!jobTitle.trim()) return;
    setStarted(true);
    setTurns([]); setScorecard(null);
    await nextQ();
  }

  async function submitAnswer() {
    if (!answer.trim()) return;
    stopListen();
    setBusy("fb");
    try {
      const { feedback } = await fbFn({ data: { question: currentQ, answer, jobTitle } });
      const newTurns = [...turns, { q: currentQ, a: answer, feedback }];
      setTurns(newTurns);
      setAnswer("");
    } finally { setBusy(null); }
  }

  async function finish() {
    setBusy("score");
    try {
      const { scorecard } = await scoreFn({ data: { jobTitle, transcript: turns.map((t) => ({ q: t.q, a: t.a })) } });
      setScorecard(scorecard);
      window.speechSynthesis?.cancel();
    } finally { setBusy(null); }
  }

  useEffect(() => () => { window.speechSynthesis?.cancel(); recRef.current?.stop?.(); }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Voice Mock Interview</h1>
      <p className="text-muted-foreground mt-2">Practice realistic interview questions with voice. Get instant coaching feedback and a final scorecard.</p>

      {!started && (
        <div className="mt-6 bg-card border border-border rounded-xl p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Job Title"><input className={inp} value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g., Warehouse Associate" /></Field>
            <Field label="Industry"><input className={inp} value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="e.g., Logistics" /></Field>
            <Field label="Experience Level">
              <select className={inp} value={level} onChange={(e) => setLevel(e.target.value)}>
                <option>Entry-level</option><option>Mid-level</option><option>Senior</option><option>Returning to work</option>
              </select>
            </Field>
            <Field label="Interview Style">
              <select className={inp} value={style} onChange={(e) => setStyle(e.target.value)}>
                {STYLES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
          </div>
          <button onClick={start} disabled={!jobTitle.trim()} className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-5 py-3 font-medium hover:opacity-90 disabled:opacity-50">
            Start Mock Interview
          </button>
        </div>
      )}

      {started && !scorecard && (
        <div className="mt-6 space-y-4">
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="text-xs uppercase text-muted-foreground">Question {turns.length + 1}</div>
            <div className="text-lg font-medium mt-1 min-h-[3em]">{busy === "q" ? "Generating question…" : currentQ}</div>
            <div className="mt-4">
              <label className="text-sm font-medium block mb-1">Your answer</label>
              <textarea rows={6} className={inp} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Type or use the mic to speak your answer…" />
              <div className="mt-3 flex flex-wrap gap-2">
                {!listening ? (
                  <button onClick={startListen} className={btnAlt}><Mic className="w-4 h-4" /> Speak Answer</button>
                ) : (
                  <button onClick={stopListen} className={btnAlt}><MicOff className="w-4 h-4" /> Stop</button>
                )}
                <button onClick={() => speak(currentQ)} className={btnAlt}>Replay Question</button>
                <button onClick={submitAnswer} disabled={busy === "fb" || !answer.trim()} className={btn}>
                  {busy === "fb" && <Loader2 className="w-4 h-4 animate-spin" />} Submit Answer
                </button>
                <button onClick={nextQ} disabled={busy === "q"} className={btnAlt}>Skip / Next Question</button>
                {turns.length >= 3 && <button onClick={finish} disabled={busy === "score"} className={btn}><Award className="w-4 h-4" /> Finish & Get Scorecard</button>}
              </div>
            </div>
          </div>

          {turns.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-semibold">Coaching feedback so far</h2>
              {turns.map((t, i) => (
                <div key={i} className="bg-card border border-border rounded-xl p-4">
                  <div className="text-xs text-muted-foreground">Q{i + 1}</div>
                  <div className="font-medium">{t.q}</div>
                  <div className="mt-2 text-sm text-muted-foreground italic">"{t.a}"</div>
                  {t.feedback && <div className="mt-3 border-t border-border pt-3"><Markdown>{t.feedback}</Markdown></div>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {scorecard && (
        <div className="mt-6 bg-card border border-border rounded-xl p-6">
          <div className="flex flex-wrap gap-2 justify-end mb-4">
            <button onClick={() => downloadTextAsPdf("interview-scorecard.pdf", "Interview Scorecard", scorecard)} className={btn}>Download PDF</button>
            <button onClick={() => { setStarted(false); setScorecard(null); setTurns([]); }} className={btnAlt}>New Interview</button>
          </div>
          <Markdown>{scorecard}</Markdown>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="text-sm font-medium block mb-1">{label}</label>{children}</div>;
}
const inp = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";
const btn = "inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-3 py-2 text-sm hover:opacity-90 disabled:opacity-50";
const btnAlt = "inline-flex items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm hover:bg-accent";
