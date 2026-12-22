// Writes sitemap.xml: every Chinese page with its English twin under /en/, linked to each other with hreflang.
// lastmod is the day a page's content last changed, kept in data/page-dates.json. Run after the other build scripts.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const ORIGIN = 'https://bangkokching.com';
const root = path.resolve(new URL('..', import.meta.url).pathname);
const SKIP = /^(\.|node_modules$|en$|js$|img$|data$|audio$|scripts$|build$)/;
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? (SKIP.test(e.name) ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
const urlPath = rel => '/' + rel.replace(/(^|\/)index\.html$/, '$1');

const datesFile = path.join(root, 'data/page-dates.json');
let dates = {}; try { dates = JSON.parse(fs.readFileSync(datesFile, 'utf8')); } catch {}
const today = new Date().toISOString().slice(0, 10);
/* ignore the parts that change without the content changing (script versions, page scripts; structured data does count) */
const hash = f => crypto.createHash('sha1').update(fs.readFileSync(f, 'utf8').replace(/\?v=\w+/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<script(?![^>]*ld\+json)[^>]*>[\s\S]*?<\/script>/g, '')).digest('hex').slice(0, 12);
const next = {};
const stamp = rel => {
  const f = path.join(root, rel); if (!fs.existsSync(f)) return null;
  const h = hash(f), old = dates[rel];
  next[rel] = old && old.h === h ? old : { h, d: today };
  return next[rel].d;
};

const order = p => p === '/' ? 0 : /^\/(faq\.html|projects\/|areas\/|blog\/|listings\/)$/.test(p) ? 1 : /^\/(projects|areas|blog)\//.test(p) ? 2 : 3;
const pages = walk(root).map(f => path.relative(root, f).split(path.sep).join('/'))
  .map(rel => ({ rel, p: urlPath(rel) }))
  .sort((a, b) => order(a.p) - order(b.p) || a.p.localeCompare(b.p));

const out = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'];
let n = 0;
for (const { rel, p } of pages) {
  const zh = ORIGIN + p, en = ORIGIN + '/en' + p, zd = stamp(rel), ed = stamp('en/' + rel);
  const alt = `<xhtml:link rel="alternate" hreflang="zh-Hant" href="${zh}"/>` + (ed ? `<xhtml:link rel="alternate" hreflang="en" href="${en}"/>` : '') + `<xhtml:link rel="alternate" hreflang="x-default" href="${zh}"/>`;
  out.push(`<url><loc>${zh}</loc><lastmod>${zd}</lastmod>${alt}</url>`); n++;
  if (ed) { out.push(`<url><loc>${en}</loc><lastmod>${ed}</lastmod>${alt}</url>`); n++; }
}
out.push('</urlset>');
fs.writeFileSync(path.join(root, 'sitemap.xml'), out.join('\n') + '\n');
fs.writeFileSync(datesFile, JSON.stringify(next, null, 1) + '\n');
console.log(`sitemap: ${n} URLs`);
