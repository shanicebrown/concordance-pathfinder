import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { AvatarHandle } from "@/components/AvatarInterviewer";

const AvatarInterviewer = lazy(() =>
  import("@/components/AvatarInterviewer").then((m) => ({ default: m.AvatarInterviewer })),
);
import { useServerFn } from "@tanstack/react-start";
import { interviewFeedback, interviewScorecard } from "@/lib/ai.functions";
import { interviewQuestion } from "@/lib/concordance-ai.functions";
import { speakText } from "@/lib/tts.functions";

import { sessionId } from "@/lib/ai-session";
import { AiErrorNotice } from "@/components/AiErrorNotice";
import { CAREER_FIELDS } from "@/data/curriculum";
import { Markdown } from "@/components/Markdown";
import { Loader2, Mic, MicOff, Award } from "lucide-react";
import { downloadTextAsPdf, textPdfBase64 } from "@/lib/pdf";
import { EmailArtifact } from "@/components/EmailArtifact";
import { KioskBanner } from "@/components/KioskBanner";
import { StepFooter } from "@/components/StepFooter";

export const Route = createFileRoute("/mock-interview")({
  head: () => ({
    meta: [
      { title: "Mock Interview Practice — Concordance Career Navigator" },
      { name: "description", content: "Practice a real back-and-forth interview out loud. Choose your interviewer, answer one question at a time, and get honest coaching." },
      { property: "og:title", content: "Mock Interview Practice — Concordance" },
      { property: "og:description", content: "A realistic one-question-at-a-time interview with reactive follow-ups and a final scorecard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

type Turn = { q: string; a: string; feedback?: string };

const STYLES = [
  "Behavioral", "STAR Method", "Customer Service", "Warehouse",
  "Construction", "Manufacturing", "Office", "Leadership",
];

const INTERVIEWER = { name: "Concordance Interviewer", who: "Interviewer" };

const VOICES = [
  { id: "EXAVITQu4vr4xnSDxMaL", label: "Sarah — warm, friendly (default)" },
  { id: "FGY2WhTYpPnrIDTdsKH5", label: "Laura — upbeat, approachable" },
  { id: "Xb7hH8MSUJpSbSDYk0k2", label: "Alice — clear, professional" },
  { id: "cgSgspJ2msm6clMCkdW9", label: "Jessica — calm, steady" },
  { id: "pFZP5JQG7iQjIQuC4Bku", label: "Lily — soft, gentle" },
  { id: "JBFqnCBsd6RMkjVDRZzb", label: "George — deep, formal" },
  { id: "nPczCjzI2devNBz1zQrb", label: "Brian — confident, corporate" },
  { id: "cjVigY5qzO86Huf0OWal", label: "Eric — friendly, conversational" },
  { id: "onwK4e9ZLuTAKqWW03F9", label: "Daniel — authoritative, news-anchor" },
  { id: "iP95p4xoKVk53GoZ742B", label: "Chris — casual, relaxed" },
];


function Page() {
  const turnFn = useServerFn(interviewQuestion);
  const fbFn = useServerFn(interviewFeedback);
  const scoreFn = useServerFn(interviewScorecard);
  const ttsFn = useServerFn(speakText);
  const audioRef = useRef<HTMLAudioElement | null>(null);


  const [jobTitle, setJobTitle] = useState("");
  const [industry, setIndustry] = useState("");
  const [careerField, setCareerField] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [allowBackground, setAllowBackground] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [shouldClose, setShouldClose] = useState(false);
  const [level, setLevel] = useState("Entry-level");
  const [style, setStyle] = useState("Behavioral");
  const [started, setStarted] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [currentQ, setCurrentQ] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [scorecard, setScorecard] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  const [listening, setListening] = useState(false);
  const recRef = useRef<{ stop: () => void } | null>(null);

  const [videoMode, setVideoMode] = useState(false);
  const avatarRef = useRef<AvatarHandle | null>(null);
  const [videoNote, setVideoNote] = useState<string | null>(null);
  const [voiceId, setVoiceId] = useState(VOICES[0].id);


  function browserSpeak(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1;
    window.speechSynthesis.speak(u);
  }

  async function speak(text: string) {
    if (!text) return;
    if (videoMode && avatarRef.current) {
      avatarRef.current.speak(text);
      return;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    audioRef.current?.pause();
    try {
      const res = await ttsFn({ data: { text, voiceId } });
      if (res.ok && res.audio) {
        const audio = new Audio(`data:audio/mpeg;base64,${res.audio}`);
        audioRef.current = audio;
        await audio.play();
        return;
      }
    } catch {
      // fall through to browser voice
    }
    browserSpeak(text);
  }


  function startListen() {
    const w = window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) { alert("Voice input isn't supported in this browser. Try Chrome, Edge, or Safari — or just type your answer."); return; }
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

  async function askNext(history: Turn[]) {
    setBusy("q");
    setAnswer("");
    setCurrentQ("");
    setAiError(null);
    try {
      const res = await turnFn({ data: {
        sessionId: sessionId(),
        role: jobTitle,
        careerField,
        jobDescription,
        allowBackgroundQuestions: allowBackground,
        history: history.map((t) => ({ q: t.q, a: t.a })),
      }});
      if (!res.ok) {
        setAiError(res.error);
        return;
      }
      const message = [res.data.reaction, res.data.question].filter(Boolean).join(" ");
      setCurrentQ(message);
      setShouldClose(res.data.shouldClose);
      speak(message);
    } catch {
      setAiError("The interviewer dropped out for a moment. Your answers are still here — try again.");
    } finally { setBusy(null); }
  }


  async function start() {
    if (!jobTitle.trim()) return;
    setStarted(true);
    setTurns([]); setScorecard(null);
    await askNext([]);
  }

  async function submitAnswer() {
    if (!answer.trim()) return;
    stopListen();
    setBusy("fb");
    const asked = currentQ;
    const given = answer;
    try {
      const { feedback } = await fbFn({ data: { question: asked, answer: given, jobTitle } });
      const newTurns = [...turns, { q: asked, a: given, feedback }];
      setTurns(newTurns);
      await askNext(newTurns);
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

  useEffect(() => () => { window.speechSynthesis?.cancel(); audioRef.current?.pause(); recRef.current?.stop?.(); }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Mock Interview Practice</h1>
      <div className="mt-6"><KioskBanner /></div>
      <p className="text-muted-foreground mt-2">
        A real back-and-forth. Your interviewer asks one question at a time, listens to your answer, and follows up on what you actually said.
      </p>

      {!started && (
        <div className="mt-6 bg-card border border-border rounded-xl p-6 space-y-5">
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


          <Field label="Career field (from your Career Research Worksheet)">
            <select className={inp} value={careerField} onChange={(e) => setCareerField(e.target.value)}>
              <option value="">Select…</option>
              {CAREER_FIELDS.map((f) => <option key={f.name}>{f.name}</option>)}
            </select>
          </Field>

          <Field label="Interviewer voice">
            <select className={inp} value={voiceId} onChange={(e) => setVoiceId(e.target.value)}>
              {VOICES.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
            </select>
            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={() => speak("Hi, thanks for coming in today. Tell me a little about yourself.")}
                className="rounded-full border border-border px-4 py-1.5 text-xs font-medium hover:bg-muted transition-colors"
              >
                Hear this voice
              </button>
              <span className="text-xs text-muted-foreground">Used when the interviewer speaks out loud.</span>
            </div>
          </Field>

          <Field label="Paste the job description (optional)">
            <textarea className={inp} rows={4} value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the posting and the questions will match it." />
          </Field>

          <label className="flex items-start gap-3 rounded-lg border border-border p-3 cursor-pointer">
            <input type="checkbox" checked={allowBackground} onChange={(e) => setAllowBackground(e.target.checked)} className="mt-1" />
            <span>
              <span className="font-medium text-sm block">Practice background questions</span>
              <span className="text-xs text-muted-foreground">
                Off by default. Turn it on and the interviewer may ask about your record once, plainly. Nobody will coach your answer here — that conversation belongs with your career coach.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-3 rounded-lg border border-border p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={videoMode}
              onChange={(e) => { setVideoMode(e.target.checked); setVideoNote(null); }}
              className="mt-1"
            />
            <span>
              <span className="font-medium text-sm block">Practice on camera with a video interviewer</span>
              <span className="text-xs text-muted-foreground">
                A lifelike interviewer asks the questions out loud on video. Uses live streaming minutes, so leave it off for a quick text run.
              </span>
            </span>
          </label>

          <button onClick={start} disabled={!jobTitle.trim()} className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-5 py-3 font-medium hover:opacity-90 disabled:opacity-50">
            Start Interview
          </button>
        </div>
      )}

      {started && !scorecard && (
        <div className="mt-6 space-y-4">
          {videoMode && (
            <ClientOnly fallback={<div className="aspect-video rounded-xl bg-muted" />}>
              <Suspense fallback={<div className="aspect-video rounded-xl bg-muted" />}>
                <AvatarInterviewer
                  active={videoMode}
                  personaName={INTERVIEWER.who}
                  onHandle={(h) => { avatarRef.current = h; }}
                  onUnavailable={(reason) => setVideoNote(reason)}
                />
              </Suspense>
            </ClientOnly>
          )}
          {videoNote && (
            <div className="text-xs text-muted-foreground">
              {videoNote} Falling back to audio only — the interview still works.
            </div>
          )}
          {turns.length > 0 && (
            <div className="space-y-3">
              {turns.map((t, i) => (
                <div key={i} className="space-y-2">
                  <Bubble side="left" name={INTERVIEWER.who}>{t.q}</Bubble>
                  <Bubble side="right" name="You">{t.a}</Bubble>
                </div>
              ))}
            </div>
          )}

          {aiError && <AiErrorNotice message={aiError} onRetry={() => askNext(turns)} />}

          <div className="bg-card border border-border rounded-xl p-5">
            <div className="text-xs uppercase text-muted-foreground">{INTERVIEWER.who} asks</div>
            <div className="text-lg font-medium mt-1 min-h-[3em]">
              {busy === "q" ? <span className="text-muted-foreground animate-pulse">{INTERVIEWER.who} is thinking…</span> : currentQ}
            </div>
            <div className="mt-4">
              <label className="text-sm font-medium block mb-1">Your answer</label>
              <textarea rows={5} className={inp} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Speak or type your answer…" />
              <div className="mt-3 flex flex-wrap gap-2">
                {!listening ? (
                  <button onClick={startListen} className={btnAlt}><Mic className="w-4 h-4" /> Speak Answer</button>
                ) : (
                  <button onClick={stopListen} className={btnAlt}><MicOff className="w-4 h-4" /> Stop</button>
                )}
                <button onClick={() => speak(currentQ)} className={btnAlt}>Repeat That</button>
                <button onClick={submitAnswer} disabled={!!busy || !answer.trim()} className={btn}>
                  {busy === "fb" && <Loader2 className="w-4 h-4 animate-spin" />} Answer
                </button>
                {(shouldClose || turns.length >= 3) && (
                  <button onClick={finish} disabled={busy === "score"} className={btn}>
                    {busy === "score" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Award className="w-4 h-4" />} Finish & Get Scorecard
                  </button>
                )}
              </div>
            </div>
          </div>

          {turns.length > 0 && (
            <div>
              <button onClick={() => setShowFeedback(!showFeedback)} className="text-sm text-primary hover:underline">
                {showFeedback ? "Hide" : "Show"} coaching feedback ({turns.length})
              </button>
              {showFeedback && (
                <div className="mt-3 space-y-3">
                  {turns.map((t, i) => t.feedback && (
                    <div key={i} className="bg-card border border-border rounded-xl p-4">
                      <div className="text-xs text-muted-foreground">On your answer to: "{t.q.slice(0, 80)}…"</div>
                      <div className="mt-2"><Markdown>{t.feedback}</Markdown></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {scorecard && (
        <div className="mt-6 bg-card border border-border rounded-xl p-6">
          <div className="flex flex-wrap gap-2 justify-end mb-4">
            <button onClick={() => downloadTextAsPdf("interview-scorecard.pdf", "Interview Scorecard", scorecard)} className={btn}>Download PDF</button>
            <EmailArtifact
              filename="interview-scorecard.pdf"
              subject="Your Concordance mock interview feedback"
              buildPdfBase64={() => textPdfBase64("Interview Scorecard", scorecard)}
            />
            <button onClick={() => { setStarted(false); setScorecard(null); setTurns([]); }} className={btnAlt}>New Interview</button>
          </div>
          <Markdown>{scorecard}</Markdown>
        </div>
      )}

      <StepFooter step={7} done={!!scorecard} />
    </div>
  );
}

function Bubble({ side, name, children }: { side: "left" | "right"; name: string; children: React.ReactNode }) {
  return (
    <div className={`flex ${side === "right" ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${side === "right" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
        <div className="text-[10px] uppercase tracking-wider opacity-70">{name}</div>
        <div className="whitespace-pre-wrap">{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="text-sm font-medium block mb-1">{label}</label>{children}</div>;
}
const inp = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";
const btn = "inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-3 py-2 text-sm hover:opacity-90 disabled:opacity-50";
const btnAlt = "inline-flex items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm hover:bg-accent";
