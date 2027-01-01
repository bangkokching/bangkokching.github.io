// Checks the built site against data/properties.json and itself. Prints every problem and exits 1 when there is one. Changes nothing.
//  - each project page, area page, project card, home page card and llms.txt: price, price source, sales status, checked date
//  - listing pages: the photo tour button opens the home page of the same language, listing number, photo viewer, share button
//  - structured data parses, and its prices and breadcrumbs match the page
//  - canonical and hreflang on every page, Chinese and English pairs, sitemap, internal links
//  - every video in the structured data has a publishing time with a time zone, the one in data/videos.json
//  - every LINE or enquiry button on a project card or page names that project; one click-events script per page
//  - old starting prices left in articles (a warning unless the article says it is dated)
//  - sales status, sales channel and foreign quota shown for each project, and 需要更新 on exactly the prices that are past their window
//  - Q&A: structured data = the page, no question asked twice, prices, rents and yields = the database and yield-model.mjs
//  - yields on project pages, area tables and articles about one project = yield-model.mjs; the same figures in Chinese and English
// Errors are things a build must never produce. Warnings are for hand-written text, which someone has to read and rewrite.
// Run last: node scripts/check-consistency.mjs (needs jsdom)
import fs from 'fs';
import path from 'path';
import { JSDOM } from 'jsdom';
import { loadProperties, listed, priceLabel, priceText, priceStale, priceBasisText, hasPrice, staleFields, LABELS } from './property-db.mjs';
import { areaName, projectName } from './db-render.mjs';
import { HAND, yieldOf, pct, num, range } from './yield-model.mjs';
import C from './project-pages/new-batch.mjs';
import X from './project-pages/extra.mjs';
import { checkListingPage } from './listing-page-check.mjs';

const root = path.resolve(new URL('..', import.meta.url).pathname), O = 'https://bangkokching.com';
const DB = loadProperties(), PS = listed(DB), errors = [], warnings = [];
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const err = (where, what) => errors.push(`${where}: ${what}`);
const sq = s => (s || '').replace(/\s+/g, ' ').trim();
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => { const r = path.join(d, e.name);
  return e.isDirectory() ? (/^(node_modules|\..*|js|img|data|scripts)$/.test(r) ? [] : walk(r)) : e.name.endsWith('.html') ? [r] : []; });
const files = walk('').filter(f => f !== '404.html'), page = new Map(files.map(f => [f, read(f)]));
const docs = new Map(), doc = f => { if (!docs.has(f)) docs.set(f, new JSDOM(page.get(f).replace(/<style[\s\S]*?<\/style>/g, '')).window.document); return docs.get(f); };
const text = el => sq(el && el.textContent);
const meta = f => (page.get(f).match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
const pageUrl = f => '/' + f.replace(/(^|\/)index\.html$/, '$1');
/* 340 萬 and THB 3.4M in the forms the site writes them */
const wan = n => (n / 1e4).toLocaleString('en-US', { maximumFractionDigits: 2 }), mil = n => String(+(n / 1e6).toFixed(2));

const OLD = [/需要更新/, /needs? updating/i];

/* videos: Google rejects an uploadDate without a time and time zone */
const VIDEOS = JSON.parse(read('data/videos.json'));
for (const f of files) for (const m of page.get(f).matchAll(/"@type": ?"VideoObject"[\s\S]*?"thumbnailUrl": ?"[^"]*\/vi\/([\w-]{11})\/[^"]*"(?:, ?"uploadDate": ?"([^"]*)")?/g)) {
  const [, id, d = ''] = m;
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(Z|[+-]\d\d:\d\d)$/.test(d) || isNaN(Date.parse(d))) err(f, `video ${id}: uploadDate "${d}" has no time and time zone, add the value from YouTube to data/videos.json`);
  else if (d !== VIDEOS[id]) err(f, `video ${id}: uploadDate ${d}, data/videos.json says ${VIDEOS[id] || 'nothing'}`);
}

/* project cards: search, areas */
for (const f of files.filter(f => /^(en\/)?(search|areas)\//.test(f))) {
  const en = f.startsWith('en/');
  for (const c of doc(f).querySelectorAll('.dbc[data-ptype="new_project"]')) {
    const p = PS.find(p => p.property_id === c.dataset.pid), at = `${f} card ${c.dataset.pid}`;
    if (!p) { err(at, 'not in the database'); continue; }
    if (!text(c.querySelector('.dbp')).includes(sq(priceText(p, en)))) err(at, `price "${text(c.querySelector('.dbp'))}", database "${priceText(p, en)}"`);
    const old = staleFields(p, DB).some(k => ['price', 'sales_status', 'completion'].includes(k)), says = OLD[+en].test(text(c.querySelector('.dbv')));
    if (old && !says) err(at, 'data is past its check window but the card does not say so');
    if (!old && says) err(at, 'the card says it needs updating, but the data is within its check window');
    if (text(c.querySelector('.dbs')) !== LABELS.sales_access[p.sales_access][+en]) err(at, `sales channel "${text(c.querySelector('.dbs'))}", database ${p.sales_access}`);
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
  else if (OLD[0].test(l) !== staleFields(p, DB).some(k => ['price', 'sales_status'].includes(k))) err('llms.txt', `${id}: 需要更新 does not match the check dates`);
  else if (!l.includes(LABELS.sales_status[p.sales_status][0])) err('llms.txt', `${id}: sales status differs`);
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
      /* the messages in the page's own text may shorten the name (Xelf, Life Udomsuk): every word of it has to be in the title */
      const words = t => t.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean), said = words((h.match(/(?:索取建案資料：|project details for )(.+)$/) || [])[1] || '');
      if (/^project_(mid|end)$/.test(a.dataset.cta) && h.includes('line.me') && said.length && said.every(w => words(name).includes(w))) continue;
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
  else if (text(card.querySelector('.cat')) !== LABELS.sales_status[p.sales_status][0]) err('projects/index.html', `${id}: sales status "${text(card.querySelector('.cat'))}", database ${p.sales_status}`);
  if (!home.includes(`"${id}":"`)) err('index.html', `${id}: the enquiry form does not know this project`);
}

/* project pages: status, quota, 需要更新, Q&A and yields */
const RENT = { ...HAND, ...Object.fromEntries(Object.entries({ ...C, ...X }).filter(([, c]) => c.rent).map(([id, c]) => [id, c.rent])) };
const model = Object.fromEntries(PS.filter(p => RENT[p.property_id]?.fee && p.starting_price && (HAND[p.property_id] || RENT[p.property_id].price)).map(p => [p.property_id, yieldOf({ ...RENT[p.property_id], price: p.starting_price })]));
for (const [id, r] of Object.entries(RENT)) { const p = PS.find(p => p.property_id === id); if (p && r.price && r.price !== p.starting_price) err('scripts/project-pages', `${id}: the yield is worked out from ${r.price}, database price ${p.starting_price}`); }
const pcts = t => [...t.matchAll(/(\d+(?:\.\d+)?)(?: ?%| ?(?:–|-|to|到) ?(?=\d+(?:\.\d+)? ?%))/g)].map(m => m[1] + '%');
const YIELD = [/投報|報酬率/, /yield/i];
/* percentages that are part of the formula or the law, not a result */
const RATES = new Set(['1%', '2%', '8%', '49%', '100%']);
const sentences = t => t.split(/[。！？]|[.!?](?= |$)/);
const faqOf = f => [...doc(f).querySelectorAll('.faq details')].map(d => { const q = d.querySelector('summary'); return [text(q), sq([...d.childNodes].filter(n => n !== q).map(n => n.textContent).join(' '))]; });
const ldFaq = f => { const out = []; for (const m of page.get(f).matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) { let o; try { o = JSON.parse(m[1]); } catch { continue; }
  (function look(v) { if (!v || typeof v !== 'object') return; if (v['@type'] === 'FAQPage') for (const q of v.mainEntity || []) out.push([sq(q.name), sq(String(q.acceptedAnswer?.text).replace(/<[^>]+>/g, ''))]); Object.values(v).forEach(look); })(o); } return out; };
/* amounts of money (5,000 baht and up) and percentages, in one form for both languages: 319 萬 = THB 3.19M = 3,190,000,
   and 2 萬 5,000 = 25,000, one amount and not two */
const amounts = (t, en) => { const out = new Set(pcts(t)); if (en) t = t.replace(/(?: \(|, )about US\$[\d.,]*\d(?: [mb]illion)?(?:(?:–| to US\$)[\d.,]*\d(?: [mb]illion)?)?\)?/g, ''); /* added by scripts/usd.mjs */ t = t.replace(/฿/g, '').replace(/(\d+) ?萬 ?([1-9],\d{3})(?![\d,]| ?萬)/g, (_, a, b) => (a * 1e4 + +b.replace(',', '')).toLocaleString('en-US')).replace(/ ?多萬/g, ' 萬').replace(/(\d+(?:\.\d+)?) ?億/g, (_, n) => +(n * 1e4).toFixed(2) + ' 萬');
  for (const m of t.matchAll(/([一二兩三四五六七八九])成(?!交|本|為|熟|屋|立|長|家)/g)) out.add({ 一: 1, 二: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 }[m[1]] * 10 + '%');
  for (const m of t.matchAll(/([六七八九])折/g)) out.add({ 六: 6, 七: 7, 八: 8, 九: 9 }[m[1]] * 10 + '%');
  const add = n => { n = Math.round(n); if (n >= 5000) out.add(String(n)); };
  if (en) { for (const m of t.matchAll(/(\d[\d,]*(?:\.\d+)?)M?(?: ?(?:to|–|-|and) ?(?:THB )?)(\d[\d,]*(?:\.\d+)?)M(?![a-z])/g)) add(+m[1].replace(/,/g, '') * 1e6);
    for (const m of t.matchAll(/(\d[\d,]*(?:\.\d+)?)(M(?![a-z])| million| billion|K(?![a-z]))?/g)) { const v = +m[1].replace(/,/g, ''); if (m[2]) add(v * (/M|million/.test(m[2]) ? 1e6 : /b/.test(m[2]) ? 1e9 : 1e3)); else if (m[1].includes(',')) add(v); } }
  else { for (const m of t.matchAll(/(\d[\d,]*(?:\.\d+)?) ?萬?(?: ?(?:到|至|–|-|、|和) ?)(\d[\d,]*(?:\.\d+)?) ?萬/g)) add(+m[1].replace(/,/g, '') * 1e4);
    for (const m of t.matchAll(/(\d[\d,]*(?:\.\d+)?)( ?萬)?/g)) { const v = +m[1].replace(/,/g, ''); if (m[2]) add(v * 1e4); else if (m[1].includes(',')) add(v); } }
  return out; };
/* what a question is about: two questions on one page about the same thing are a repeat */
const TOPIC = [['distance to the train', /離.*(捷運|BTS|MRT).*多遠|離.*(BTS|MRT).*站/], ['completed', /完工/], ['price', /多少錢/], ['rent', /月租|租金.*多少/], ['yield', /投報/], ['common fee', /管理費/], ['pets', /寵物/], ['schools', /國際學校/], ['developer', /哪家建商/], ['foreign buyers', /外國人可以買/], ['number of units', /幾戶|多少戶/], ['unit types', /哪些房型/]];

for (const p of PS.filter(p => p.page)) for (const pre of ['', 'en/']) {
  const f = pre + p.page.slice(1), en = !!pre; if (!page.has(f)) continue;
  const id = p.property_id, d = doc(f), main = d.querySelector('main') || d.body, R = model[id], old = priceStale(p, DB);
  /* status and quota rows of the specification table (older pages have no status row) */
  for (const tr of d.querySelectorAll('table.sp tr')) { const k = text(tr.querySelector('th')), v = text(tr.querySelector('td'));
    if (/^(銷售狀態|Sales status)$/.test(k) && v !== LABELS.sales_status[p.sales_status][+en]) err(f, `sales status "${v}", database ${p.sales_status}`); }
  const quota = [...d.querySelectorAll('table.sp tr')].find(tr => /^(剩餘外國人配額|Remaining foreign quota)$/.test(text(tr.querySelector('th'))));
  if (p.foreign_quota_status === 'ask_developer') {
    if (!quota || !quota.querySelector('td a[data-cta="project_quota"][href^="https://line.me/R/oaMessage/@bkkhouse/"]')) err(f, 'foreign quota is not confirmed, and its row has no LINE button to ask (build-project-cta.mjs)');
    for (const x of [...main.querySelectorAll('p,li,td,summary,h1,h2,h3')].flatMap(e => sentences(text(e)))) if (en ? /quota (?:is|units? (?:are|is)) (?:still )?(?:available|open)|(?:still|has) (?:foreign )?quota (?:left|available)/i.test(x) && !/whether|check|confirm|ask/i.test(x) : /(還有|尚有|仍有|剩餘).{0,6}(外國人)?(配額|名額|份額)(可|供|充足)|(配額|名額|份額)(充足|還有|尚有)/.test(x) && !/是否|確認|詢問/.test(x)) err(f, 'says foreign quota is available: ' + x.trim().slice(0, 80));
  } else if (quota && (quota.querySelector('[data-cta="project_quota"]') || text(quota.querySelector('td')) === (en ? 'To be confirmed with the developer' : '需向建商確認'))) err(f, `foreign quota is ${p.foreign_quota_status} in the database, the page says to be confirmed`);
  /* 需要更新 / needs updating under the starting price, exactly when the price is past its window */
  const src = (page.get(f).match(/<!--psrc-->([\s\S]*?)<!--\/psrc-->/) || [])[1] || '';
  if (hasPrice(p) && OLD[+en].test(src) !== old) err(f, old ? 'the starting price is past its check window but the page does not say so' : 'the starting price is marked as needing an update, but it is within its check window');
  /* Q&A */
  const faq = faqOf(f), seen = new Map();
  for (const [q, a] of faq) {
    if (!en) for (const [t, re] of TOPIC) if (re.test(q)) { if (seen.has(t)) warnings.push(`${f}: two questions about the same thing (${t}): "${seen.get(t)}" and "${q}"`); else seen.set(t, q); }
    if ((en ? /how much (?:does .* cost|is )/i : /多少錢/).test(q) && p.starting_price) {
      if (!amounts(a, en).has(String(p.starting_price))) err(f, `the answer to "${q}" does not have the database price`);
      if (old && !OLD[+en].test(a)) warnings.push(`${f}: the answer to "${q}" gives a price past its check window`);
    }
    if (!en && /完工了嗎|可以入住|什麼時候完工/.test(q) && (p.sales_status === 'presale' ? /^(可以。|已經|\d{4} 年 \d+ 月已經)/ : p.sales_status === 'completed_available' ? /預計|還在興建/ : /^$/).test(a)) err(f, `"${q}" is answered "${a.slice(0, 30)}", database ${p.sales_status}`);
    const r = RENT[id];
    if (!en && /預估月租多少/.test(q) && r && ![r.rents[0], r.rents[r.rents.length - 1]].every(n => amounts(a).has(String(n)))) warnings.push(`${f}: the rent in "${q}" is not the one behind the yield (${num(r.rents[0])} to ${num(r.rents[r.rents.length - 1])})`);
  }
  /* every yield on the page comes from the model */
  if (R) { const ok = new Set([...R.rows.flatMap(x => [pct(x.g), pct(x.n)]), ...RATES]);
    const area = [...main.querySelectorAll('p, li, td, summary')].filter(e => !e.closest('a, .near')).map(text);
    for (const x of new Set(area.flatMap(sentences))) if (YIELD[+en].test(x) && !/建商的說法|developer advertises/.test(x)) for (const v of pcts(x)) if (!ok.has(v)) warnings.push(`${f}: yield ${v} is not in the model: "${x.trim().slice(0, 70)}"`);
    for (const [k, v] of [['g', '毛'], ['n', '淨']]) if (!text(main).includes(pct(R.rows[0][k]))) err(f, `${v === '毛' ? 'gross' : 'net'} yield ${pct(R.rows[0][k])} of the model is not on the page`); }
}

/* Q&A on every page: the structured data says what the page says, in the same order, and no question twice */
for (const f of files) {
  const ld = ldFaq(f), h = faqOf(f); if (!ld.length) continue;
  const dup = ld.map(x => x[0]).filter((q, i, a) => a.indexOf(q) !== i); if (dup.length) err(f, `question twice in the structured data: "${dup[0]}"`);
  if (h.length) {
    for (const [q, a] of h) { const m = ld.find(x => x[0] === q); if (!m) err(f, `Q&A not in the structured data: "${q}"`); else if (m[1] !== a) err(f, `the structured data answers "${q}" differently`); }
    for (const [q] of ld) if (!h.some(x => x[0] === q)) err(f, `only in the structured data, not on the page: "${q}"`);
  } else { const t = text(doc(f).body); for (const [q] of ld) if (!t.includes(q) && !page.get(f).includes(q)) err(f, `only in the structured data, not on the page: "${q}"`); }
}

/* the yield column of each area page's table */
for (const f of files.filter(f => /^(en\/)?areas\/[\w-]+\.html$/.test(f))) for (const tr of doc(f).querySelectorAll('.tbl tr')) {
  const id = (tr.querySelector('a[href*="/projects/"]')?.getAttribute('href').match(/projects\/([\w-]+)\.html/) || [])[1], p = PS.find(p => p.property_id === id); if (!p) continue;
  const c = [...tr.cells].map(text), en = f.startsWith('en/'), v = pcts(c[c.length - 1]);
  if (!/淨投報|net yield/i.test(text(tr.closest('table').rows[0]))) continue;
  const want = model[id] ? pcts(range(model[id], 'n', '–')) : [];
  if (v.join() !== want.join()) err(f, `${id}: net yield "${c[c.length - 1]}", model ${want.join('–') || 'none'}`);
  if (!c.some(x => x.includes(LABELS.sales_status[p.sales_status][+en]))) err(f, `${id}: sales status in the table differs from the database`);
  if (hasPrice(p) && !c.some(x => x.includes(priceLabel(p, DB, en)))) err(f, `${id}: price in the table differs from the database`);
}

/* articles about one project: figures that are no longer the model's. SLUG: article names that differ from the project's id */
const SLUG = { 'aspire-rama4': 'aspire', 'aspire-sukhumvit-rama4': 'aspire', 'nue-epic-rama9': 'nue-rama9', 'xelf-sansiri': 'xelf' };
for (const f of files.filter(f => /^blog\/[\w-]+-(rent-yield|review|location)\.html$/.test(f))) {
  const slug = f.slice(5).replace(/-(rent-yield|review|location)\.html$/, ''), own = PS.find(p => p.property_id === (SLUG[slug] || slug) && model[p.property_id]);
  if (!own) { warnings.push(`${f}: no project found for this article, its yields were not checked`); continue; }
  if (/發布時的?(起價|總價)/.test(text(doc(f).body))) continue; // says its figures are from the price on the day it was published
  const R = model[own.property_id], ok = new Set([...R.rows.flatMap(x => [pct(x.g), pct(x.n)]), ...RATES]);
  for (const x of new Set([...doc(f).querySelectorAll('main p, main li, main td')].filter(e => !e.closest('a')).map(text).flatMap(sentences))) if (YIELD[0].test(x)) for (const v of pcts(x)) if (!ok.has(v)) warnings.push(`${f}: yield ${v} is not ${own.project_name_en}'s in the model: "${x.trim().slice(0, 70)}"`);
}

/* the English page has the same amounts and percentages as the Chinese one, question by question */
for (const f of files.filter(f => !f.startsWith('en/') && page.has('en/' + f))) {
  const a = faqOf(f), b = faqOf('en/' + f);
  if (a.length !== b.length) { err('en/' + f, `${b.length} questions, the Chinese page has ${a.length}`); continue; }
  a.forEach(([q, x], i) => { const m = amounts(x), n = amounts(b[i][1], true), miss = [...m].filter(v => !n.has(v)), more = [...n].filter(v => !m.has(v)); if (miss.length || more.length) warnings.push(`en/${f}: different figures in "${b[i][0]}": Chinese ${miss.join(', ') || '-'}, English ${more.join(', ') || '-'}`); });
  const ta = [...doc(f).querySelectorAll('main table')], tb = [...doc('en/' + f).querySelectorAll('main table')];
  if (ta.length !== tb.length) err('en/' + f, `${tb.length} tables, the Chinese page has ${ta.length}`);
  else ta.forEach((t, i) => { const m = amounts([...t.rows].flatMap(r => [...r.cells].map(text)).join(' | ')), n = amounts([...tb[i].rows].flatMap(r => [...r.cells].map(text)).join(' | '), true), miss = [...m].filter(v => !n.has(v)), more = [...n].filter(v => !m.has(v)); if (miss.length || more.length) warnings.push(`en/${f}: different figures in table ${i + 1}: Chinese ${miss.join(', ') || '-'}, English ${more.join(', ') || '-'}`); });
}

/* a team or partner price is never called a developer price, anywhere */
for (const p of PS.filter(p => hasPrice(p) && p.price_source_type !== 'developer_official')) for (const f of files) {
  if (!f.endsWith(`projects/${p.property_id}.html`)) continue;
  if (/建商官網公開起價|Developer's published starting price/.test(text(doc(f).querySelector('main article') || doc(f).body).replace(/[^。.]*(其他|other)[^。.]*/g, '').split(/更多|附近|Nearby|More/)[0])) err(f, 'describes a team or partner price as the developer\'s');
}

/* every page: structured data, canonical, hreflang, pair, links, one click script */
const ids = f => new Set([...page.get(f).matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
const sitemap = read('sitemap.xml'), locs = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]));
const TOURS = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(root, 'data/listing-pages.json'), 'utf8')).pages));
for (const [f, s] of page) {
  const u = O + pageUrl(f), en = f.startsWith('en/'), other = en ? f.slice(3) : 'en/' + f;
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) try { JSON.parse(m[1]); } catch (e) { err(f, 'structured data does not parse: ' + e.message); }
  if (!/<title>[^<]+<\/title>/.test(s) || !/<meta name="description" content="[^"]+"/.test(s)) err(f, 'title or description missing');
  const can = (s.match(/<link rel="canonical" href="([^"]*)"/) || [])[1]; if (can !== u) err(f, `canonical is ${can}`);
  if (!page.has(other)) err(f, 'no page in the other language');
  for (const [l, h] of [['zh-Hant', O + pageUrl(en ? other : f)], ['en', O + pageUrl(en ? f : other)]]) if (!s.includes(`hreflang="${l}" href="${h}"`)) err(f, `hreflang ${l} missing or wrong`);
  /* the Chinese e-books are only handed out on LINE: kept out of search engines, so not in the sitemap. Any other page must be in it, the English e-books too */
  const book = /^ebook\/(?!index\.html)/.test(f);
  if (book !== /<meta name="robots" content="noindex">/.test(s)) err(f, book ? 'an e-book page must be noindex' : 'noindex on a page that should be found');
  if (!book && !locs.has(u)) err('sitemap.xml', 'missing ' + u);
  if ((s.match(/track\('line_click'/g) || []).length !== 1) err(f, 'click-events script missing or doubled');
  if (!s.includes('o.cta_location=')) err(f, 'click-events script is an old version: run sync-tracking.mjs');
  for (const m of s.replace(/<script[\s\S]*?<\/script>/g, '').matchAll(/<(?:a|img|source)\b[^>]*?\s(?:href|src)="([^"]+)"/g)) {
    let h = m[1].replace(/&amp;/g, '&'); if (/^(https?:(?!\/\/bangkokching\.com)|mailto:|tel:|data:|javascript:|line:|\$\{)/.test(h) || h.startsWith('//')) continue;
    const x = new URL(h, u); let r = decodeURIComponent(x.pathname).slice(1); if (r === '' || r.endsWith('/')) r += 'index.html';
    if (!page.has(r) && !fs.existsSync(path.join(root, r))) err(f, 'broken link ' + h);
    /* #listing-<code> on the home page opens that listing's photo tour (index.html); the code must be a listing we have */
    else if (/^#listing-/.test(x.hash) && /^(en\/)?index\.html$/.test(r)) { if (!TOURS.has(decodeURIComponent(x.hash.slice(9)))) err(f, 'link to the tour of an unknown listing ' + h); }
    else if (x.hash && page.has(r) && !x.search && !ids(r).has(decodeURIComponent(x.hash.slice(1)))) err(f, 'link to a missing part of a page ' + h);
  }
}
/* listing pages, both languages: the same check build-listings.mjs runs before it writes them */
for (const [code, zhPath] of Object.entries(JSON.parse(read('data/listing-pages.json')).pages)) for (const en of [false, true]) {
  const f = (en ? 'en' : '') + zhPath, rel = f.replace(/^\//, '');
  if (!page.has(rel)) err(rel, `listing ${code} has no page`);
  else checkListingPage({ html: page.get(rel), en, code, zhPath }).forEach(b => err(rel, b));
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
