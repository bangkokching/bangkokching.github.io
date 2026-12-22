// Keeps the price and sales status shown next to every link to a project page in step with data/properties.json:
//  - project cards (<a class="pc" href="/projects/<id>.html">…<span class="cat">status</span>…<p class="pr">price</p>)
//  - the line under a project page's starting price saying where that price comes from
//  - nearby / featured lists (<a href="/projects/<id>.html">…<small>price</small> and …Name｜price</a>)
// It does not touch article text: a blog post that discusses a price at the time it was written keeps that price.
// English needs nothing new: patterns.js translates any "N 萬泰銖起", and the status labels are in the dictionaries.
// Run after editing prices: node scripts/sync-prices.mjs, then node scripts/build-en.mjs
import fs from 'fs';
import path from 'path';
import { loadProperties, priceText, priceSourceHtml, LABELS } from './property-db.mjs';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const DB = loadProperties();
const byId = Object.fromEntries(DB.properties.filter(p => p.page).map(p => [p.property_id, p]));
const price = id => priceText(byId[id]);
const status = id => LABELS.sales_status[byId[id].sales_status][0];
const PRICE = '[^<｜]*(?:萬泰銖|待確認)[^<]*';

const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory()
  ? (/^(\.|node_modules|en|listings|js|img|data|audio|video|scripts)$/.test(e.name) ? [] : walk(path.join(d, e.name)))
  : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);

let n = 0;
for (const f of walk(root)) {
  const s = fs.readFileSync(f, 'utf8');
  let t = s.replace(/<a class="pc" href="\/projects\/([\w-]+)\.html">[\s\S]*?<\/div><\/a>/g, (card, id) => !byId[id] ? card : card
    .replace(/<span class="cat">[^<]*<\/span>/, `<span class="cat">${status(id)}</span>`)
    .replace(/<p class="pr">[^<]*<\/p>/, `<p class="pr">${price(id)}</p>`));
  t = t.replace(new RegExp(`(<a href="/projects/([\\w-]+)\\.html">(?:<img[^>]*>)?<span>[^<]*<small>)(${PRICE})(</small>)`, 'g'),
    (m, a, id, old, b) => byId[id] ? a + price(id) + b : m);
  t = t.replace(new RegExp(`(<a href="/projects/([\\w-]+)\\.html">(?:<img[^>]*>)?[^<｜]+｜)(${PRICE})(</a>)`, 'g'),
    (m, a, id, old, b) => byId[id] ? a + price(id) + b : m);
  /* the price-source line under the starting price at the top of a project page */
  const own = byId[path.relative(root, f).replace(/^projects\/|\.html$/g, '')];
  if (own && f.includes('/projects/')) t = t.replace(/(<header class="hd">[\s\S]*?<\/h1><p style="[^"]*">[^<]*<\/p>)(?:<!--psrc-->[\s\S]*?<!--\/psrc-->)?/, (m, a) => a + priceSourceHtml(own));
  if (t !== s) { fs.writeFileSync(f, t); n++; }
}
console.log(`prices next to project links updated in ${n} pages`);
