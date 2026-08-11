import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Sparkles, Check, Mic, Video, Music, Bot, Wrench, AlertTriangle, ShieldCheck,
  Users, ArrowRight, History, MessageSquare, Cpu, Smartphone, Film, ScanFace, Car, ChevronDown,
} from "lucide-react";

export const Route = createFileRoute("/ai-fundamentals")({
  head: () => ({
    meta: [
      { title: "AI Fundamentals — Start Here | Concordance" },
      { name: "description", content: "What AI is, what it can do, and where it gets things wrong. A 45-minute foundation session before you start prompting." },
      { property: "og:title", content: "AI Fundamentals — Start Here | Concordance" },
      { property: "og:description", content: "What AI is, what it can do, and where it gets things wrong. A 45-minute foundation session." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const STORAGE_KEY = "concordanceAIFundamentals_v1";

const SECTIONS = [
  { id: "section-1", n: 1, nav: "What Is AI?" },
  { id: "section-2", n: 2, nav: "AI Is Not New" },
  { id: "section-3", n: 3, nav: "Chatbots and LLMs" },
  { id: "section-4", n: 4, nav: "AI Is Not Just Text" },
  { id: "section-5", n: 5, nav: "Chatbots vs. Agents" },
  { id: "section-6", n: 6, nav: "Your Starter Toolbox" },
  { id: "section-7", n: 7, nav: "AI Gets Things Wrong" },
  { id: "section-8", n: 8, nav: "Using AI Safely" },
  { id: "section-9", n: 9, nav: "Who Built This" },
  { id: "section-10", n: 10, nav: "What's Next" },
] as const;

function useCompletion() {
  const [done, setDone] = useState<number[]>([]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed?.completed)) setDone(parsed.completed);
      }
    } catch { /* ignore */ }
  }, []);
  function toggle(n: number) {
    setDone((prev) => {
      const next = prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n].sort((a, b) => a - b);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ completed: next })); } catch { /* ignore */ }
      return next;
    });
  }
  return { done, toggle };
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`bg-card border border-border rounded-xl p-5 ${className}`}>{children}</div>;
}

function Callout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 rounded-xl border border-primary/30 bg-primary/5 p-5 text-sm text-foreground/90">{children}</div>
  );
}

function Section({
  n, id, title, children, done, toggle,
}: { n: number; id: string; title: string; children: React.ReactNode; done: boolean; toggle: () => void }) {
  return (
    <section id={id} className="scroll-mt-24 py-10 border-t border-border first:border-t-0">
      <div className="text-xs uppercase tracking-wider text-primary font-semibold">Section {n}</div>
      <h2 className="text-2xl sm:text-3xl font-bold mt-1">{title}</h2>
      <div className="mt-4">{children}</div>
      <button
        onClick={toggle}
        aria-pressed={done}
        className={`mt-8 inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition ${
          done
            ? "border-primary/30 bg-primary/10 text-primary"
            : "border-border bg-background hover:bg-accent text-foreground/80"
        }`}
      >
        <Check className="w-4 h-4" /> {done ? "Completed" : "Mark as complete"}
      </button>
    </section>
  );
}

const EVERYDAY = [
  { icon: Smartphone, t: "Virtual assistants", d: "Siri, Alexa, Google Assistant" },
  { icon: Film, t: "Recommendation systems", d: "Netflix suggesting your next show, Spotify building your playlist" },
  { icon: ScanFace, t: "Facial recognition", d: "Unlocking your phone with your face" },
  { icon: Car, t: "Self-driving vehicles", d: "Cars that steer, brake, and park themselves" },
];

const TIMELINE = [
  { y: "1936", h: "The Universal Machine", d: "Alan Turing describes a machine that could follow any set of instructions — the idea behind every computer that exists today." },
  { y: "1950", h: "Can machines think?", d: "Turing publishes a paper asking whether a machine could hold a conversation well enough that you could not tell it apart from a person." },
  { y: "1956", h: "The term is coined", d: "Computer scientist John McCarthy first uses the phrase \u201cartificial intelligence.\u201d" },
  { y: "1966", h: "ELIZA", d: "MIT professor Joseph Weizenbaum builds one of the first chatbots. People talked to it like a therapist — and some forgot it was a program." },
  { y: "2019", h: "Language gets good", d: "OpenAI's GPT-2 produces writing convincing enough that researchers debated whether to release it publicly." },
  { y: "2022–2023", h: "AI goes public", d: "ChatGPT and Microsoft Copilot put AI in front of hundreds of millions of ordinary people for the first time." },
];

const TOOLS_ROW = [
  { n: "ChatGPT", d: "The most widely used. Free version available at chat.openai.com" },
  { n: "Microsoft Copilot", d: "Free, built into Windows, Edge, and Office" },
  { n: "Google Gemini", d: "Free, built into Google Search and Docs" },
  { n: "Claude", d: "Free tier available at claude.ai" },
];

const MEDIA = [
  { icon: Mic, t: "Voice — ElevenLabs (elevenlabs.io)", d: "Turns text into realistic speech, turns speech into text, and can copy a voice. Useful for practicing what you will say out loud, or for hearing a document read to you." },
  { icon: Video, t: "Video — HeyGen (heygen.com)", d: "Creates and translates video using AI-generated presenters. It can take one script and produce a video in a dozen languages." },
  { icon: Music, t: "Music — Suno (suno.com)", d: "Generates full songs from a written description. You describe the mood, the genre, and the subject, and it writes and performs it." },
];

const TOOLBOX = [
  { n: "Microsoft Copilot", c: "AI assistant", d: "Free, and already on most Windows computers — including public library machines. Good first stop." },
  { n: "ChatGPT", c: "Chatbot", d: "Rewriting a resume bullet, practicing an interview answer, explaining a confusing letter or form." },
  { n: "ElevenLabs", c: "Voice AI", d: "Hearing your cover letter read out loud so you can catch what sounds wrong." },
  { n: "HeyGen", c: "Video AI", d: "Recording a video introduction without being on camera." },
  { n: "Suno", c: "Music AI", d: "Making something for yourself. Not everything has to be about work." },
];

const KEEP_OUT = [
  "Your Social Security number",
  "Full date of birth paired with your full legal name",
  "Bank account, card, or routing numbers",
  "Case numbers, docket numbers, or DOC identification numbers",
  "Your parole or probation officer's name and contact information",
  "Medical records or diagnoses",
  "Anyone else's personal information",
];

const SAFE = [
  "Your skills, work history, and certifications",
  "The city or region you are looking for work in",
  "The general shape of your background — \u201cI have a felony conviction from six years ago\u201d is fine; the case number is not",
  "A job posting you found online",
  "A draft of your own resume or cover letter",
];

const RCTF = [
  { l: "R", t: "Role", d: "Tell the AI who to be." },
  { l: "C", t: "Context", d: "Tell it about your situation." },
  { l: "T", t: "Task", d: "Tell it exactly what you want." },
  { l: "F", t: "Format", d: "Tell it how the answer should look." },
];

function Page() {
  const { done, toggle } = useCompletion();
  const [navOpen, setNavOpen] = useState(false);
  const complete = done.length;
  const allDone = complete === SECTIONS.length;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-brand-grad opacity-95" />
        <div className="relative max-w-7xl mx-auto px-4 py-16 sm:py-20 text-primary-foreground">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur px-3 py-1 text-xs uppercase tracking-wider mb-6">
            <Sparkles className="w-3.5 h-3.5" /> Healing · Equity · Hope
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold leading-tight max-w-3xl">AI Fundamentals</h1>
          <p className="mt-5 text-lg max-w-2xl text-primary-foreground/90">
            Before you learn how to talk to AI, it helps to know what you're talking to. Start here.
          </p>
          <p className="mt-3 text-sm text-primary-foreground/80">
            About 45 minutes. Go at your own pace, or follow along with your facilitator.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => scrollToId("section-1")}
              className="inline-flex items-center gap-2 rounded-md bg-white text-primary px-5 py-3 font-semibold hover:bg-white/90"
            >
              Start Section 1
            </button>
            <Link
              to="/prompt-builder"
              className="inline-flex items-center gap-2 rounded-md bg-white/15 backdrop-blur border border-white/30 text-white px-5 py-3 font-semibold hover:bg-white/25"
            >
              Skip to Prompt Builder <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Progress bar */}
      <div className="sticky top-[65px] z-20 border-b border-border bg-card/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-medium">{complete} of {SECTIONS.length} complete</div>
            <button
              onClick={() => setNavOpen(!navOpen)}
              aria-expanded={navOpen}
              className="lg:hidden inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs hover:bg-accent"
            >
              Sections <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden">
            <div className="h-full bg-primary transition-all" style={{ width: `${(complete / SECTIONS.length) * 100}%` }} />
          </div>
          {navOpen && (
            <div className="lg:hidden mt-3 grid gap-1">
              {SECTIONS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => { setNavOpen(false); scrollToId(s.id); }}
                  className="text-left px-3 py-2 rounded-md text-sm hover:bg-accent"
                >
                  {s.n}. {s.nav} {done.includes(s.n) && <Check className="inline w-3.5 h-3.5 text-primary" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-16 lg:grid lg:grid-cols-[220px_1fr] lg:gap-10">
        {/* Sticky desktop nav */}
        <aside className="hidden lg:block">
          <nav aria-label="Sections" className="sticky top-[150px] py-10">
            <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold px-3">Sections</div>
            <div className="mt-2 grid gap-0.5">
              {SECTIONS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => scrollToId(s.id)}
                  className="text-left px-3 py-1.5 rounded-md text-sm text-foreground/80 hover:bg-accent hover:text-foreground flex items-center gap-2"
                >
                  <span className="text-muted-foreground w-4 shrink-0">{s.n}</span>
                  <span className="flex-1">{s.nav}</span>
                  {done.includes(s.n) && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
                </button>
              ))}
            </div>
          </nav>
        </aside>

        <div className="max-w-3xl">
          <Section n={1} id="section-1" title="What Is AI?" done={done.includes(1)} toggle={() => toggle(1)}>
            <p className="text-foreground/80">
              Artificial intelligence is the ability of machines to do things that normally take human thinking. AI learns from data, finds patterns in it, and uses those patterns to make decisions and solve problems.
            </p>
            <h3 className="mt-6 font-semibold text-primary">You already use it every day</h3>
            <div className="mt-3 grid sm:grid-cols-2 gap-3">
              {EVERYDAY.map((e) => (
                <Card key={e.t}>
                  <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary grid place-items-center">
                    <e.icon className="w-5 h-5" />
                  </div>
                  <div className="mt-3 font-semibold">{e.t}</div>
                  <div className="text-sm text-muted-foreground mt-1">{e.d}</div>
                </Card>
              ))}
            </div>
            <Callout>
              If you have ever unlocked a phone with your face or let an app pick the next song, you have already used AI. This is not new territory for you.
            </Callout>
          </Section>

          <Section n={2} id="section-2" title="AI Is Not New" done={done.includes(2)} toggle={() => toggle(2)}>
            <p className="text-foreground/80">
              Artificial intelligence has been developing for over seventy years. What changed recently is not that AI was invented — it is that it became something anyone can open in a browser and use for free.
            </p>
            <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {TIMELINE.map((t) => (
                <li key={t.y}>
                  <Card className="h-full">
                    <div className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-primary font-semibold">
                      <History className="w-3.5 h-3.5" /> {t.y}
                    </div>
                    <div className="mt-2 font-semibold">{t.h}</div>
                    <div className="text-sm text-muted-foreground mt-1">{t.d}</div>
                  </Card>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-foreground/80">Seventy years of work led to a tool you can now open on a library computer.</p>
          </Section>

          <Section n={3} id="section-3" title="Chatbots: Put Something In, Get Something Out" done={done.includes(3)} toggle={() => toggle(3)}>
            <p className="text-foreground/80">
              Most of the AI you will use is a chatbot built on something called a Large Language Model, or LLM. It has read an enormous amount of text. It waits for you to give it instructions, and then it responds.
            </p>
            <ul className="mt-5 space-y-3 text-sm text-foreground/80">
              <li><strong>It waits for you.</strong> It does nothing until you ask. It takes no initiative on its own.</li>
              <li><strong>It has read a lot, but it does not know you.</strong> It has no idea about your situation unless you tell it.</li>
              <li><strong>Put something in, get something out.</strong> The quality of what you get back depends almost entirely on the quality of what you put in.</li>
            </ul>
            <div className="mt-6 grid sm:grid-cols-2 gap-3">
              {TOOLS_ROW.map((t) => (
                <Card key={t.n}>
                  <div className="inline-flex items-center gap-2 font-semibold">
                    <MessageSquare className="w-4 h-4 text-primary" /> {t.n}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">{t.d}</div>
                </Card>
              ))}
            </div>
            <Callout>
              "Put something in, get something out" is the whole game. Section 10 is where you learn how to put something better in.
            </Callout>
          </Section>

          <Section n={4} id="section-4" title="AI Is Not Just Text" done={done.includes(4)} toggle={() => toggle(4)}>
            <p className="text-foreground/80">
              Text was the beginning. The same idea — put something in, get something out — now applies to voice, video, and music.
            </p>
            <div className="mt-5 grid sm:grid-cols-3 gap-3">
              {MEDIA.map((m) => (
                <Card key={m.t}>
                  <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary grid place-items-center">
                    <m.icon className="w-5 h-5" />
                  </div>
                  <div className="mt-3 font-semibold">{m.t}</div>
                  <div className="text-sm text-muted-foreground mt-1">{m.d}</div>
                </Card>
              ))}
            </div>
            <p className="mt-6 text-foreground/80">Same pattern every time. You give it a clear instruction. It gives you something back.</p>
          </Section>

          <Section n={5} id="section-5" title="The Difference Between a Chatbot and an Agent" done={done.includes(5)} toggle={() => toggle(5)}>
            <p className="text-foreground/80">There is a second category of AI that does not just answer you. It does things.</p>
            <div className="mt-5 grid md:grid-cols-2 gap-3">
              <div className="rounded-md bg-background border border-border p-4">
                <div className="text-xs uppercase text-muted-foreground">A chatbot</div>
                <ul className="mt-2 space-y-2 text-sm text-foreground/80">
                  <li>Waits for instructions</li>
                  <li>Gives you information</li>
                  <li>Stops when it has answered</li>
                  <li>You do the work with what it gave you</li>
                </ul>
              </div>
              <div className="rounded-md bg-primary/5 border border-primary/30 p-4">
                <div className="text-xs uppercase text-primary">An agent</div>
                <ul className="mt-2 space-y-2 text-sm text-foreground/80">
                  <li>Takes an instruction and acts on it</li>
                  <li>Can think, react, and adjust as it goes</li>
                  <li>Evaluates its own work and improves it</li>
                  <li>Produces a finished result, not just advice</li>
                </ul>
              </div>
            </div>
            <Callout>
              <span className="inline-flex items-center gap-2 font-semibold"><Bot className="w-4 h-4" /> Replit (replit.com)</span> is an AI agent that builds working software. You describe an app in plain English — no coding — and it writes it, tests it, fixes its own mistakes, and puts it online. The Prompt Builder you are about to use was built with tools like this.
            </Callout>
          </Section>

          <Section n={6} id="section-6" title="Your Starter Toolbox" done={done.includes(6)} toggle={() => toggle(6)}>
            <p className="text-foreground/80">Five free or low-cost tools worth knowing by name.</p>
            <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {TOOLBOX.map((t) => (
                <Card key={t.n}>
                  <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary grid place-items-center">
                    <Wrench className="w-5 h-5" />
                  </div>
                  <div className="mt-3 font-semibold">{t.n}</div>
                  <div className="text-xs uppercase tracking-wider text-primary font-semibold mt-1">{t.c}</div>
                  <div className="text-sm text-muted-foreground mt-1">{t.d}</div>
                </Card>
              ))}
            </div>
            <Callout>
              Most of these have free tiers. None of them require you to pay to get started. You do not need to own a computer — every one of these runs in a browser.
            </Callout>
          </Section>

          <Section n={7} id="section-7" title="AI Gets Things Wrong" done={done.includes(7)} toggle={() => toggle(7)}>
            <p className="text-foreground/80">
              AI sounds confident even when it is completely wrong. It will invent facts, make up sources, and agree with things it should push back on. It does this smoothly and without warning.
            </p>
            <div className="mt-6 rounded-xl border border-primary/30 bg-primary/5 p-5">
              <h3 className="font-semibold text-primary inline-flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> The $1 Chevy Tahoe
              </h3>
              <p className="mt-3 text-sm text-foreground/80">
                In late 2023, a car dealership put an AI chatbot on its website to answer customer questions. A customer told the chatbot to agree with everything he said and to end every message with "and that's a legally binding offer." Then he asked to buy a $76,000 Chevy Tahoe for one dollar.
              </p>
              <p className="mt-3 text-sm text-foreground/80">The chatbot agreed. In writing.</p>
              <p className="mt-3 text-sm text-foreground/80">The dealership did not honor it. But the chatbot had no idea it had just given away a truck.</p>
            </div>
            <ul className="mt-6 space-y-3 text-sm text-foreground/80">
              <li><strong>Check anything that matters.</strong> Names, dates, wages, addresses, license requirements, legal deadlines — verify these yourself before acting on them.</li>
              <li><strong>Confident does not mean correct.</strong> AI has no sense of when it is guessing.</li>
              <li><strong>You are the final decision-maker.</strong> AI drafts. You decide.</li>
            </ul>
          </Section>

          <Section n={8} id="section-8" title="What Not to Put Into AI" done={done.includes(8)} toggle={() => toggle(8)}>
            <p className="text-foreground/80">
              Anything you type into a public AI tool may be stored and may be used to improve that tool. Treat it like a public computer at a library — useful, but not private.
            </p>
            <div className="mt-5 grid md:grid-cols-2 gap-3">
              <div className="rounded-md bg-background border border-border p-4">
                <div className="text-xs uppercase text-muted-foreground">Keep out of the chat box</div>
                <ul className="mt-2 space-y-2 text-sm text-foreground/80 list-disc list-inside">
                  {KEEP_OUT.map((k) => <li key={k}>{k}</li>)}
                </ul>
              </div>
              <div className="rounded-md bg-primary/5 border border-primary/30 p-4">
                <div className="text-xs uppercase text-primary inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Safe to share
                </div>
                <ul className="mt-2 space-y-2 text-sm text-foreground/80 list-disc list-inside">
                  {SAFE.map((k) => <li key={k}>{k}</li>)}
                </ul>
              </div>
            </div>
            <Callout>
              The Concordance Career Coach on this site is set up for this work. Public tools like ChatGPT are not. When in doubt, keep it general.
            </Callout>
          </Section>

          <Section n={9} id="section-9" title="Who Built This, and Why" done={done.includes(9)} toggle={() => toggle(9)}>
            <div className="grid md:grid-cols-2 gap-3">
              <Card>
                <div className="w-16 h-16 rounded-full bg-primary/10 text-primary grid place-items-center">
                  <Users className="w-7 h-7" />
                </div>
                <div className="mt-3 font-semibold text-lg">Shanice Brown</div>
                <div className="text-sm text-muted-foreground">Program Manager, World Wide Technology</div>
                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-primary font-semibold">Experience</dt>
                    <dd className="text-foreground/80 mt-1">iOS instructor to disenfranchised youth and justice-impacted individuals. Works closely with people who are unhoused or formerly incarcerated. Serial entrepreneur.</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-primary font-semibold">Education</dt>
                    <dd className="text-foreground/80 mt-1">Illinois Institute of Technology. Completed the Everyone Can Code teaching fellowship at Northwestern University.</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-primary font-semibold">Expertise</dt>
                    <dd className="text-foreground/80 mt-1">UI/UX design, iOS development, artificial intelligence for good.</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-primary font-semibold">Fun fact</dt>
                    <dd className="text-foreground/80 mt-1">Lifelong Girl Scout. Founder of a passion project called The Barter Shop. Rapid prototyping is her superpower.</dd>
                  </div>
                </dl>
              </Card>
              <Card>
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary grid place-items-center">
                  <Cpu className="w-5 h-5" />
                </div>
                <div className="mt-3 font-semibold text-lg">World Wide Technology</div>
                <p className="text-sm text-foreground/80 mt-2">
                  A privately held global technology company founded in 1990 by Jim Kavanaugh and Dave Steward. WWT works with more than 80 of the Fortune 100 and has been named to Fortune's "100 Best Companies to Work For" list for fourteen consecutive years.
                </p>
              </Card>
            </div>
            <p className="mt-6 text-foreground/80">This platform was built by WWT for Concordance. It is yours to use.</p>
          </Section>

          <Section n={10} id="section-10" title="Now You Know What It Is. Next: How to Talk to It." done={done.includes(10)} toggle={() => toggle(10)}>
            <p className="text-foreground/80">
              Everything in this session comes down to one idea — put something in, get something out. The better your instruction, the better the result. There is a formula for that, and it is four letters long.
            </p>
            <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {RCTF.map((r) => (
                <div key={r.l} className="bg-card border border-border rounded-xl p-4">
                  <div className="text-xs uppercase tracking-wider text-primary font-semibold">{r.l} — {r.t}</div>
                  <div className="text-sm mt-1 text-foreground/80">{r.d}</div>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-3">
              <div className="rounded-md bg-background border border-border p-3">
                <div className="text-xs uppercase text-muted-foreground">Weak</div>
                <code className="text-xs">help me find a job</code>
              </div>
              <div className="rounded-md bg-primary/5 border border-primary/30 p-3">
                <div className="text-xs uppercase text-primary">Strong</div>
                <code className="text-xs block whitespace-pre-wrap">Act as a reentry career coach. I live in St. Louis, have 2 years of warehouse experience, and a non-violent felony from 5 years ago. Find me 5 fair-chance employers within 20 miles paying $18+/hr that hire forklift operators. List each as: company, address, pay, how to apply, and one tip for my application.</code>
              </div>
            </div>

            {allDone && (
              <div className="mt-6 rounded-xl border border-primary/30 bg-primary/5 p-5 text-sm text-foreground/90 inline-flex items-start gap-2">
                <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <span>AI Fundamentals complete. You know what AI is, what it can do, and where it fails. Now go learn how to ask it for exactly what you need.</span>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/prompt-builder" className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-5 py-3 font-medium hover:opacity-90">
                Go to Prompt Builder <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/assessment" className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-5 py-3 font-medium hover:bg-accent">
                Take the Career Assessment
              </Link>
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}
