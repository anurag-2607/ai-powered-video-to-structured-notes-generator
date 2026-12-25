import PDFDocument from "pdfkit";

export function streamNotesPdf(notes, res) {
  const safeName = (notes.title || "study-notes")
    .replace(/[^a-z0-9-_ ]/gi, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60) || "study-notes";

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${safeName}.pdf"`);

  const doc = new PDFDocument({ size: "A4", margins: { top: 52, bottom: 52, left: 52, right: 52 } });
  doc.on("error", error => {
    console.error("PDF generation error:", error);
    if (!res.headersSent) res.status(500).end();
    else res.end();
  });
  doc.pipe(res);

  doc.font("Helvetica-Bold").fontSize(22).text(notes.title || "Study Notes", { align: "center" });
  doc.moveDown(0.7);
  doc.font("Helvetica-Bold").fontSize(15).text("Summary");
  doc.moveDown(0.3);
  doc.font("Helvetica").fontSize(10.5).text(notes.summary || "");
  doc.moveDown();

  for (const section of notes.sections || []) {
    doc.font("Helvetica-Bold").fontSize(14).text(section.heading || "Section");
    doc.moveDown(0.25);
    doc.font("Helvetica").fontSize(10.5).text(section.content || "");
    if (section.keyPoints?.length) {
      doc.moveDown(0.3);
      doc.font("Helvetica-Bold").fontSize(10.5).text("Key points");
      for (const point of section.keyPoints) {
        doc.font("Helvetica").fontSize(10).text(`• ${point}`, { indent: 12 });
      }
    }
    doc.moveDown(0.7);
  }

  if (notes.importantTerms?.length) {
    doc.font("Helvetica-Bold").fontSize(14).text("Important terms");
    doc.moveDown(0.3);
    for (const item of notes.importantTerms) {
      doc.font("Helvetica-Bold").fontSize(10.5).text(item.term);
      doc.font("Helvetica").fontSize(10).text(item.definition);
      doc.moveDown(0.4);
    }
  }

  doc.moveDown(0.4);
  doc.font("Helvetica-Bold").fontSize(14).text("Conclusion");
  doc.moveDown(0.25);
  doc.font("Helvetica").fontSize(10.5).text(notes.conclusion || "");
  doc.end();
}
