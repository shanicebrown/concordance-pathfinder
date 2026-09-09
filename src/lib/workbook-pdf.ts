import jsPDF from "jspdf";
import { pdfToBase64 } from "@/lib/pdf";
import {
  BUILDING_BLOCKS,
  EDU_PROMPT,
  EXP_PROMPT,
  GOALS_PROMPT,
  ISV_PROMPT,
  Q_COACH_QUESTIONS,
  Q_P12,
  Q_P13,
  Q_P20_SUPPORT,
  Q_P21,
  RANK_PROMPT,
  RELATED_Q_FUTURE,
  RELATED_Q_INVEST,
  RELATED_Q_PATHWAY,
  RESEARCH_COLUMNS,
  RESEARCH_INTRO,
  SORT_PROMPT,
  RELATED_FIELD_IDS,
} from "@/data/curriculum";
import type { WorkbookProgress } from "@/lib/workbookStore";
import { EMPTY } from "@/lib/workbookStore";

type Node = { kind: "section"; text: string } | { kind: "q"; text: string; answer: string } | { kind: "note"; text: string };

function lines(v: string[]) {
  return v.filter((s) => s.trim()).join("\n");
}

/** Every question in workbook order, with this participant's answers. */
export function buildOutline(d: WorkbookProgress): Node[] {
  const t = (id: string) => (d.text[id] || "").trim();
  const out: Node[] = [];

  out.push({ kind: "section", text: "02 · A Job or a Career? — Your Turn (p. 12)" });
  Q_P12.forEach((q) => out.push({ kind: "q", text: q.label, answer: t(q.id) }));

  out.push({ kind: "section", text: "02 · Needs and Priorities (p. 13)" });
  Q_P13.forEach((q) => out.push({ kind: "q", text: q.label, answer: t(q.id) }));
  out.push({ kind: "q", text: Q_COACH_QUESTIONS.label, answer: t(Q_COACH_QUESTIONS.id) });

  out.push({ kind: "section", text: "03 · Building Blocks — In My Own Words (p. 18)" });
  BUILDING_BLOCKS.forEach((b) => out.push({ kind: "q", text: b.name, answer: (d.ownWords[b.id] || "").trim() }));

  out.push({ kind: "section", text: "03 · Ranking and Goals (p. 19)" });
  out.push({
    kind: "q",
    text: RANK_PROMPT,
    answer: d.ranking.length ? d.ranking.map((id, i) => `${i + 1}. ${BUILDING_BLOCKS.find((b) => b.id === id)?.name ?? id}`).join("\n") : "",
  });
  out.push({ kind: "q", text: "SHORT-TERM GOALS — Next 6 months. " + GOALS_PROMPT, answer: t("p19_short_goals") });
  out.push({ kind: "q", text: "LONG-TERM GOALS — 1-2 years. " + GOALS_PROMPT, answer: t("p19_long_goals") });

  out.push({ kind: "section", text: "03 · Interests, Strengths, Values (p. 20)" });
  out.push({ kind: "q", text: Q_P20_SUPPORT.label, answer: t(Q_P20_SUPPORT.id) });
  out.push({ kind: "q", text: ISV_PROMPT, answer: lines([
    d.isv.interests.length ? "INTERESTS: " + d.isv.interests.join("; ") : "",
    d.isv.strengths.length ? "STRENGTHS: " + d.isv.strengths.join("; ") : "",
    d.isv.values.length ? "VALUES: " + d.isv.values.join("; ") : "",
  ]) });

  out.push({ kind: "section", text: "03 · Growth Mindset and Work Ethic (p. 21)" });
  Q_P21.forEach((q) => out.push({ kind: "q", text: q.label, answer: t(q.id) }));

  out.push({ kind: "section", text: "03 · Education and Experience (p. 22)" });
  out.push({
    kind: "q",
    text: EDU_PROMPT,
    answer: lines(d.education.map((r) => [r.school, r.received, r.dates].filter(Boolean).join(" — "))),
  });
  out.push({ kind: "q", text: EXP_PROMPT, answer: lines(d.experience.map((r) => r.what)) });
  out.push({
    kind: "q",
    text: SORT_PROMPT,
    answer: lines([d.sort.enjoyable.length ? "ENJOYABLE: " + d.sort.enjoyable.join("; ") : "", d.sort.didNot.length ? "DID NOT ENJOY: " + d.sort.didNot.join("; ") : ""]),
  });

  out.push({ kind: "section", text: "04 · Related Questions (p. 27)" });
  out.push({ kind: "q", text: RELATED_Q_INVEST, answer: t(RELATED_FIELD_IDS.invest) });
  out.push({ kind: "q", text: RELATED_Q_FUTURE, answer: t(RELATED_FIELD_IDS.future) });
  out.push({ kind: "q", text: RELATED_Q_PATHWAY, answer: t(RELATED_FIELD_IDS.pathway) });

  out.push({ kind: "section", text: "06 · Career Research Worksheet (p. 40)" });
  out.push({ kind: "note", text: RESEARCH_INTRO });
  const rows = d.research.length ? d.research : [{}];
  rows.forEach((row, i) => {
    out.push({ kind: "q", text: `Row ${i + 1}`, answer: lines(RESEARCH_COLUMNS.map((c) => (row[c.id] ? `${c.label}: ${row[c.id]}` : ""))) });
  });

  return out;
}

function render(doc: jsPDF, title: string, nodes: Node[], blank: boolean) {
  const margin = 54;
  const pw = doc.internal.pageSize.getWidth();
  const ph = doc.internal.pageSize.getHeight();
  const w = pw - margin * 2;
  let y = margin;

  const room = (h: number) => {
    if (y + h > ph - margin) {
      doc.addPage();
      y = margin;
    }
  };

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(title, margin, y);
  y += 22;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Concordance Career Exploration Workbook", margin, y);
  y += 26;

  for (const n of nodes) {
    if (n.kind === "section") {
      room(130);
      y += 10;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.text(n.text, margin, y);
      y += 8;
      doc.setDrawColor(150);
      doc.line(margin, y, pw - margin, y);
      y += 16;
      continue;
    }
    if (n.kind === "note") {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(10);
      const wrapped = doc.splitTextToSize(n.text, w);
      room(wrapped.length * 13 + 8);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 13 + 8;
      continue;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    const q = doc.splitTextToSize(n.text, w);
    room(q.length * 14 + 60);
    doc.text(q, margin, y);
    y += q.length * 14 + 6;

    doc.setFont("helvetica", "normal");
    if (!blank && n.answer) {
      const a = doc.splitTextToSize(n.answer, w);
      for (const ln of a) {
        room(15);
        doc.text(ln, margin, y);
        y += 15;
      }
      y += 12;
    } else {
      // Writing room: ruled lines for handwriting.
      doc.setDrawColor(200);
      for (let i = 0; i < 3; i++) {
        room(22);
        doc.line(margin, y + 6, pw - margin, y + 6);
        y += 22;
      }
      y += 8;
    }
  }
}

function workbookDoc(d: WorkbookProgress) {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  render(doc, "My Career Exploration Workbook", buildOutline(d), false);
  return doc;
}

export function downloadWorkbookPdf(d: WorkbookProgress) {
  workbookDoc(d).save("career-exploration-workbook.pdf");
}

/** The same filled-in workbook, as base64 — used by "Email this to me". */
export function workbookPdfBase64(d: WorkbookProgress): string {
  return pdfToBase64(workbookDoc(d));
}

export function downloadBlankWorkbookPdf() {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  render(doc, "Career Exploration Workbook", buildOutline(EMPTY), true);
  doc.save("career-exploration-workbook-blank.pdf");
}
