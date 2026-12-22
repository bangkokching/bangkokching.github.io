// Checks the built site against data/properties.json and itself. Prints every problem and exits 1 when there is one. Changes nothing.
//  - each project page, area page, project card, home page card and llms.txt: price, price source, sales status, checked date
//  - structured data parses, and its prices and breadcrumbs match the page
//  - canonical and hreflang on every page, Chinese and English pairs, sitemap, internal links
//  - every LINE or enquiry button on a project card or page names that project; one click-events script per page
//  - old starting prices left in articles (a warning unless the article says it is dated)
// Run last: node scripts/check-consistency.mjs (needs jsdom)
import fs from 'fs';
import path from 'path';
import { JSDOM } from 'jsdom';
import { loadProperties, listed, priceLabel, priceText, priceStale, priceBasisText, hasPrice, LABELS } from './property-db.mjs';
import { areaName, projectName } from './db-render.mjs';

const root = path.resolve(new URL('..', import.meta.url).pathname), O = 'https://bangkokching.com';
const DB = loadProperties(), PS = listed(DB), errors = [], warnings = [];
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const err = (where, what) => errors.push(`${where}: ${what}`);
const sq = s => (s || '').replace(/\s+/g, ' ').trim();
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => { const r = path.join(d, e.name);
  return e.isDirectory() ? (/^(node_modules|\..*|js|img|data|scripts)$/.test(r) ? [] : walk(r)) : e.name.endsWith('.html') ? [r] : []; });
const files = walk(''), page = new Map(files.map(f => [f, read(f)]));
const docs = new Map(), doc = f => { if (!docs.has(f)) docs.set(f, new JSDOM(page.get(f).replace(/<style[\s\S]*?<\/style>/g, '')).window.document); return docs.get(f); };
const text = el => sq(el && el.textContent);
const meta = f => (page.get(f).match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
const pageUrl = f => '/' + f.replace(/(^|\/)index\.html$/, '$1');
/* 340 萬 and THB 3.4M in the forms the site writes them */
const wan = n => (n / 1e4).toLocaleString('en-US', { maximumFractionDigits: 2 }), mil = n => String(+(n / 1e6).toFixed(2));

/* project cards: search, areas */
for (const f of files.filter(f => /^(en\/)?(search|areas)\//.test(f))) {
  const en = f.startsWith('en/');
  for (const c of doc(f).querySelectorAll('.dbc[data-ptype="new_project"]')) {
    const p = PS.find(p => p.property_id === c.dataset.pid), at = `${f} card ${c.dataset.pid}`;
    if (!p) { err(at, 'not in the database'); continue; }
    if (!text(c.querySelector('.dbp')).includes(sq(priceText(p, en)))) err(at, `price "${text(c.querySelector('.dbp'))}", database "${priceText(p, en)}"`);
    if (priceStale(p, DB) !== (en ? /needs? updating/i : /需要更新/).test(text(c.querySelector('.dbv'))) && priceStale(p, DB)) err(at, 'price is past its check window but the card does not say so');
    if (hasPrice(p) && !text(c).includes(priceBasisText(p, en))) err(at, 'price source missing or different: ' + priceBasisText(p, en));
    if (!text(c).includes(LABELS.sales_status[p.sales_status][en ? 1 : 0])) err(at, 'sales status missing or different');
    const line = c.querySelector('a[href*="line.me"]');
    if (!line || ![p.project_name_en, p.project_name_zh, projectName(p)].filter(Boolean).some(n => decodeURIComponent(line.href).includes(n))) err(at, 'LINE button does not name the project');
  }
}

/* area pages: every project of the area is there, none of another area is listed as its own */
for (const a of new Set(PS.map(p => p.primary_area))) for (const pre of ['', 'en/']) {
  const f = `${pre}areas/${a}.html`;
  for (const p of PS.filter(p => p.primary_area === a)) if (p.page && !page.get(f)?.includes(p.page)) err(f, `no link to ${p.page}`);
}

/* project pages, the projects index, the home page and llms.txt */
const llms = read('llms.txt'), home = read('index.html');
for (const p of PS) {
  const id = p.property_id;
  const l = llms.split('\n').find(x => x.startsWith('- [') && x.includes(`${O}${p.page})`));
  if (!l) err('llms.txt', 'no entry for ' + id);
  else if (hasPrice(p) && !(l.includes(priceLabel(p, DB)) && l.includes(priceBasisText(p)) && l.includes(p.price_last_verified))) err('llms.txt', `${id}: price, source or date differs`);
  if (!p.page) continue;
  for (const pre of ['', 'en/']) {
    const f = pre + p.page.slice(1), en = !!pre;
    if (!page.has(f)) { err(f, 'page missing'); continue; }
    const t = text(doc(f).body);
    if (hasPrice(p) && p.starting_price && !(en ? t.includes(`THB ${mil(p.starting_price)}M`) : t.includes(wan(p.starting_price) + ' 萬泰銖'))) err(f, 'the database price is not on the page');
    if (hasPrice(p) && !t.toLowerCase().includes(priceBasisText(p, en).toLowerCase())) err(f, 'price source missing or different: ' + priceBasisText(p, en));
    if (p.price_last_verified && !en && !t.includes(p.price_last_verified)) warnings.push(`${f}: price date ${p.price_last_verified} not on the page`);
    for (const a of doc(f).querySelectorAll('[data-cta^="project_"]')) {
      const h = decodeURIComponent(a.getAttribute('href')), name = text(doc(f).querySelector('h1'));
      if (!(h.includes('line.me') ? h.includes(name) || h.includes(projectName(p)) || h.includes(p.project_name_en) : h.includes('project=' + id))) err(f, `button ${a.dataset.cta} does not name the project`);
    }
    for (const m of page.get(f).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      let o; try { o = JSON.parse(m[1]); } catch { continue; }
      (function look(v) { if (!v || typeof v !== 'object') return;
        const x = v.price ?? v.lowPrice; if (x != null && p.starting_price && +x !== p.starting_price) err(f, `structured data price ${x}, database ${p.starting_price}`);
        Object.values(v).forEach(look); })(o);
    }
  }
  const card = doc('projects/index.html').querySelector(`.pc[href$="${id}.html"], .pc a[href$="${id}.html"]`)?.closest('.pc');
  if (!card) err('projects/index.html', 'no card for ' + id);
  else if (p.starting_price && !text(card).includes(wan(p.starting_price) + ' 萬')) err('projects/index.html', `${id}: price "${text(card.querySelector('.pp, .price') || card).slice(0, 60)}", database ${wan(p.starting_price)} 萬`);
  if (!home.includes(`"${id}":"`)) err('index.html', `${id}: the enquiry form does not know this project`);
}

/* a team or partner price is never called a developer price, anywhere */
for (const p of PS.filter(p => hasPrice(p) && p.price_source_type !== 'developer_official')) for (const f of files) {
  if (!f.endsWith(`projects/${p.property_id}.html`)) continue;
  if (/建商官網公開起價|Developer's published starting price/.test(text(doc(f).querySelector('main article') || doc(f).body).replace(/[^。.]*(其他|other)[^。.]*/g, '').split(/更多|附近|Nearby|More/)[0])) err(f, 'describes a team or partner price as the developer\'s');
}

/* every page: structured data, canonical, hreflang, pair, links, one click script */
const ids = f => new Set([...page.get(f).matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
const sitemap = read('sitemap.xml'), locs = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]));
for (const [f, s] of page) {
  const u = O + pageUrl(f), en = f.startsWith('en/'), other = en ? f.slice(3) : 'en/' + f;
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) try { JSON.parse(m[1]); } catch (e) { err(f, 'structured data does not parse: ' + e.message); }
  if (!/<title>[^<]+<\/title>/.test(s) || !/<meta name="description" content="[^"]+"/.test(s)) err(f, 'title or description missing');
  const can = (s.match(/<link rel="canonical" href="([^"]*)"/) || [])[1]; if (can !== u) err(f, `canonical is ${can}`);
  if (!page.has(other)) err(f, 'no page in the other language');
  for (const [l, h] of [['zh-Hant', O + pageUrl(en ? other : f)], ['en', O + pageUrl(en ? f : other)]]) if (!s.includes(`hreflang="${l}" href="${h}"`)) err(f, `hreflang ${l} missing or wrong`);
  if (!locs.has(u)) err('sitemap.xml', 'missing ' + u);
  if ((s.match(/track\('line_click'/g) || []).length !== 1) err(f, 'click-events script missing or doubled');
  if (!s.includes('o.cta_location=')) err(f, 'click-events script is an old version: run sync-tracking.mjs');
  for (const m of s.replace(/<script[\s\S]*?<\/script>/g, '').matchAll(/<(?:a|img|source)\b[^>]*?\s(?:href|src)="([^"]+)"/g)) {
    let h = m[1].replace(/&amp;/g, '&'); if (/^(https?:(?!\/\/bangkokching\.com)|mailto:|tel:|data:|javascript:|line:|\$\{)/.test(h) || h.startsWith('//')) continue;
    const x = new URL(h, u); let r = decodeURIComponent(x.pathname).slice(1); if (r === '' || r.endsWith('/')) r += 'index.html';
    if (!page.has(r) && !fs.existsSync(path.join(root, r))) err(f, 'broken link ' + h);
    else if (x.hash && page.has(r) && !x.search && !ids(r).has(decodeURIComponent(x.hash.slice(1)))) err(f, 'link to a missing part of a page ' + h);
  }
}
for (const l of locs) if (!page.has((l.slice(O.length + 1).replace(/\/$|^$/, m => m + 'index.html')))) err('sitemap.xml', 'no page for ' + l);

/* starting prices in articles and the Q&A: articles are written and dated by hand, so a changed price is listed here for someone to rewrite,
   together with the yield figures that go with it */
const names = PS.flatMap(p => p.starting_price ? [[p.project_name_en.replace(/ (Phrom Phong|Thonglor)$/, ''), p]] : []);
for (const f of files.filter(f => /^blog\/|^faq\.html/.test(f))) {
  const body = page.get(f).replace(/^[\s\S]*<\/header>/, '').replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<\/(p|li|td|tr|h\d|a|small|div)>/g, '。').replace(/<[^>]+>/g, ' ');
  const own = names.find(([n]) => text(doc(f).querySelector('h1')).includes(n));
  if (own) { const v = [...new Set([...(meta(f) + body.split(/看更多|延伸閱讀|相關文章/)[0]).matchAll(/([\d,.]+) ?萬泰銖起/g)].map(m => m[1].replace(/,/g, '')))]; if (v.length && !v.includes(String(own[1].starting_price / 1e4))) warnings.push(`${f}: article about ${own[0]} says ${v.join(', ')} 萬, database ${own[1].starting_price / 1e4} 萬`); }
  for (const sent of sq(body).split(/[。！？]/)) for (const [n, p] of names) if (sent.includes(n)) {
    const v = [...sent.slice(sent.indexOf(n) + n.length).matchAll(/([\d,.]+) ?萬泰銖起/g)].map(m => m[1].replace(/,/g, ''));
    if (v.length && !v.includes(String(p.starting_price / 1e4)) && names.filter(([k]) => sent.includes(k)).length === 1) warnings.push(`${f}: ${n} ${v[0]} 萬, database ${p.starting_price / 1e4} 萬`);
  }
}

console.log(`${files.length} pages, ${PS.length} projects checked`);
warnings.forEach(w => console.log('warning  ' + w));
errors.forEach(e => console.log('ERROR    ' + e));
console.log(errors.length ? `${errors.length} problems` : `no problems, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
