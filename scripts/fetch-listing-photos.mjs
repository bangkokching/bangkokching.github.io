// Reads every "Link Pic" Google Photos album in the listings sheet (sale + rent tabs)
// and writes data/listing-photos.json: { albums: { "<album link>": ["<photo url>", {v:"<video url>"}, ...] } }.
// A video plays from its url + "=dv"; its url alone (with a size) is its poster frame.
// The homepage uses it to play each listing's photos as a "看房影片" tour.
// An album that fails to load keeps the photos from the last good run.
import { readFile, writeFile } from 'node:fs/promises';
const SHEET = '1Ge0EZTBJZLOGC6FzoX4pUQcmpNg7Dze3bkppj3FldO4', GIDS = { sale: '1250657676', rent: '0' };
const FILE = new URL('../data/listing-photos.json', import.meta.url);
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', 'Accept-Language': 'zh-TW,zh;q=0.9,en;q=0.8' };
const MAX = 40; // photos kept per listing
const csv = t => { const out = []; let r = [], f = '', q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++ } else q = false } else f += c } else if (c === '"') q = true; else if (c === ',') { r.push(f); f = '' } else if (c === '\n') { r.push(f); out.push(r); r = []; f = '' } else if (c !== '\r') f += c } if (f || r.length) { r.push(f); out.push(r) } return out };

let old = {};
try { old = JSON.parse(await readFile(FILE, 'utf8')).albums || {}; } catch { }

const urls = new Set();
for (const gid of Object.values(GIDS)) {
  const t = await (await fetch(`https://docs.google.com/spreadsheets/d/${SHEET}/gviz/tq?tqx=out:csv&gid=${gid}`, { headers: UA })).text();
  const [h, ...rs] = csv(t); const ix = k => h.findIndex(x => x.trim().toLowerCase() === k.toLowerCase());
  const L = ix('Link Pic'), S = ix('Management');
  for (const r of rs) {
    const url = (r[L] || '').trim();
    if (/^https:\/\//.test(url) && /^(available|pending)$/i.test((r[S] || '').trim())) urls.add(url);
  }
}

// Shared-album pages carry each photo as ["https://lh3.googleusercontent.com/pw/…",width,height,…]
const grab = async url => {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: UA, redirect: 'follow' });
      if (r.status === 404 || r.status === 410) return [];
      if (r.ok) {
        const html = await r.text(), seen = new Set(), out = [];
        const ms = [...html.matchAll(/\["(https:\/\/lh3\.googleusercontent\.com\/pw\/[^"\\]+)",(\d+),(\d+)/g)];
        ms.forEach((m, k) => {
          const u = m[1].replace(/=[^/]*$/, '');
          if (+m[2] < 300 || seen.has(u)) return; // skip avatars / tiny images
          seen.add(u);
          // a video item carries its video metadata (key 76647426) before the next item starts
          const seg = html.slice(m.index, ms[k + 1] ? ms[k + 1].index : m.index + 4000);
          out.push(/"76647426"/.test(seg) ? { v: u } : u);
        });
        // the album cover is also listed as a normal item; `seen` keeps it once
        return out.slice(0, MAX);
      }
    } catch { }
    await new Promise(s => setTimeout(s, 1500));
  }
  return null; // network trouble: keep the old photos
};

const albums = {}; let ok = 0, kept = 0, vids = 0;
const list = [...urls];
for (let i = 0; i < list.length; i += 4) {
  const part = list.slice(i, i + 4); const res = await Promise.all(part.map(grab));
  part.forEach((u, j) => {
    const p = res[j];
    if (p && p.length) { albums[u] = p; ok++; vids += p.filter(x => typeof x === 'object').length; }
    else if (p === null && old[u]) { albums[u] = old[u]; kept++; }
  });
}
await writeFile(FILE, JSON.stringify({ albums }, null, 1) + '\n');
console.log(`albums: ${list.length}, with photos: ${ok}, videos: ${vids}, kept from last run: ${kept}`);
