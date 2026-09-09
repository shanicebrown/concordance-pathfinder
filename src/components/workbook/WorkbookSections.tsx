import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import {
  BUILDING_BLOCKS,
  CAREER_FIELDS,
  CAREER_FIELDS_INTRO,
  DEFINING_BLOCKS_INVITE,
  DEFINING_BLOCKS_LEAD,
  EDU_PROMPT,
  EXP_HELPER,
  EXP_PROMPT,
  GOALS_PROMPT,
  GROWTH_MINDSET_NOTE,
  INTRODUCING_BLOCKS,
  INTRODUCING_BLOCKS_AFTER,
  INTRO_ATTRIBUTION,
  INTRO_CLOSING,
  INTRO_LIST,
  INTRO_LIST_HEADING,
  INTRO_PARAGRAPHS,
  ISV_PLACEHOLDERS,
  ISV_PROMPT,
  JOB_CAREER_AFTER,
  JOB_CAREER_INTRO,
  JOB_CAREER_ROWS,
  KNOWING_FOUNDATION,
  LONG_TERM_VIEW_NOTE,
  LOOKING_FORWARD,
  P13_LEAD,
  Q_COACH_QUESTIONS,
  Q_P12,
  Q_P13,
  Q_P20_SUPPORT,
  Q_P21,
  RANK_PROMPT,
  RESEARCH_COLUMNS,
  RESEARCH_INTRO,
  SORT_PROMPT,
  STORIES,
  WERE_BUILDERS,
  type Story,
} from "@/data/curriculum";
import { EntryList, RowList, TextQ } from "./fields";
import { inputClasses as inputClass } from "@/components/ui/input";
import type { WorkbookProgress } from "@/lib/workbookStore";

type Ctx = {
  data: WorkbookProgress;
  setText: (id: string, v: string) => void;
  update: (patch: Partial<WorkbookProgress>) => void;
};

/* ----------------------------- shared bits ---------------------------- */

export function Prose({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="measure space-y-4 t-body-lg">
      {paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

export function PageTitle({ title, page }: { title: string; page: string }) {
  return (
    <div className="mb-6">
      <div className="t-label text-ink-muted">{page}</div>
      <h3 className="t-h2 mt-1">{title}</h3>
    </div>
  );
}

/* ------------------------------ 01 intro ------------------------------ */

export function IntroPage() {
  return (
    <div>
      <PageTitle title="Introduction" page="pp. 2–3" />
      <Prose paragraphs={INTRO_PARAGRAPHS} />
      <p className="measure mt-6 font-medium">{INTRO_LIST_HEADING}</p>
      <ul className="measure mt-3 list-disc space-y-2 pl-6">
        {INTRO_LIST.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      <div className="mt-6">
        <Prose paragraphs={INTRO_CLOSING} />
      </div>
      <p className="measure mt-8 font-display text-xl text-primary">{INTRO_ATTRIBUTION}</p>
    </div>
  );
}

export function StoriesPage() {
  return (
    <div>
      <PageTitle title="Participant success stories" page="pp. 4–9" />
      <div className="grid gap-4 md:grid-cols-2">
        {STORIES.map((s) => (
          <StoryCard key={s.name} s={s} />
        ))}
      </div>
    </div>
  );
}

function StoryCard({ s }: { s: Story }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="border border-border bg-card p-5">
      <div className="flex items-center gap-3">
        <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center bg-secondary font-display text-xl text-primary">
          {s.name[0]}
        </span>
        <div>
          <h4 className="font-display text-xl">{s.name}'s Story</h4>
          <p className="text-sm text-ink-muted">{s.industry}</p>
        </div>
      </div>

      <dl className="mt-4 space-y-2 text-sm">
        <div>
          <dt className="t-label text-ink-muted">Education</dt>
          <dd>{s.education}</dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-col gap-2 border border-border p-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <div className="t-label text-ink-muted">Starting job</div>
          <div className="font-medium">{s.startingJob}</div>
        </div>
        <ArrowRight aria-hidden className="h-5 w-5 shrink-0 rotate-90 text-cta sm:rotate-0" />
        <div className="flex-1">
          <div className="t-label text-ink-muted">{s.currentLabel === "CURRENT JOB" ? "Current job" : "Career goal"}</div>
          <div className="font-medium">{s.current}</div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="mt-4 inline-flex min-h-11 items-center gap-2 border border-border px-4 text-sm font-medium"
      >
        {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        {open ? "Hide the full story" : "Read the full story"}
      </button>

      {open && (
        <div className="mt-4 space-y-4 text-sm">
          <Quote title="Traits for success" body={s.traits} />
          <Quote title="How Concordance helped" body={s.helped} />
          <Quote title="What the future holds" body={s.future} />
        </div>
      )}
    </article>
  );
}

function Quote({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h5 className="t-label text-primary">{title}</h5>
      <p className="mt-1">{body}</p>
    </div>
  );
}

/* ------------------------------- 02 job/career ------------------------ */

export function JobCareerPage() {
  return (
    <div>
      <PageTitle title="A Job or a Career?" page="p. 11" />
      <Prose paragraphs={JOB_CAREER_INTRO} />

      {/* Desktop: two columns. Mobile: paired cards. */}
      <div className="mt-8 hidden border border-border md:block">
        <div className="grid grid-cols-2 bg-secondary">
          <div className="border-r border-border p-3 t-label text-primary">Job</div>
          <div className="p-3 t-label text-primary">Career</div>
        </div>
        {JOB_CAREER_ROWS.map((r, i) => (
          <div key={i} className="grid grid-cols-2 border-t border-border">
            <div className="border-r border-border p-4">{r.job}</div>
            <div className="p-4">{r.career}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 space-y-4 md:hidden">
        {JOB_CAREER_ROWS.map((r, i) => (
          <div key={i} className="border border-border bg-card">
            <div className="border-b border-border p-4">
              <div className="t-label text-primary">Job</div>
              <p className="mt-1">{r.job}</p>
            </div>
            <div className="p-4">
              <div className="t-label text-primary">Career</div>
              <p className="mt-1">{r.career}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="measure mt-8 t-body-lg">{JOB_CAREER_AFTER}</p>
    </div>
  );
}

export function YourTurnP12({ data, setText }: Ctx) {
  return (
    <div>
      <PageTitle title="Your Turn" page="p. 12" />
      <p className="measure">Answer the following questions:</p>
      {Q_P12.map((q) => (
        <TextQ key={q.id} id={q.id} label={q.label} helper={q.helper} value={data.text[q.id] || ""} onSave={(v) => setText(q.id, v)} />
      ))}
    </div>
  );
}

export function YourTurnP13({ data, setText }: Ctx) {
  return (
    <div>
      <PageTitle title="Your Turn — needs and priorities" page="p. 13" />
      <p className="measure">{P13_LEAD}</p>
      <div className="mt-4 grid gap-x-8 md:grid-cols-2">
        {Q_P13.map((q) => (
          <TextQ key={q.id} id={q.id} label={q.label} value={data.text[q.id] || ""} onSave={(v) => setText(q.id, v)} />
        ))}
      </div>
      <TextQ
        id={Q_COACH_QUESTIONS.id}
        label={Q_COACH_QUESTIONS.label}
        helper="This one also shows up on your coach prep sheet in the Action Plan tab."
        value={data.text[Q_COACH_QUESTIONS.id] || ""}
        onSave={(v) => setText(Q_COACH_QUESTIONS.id, v)}
      />
    </div>
  );
}

export function LookingForwardPage() {
  return (
    <div>
      <PageTitle title="Looking Toward the Future" page="p. 14" />
      <Prose paragraphs={LOOKING_FORWARD} />
    </div>
  );
}

/* ------------------------------- 03 blocks ---------------------------- */

export function BuildersPage() {
  return (
    <div>
      <PageTitle title="We're Builders" page="p. 16" />
      <Prose paragraphs={WERE_BUILDERS} />
    </div>
  );
}

export function IntroducingBlocksPage() {
  return (
    <div>
      <PageTitle title="Introducing the Building Blocks of a Career" page="p. 17" />
      <Prose paragraphs={INTRODUCING_BLOCKS} />
      <p className="measure mt-4 font-medium">They are:</p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {BUILDING_BLOCKS.map((b) => (
          <li key={b.id} className="border border-border bg-card p-4 font-display text-lg text-primary">
            {b.name}
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <Prose paragraphs={INTRODUCING_BLOCKS_AFTER} />
      </div>
    </div>
  );
}

export function DefiningBlocksPage({ data, update }: Ctx) {
  return (
    <div>
      <PageTitle title="Defining the Building Blocks of a Career" page="p. 18" />
      <p className="measure">{DEFINING_BLOCKS_LEAD}</p>
      <div className="mt-6 space-y-4">
        {BUILDING_BLOCKS.map((b) => (
          <div key={b.id} className="border border-border bg-card p-5">
            <h4 className="font-display text-xl text-primary">{b.name}</h4>
            <p className="measure mt-2">{b.definition}</p>
            <div className="mt-4">
              <label htmlFor={`own-${b.id}`} className="block text-sm font-medium">
                In my own words (optional)
              </label>
              <textarea
                id={`own-${b.id}`}
                rows={2}
                className={`${inputClass} mt-1 print-lines`}
                defaultValue={data.ownWords[b.id] || ""}
                onBlur={(e) => update({ ownWords: { ...data.ownWords, [b.id]: e.target.value } })}
              />
            </div>
          </div>
        ))}
      </div>
      <p className="measure mt-6 text-ink-muted">{DEFINING_BLOCKS_INVITE}</p>
    </div>
  );
}

export function RankingGoalsPage({ data, setText, update }: Ctx) {
  const order = data.ranking.length === 5 ? data.ranking : BUILDING_BLOCKS.map((b) => b.id);

  function move(from: number, to: number) {
    if (to < 0 || to > 4) return;
    const next = [...order];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    update({ ranking: next });
  }

  return (
    <div>
      <PageTitle title="Your Turn — ranking and goals" page="p. 19" />
      <p className="measure font-medium">{RANK_PROMPT}</p>

      <ol className="mt-4 space-y-2">
        {order.map((id, i) => {
          const block = BUILDING_BLOCKS.find((b) => b.id === id)!;
          return (
            <li
              key={id}
              draggable
              onDragStart={(e) => e.dataTransfer.setData("text/plain", String(i))}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                move(Number(e.dataTransfer.getData("text/plain")), i);
              }}
              className="flex flex-wrap items-center gap-3 border border-border bg-card p-3"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center bg-secondary font-display text-lg text-primary">{i + 1}</span>
              <span className="flex-1 font-medium">{block.name}</span>
              <label className="flex items-center gap-2 text-sm">
                <span className="sr-only sm:not-sr-only">Position</span>
                <select
                  aria-label={`Position for ${block.name}`}
                  className="min-h-11 border border-input bg-background px-2"
                  value={i + 1}
                  onChange={(e) => move(i, Number(e.target.value) - 1)}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            </li>
          );
        })}
      </ol>
      {data.ranking.length !== 5 && (
        <button type="button" onClick={() => update({ ranking: order })} className="mt-3 inline-flex min-h-11 items-center border border-border px-4 text-sm font-medium">
          Save this order
        </button>
      )}

      <p className="measure mt-10">{LONG_TERM_VIEW_NOTE}</p>
      <p className="measure mt-4 font-medium">{GOALS_PROMPT}</p>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div className="border border-border bg-card p-4">
          <h4 className="t-label text-primary">Short-term goals — next 6 months</h4>
          <TextQ id="p19_short_goals" label="Write your short-term goals" value={data.text["p19_short_goals"] || ""} onSave={(v) => setText("p19_short_goals", v)} />
        </div>
        <div className="border border-border bg-card p-4">
          <h4 className="t-label text-primary">Long-term goals — 1-2 years</h4>
          <TextQ id="p19_long_goals" label="Write your long-term goals" value={data.text["p19_long_goals"] || ""} onSave={(v) => setText("p19_long_goals", v)} />
        </div>
      </div>
    </div>
  );
}

export function IsvPage({ data, setText, update }: Ctx) {
  return (
    <div>
      <PageTitle title="Your Turn — interests, strengths, values" page="p. 20" />
      <TextQ id={Q_P20_SUPPORT.id} label={Q_P20_SUPPORT.label} value={data.text[Q_P20_SUPPORT.id] || ""} onSave={(v) => setText(Q_P20_SUPPORT.id, v)} />
      <p className="measure mt-10">{ISV_PROMPT}</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <EntryList
          title="Interests"
          items={data.isv.interests}
          placeholder={ISV_PLACEHOLDERS.interests}
          addLabel="Add an interest"
          onChange={(v) => update({ isv: { ...data.isv, interests: v } })}
        />
        <EntryList
          title="Strengths"
          items={data.isv.strengths}
          placeholder={ISV_PLACEHOLDERS.strengths}
          addLabel="Add a strength"
          onChange={(v) => update({ isv: { ...data.isv, strengths: v } })}
        />
        <EntryList
          title="Values"
          items={data.isv.values}
          placeholder={ISV_PLACEHOLDERS.values}
          addLabel="Add a value"
          onChange={(v) => update({ isv: { ...data.isv, values: v } })}
        />
      </div>
    </div>
  );
}

export function GrowthWorkEthicPage({ data, setText }: Ctx) {
  return (
    <div>
      <PageTitle title="Your Turn — growth mindset and work ethic" page="p. 21" />
      <p className="measure">{GROWTH_MINDSET_NOTE}</p>
      {Q_P21.map((q) => (
        <TextQ key={q.id} id={q.id} label={q.label} value={data.text[q.id] || ""} onSave={(v) => setText(q.id, v)} />
      ))}
    </div>
  );
}

export function EducationExperiencePage({ data, update }: Ctx) {
  const items = [
    ...data.education.filter((r) => r.school.trim() || r.received.trim()).map((r) => [r.school, r.received].filter(Boolean).join(" — ")),
    ...data.experience.filter((r) => r.what.trim()).map((r) => r.what),
  ];
  const placed = new Set([...data.sort.enjoyable, ...data.sort.didNot]);

  function place(item: string, where: "enjoyable" | "didNot" | null) {
    const enjoyable = data.sort.enjoyable.filter((x) => x !== item);
    const didNot = data.sort.didNot.filter((x) => x !== item);
    if (where === "enjoyable") enjoyable.push(item);
    if (where === "didNot") didNot.push(item);
    update({ sort: { enjoyable, didNot } });
  }

  return (
    <div>
      <PageTitle title="Your Turn — education and experience" page="p. 22" />

      <h4 className="font-medium">{EDU_PROMPT}</h4>
      <p className="mt-1 text-sm text-ink-muted">These also fill in your Resume tab.</p>
      <div className="mt-4">
        <RowList
          columns={[
            { id: "school", label: "School or Program" },
            { id: "received", label: "Education Received" },
            { id: "dates", label: "Dates Attended" },
          ]}
          rows={data.education}
          empty={{ school: "", received: "", dates: "" }}
          addLabel="Add education"
          onChange={(v) => update({ education: v })}
        />
      </div>

      <h4 className="mt-12 font-medium">{EXP_PROMPT}</h4>
      <p className="mt-2 border-l-4 border-primary bg-secondary p-3 text-sm">{EXP_HELPER}</p>
      <div className="mt-4">
        <RowList
          columns={[{ id: "what", label: "Experience" }]}
          rows={data.experience}
          empty={{ what: "" }}
          addLabel="Add experience"
          onChange={(v) => update({ experience: v })}
        />
      </div>

      <h4 className="mt-12 font-medium">{SORT_PROMPT}</h4>
      {items.length === 0 ? (
        <p className="mt-3 border border-dashed border-border p-4 text-sm text-ink-muted">
          Add your education and experience above and they'll show up here to sort. Nothing to retype.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {items.map((item) => {
            const inEnjoy = data.sort.enjoyable.includes(item);
            const inNot = data.sort.didNot.includes(item);
            return (
              <div
                key={item}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text/plain", item)}
                className="flex flex-wrap items-center gap-3 border border-border bg-card p-3"
              >
                <span className="flex-1 min-w-48">{item}</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => place(item, inEnjoy ? null : "enjoyable")}
                    aria-pressed={inEnjoy}
                    className={`min-h-11 border px-4 text-sm font-medium ${inEnjoy ? "border-primary bg-secondary text-primary" : "border-border"}`}
                  >
                    Enjoyable
                  </button>
                  <button
                    type="button"
                    onClick={() => place(item, inNot ? null : "didNot")}
                    aria-pressed={inNot}
                    className={`min-h-11 border px-4 text-sm font-medium ${inNot ? "border-cta bg-cta/5 text-cta" : "border-border"}`}
                  >
                    Did not enjoy
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <DropColumn title="Enjoyable" items={data.sort.enjoyable} onDrop={(item) => place(item, "enjoyable")} />
        <DropColumn title="Did not enjoy" items={data.sort.didNot} onDrop={(item) => place(item, "didNot")} />
      </div>
      {items.length > 0 && placed.size < items.length && (
        <p className="mt-3 text-sm text-ink-muted">You can leave anything unsorted. Nothing here is required.</p>
      )}
    </div>
  );
}

function DropColumn({ title, items, onDrop }: { title: string; items: string[]; onDrop: (item: string) => void }) {
  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const item = e.dataTransfer.getData("text/plain");
        if (item) onDrop(item);
      }}
      className="min-h-32 border border-border bg-card p-4"
    >
      <h5 className="t-label text-primary">{title}</h5>
      <ul className="mt-3 space-y-2">
        {items.map((i) => (
          <li key={i} className="border border-border p-2 text-sm">
            {i}
          </li>
        ))}
        {items.length === 0 && <li className="text-sm text-ink-muted">Empty.</li>}
      </ul>
    </div>
  );
}

export function FoundationPage() {
  return (
    <div>
      <PageTitle title="Knowing Your Foundation" page="p. 23" />
      <Prose paragraphs={KNOWING_FOUNDATION} />
    </div>
  );
}

/* ------------------------------- 05 fields ---------------------------- */

export function CareerFieldsPage({ onAddToWorksheet }: { onAddToWorksheet: (row: Record<string, string>) => void }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div>
      <PageTitle title="Potential Career Fields" page="pp. 29–39" />
      <Prose paragraphs={CAREER_FIELDS_INTRO} />

      <div className="mt-6 space-y-3">
        {CAREER_FIELDS.map((f) => {
          const open = openId === f.id;
          return (
            <div key={f.id} className="border border-border bg-card">
              <button
                type="button"
                onClick={() => setOpenId(open ? null : f.id)}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-4 p-5 text-left"
              >
                <span>
                  <span className="block font-display text-xl text-primary">{f.name}</span>
                  <span className="mt-1 block text-sm text-ink-muted">{f.jobs.join(" · ")}</span>
                </span>
                {open ? <ChevronUp className="h-5 w-5 shrink-0" /> : <ChevronDown className="h-5 w-5 shrink-0" />}
              </button>

              {open && (
                <div className="border-t border-border p-5">
                  <p className="measure">{f.blurb}</p>
                  <p className="mt-4 border-l-4 border-cta pl-4 font-display text-lg">
                    {f.quote} <span className="text-ink-muted">— {f.author}</span>
                  </p>

                  <h5 className="mt-6 t-label text-ink-muted">Example education and training requirements</h5>
                  <div className="mt-3 space-y-3">
                    {f.rows.map((r) => (
                      <div key={r.role} className="border border-border p-4">
                        <div className="font-medium">{r.role}</div>
                        <dl className="mt-2 grid gap-3 text-sm md:grid-cols-3">
                          <div>
                            <dt className="t-label text-ink-muted">Required / recommended education</dt>
                            <dd>{r.education.join(", ")}</dd>
                          </div>
                          <div>
                            <dt className="t-label text-ink-muted">Select training</dt>
                            <dd>{r.training.join(", ")}</dd>
                          </div>
                          <div>
                            <dt className="t-label text-ink-muted">Certification / training duration</dt>
                            <dd>{r.duration}</dd>
                          </div>
                        </dl>
                        <button
                          type="button"
                          onClick={() =>
                            onAddToWorksheet({
                              opportunity: f.name,
                              jobTitle: r.role,
                              education: [...r.education, ...r.training].join(", "),
                              skills: "",
                              responsibilities: "",
                              salary: "",
                            })
                          }
                          className="mt-3 inline-flex min-h-11 items-center border border-border px-4 text-sm font-medium"
                        >
                          Add to my Career Research Worksheet
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------- 06 worksheet ---------------------------- */

export function ResearchWorksheetPage({ data, update }: Ctx) {
  return (
    <div>
      <PageTitle title="Career Research Worksheet" page="p. 40" />
      <p className="measure">{RESEARCH_INTRO}</p>
      <p className="measure mt-3 text-sm text-ink-muted">
        Salary and wage information is yours to fill in — we don't put numbers here that we can't verify.
      </p>
      <div className="mt-6">
        <RowList
          columns={RESEARCH_COLUMNS.map((c) => ({ id: c.id, label: c.label }))}
          rows={data.research}
          empty={Object.fromEntries(RESEARCH_COLUMNS.map((c) => [c.id, ""]))}
          addLabel="Add a row"
          onChange={(v) => update({ research: v })}
        />
      </div>
    </div>
  );
}

/* --------------------------- routing card ----------------------------- */

export function RoutingCard({ title, what, to, label }: { title: string; what: string; to: string; label: string }) {
  return (
    <div className="border border-border bg-card p-6">
      <h3 className="t-h3">{title}</h3>
      <p className="measure mt-2 text-ink-muted">{what}</p>
      <Link to={to} className="mt-5 inline-flex bg-cta">
        {label}
      </Link>
    </div>
  );
}
