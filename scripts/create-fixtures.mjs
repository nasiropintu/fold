import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';

const output = new URL('../qa/fixtures/', import.meta.url);
await mkdir(output, { recursive: true });

async function save(name, document) {
  await writeFile(new URL(name, output), await document.save());
}

const basic = await PDFDocument.create();
const font = await basic.embedFont(StandardFonts.Helvetica);
for (let pageNumber = 1; pageNumber <= 3; pageNumber += 1) {
  const page = basic.addPage([612, 792]);
  page.drawText(`Fold QA basic fixture — page ${pageNumber}`, { x: 48, y: 720, size: 18, font, color: rgb(0.1, 0.25, 0.2) });
  page.drawText('Text and vector content for merge, split, organize, and preview checks.', { x: 48, y: 680, size: 11, font });
}
await save('basic-3-pages.pdf', basic);

const quality = await PDFDocument.create();
const qualityPage = quality.addPage([612, 792]);
const qualityFont = await quality.embedFont(StandardFonts.Helvetica);
qualityPage.drawText('PDF-to-image quality check', { x: 48, y: 738, size: 22, font: qualityFont, color: rgb(0.08, 0.14, 0.2) });
qualityPage.drawText('Fine text: 6 pt  ·  8 pt  ·  10 pt  ·  12 pt', { x: 48, y: 700, size: 10, font: qualityFont });
for (const [label, size, y] of [['6 pt sample', 6, 672], ['8 pt sample', 8, 648], ['10 pt sample', 10, 620], ['12 pt sample', 12, 588]]) {
  qualityPage.drawText(label, { x: 48, y, size, font: qualityFont, color: rgb(0.05, 0.05, 0.05) });
}
qualityPage.drawText('Horizontal vector lines — compare the 0.25 pt line at each output resolution.', { x: 48, y: 545, size: 9, font: qualityFont });
for (const [index, thickness] of [0.25, 0.5, 1, 2].entries()) {
  const y = 515 - index * 26;
  qualityPage.drawLine({ start: { x: 48, y }, end: { x: 564, y }, thickness, color: rgb(0.05, 0.05, 0.05) });
  qualityPage.drawText(`${thickness} pt`, { x: 48, y: y - 16, size: 7, font: qualityFont });
}
qualityPage.drawText('Vertical rules', { x: 48, y: 372, size: 9, font: qualityFont });
for (const [index, thickness] of [0.25, 0.5, 1, 2].entries()) {
  const x = 80 + index * 56;
  qualityPage.drawLine({ start: { x, y: 230 }, end: { x, y: 350 }, thickness, color: rgb(0.05, 0.05, 0.05) });
  qualityPage.drawText(`${thickness} pt`, { x: x - 12, y: 208, size: 7, font: qualityFont });
}
qualityPage.drawRectangle({ x: 300, y: 230, width: 160, height: 120, borderWidth: 0.5, borderColor: rgb(0.05, 0.05, 0.05), color: rgb(0.92, 0.95, 0.98) });
qualityPage.drawText('Edges and fill', { x: 324, y: 284, size: 12, font: qualityFont, color: rgb(0.08, 0.14, 0.2) });
qualityPage.drawText('Keep this fixture unchanged when comparing exports.', { x: 48, y: 120, size: 8, font: qualityFont });
await save('pdf-image-quality.pdf', quality);

const rotated = await PDFDocument.create();
const rotatedPage = rotated.addPage([612, 792]);
rotatedPage.setRotation(degrees(90));
rotatedPage.drawText('Rotated page fixture — 90 degrees', { x: 48, y: 720, size: 18, font: await rotated.embedFont(StandardFonts.Helvetica) });
await save('rotated-page.pdf', rotated);

const imageHeavy = await PDFDocument.create();
// Reuse a deterministic raster scan across pages to exercise image-heavy rendering and export.
const scanBytes = new Uint8Array(await readFile(new URL('scanned-document.png', output)));
const scan = await imageHeavy.embedPng(scanBytes);
for (let i = 0; i < 5; i += 1) {
  const page = imageHeavy.addPage([612, 792]);
  page.drawImage(scan, { x: 0, y: 0, width: 612, height: 792 });
}
await save('image-heavy-5-pages.pdf', imageHeavy);

const scanned = await PDFDocument.create();
const scannedPage = scanned.addPage([612, 792]);
const scannedImage = await scanned.embedPng(scanBytes);
scannedPage.drawImage(scannedImage, { x: 0, y: 0, width: 612, height: 792 });
await save('scanned-page.pdf', scanned);

const form = await PDFDocument.create();
const formPage = form.addPage([612, 792]);
formPage.drawText('Form and annotation fixture', { x: 48, y: 740, size: 18, font: await form.embedFont(StandardFonts.Helvetica) });
const fields = form.getForm();
const text = fields.createTextField('qa.name');
text.setText('Sample value');
text.addToPage(formPage, { x: 48, y: 650, width: 250, height: 28 });
const check = fields.createCheckBox('qa.confirmed');
check.addToPage(formPage, { x: 48, y: 600, width: 18, height: 18 });
await save('form-fields.pdf', form);

const nearLimit = await PDFDocument.create();
const nearLimitFont = await nearLimit.embedFont(StandardFonts.Helvetica);
for (let i = 1; i <= 201; i += 1) {
  const page = nearLimit.addPage([612, 792]);
  page.drawText(`Page ${i} — over the 200-page app limit`, { x: 48, y: 720, size: 12, font: nearLimitFont });
}
await save('over-page-limit-201-pages.pdf', nearLimit);

await writeFile(new URL('malformed.pdf', output), '%PDF-1.7\nThis is intentionally not a valid PDF.\n');
console.log(`Created QA fixtures at ${output.pathname}`);
