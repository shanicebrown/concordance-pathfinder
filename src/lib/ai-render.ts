/** Plain-text versions of the structured AI answers, for saving and downloads. */
import type { CareerMatch, CareerPlan, ResumeDraft } from "./ai-schemas";

export function careerMatchToText(m: CareerMatch): string {
  const fields = m.topFields
    .map(
      (f) =>
        `## ${f.field}\n${f.whyItFits}\n\nStart here: ${f.suggestedStartingRole}\nTraining: ${f.certificationsFromCurriculum.join(", ") || "none listed"}\nHow long it usually takes: ${f.typicalTrainingDuration}${f.raisedDespiteZeroScore ? `\nWhy we raised this anyway: ${f.raisedDespiteZeroScore}` : ""}`,
    )
    .join("\n\n");
  const consider = m.thingsToConsider.map((t) => `- ${t}`).join("\n");
  return `# Your career matches\n\n${fields}\n\n## Things to consider\n${consider}`;
}

export function resumeDraftToText(d: ResumeDraft, name = ""): string {
  const exp = d.experience
    .map(
      (e) =>
        `### ${e.title}${e.employer ? ` — ${e.employer}` : ""}${e.dates ? ` (${e.dates})` : ""}\n${e.bullets.map((b) => `- ${b}`).join("\n")}`,
    )
    .join("\n\n");
  const edu = d.education.map((e) => `- ${e.school}${e.credential ? ` — ${e.credential}` : ""}${e.dates ? ` (${e.dates})` : ""}`).join("\n");
  return [
    name ? `# ${name}` : "",
    "## Summary",
    d.summary,
    "## Skills",
    d.coreSkills.map((s) => `- ${s}`).join("\n"),
    "## Experience",
    exp,
    "## Education",
    edu,
    d.certifications.length ? `## Certifications\n${d.certifications.map((c) => `- ${c}`).join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function careerPlanToText(p: CareerPlan): string {
  return `# My Career Plan

Career field: ${p.careerField}

## The job I can start now
${p.rightNowJob.role}
Training: ${p.rightNowJob.certificationsFromCurriculum.join(", ") || "none listed"} (${p.rightNowJob.trainingDuration})
Why this first: ${p.rightNowJob.whyThisFirst}

## Where I'm heading
${p.longerTermGoal.role}
Training: ${p.longerTermGoal.certificationsFromCurriculum.join(", ") || "none listed"} (${p.longerTermGoal.trainingDuration})
Why this next: ${p.longerTermGoal.whyThisNext}

## What I already have
${p.whatIHave.map((x) => `- ${x}`).join("\n")}

## Where I may need more education, experience, skills or qualifications
${p.suggestedGaps.map((g) => `- ${g.item} — ${g.why}`).join("\n")}

## First steps
${p.firstSteps.map((s) => `- ${s}`).join("\n")}

## Ask my coach
${p.askYourCoach.map((s) => `- ${s}`).join("\n")}`;
}
