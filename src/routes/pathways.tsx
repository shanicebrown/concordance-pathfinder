import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronRight, DollarSign, GraduationCap, Clock } from "lucide-react";

export const Route = createFileRoute("/pathways")({
  head: () => ({ meta: [{ title: "Career Pathways — Concordance" }] }),
  component: Page,
});

type Step = { title: string; salary: string; skills: string[]; training: string; time: string; next: string };
type Pathway = { name: string; tagline: string; steps: Step[] };

const PATHWAYS: Pathway[] = [
  {
    name: "Warehouse / Logistics",
    tagline: "Fast entry, clear growth, strong second-chance hiring.",
    steps: [
      { title: "Warehouse Worker", salary: "$16–$20/hr", skills: ["Pallet jack", "Receiving", "Safety"], training: "On-the-job + forklift cert", time: "0–6 months", next: "Forklift / Lead training" },
      { title: "Lead / Team Lead", salary: "$20–$25/hr", skills: ["Scheduling", "Coaching", "Process"], training: "Forklift, leadership intro", time: "1–2 years", next: "Supervisor opportunities" },
      { title: "Warehouse Supervisor", salary: "$50k–$65k", skills: ["KPIs", "People mgmt", "WMS"], training: "OSHA 30, Lean basics", time: "2–4 years", next: "Operations Manager track" },
      { title: "Operations Manager", salary: "$70k–$100k+", skills: ["P&L", "Continuous improvement"], training: "Six Sigma, supervisor courses", time: "4–7 years", next: "Director / Regional roles" },
    ],
  },
  {
    name: "Construction",
    tagline: "Union pathways & registered apprenticeships available.",
    steps: [
      { title: "Construction Laborer", salary: "$17–$24/hr", skills: ["Hand tools", "Safety", "Reliability"], training: "OSHA 10", time: "0–6 months", next: "Apprenticeship application" },
      { title: "Apprentice (Carpenter, Electrician, etc.)", salary: "$22–$35/hr", skills: ["Trade fundamentals"], training: "Registered apprenticeship", time: "3–5 years", next: "Journeyman exam" },
      { title: "Journeyman", salary: "$30–$50/hr", skills: ["Full trade skills"], training: "Continuing ed, licenses", time: "5–7 years", next: "Foreman roles" },
      { title: "Foreman", salary: "$70k–$110k", skills: ["Crew leadership", "Blueprints"], training: "OSHA 30, leadership", time: "7–10 years", next: "Project Manager / Superintendent" },
      { title: "Project Manager", salary: "$90k–$140k+", skills: ["Scheduling", "Budgets"], training: "PMI / OSHA 30", time: "10+ years", next: "Director / Owner" },
    ],
  },
  {
    name: "CDL / Transportation",
    tagline: "High-demand. Solid pay. Strong reentry pipeline.",
    steps: [
      { title: "CDL Driver", salary: "$50k–$80k", skills: ["Defensive driving", "Logs"], training: "CDL-A or B, ELDT", time: "0–1 year", next: "Endorsements / specialty freight" },
      { title: "Trainer / Mentor Driver", salary: "$70k–$95k", skills: ["Coaching", "Compliance"], training: "Trainer cert", time: "2–3 years", next: "Fleet roles" },
      { title: "Fleet Manager / Dispatcher", salary: "$60k–$90k", skills: ["Routing", "TMS"], training: "Dispatcher cert", time: "3–5 years", next: "Operations leadership" },
      { title: "Owner Operator / Business Owner", salary: "$100k–$200k+", skills: ["Accounting", "Sales"], training: "Small business / DOT compliance", time: "5+ years", next: "Grow fleet" },
    ],
  },
];

function Page() {
  const [active, setActive] = useState(0);
  const p = PATHWAYS[active];
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Career Pathways</h1>
      <p className="text-muted-foreground mt-2">Pick a pathway and see how each step unlocks the next — with pay, skills, training, and time to advance.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {PATHWAYS.map((pw, i) => (
          <button key={pw.name} onClick={() => setActive(i)} className={`rounded-md px-4 py-2 text-sm border ${i === active ? "bg-primary text-primary-foreground border-primary" : "border-border hover:bg-accent"}`}>
            {pw.name}
          </button>
        ))}
      </div>

      <div className="mt-4 mb-6">
        <div className="text-xl font-semibold">{p.name}</div>
        <div className="text-sm text-muted-foreground">{p.tagline}</div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {p.steps.map((s, i) => (
          <div key={s.title} className="bg-card border border-border rounded-xl p-5 relative">
            <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-primary text-primary-foreground grid place-items-center text-sm font-bold">{i + 1}</div>
            <div className="font-semibold text-lg">{s.title}</div>
            <div className="mt-2 flex flex-wrap gap-3 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1"><DollarSign className="w-4 h-4" />{s.salary}</span>
              <span className="inline-flex items-center gap-1"><GraduationCap className="w-4 h-4" />{s.training}</span>
              <span className="inline-flex items-center gap-1"><Clock className="w-4 h-4" />{s.time}</span>
            </div>
            <div className="mt-3 text-sm">
              <div className="text-xs uppercase text-muted-foreground">Key skills</div>
              <div className="flex flex-wrap gap-1 mt-1">{s.skills.map((sk) => <span key={sk} className="text-xs bg-muted px-2 py-0.5 rounded">{sk}</span>)}</div>
            </div>
            <div className="mt-3 text-sm text-primary inline-flex items-center gap-1"><ChevronRight className="w-4 h-4" />{s.next}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
