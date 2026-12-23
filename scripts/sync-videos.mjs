// Writes the exact publishing time of each video (data/videos.json) into the VideoObject structured data of the Chinese pages; build-en.mjs carries it into the English ones.
// A video that is not in the file keeps what its page says, and check-consistency.mjs then fails on a date without a time and time zone, so a missing date is noticed and never invented.
// Run: node scripts/sync-videos.mjs, then node scripts/build-en.mjs.
import fs from 'fs';
import path from 'path';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const DATES = JSON.parse(fs.readFileSync(path.join(root, 'data/videos.json'), 'utf8'));
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => { const r = path.join(d, e.name);
  return e.isDirectory() ? (/^(node_modules|en|img|data|js|scripts|\..*)$/.test(r) ? [] : walk(r)) : e.name.endsWith('.html') ? [r] : []; });
let n = 0, videos = 0;
for (const rel of walk('')) {
  const f = path.join(root, rel), s = fs.readFileSync(f, 'utf8');
  /* the thumbnail address names the video, and the date follows it in the same object */
  const t = s.replace(/("thumbnailUrl": ?"https:\/\/i\.ytimg\.com\/vi\/([\w-]{11})\/[^"]*", ?"uploadDate": ?")([^"]*)"/g, (m, a, id, d) => { videos++; return a + (DATES[id] || d) + '"'; });
  if (t !== s) { fs.writeFileSync(f, t); n++; }
}
console.log(`videos: ${videos} in structured data, ${n} pages updated`);
