// Checks that the two versions of each e-book, the web page and the PDF, are still the ones that were compared (data/ebook-versions.json).
//  - the PDF on the site is the file that was compared, is a whole PDF, and both language pages link to it
//  - the chapters on the Chinese and English pages have not changed since; buttons and links around them do not count
//  - the key figures of the book are on both pages
// Changed one version on purpose? Bring the other one in line, compare them, then record it: node scripts/check-ebooks.mjs --accept <slug>
// Run: node scripts/check-ebooks.mjs (needs jsdom)
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { JSDOM } from 'jsdom';

const root = path.resolve(new URL('..', import.meta.url).pathname), file = path.join(root, 'data/ebook-versions.json');
const D = JSON.parse(fs.readFileSync(file, 'utf8')), errors = [];
const i = process.argv.indexOf('--accept'), accept = i > 0 ? process.argv[i + 1] : null;
if (i > 0 && !D.books.some(b => b.slug === accept)) { console.log(`--accept needs one of: ${D.books.map(b => b.slug).join(', ')}`); process.exit(1); }
const sha = x => crypto.createHash('sha256').update(x).digest('hex');

for (const b of accept ? D.books.filter(b => b.slug === accept) : D.books) {
  const err = t => errors.push(`${b.slug}: ${t}`), pdf = `ebook/files/${b.slug}.pdf`, now = {};
  const buf = fs.existsSync(path.join(root, pdf)) ? fs.readFileSync(path.join(root, pdf)) : null;
  if (!buf) err(`${pdf} is missing`);
  else {
    if (buf.subarray(0, 5).toString() !== '%PDF-' || !buf.subarray(-1024).includes('%%EOF')) err(`${pdf} is not a complete PDF`);
    now.pdf_sha256 = sha(buf);
  }
  for (const [lang, pre] of [['zh', ''], ['en', 'en/']]) {
    const f = `${pre}ebook/${b.slug}.html`, doc = new JSDOM(fs.readFileSync(path.join(root, f), 'utf8')).window.document;
    const text = [...doc.querySelectorAll('article.book section.ch')].map(s => s.textContent.replace(/\s+/g, ' ').trim()).join('\n');
    if (!text) err(`${f}: no chapters found`);
    now[`web_${lang}_sha256`] = sha(text);
    for (const k of b.key_figures) { const v = typeof k === 'string' ? k : k[lang]; if (!text.includes(v)) err(`${f}: key figure "${v}" is gone`); }
    if (!doc.querySelector(`a[data-eb-pdf][href="/${pdf}"]`)) err(`${f}: no download link to /${pdf}`);
  }
  if (b.slug === accept) Object.assign(b, now, { compared_at: new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10) });
  else for (const [k, v] of Object.entries(now)) if (b[k] !== v) err(`${{ pdf_sha256: 'the PDF', web_zh_sha256: 'the Chinese page', web_en_sha256: 'the English page' }[k]} changed since the versions were compared on ${b.compared_at}: compare the web page, its English version and the PDF, then run node scripts/check-ebooks.mjs --accept ${b.slug}`);
}
errors.forEach(e => console.log('ERROR    ' + e));
if (accept && !errors.length) { fs.writeFileSync(file, JSON.stringify(D, null, 1) + '\n'); console.log('recorded ' + accept); }
if (!accept) console.log(`${D.books.length} e-books, web page and PDF: ${errors.length ? errors.length + ' problems' : 'no problems'}`);
process.exit(errors.length ? 1 : 0);
