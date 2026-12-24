import * as pdfjsLib from "pdfjs-dist";

// Served verbatim from public/ — never hashed, never 404s after rebuild
// Resolve worker URL relative to the document base — works for both
// http://localhost (dev) and file:// (Electron packaged)
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

function clean(t) {
  return t
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanLines(t) {
  return t
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
    .split("\n")
    .map(l => l.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

function itemsToText(items) {
  let out = "", lastY = null;
  for (const it of items) {
    const y = it.transform ? it.transform[5] : 0;
    if (lastY !== null && Math.abs(y - lastY) > 2) out += "\n";
    else if (out && !out.endsWith("\n")) out += " ";
    out += it.str;
    lastY = y;
  }
  return out;
}

export async function parsePDF(file, onProgress) {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = cleanLines(itemsToText(content.items));
    if (text.length < 30) pages.push({ page: i, text, file: file.name, imageOnly: true });
    else pages.push({ page: i, text, file: file.name });
    onProgress && onProgress(i, pdf.numPages);
    if (i % 5 === 0) await new Promise(r => setTimeout(r, 0));
  }
  return pages;
}

export async function parsePPTX(file, onProgress) {
  const AdmZipMod = await import("adm-zip");
  const AdmZip = AdmZipMod.default || AdmZipMod;
  const buf = await file.arrayBuffer();
  const zip = new AdmZip(Buffer.from(buf));
  const entries = zip
    .getEntries()
    .filter(e => /^ppt\/(slides|notesSlides)\/[a-zA-Z]+(\d+)\.xml$/.test(e.entryName));
  const pages = [];
  let n = 0;
  for (const entry of entries) {
    n++;
    const xml = entry.getData().toString("utf8");
    const texts = [];
    const re = /<a:t[^>]*>([^<]*)<\/a:t>/g;
    let m;
    while ((m = re.exec(xml)) !== null) texts.push(m[1]);
    pages.push({ page: n, text: clean(texts.join(" ")), file: file.name });
    onProgress && onProgress(n, entries.length);
  }
  return pages;
}

export async function parseFile(file, year, onProgress) {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) return parsePDF(file, onProgress);
  if (name.endsWith(".pptx") || name.endsWith(".ppt")) return parsePPTX(file, onProgress);
  throw new Error("Unsupported file type: " + file.name);
}
