import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { mkdir, writeFile } from "node:fs/promises";
const pdf = await PDFDocument.create();
pdf.setTitle("OfCourse - dos planillas por A4");
pdf.setAuthor("OfCourse");
pdf.setSubject("Planilla de jugador, tres rondas, blanco y negro");
// Stable metadata keeps unchanged PDFs from generating spurious app updates.
pdf.setCreationDate(new Date("2026-12-25T00:00:00Z"));
pdf.setModificationDate(new Date("2026-12-25T00:00:00Z"));
const page = pdf.addPage([595.276, 841.89]);
const regular = await pdf.embedFont(StandardFonts.Helvetica);
const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
const title = await pdf.embedFont(StandardFonts.TimesRomanBoldItalic);
function text(value, x, y, size = 9, font = regular) {
  page.drawText(value, { x, y, size, font, color: rgb(0, 0, 0) });
}
function line(x1, y1, x2, y2, width = 0.5) {
  page.drawLine({
    start: { x: x1, y: y1 },
    end: { x: x2, y: y2 },
    thickness: width,
    color: rgb(0.32, 0.32, 0.32),
  });
}
for (let half = 0; half < 2; half++) {
  const top = 841.89 - half * 420.945;
  text("OfCourse", 29, top - 39, 25, title);
  text("Coincidir suma.", 180, top - 36, 10, bold);
  text("Nombre:", 29, top - 69, 10, bold);
  line(76, top - 72, 356, top - 72);
  text("Fecha:", 400, top - 69, 9);
  line(431, top - 72, 565, top - 72);
  for (let round = 0; round < 3; round++) {
    const x = 29 + round * 184;
    text("RONDA " + (round + 1), x, top - 103, 11, bold);
    text("Tarjeta:", x, top - 123, 8);
    line(x + 29, top - 126, x + 164, top - 126);
    text("PALABRA", x + 12, top - 148, 7, bold);
    text("PTS.", x + 143, top - 148, 7, bold);
    for (let row = 0; row < 6; row++) {
      const y = top - 174 - row * 25;
      text(String(row + 1) + ".", x, y + 3, 8);
      line(x + 12, y, x + 164, y);
      line(x + 137, y, x + 137, y + 20, 0.35);
    }
    text("SUBTOTAL", x, top - 327, 8, bold);
    line(x + 65, top - 330, x + 164, top - 330);
  }
  text("TOTAL DE LA PARTIDA:", 344, top - 363, 10, bold);
  line(473, top - 367, 565, top - 367, 0.8);
  text(
    "1 punto por cada OTRA persona que escribió la misma palabra. Si nadie coincidió, 0.",
    29,
    top - 393,
    8,
  );
}
page.drawLine({
  start: { x: 15, y: 420.945 },
  end: { x: 580, y: 420.945 },
  thickness: 0.5,
  dashArray: [4, 4],
  color: rgb(0.4, 0.4, 0.4),
});
await mkdir("public", { recursive: true });
await writeFile("public/planilla-ofcourse-a4.pdf", await pdf.save());
console.log("PDF A4: dos planillas, blanco y negro.");
