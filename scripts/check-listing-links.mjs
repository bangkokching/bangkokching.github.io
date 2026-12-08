// Checks every "Link Pic" photo link in the listings sheet (sale + rent tabs)
// and writes data/listing-links.json with the links that no longer open.
// The site hides those "看照片" buttons and offers "LINE 索取照片" instead.
import { writeFile } from 'node:fs/promises';
const SHEET = '1Ge0EZTBJZLOGC6FzoX4pUQcmpNg7Dze3bkppj3FldO4', GIDS = { sale: '1250657676', rent: '0' };
const FILE = new URL('../data/listing-links.json', import.meta.url);
const UA = { 'User-Agent': 'Mozilla/5.0 (link checker)' };
const csv = t => { const out = []; let r = [], f = '', q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++ } else q = false } else f += c } else if (c === '"') q = true; else if (c === ',') { r.push(f); f = '' } else if (c === '\n') { r.push(f); out.push(r); r = []; f = '' } else if (c !== '\r') f += c } if (f || r.length) { r.push(f); out.push(r) } return out };
const rows = [];
for (const [mode, gid] of Object.entries(GIDS)) {
  const t = await (await fetch(`https://docs.google.com/spreadsheets/d/${SHEET}/gviz/tq?tqx=out:csv&gid=${gid}`, { headers: UA })).text();
  const [h, ...rs] = csv(t); const ix = k => h.findIndex(x => x.trim().toLowerCase() === k.toLowerCase());
  for (const r of rs) { const url = (r[ix('Link Pic')] || '').trim(); if (/^https:\/\//.test(url)) rows.push({ mode, code: (r[ix('SIC CODE')] || '').trim(), name: (r[ix('Condo Project')] || '').trim(), url }); }
}
// a link is broken only when Google answers 404/410; network trouble never hides a link
const check = async url => {
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(url, { headers: UA, redirect: 'follow' }); if (r.status === 404 || r.status === 410) return false; if (r.ok) return true; }
    catch { }
    await new Promise(s => setTimeout(s, 1500));
  }
  return true;
};
const urls = [...new Set(rows.map(r => r.url))], bad = [];
for (let i = 0; i < urls.length; i += 8) {
  const part = urls.slice(i, i + 8); const ok = await Promise.all(part.map(check));
  part.forEach((u, j) => { if (!ok[j]) bad.push(u) });
}
const badRows = rows.filter(r => bad.includes(r.url));
await writeFile(FILE, JSON.stringify({ checked: new Date().toISOString(), total: urls.length, bad, rows: badRows }, null, 1) + '\n');
console.log(`checked ${urls.length} links, ${bad.length} broken`); badRows.forEach(r => console.log('BROKEN', r.mode, r.code, r.name, r.url));
