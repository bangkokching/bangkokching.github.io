// Carries a price change in data/properties.json to every page that shows it, so a price is edited in one place.
// It works in two steps:
//  1. When a project's starting price in the database differs from the one at the top of its page, the old figure is
//     replaced where that project is described: its own page (text, tables, JSON-LD and the yield worked out from the
//     price), its text in scripts/project-pages/, its entry on the home page, its card, and the English of all of these.
//  2. Next to every link to a project page it writes the current price and sales status:
//     - project cards (<a class="pc" href="/projects/<id>.html">…<span class="cat">status</span>…<p class="pr">price</p>)
//     - the line under a project page's starting price saying where that price comes from
//     - nearby / featured lists (<a href="/projects/<id>.html">…<small>price</small> and …Name｜price</a>)
//     - the project list on the home page (price, its source, 預售 / 已完工)
// It does not touch article text: a blog post that discusses a price at the time it was written keeps that price
// (scripts/check-consistency.mjs lists the articles that still mention another price).
// Run by scripts/build-all.mjs, before the other builders.
import fs from 'fs';
import path from 'path';
import { loadProperties, hasPrice, priceBasisText, priceLabel, priceSourceHtml, LABELS } from './property-db.mjs';
import { HAND, yieldOf, num, pct } from './yield-model.mjs';
import C from './project-pages/new-batch.mjs';
import X from './project-pages/extra.mjs';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const save = (rel, s) => { if (read(rel) !== s) fs.writeFileSync(path.join(root, rel), s); };
const DB = loadProperties();
/* the rent figures behind each page's yield */
const RENT = { ...HAND, ...Object.fromEntries(Object.entries({ ...C, ...X }).filter(([, c]) => c.rent && c.rent.price).map(([id, c]) => [id, c.rent])) };
const byId = Object.fromEntries(DB.properties.filter(p => p.page).map(p => [p.property_id, p]));

/* ---------- 1. a changed starting price ---------- */
const wan = n => (n / 1e4).toLocaleString('en-US', { maximumFractionDigits: 1 }), mil = n => String(+(n / 1e6).toFixed(2));
const re = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/* the text of one project on the home page: its entry in the script's list and its card in the HTML */
const homeParts = id => [new RegExp(`^ \\{"?id"?: ?["']${id}["'].*$`, 'm'), new RegExp(`<article class="proj"><div class="pimg" data-open="${id}">[\\s\\S]*?</article>`)];
const cardPart = id => new RegExp(`<a class="pc" href="/projects/${id}\\.html">[\\s\\S]*?</div></a>`);

for (const [id, p] of Object.entries(byId)) {
  const page = `projects/${id}.html`, shown = read(page).match(/<header class="hd">[\s\S]*?<\/h1><p style="[^"]*">([\d,.]+) 萬泰銖起/);
  const was = shown && Math.round(+shown[1].replace(/,/g, '') * 1e4), now = p.starting_price;
  if (!was || !now || was === now) continue;
  /* old figure → new figure: the price itself, then what the yield worksheet derives from it */
  const map = new Map([[num(was), num(now)]]), clash = new Set();
  const put = (a, b) => { if (map.has(a) && map.get(a) !== b) clash.add(a); else map.set(a, b); };
  if (RENT[id]) {
    const a = yieldOf({ ...RENT[id], price: was }), b = yieldOf({ ...RENT[id], price: now });
    put(num(a.transfer), num(b.transfer)); put(num(a.invest), num(b.invest));
    a.rows.forEach((r, i) => { put(pct(r.g), pct(b.rows[i].g)); put(pct(r.n), pct(b.rows[i].n)); });
  }
  for (const k of clash) { map.delete(k); console.warn(`${page}: ${k} stands for two different figures, change it by hand`); }
  const figures = new RegExp(`(?<![\\d.,])(?:${[...map.keys()].map(re).join('|')})(?![\\d,]*\\d)`, 'g');
  const zh = s => s.replace(new RegExp(`(?<![\\d.,])${re(wan(was))}( ?)萬`, 'g'), `${wan(now)}$1萬`).replace(figures, m => map.get(m));
  const en = s => s.replace(new RegExp(`THB ${re(mil(was))}M`, 'g'), `THB ${mil(now)}M`).replace(figures, m => map.get(m));

  const texts = []; // the old wording, to find its English
  const edit = (rel, part) => { const s = read(rel), t = part ? s.replace(part, m => { texts.push(m); return zh(m); }) : zh(s); save(rel, t); };
  if (HAND[id]) edit(page);
  else for (const f of fs.readdirSync(path.join(root, 'scripts/project-pages'))) {
    const rel = 'scripts/project-pages/' + f, s = read(rel);
    save(rel, s.replace(new RegExp(`^  '?${re(id)}'?: \\{[\\s\\S]*?^  \\},?$`, 'm'), m => en(zh(m)).replace(new RegExp(`(\\bprice: ?)${was}\\b`, 'g'), `$1${now}`)));
  }
  for (const part of homeParts(id)) edit('index.html', part);
  edit('projects/index.html', cardPart(id));
  /* the English of every sentence that changed */
  for (const name of [`projects-${id}`, 'home', 'core', 'projects-index']) {
    const rel = `js/i18n/src/${name}.json`, d = JSON.parse(read(rel)), add = {};
    for (const [k, v] of Object.entries(d)) { const nk = zh(k); if (nk !== k && !d[nk] && (name === `projects-${id}` || texts.some(t => t.includes(k)))) add[nk] = en(v); }
    if (Object.keys(add).length) save(rel, '{\n' + Object.entries({ ...d, ...add }).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n') + '\n}\n');
  }
  console.log(`${id}: ${wan(was)} 萬 → ${wan(now)} 萬. Read the page through once: ${page}`);
}

/* ---------- 2. price and status next to every link to a project ---------- */
const price = id => priceLabel(byId[id], DB);
const source = id => hasPrice(byId[id]) ? priceBasisText(byId[id]) : '';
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
    .replace(/<p class="pr">[^<]*<\/p>(?:<p class="po"[^>]*>[^<]*<\/p>)?/, `<p class="pr">${price(id)}</p>${source(id) ? `<p class="po" style="font-size:13px">${source(id)}</p>` : ''}`));
  t = t.replace(new RegExp(`(<a href="/projects/([\\w-]+)\\.html">(?:<img[^>]*>)?<span>[^<]*<small>)(${PRICE})(</small>)`, 'g'),
    (m, a, id, old, b) => byId[id] ? a + price(id) + b : m);
  t = t.replace(new RegExp(`(<a href="/projects/([\\w-]+)\\.html">(?:<img[^>]*>)?[^<｜]+｜)(${PRICE})(</a>)`, 'g'),
    (m, a, id, old, b) => byId[id] ? a + price(id) + b : m);
  /* the price-source line under the starting price at the top of a project page */
  const own = byId[path.relative(root, f).replace(/^projects\/|\.html$/g, '')];
  if (own && f.includes('/projects/')) t = t.replace(/(<header class="hd">[\s\S]*?<\/h1><p style="[^"]*">[^<]*<\/p>)(?:<!--psrc-->[\s\S]*?<!--\/psrc-->)?/, (m, a) => a + priceSourceHtml(own, DB));
  if (t !== s) { fs.writeFileSync(f, t); n++; }
}

/* the home page: its project list, and the names its contact form knows projects by (/?project=<id>) */
{
  const ST = { presale: ['pre', '預售'], completed_available: ['done', '已完工'] }; // other states keep what the page says
  let s = read('index.html');
  for (const id of Object.keys(HAND)) {
    const [entry, card] = homeParts(id), st = ST[byId[id].sales_status];
    s = s.replace(entry, m => {
      m = m.replace(/("?price"?: ?)(["'])[^"']*\2(?:, ?"?ps"?: ?(["'])[^"']*\3)?/, (_, k, q) => `${k}${q}${price(id)}${q}, ${k.startsWith('"') ? '"ps"' : 'ps'}: ${q}${source(id)}${q}`);
      return st ? m.replace(/("?st"?: ?)(["'])\w+\2/, `$1$2${st[0]}$2`) : m;
    });
    s = s.replace(card, m => {
      m = m.replace(/<p class="price">[^<]*<\/p>(?:<p class="psrc">[^<]*<\/p>)?/, `<p class="price">${price(id)}</p>${source(id) ? `<p class="psrc">${source(id)}</p>` : ''}`);
      return st ? m.replace(/<span class="st \w+">[^<]*<\/span>/, `<span class="st ${st[0]}">${st[1]}</span>`) : m;
    });
  }
  const names = Object.fromEntries(DB.properties.filter(p => p.page && !HAND[p.property_id]).map(p => [p.property_id, p.project_name_zh || p.project_name_en]));
  const areas = Object.fromEntries(DB.properties.filter(p => p.page).map(p => [p.property_id, p.primary_area]));
  s = s.replace(/^const DBP=.*$/m, () => `const DBP=${JSON.stringify(names)},PAREA=${JSON.stringify(areas)};window.PAREA=PAREA;`);
  save('index.html', s);
}
console.log(`prices next to project links updated in ${n} pages`);
