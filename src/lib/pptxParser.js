import JSZip from 'jszip';
import { parsePDF } from './pdfParser.js';

export async function parsePPTX(file, onProgress) {
  console.log(`[PPTX] Parsing: ${file.name} (${file.size} bytes)`);
  
  const zip = await JSZip.loadAsync(file);
  console.log(`[PPTX] Archive has ${Object.keys(zip.files).length} files`);
  
  // Collect all slide XML files
  const slideNames = Object.keys(zip.files)
    .filter(name => /^ppt\/slides\/slide\d+\.xml$/.test(name))
    .sort((a, b) => {
      // Extract slide number and sort numerically
      const matchA = a.match(/slide(\d+)\.xml/);
      const matchB = b.match(/slide(\d+)\.xml/);
      const numA = matchA ? parseInt(matchA[1], 10) : 0;
      const numB = matchB ? parseInt(matchB[1], 10) : 0;
      return numA - numB;
    });

  console.log(`[PPTX] Found ${slideNames.length} slide(s):`, slideNames);

  if (slideNames.length === 0) {
    console.warn('[PPTX] No slides found. Checked paths for ppt/slides/slideN.xml');
    return [];
  }

  const slides = [];
  for (let i = 0; i < slideNames.length; i++) {
    const xml = await zip.files[slideNames[i]].async('string');
    const texts = [...xml.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map(m => m[1]);
    const slideNum = parseInt(slideNames[i].match(/slide(\d+)\.xml/)[1], 10);
    
    slides.push({ 
      page: slideNum,  // Use the actual slide number, not array index
      text: texts.join(' ').replace(/\s+/g, ' ').trim() 
    });
    
    console.log(`[PPTX] Slide ${slideNum}: extracted ${texts.length} text runs`);
    onProgress?.(i + 1, slideNames.length);
    if (i % 10 === 0) await new Promise(r => setTimeout(r, 0));
  }
  return slides;
}

export async function parseFile(file, year, onProgress) {
  const fileName = file.name.toLowerCase();
  console.log(`[ParseFile] Routing "${file.name}" (${fileName.endsWith('.pptx') ? 'PPTX' : fileName.endsWith('.pdf') ? 'PDF' : 'UNKNOWN'})`);
  
  if (fileName.endsWith('.pptx')) {
    const pages = await parsePPTX(file, onProgress);
    console.log(`[ParseFile] PPTX returned ${pages.length} slide(s) for ${year}`);
    return pages.map(p => ({ ...p, year }));
  } 
  
  if (fileName.endsWith('.pdf')) {
    const pages = await parsePDF(file, onProgress);
    console.log(`[ParseFile] PDF returned ${pages.length} page(s) for ${year}`);
    return pages.map(p => ({ ...p, year }));
  }

  // Fallback: try PDF
  console.warn(`[ParseFile] Unknown extension "${fileName}", attempting PDF`);
  const pages = await parsePDF(file, onProgress);
  return pages.map(p => ({ ...p, year }));
}
