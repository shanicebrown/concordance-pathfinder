import { createFileRoute } from "@tanstack/react-router";
import { CoachConversationPrep } from "@/components/CoachConversationPrep";
import { KioskBanner } from "@/components/KioskBanner";
import { StepFooter } from "@/components/StepFooter";

export const Route = createFileRoute("/prep")({
  head: () => ({
    meta: [
      { title: "1:1 Prep — Concordance Career Navigator" },
      {
        name: "description",
        content: "Write down the career you're exploring, what you already have, and the questions you want to ask your career coach.",
      },
      { property: "og:title", content: "1:1 Prep — Concordance" },
      { property: "og:description", content: "Walk into your one-on-one knowing exactly what you want to ask." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="t-label text-primary">Week 1 — Career Exploration</div>
      <h1 className="t-h1 mt-2">Prepare for your 1:1</h1>
      <div className="mt-6">
        <KioskBanner />
      </div>
      <CoachConversationPrep />
      <StepFooter step={4} done={false} />
    </div>
  );
}
