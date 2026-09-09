import jsPDF from "jspdf";

/** Strips the data-URI wrapper jsPDF puts in front of the base64 payload. */
export function pdfToBase64(doc: jsPDF): string {
  const uri = doc.output("datauristring");
  return uri.slice(uri.indexOf("base64,") + 7);
}

/** The exact document the download button produces, as base64 — used for email. */
export function textPdfBase64(title: string, content: string): string {
  return pdfToBase64(buildTextPdf(title, content));
}

export function downloadTextAsPdf(filename: string, title: string, content: string) {
  buildTextPdf(title, content).save(filename);
}

function buildTextPdf(title: string, content: string): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const margin = 54;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(title, margin, y);
  y += 24;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);

  const lines = content.split("\n");
  for (const raw of lines) {
    const line = raw.replace(/\*\*(.+?)\*\*/g, "$1").replace(/^#+\s*/, "");
    const isHeading = /^#+\s/.test(raw) || /^\*\*.+\*\*$/.test(raw.trim());
    if (isHeading) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
    } else {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
    }
    const wrapped = doc.splitTextToSize(line || " ", maxWidth);
    for (const w of wrapped) {
      if (y > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(w, margin, y);
      y += isHeading ? 18 : 15;
    }
  }
  doc.save(filename);
}

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadDocx(filename: string, title: string, content: string) {
  // Word can open HTML files saved as .doc
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title>
<style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.4;color:#222;}
h1{font-size:18pt;color:#2D7A55;margin:0 0 8pt;}
h2{font-size:14pt;color:#2D7A55;margin:12pt 0 4pt;border-bottom:1px solid #8BBF9A;padding-bottom:2pt;}
h3{font-size:12pt;margin:8pt 0 2pt;}
ul{margin:4pt 0 8pt 18pt;}
p{margin:4pt 0;}
</style></head><body>${markdownToHtml(content)}</body></html>`;
  const blob = new Blob([html], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function markdownToHtml(md: string): string {
  const lines = md.split("\n");
  let html = "";
  let inList = false;
  for (let line of lines) {
    line = line.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    line = line.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    line = line.replace(/\*(.+?)\*/g, "<em>$1</em>");
    if (/^###\s/.test(line)) {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<h3>${line.replace(/^###\s*/, "")}</h3>`;
    } else if (/^##\s/.test(line)) {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<h2>${line.replace(/^##\s*/, "")}</h2>`;
    } else if (/^#\s/.test(line)) {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<h1>${line.replace(/^#\s*/, "")}</h1>`;
    } else if (/^[-*]\s/.test(line)) {
      if (!inList) { html += "<ul>"; inList = true; }
      html += `<li>${line.replace(/^[-*]\s*/, "")}</li>`;
    } else if (line.trim() === "") {
      if (inList) { html += "</ul>"; inList = false; }
      html += "";
    } else {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<p>${line}</p>`;
    }
  }
  if (inList) html += "</ul>";
  return html;
}
