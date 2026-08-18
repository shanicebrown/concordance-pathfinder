import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Copy, Check, BookMarked } from "lucide-react";

export const Route = createFileRoute("/prompt-library")({
  head: () => ({
    meta: [
      { title: "Prompt Library — Ready-Made AI Prompts | Concordance" },
      { name: "description", content: "Copy-and-paste AI prompts for housing, jobs, family, and recovery. Fill in the brackets and paste into any AI tool." },
    ],
  }),
  component: Page,
});

type PromptElement = "persona" | "context" | "task" | "format" | "constraints";
type PromptCategory = "Housing" | "Jobs" | "Family" | "Recovery";

interface Prompt {
  id: string;
  category: PromptCategory;
  title: string;
  elements: PromptElement[];
  prompt: string;
}

const CATEGORIES: PromptCategory[] = ["Housing", "Jobs", "Family", "Recovery"];

const ELEMENT_LABELS: Record<PromptElement, string> = {
  persona: "Who",
  context: "Backstory",
  task: "The Ask",
  format: "The Shape",
  constraints: "The Rules",
};

const PROMPTS: Prompt[] = [
  {
    id: "hou-01",
    category: "Housing",
    title: "Message a Landlord About Your Record",
    elements: ["persona", "context", "task", "format", "constraints"],
    prompt: `You are a housing counselor who helps people coming home after time away find a place to live.

I want to message a landlord about an apartment at [ADDRESS OR AREA]. I have a record, and I want to be honest about it without scaring them off. Here's my situation: [I HAVE A JOB / STEADY INCOME / A CASEWORKER WHO CAN VOUCH FOR ME / I'VE BEEN DOING WELL FOR ___ MONTHS].

Write a short, respectful message I can send.

Keep it under 120 words.

Sound honest and hopeful, not desperate. Don't over-explain my record — one calm sentence is enough. End by asking to set up a time to talk.`,
  },
  {
    id: "hou-02",
    category: "Housing",
    title: "Understand a Lease Before You Sign",
    elements: ["persona", "context", "task", "format", "constraints"],
    prompt: `You are a housing counselor who explains rental paperwork in plain, simple words.

I'm about to sign a lease and I want to understand it before I do. I'm going to paste the lease (or the parts I'm unsure about) below.

[PASTE THE LEASE TEXT HERE]

Explain what it means in simple language, like you're talking to a friend. Point out anything I should ask about or be careful with — like fees, rules, or how to end the lease.

Use a short bullet list.

Don't use legal words without explaining them. If something looks risky, say so plainly.`,
  },
  {
    id: "hou-03",
    category: "Housing",
    title: "Questions to Ask When You Tour a Place",
    elements: ["persona", "task", "format", "constraints"],
    prompt: `You are a housing counselor.

I'm going to look at an apartment or room to rent. Give me a simple list of the most important questions to ask while I'm there — about rent, deposit, what's included, rules, and repairs.

Just the list, numbered, no extra words.

Keep it to 10 questions or fewer. Use everyday language.`,
  },
  {
    id: "hou-04",
    category: "Housing",
    title: "Make a Simple Monthly Budget",
    elements: ["persona", "context", "task", "format", "constraints"],
    prompt: `You are a money coach who helps people plan a simple monthly budget.

Here's my situation: I make about [AMOUNT] a month. My main bills are [RENT, PHONE, FOOD, TRANSPORTATION, ANY PAYMENTS I OWE].

Help me make a simple budget so I can cover rent and not fall behind.

Show it as a short, clear list with an amount next to each thing. Keep the math simple. At the end, give me one or two easy tips to stay on track.

Don't judge me — just help me plan.`,
  },
  {
    id: "hou-05",
    category: "Housing",
    title: "Call Script for a Housing Program",
    elements: ["persona", "context", "task", "format", "constraints"],
    prompt: `You are a housing counselor.

My [CASE MANAGER / CASEWORKER] gave me the name of a housing program to call: [PROGRAM NAME]. I get nervous on the phone.

Write me a short, friendly script I can read when I call — how to introduce myself, what to ask, and how to ask about next steps.

Keep it under 100 words. Simple words I can say out loud.

Don't make me share more about my record than I need to.`,
  },
  {
    id: "job-01",
    category: "Jobs",
    title: "Build a Simple Resume From Scratch",
    elements: ["persona", "context", "task", "format", "constraints"],
    prompt: `You are a job coach who helps people with a record get hired.

I don't have a resume yet. Here's what I've got: [ANY JOBS I'VE HAD — INCLUDING WORK DURING MY TIME AWAY], [SKILLS I HAVE — E.G., COOKING, WAREHOUSE, CLEANING, FIXING THINGS, GOOD WITH PEOPLE], and [ANY CLASSES OR CERTIFICATES].

Turn this into a simple, clean resume. Focus on what I can do, not the gaps.

Use short bullet points. Keep it to one page.

Don't use fancy words. If something is missing, tell me what to add.`,
  },
  {
    id: "job-02",
    category: "Jobs",
    title: "Explain a Gap or a Record to an Employer",
    elements: ["persona", "context", "task", "format", "constraints"],
    prompt: `You are a job coach who helps people talk about their record with confidence.

In an interview I might get asked why there's a gap in my work history, or about my record. My situation: [SHARE WHAT YOU'RE COMFORTABLE WITH].

Help me write a short, honest answer I can say out loud.

Keep it to 3 or 4 sentences.

Be honest but keep it positive and forward-looking. Don't share more than I need to. End by talking about who I am now and what I bring.`,
  },
  {
    id: "job-03",
    category: "Jobs",
    title: "Answer 'Tell Me About Yourself'",
    elements: ["persona", "context", "task", "format", "constraints"],
    prompt: `You are a job coach helping me get ready for an interview.

The job is [JOB TITLE] at [TYPE OF PLACE]. When they say "tell me about yourself," I freeze up. My strengths are [LIST 2 OR 3 — E.G., HARD WORKER, SHOW UP ON TIME, GOOD UNDER PRESSURE].

Help me write a short, strong answer.

Keep it to 4 or 5 sentences I can say out loud. Simple words.

Focus on what I'm good at and why I want this job. Don't mention my record here unless I ask.`,
  },
  {
    id: "job-04",
    category: "Jobs",
    title: "Write a Thank-You After an Interview",
    elements: ["persona", "context", "task", "format", "constraints"],
    prompt: `You are a job coach.

I just had an interview for [JOB] with [PERSON'S NAME OR "the hiring manager"]. It went [HOW IT WENT].

Write a short thank-you message I can send.

Keep it under 80 words.

Sound genuine and simple. Say thank you, say one thing I liked about the job, and say I hope to hear from them. Don't sound stiff or fake.`,
  },
  {
    id: "job-05",
    category: "Jobs",
    title: "Match Yourself to a Job Posting",
    elements: ["persona", "context", "task", "format"],
    prompt: `You are a job coach.

I'm going to paste a job posting below.

[PASTE JOB POSTING HERE]

Tell me in simple terms: what this job is really asking for, which parts I should highlight about myself, and any words from the posting I should use in my application.

Use a short bullet list. Keep it simple and encouraging.`,
  },
  {
    id: "fam-01",
    category: "Family",
    title: "Write a Letter to Your Child",
    elements: ["persona", "context", "task", "format", "constraints"],
    prompt: `You are a caring family counselor who helps parents reconnect with their kids.

I want to write a letter to my [CHILD'S AGE]-year-old [SON/DAUGHTER]. Here's where things are: [WE'RE JUST STARTING TO TALK AGAIN / I'VE BEEN AWAY FOR ___ / I WANT TO REBUILD TRUST]. I want them to know [WHAT YOU WANT THEM TO KNOW — E.G., I LOVE THEM, I'M PROUD OF THEM, I'M WORKING HARD].

Help me write it in my own simple, warm words.

Keep it honest and age-appropriate.

Don't make promises I can't keep. Don't be heavy — keep it loving and hopeful.`,
  },
  {
    id: "fam-02",
    category: "Family",
    title: "Plan a Hard Conversation to Rebuild Trust",
    elements: ["persona", "context", "task", "format", "constraints"],
    prompt: `You are a calm family counselor.

I need to talk to [WHO — E.G., MY MOM, MY PARTNER, MY BROTHER] about [WHAT — E.G., REBUILDING TRUST, COMING BACK INTO THEIR LIFE, A MISTAKE I MADE]. I'm nervous it'll turn into an argument.

Help me plan what to say. Give me a few simple things to say to start, a way to really listen, and a calm way to respond if they're still hurt or angry.

Keep it short and simple.

Remind me it's okay if it takes time.`,
  },
  {
    id: "fam-03",
    category: "Family",
    title: "Send a Calm Co-Parenting Message",
    elements: ["persona", "context", "task", "format", "constraints"],
    prompt: `You are a family counselor who helps co-parents talk without fighting.

I need to message my child's other parent about [TOPIC — E.G., VISITS, PICKUP TIMES, SCHOOL]. Things between us can get tense.

Write a short, calm, respectful message that keeps the focus on our child.

Keep it under 100 words.

Don't blame. Don't bring up old fights. Stay kind and clear.`,
  },
  {
    id: "fam-04",
    category: "Family",
    title: "Get Ready for a Caseworker or Court Meeting",
    elements: ["persona", "context", "task", "format", "constraints"],
    prompt: `You are a patient guide who helps people get ready for important meetings.

I have a meeting with [WHO — E.G., A CASEWORKER, FAMILY COURT] about [WHAT]. I want to show up prepared and calm.

Help me get ready: give me a short list of questions to ask, a few things I should be ready to explain, and a reminder of how to stay calm and respectful.

Use simple bullet points.

Don't use official or legal words without explaining them.`,
  },
  {
    id: "rec-01",
    category: "Recovery",
    title: "Build a Daily Routine That Keeps You Steady",
    elements: ["persona", "context", "task", "format", "constraints"],
    prompt: `You are a supportive wellness coach.

I'm rebuilding my life and I do better when I have a routine. Here's my situation: [I HAVE A JOB / I'M LOOKING FOR WORK / I HAVE MEETINGS OR APPOINTMENTS / MORNINGS OR NIGHTS ARE HARD FOR ME].

Help me build a simple daily routine that keeps me steady and moving forward.

Show it as a simple morning-to-night list.

Keep it realistic — small steps, not a huge to-do list. Add one or two healthy habits that help me stay well.`,
  },
  {
    id: "rec-02",
    category: "Recovery",
    title: "Make a Plan for Tough Moments",
    elements: ["persona", "context", "task", "format", "constraints"],
    prompt: `You are a caring wellness coach.

Sometimes I have tough moments where I feel stressed, angry, or tempted to slip back into old habits. My warning signs are [WHAT YOU NOTICE — E.G., I GET RESTLESS, I ISOLATE, I STOP SLEEPING].

Help me make a simple plan for those moments: healthy things I can do to cope, and people I can reach out to.

Keep it short and easy to follow.

Remind me to lean on my support people — like [MY SPONSOR / COUNSELOR / A TRUSTED FRIEND] — and to reach out to a professional if things feel like too much. Keep the tone kind and hopeful.`,
  },
  {
    id: "rec-03",
    category: "Recovery",
    title: "Get Ready to Talk to a Counselor or Doctor",
    elements: ["persona", "context", "task", "format", "constraints"],
    prompt: `You are a supportive guide.

I have an appointment with [A COUNSELOR / A DOCTOR / MY TREATMENT TEAM] and I want to be able to say what I need. What I've been dealing with is [WHAT YOU'RE COMFORTABLE SHARING].

Help me put my thoughts into simple words: a short list of what I want to tell them, and a few questions I want to ask.

Keep it simple and honest.

Remind me it's okay to ask them to slow down or explain things again.`,
  },
  {
    id: "rec-04",
    category: "Recovery",
    title: "Turn a Rough Day Into a Fresh Start",
    elements: ["persona", "context", "task", "format", "constraints"],
    prompt: `You are an encouraging wellness coach.

I had a hard day and I'm being tough on myself about [WHAT HAPPENED].

Help me look at it in a kinder, more honest way. Remind me of what I did handle well, what I can learn, and one small step I can take tomorrow.

Keep it short, warm, and real — not fake-positive.

Talk to me like someone who believes in me.`,
  },
];

function Page() {
  const [activeCategory, setActiveCategory] = useState<PromptCategory | "All">("All");

  const filtered = useMemo(() => {
    if (activeCategory === "All") return PROMPTS;
    return PROMPTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-10">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-secondary text-primary grid place-items-center shrink-0">
          <BookMarked className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Grab a Ready-Made Prompt</h1>
          <p className="text-muted-foreground mt-2 max-w-3xl">
            Copy-and-paste prompts for real life — finding a place to live, getting a job, reconnecting with family, and staying well. Fill in the parts in brackets with your own info, then paste it into any AI tool.
          </p>
        </div>
      </div>

      {/* Category filters */}
      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter prompts by category">
        {(["All", ...CATEGORIES] as const).map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              role="tab"
              aria-selected={active}
              className={`min-h-11 px-4 py-2 text-sm font-medium border transition-colors ${
                active
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card border-border text-foreground hover:border-primary hover:text-primary"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Results count */}
      <div className="mt-4 text-sm text-muted-foreground" aria-live="polite">
        Showing {filtered.length} prompt{filtered.length === 1 ? "" : "s"}
        {activeCategory !== "All" ? ` in ${activeCategory}` : ""}
      </div>

      {/* Prompt grid */}
      <div className="mt-6 grid md:grid-cols-2 gap-6">
        {filtered.map((prompt) => (
          <PromptCard key={prompt.id} prompt={prompt} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="mt-10 text-center py-16 border border-dashed border-border bg-card">
          <p className="text-muted-foreground">No prompts found in this category.</p>
        </div>
      )}
    </div>
  );
}

function PromptCard({ prompt }: { prompt: Prompt }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt.prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  }

  return (
    <article className="bg-card border border-border p-6 flex flex-col">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 px-2 py-1">
          {prompt.category}
        </span>
      </div>

      <h2 className="text-lg font-semibold mt-3">{prompt.title}</h2>

      <div className="mt-3 flex flex-wrap gap-2">
        {prompt.elements.map((el) => (
          <span
            key={el}
            className="text-xs px-2 py-1 border border-border text-muted-foreground"
            title={ELEMENT_LABELS[el]}
          >
            {ELEMENT_LABELS[el]}
          </span>
        ))}
      </div>

      <div className="mt-4 relative">
        <pre
          className={`font-mono text-sm text-foreground/90 bg-background border border-border p-4 whitespace-pre-wrap break-words ${
            expanded ? "" : "line-clamp-3"
          }`}
        >
          {prompt.prompt}
        </pre>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          onClick={() => setExpanded((v) => !v)}
          className="min-h-11 px-4 py-2 text-sm font-medium border border-border hover:bg-accent transition-colors"
          aria-expanded={expanded}
        >
          {expanded ? "Show less" : "Show full prompt"}
        </button>

        <button
          onClick={copy}
          className="min-h-11 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-colors"
          aria-live="polite"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? "Copied!" : "Copy Prompt"}
        </button>
      </div>
    </article>
  );
}
