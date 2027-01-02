// The parts of the blog articles that follow a rule or come from data, so they are set here and not by hand in each page:
//  - the two small boxes in an article (class "mini": data-slot "mid" and "end"): the next step that fits what the reader is after
//    (PLAN below: e-book, yield calculator, area guide, search ...), never the same offer in every article
//  - the box at the end (class "cta"): in an article about one project, the form link carries that project (/?project=<id>&cta=blog#contact)
//  - the box under the video (class "mini after-video"), in the articles that go with a video of the channel: visitors from YouTube know the video already,
//    so they get the next step on its subject and the e-book right there (VIDEO below, data-cta article_video)
//  - data-cta on these buttons: article_video, article_mid, article_end, article_line, article_form. GA4 gets it as cta_location (scripts/click-events.js)
//  - <!--budget:N--> tables in thailand-property-budget-cash.html: the projects in each price band, from data/properties.json
// A new article needs a line in PLAN (or a project prefix in PROJECT); the script stops when it has none.
// English: js/i18n/src/generated/articles.json, written here. Run: node scripts/build-articles.mjs, then i18n-build and build-en.
import fs from 'fs';
import path from 'path';
import { loadProperties, listed, hasPrice, priceLabel, priceBasisText } from './property-db.mjs';
import { dict, saveDict, esc, projectName, areaName, statusText } from './db-render.mjs';
import { COMPARES } from './compare/content.mjs';
import { withRentSource } from './rent-sources.mjs';

const root = path.resolve(new URL('..', import.meta.url).pathname), dir = path.join(root, 'blog');
const DB = loadProperties(), PS = listed(DB), D = dict(), L = D.L;
const LINEMSG = t => 'https://line.me/R/oaMessage/@bkkhouse/?' + encodeURIComponent(t);

/* next steps: [text, button, link], each text with its English. The e-books are only handed out on LINE: link to the keyword, never to /ebook/<book>.html */
const step = (t, te, b, be, href) => ({ t: L(t, te), b: L(b, be), href });
const S = {
  taxbook: step('想把產權、匯款和稅費一次看懂？', 'Want ownership, remittance and taxes explained in one place?', 'LINE 傳「666」領取稅費手冊', 'Get the tax & legal handbook on LINE', LINEMSG('666')),
  guide: step('想先看完整的市場數據、規則和風險？', 'Want the full picture first: market data, rules and risks?', 'LINE 傳「123」領取置產指南', 'Get the free buyer\'s guide on LINE', LINEMSG('123')),
  calc: step('想用你看中的房子算一次投報？', 'Want to run the yield on a unit you like?', '開啟投報計算器', 'Open the yield calculator', '/#calc'),
  search: step('想看目前有哪些建案和公司旗下二手屋？', 'Want to see the new projects and our own resale units?', '依預算找房', 'Search by budget', '/search/'),
  resale: step('想看公司旗下可買的二手屋？', 'Want to see the resale units we sell ourselves?', '看二手屋', 'See resale units', '/search/?kind=resale'),
  rent: step('想在曼谷租房子？', 'Looking to rent in Bangkok?', '看出租物件', 'See rental listings', '/listings/#rent'),
  areas: step('還沒決定買哪一區？', 'Not sure which area to buy in?', '比較曼谷各區域', 'Compare Bangkok areas', '/areas/'),
  process: step('想知道從下訂到過戶怎麼走？', 'Want to know the steps from booking to transfer?', '看買房 8 步驟', 'See the 8 buying steps', '/blog/thailand-condo-buying-process-costs.html'),
  budget: step('想先算清楚要準備多少錢？', 'Want to work out how much money you need?', '看預算與現金試算', 'See budgets and cash needed', '/blog/thailand-property-budget-cash.html'),
  presale: step('手上有在看的預售案？把建案和單位傳給我，幫你看價格。', null, 'LINE 預約諮詢', null, LINEMSG('預約諮詢')),
  check: step('看到一間，不確定價格合不合理？把建案和單位傳給我，幫你看價格。', 'Found a unit but not sure the price is fair? Send me the project and unit and I will check it for you.', 'LINE 預約諮詢', null, LINEMSG('預約諮詢')),
};
const inArea = a => step('想比較同一區的其他建案？', 'Want to compare other projects in the same area?', '看同區建案與二手屋', 'See projects and resale units nearby', '/search/?area=' + a);
const areaGuide = a => step('想看這一區的交通、租金和其他建案？', 'Want this area\'s transport, rents and other projects?', '看區域指南', 'Open the area guide', `/areas/${a}.html`);

/* general articles: [mid, end]; null = no box there */
const PLAN = {
  'thailand-condo-buying-process-costs': [S.taxbook, S.budget],
  'thailand-property-budget-cash': [S.process, S.search],
  'buy-thailand-property-5-things': [S.taxbook, S.process],
  'thailand-property-pros-cons': [S.guide, S.areas],
  'bangkok-chinese-property-agent': [S.guide, S.process],
  'thailand-relocation-5-pitfalls': [S.guide, S.areas],
  'bangkok-cost-of-living-40k': [S.rent, S.areas],
  'bangkok-new-condo-price-78-percent': [S.guide, S.areas],
  'thailand-foreign-condo-transfers-2026q3': [S.guide, S.areas],
  'thai-baht-20-month-low-2026': [S.budget, S.calc],
  'thailand-appraisal-value-2027': [S.taxbook, S.budget],
  'bangkok-rail-fare-cap-45-baht-2027': [S.areas, S.calc],
  'bangkok-pet-law-2027-condo': [S.guide, S.rent],
  'thailand-entry-fee-450-baht-2027': [S.guide, S.rent],
  'bangkok-property-market-2027-outlook': [S.areas, S.calc],
  'thailand-2027-new-rules-taiwanese': [S.areas, S.guide],
  'bangkok-congestion-charge-50-baht': [S.areas, S.calc],
  'thailand-ev-tax-35-tesla-2027': [S.areas, S.rent],
  'thailand-nominee-crackdown-2026': [S.taxbook, S.process],
  'thailand-property-buying-requirements': [S.taxbook, S.process],
  'what-foreigners-can-buy-thailand': [S.taxbook, S.search],
  'thailand-property-scams': [S.check, S.process],
  'bangkok-renting-guide': [S.rent, S.areas],
  'bangkok-rental-yield-real-cost': [S.calc, S.areas],
  'bangkok-resale-exit': [S.areas, S.resale],
  'check-bangkok-condo-real-price': [S.check, S.resale],
  'bangkok-presale-avoid-markup': [S.presale, S.process],
  'bangkok-condos-under-5m-compare': [null, S.budget],
  'central-grand-rama9': [areaGuide('rama9'), inArea('rama9')],
  /* three projects of one area compared (scripts/build-compare.mjs) */
  ...Object.fromEntries(COMPARES.map(c => [c.slug, [S.calc, inArea(c.area)]])),
};
/* under the video: the step that fits its subject, then the e-book */
const VIDEO = {
  'bangkok-resale-exit': [S.resale, S.guide],
  'check-bangkok-condo-real-price': [S.search, S.guide],
  'bangkok-rental-yield-real-cost': [S.calc, S.guide],
  'bangkok-cost-of-living-40k': [S.rent, S.guide],
  'bangkok-new-condo-price-78-percent': [S.search, S.guide],
  'buy-thailand-property-5-things': [S.search, S.taxbook],
  'thailand-relocation-5-pitfalls': [S.rent, S.guide],
  'central-grand-rama9': [areaGuide('rama9'), S.guide],
};
const AFTER = L('看完影片，接著可以：', 'After the video, you can:'), PROJECT_PAGE = L('看建案完整資料', 'See the full project details');
const blank = h => h.includes('line.me') ? ' target="_blank" rel="noopener"' : '';
const afterVideo = steps => `<div class="mini after-video"><span>${AFTER}</span><div style="display:flex;gap:10px;flex-wrap:wrap">${steps.map((x, i) => `<a class="btn ${blank(x.href) ? 'b-line' : i ? 'b-ghost' : 'b-gold'}" href="${esc(x.href)}"${blank(x.href)} data-cta="article_video">${x.b}</a>`).join('')}</div></div>`;
/* articles about one project, by file-name prefix */
const PROJECT = [[/^aspire-(rama4|sukhumvit-rama4)-/, 'aspire'], [/^goodday-101-/, 'goodday-101'], [/^klos-ratchada7-/, 'klos-ratchada7'], [/^nue-epic-rama9-/, 'nue-rama9'],
  [/^valles-haus-/, 'valles-haus'], [/^xelf-sansiri-/, 'xelf'], [/^xt10-ekkamai-/, 'xt10-ekkamai']];

const box = (s, slot) => { const line = s.href.includes('line.me');
  return `<div class="mini" data-slot="${slot}"><span>${s.t}</span><a class="btn ${line ? 'b-line' : 'b-ghost'}" href="${esc(s.href)}"${line ? ' target="_blank" rel="noopener"' : ''} data-cta="article_${slot}">${s.b}</a></div>`; };

/* the projects whose starting price is in [from, to), cheapest first */
const BANDS = { 1: [0, 3e6], 2: [3e6, 5e6], 3: [5e6, 1e7], 4: [1e7, Infinity] };
const TH = [L('建案', 'Project'), L('起價', 'Starting price'), L('區域', 'Area'), L('銷售狀態', 'Sales status'), L('價格來源', 'Price source')];
function table(n) {
  const [a, b] = BANDS[n];
  const rows = PS.filter(p => hasPrice(p) && p.starting_price >= a && p.starting_price < b).sort((x, y) => x.starting_price - y.starting_price).map(p => '<tr>'
    + `<td><a href="${p.page || `/areas/${p.primary_area}.html`}">${esc(L(projectName(p), projectName(p, true)))}</a></td>`
    + [[priceLabel(p, DB), priceLabel(p, DB, true)], [areaName(p.primary_area), areaName(p.primary_area, true)], [statusText(p), statusText(p, true)], [`${priceBasisText(p)}（${p.price_last_verified}）`, `${priceBasisText(p, true)} (${p.price_last_verified})`]].map(([z, e]) => `<td>${esc(L(z, e))}</td>`).join('') + '</tr>');
  return `<div class="tbl pl"><table><thead><tr>${TH.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

const CRUMB = '<p class="crumb" style="font-size:14px;color:#c4cbd8;margin:0 0 8px"><a href="/" style="color:var(--gold2)">首頁</a> › <a href="/blog/" style="color:var(--gold2)">小靖專欄</a></p>';

let n = 0;
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html') && f !== 'index.html');
for (const f of files) {
  const name = f.slice(0, -5), id = (PROJECT.find(([re]) => re.test(name)) || [])[1], p = id && PS.find(p => p.property_id === id);
  const file = path.join(dir, f), before = fs.readFileSync(file, 'utf8');
  let s = before, plan = PLAN[name];
  /* out first, so the boxes below are counted without it; back in at the end */
  s = s.replace(/\n<div class="mini after-video">[\s\S]*?<\/div><\/div>/, '');
  const minis = [...s.matchAll(/<div class="mini"[^>]*>[\s\S]*?<\/div>/g)].map(m => m[0]);
  if (p) {
    /* a review keeps its own "get the project's full details on LINE" in the middle; the other two lead to what they are about */
    const own = minis[0] && minis[0].includes('line.me') ? minis[0].replace(/ data-slot="\w+"/, '').replace('class="mini"', 'class="mini" data-slot="mid"').replace(/ data-cta="\w+"/, '').replace('<a class="btn', '<a data-cta="article_mid" class="btn').replace('<a data-cta="article_mid" class="btn b-line"', '<a class="btn b-line" data-cta="article_mid"') : null;
    plan = [/-rent-yield$/.test(name) ? S.calc : /-location$/.test(name) ? areaGuide(p.primary_area) : own, inArea(p.primary_area)];
  }
  if (!plan) throw new Error(`blog/${f}: no next step set for this article, add it to PLAN in scripts/build-articles.mjs`);
  const [mid, end] = plan.map((x, i) => x && (typeof x === 'string' ? x : box(x, i ? 'end' : 'mid')));
  /* first box = mid, last box = end; an article without boxes gets the end box before the author's note */
  let i = 0;
  s = s.replace(/<div class="mini"[^>]*>[\s\S]*?<\/div>/g, m => { i++; return minis.length > 1 && i === 1 && mid ? mid : i === minis.length ? end : m; });
  if (!minis.length) { if (!s.includes('<aside class="author"')) throw new Error(`blog/${f}: no place for the end box`); s = s.replace('<aside class="author"', () => end + '\n<aside class="author"'); }
  s = s.replace(/<div class="cta">[\s\S]*?<\/div><\/div>/, m => m
    .replace(/<a class="btn b-line"(?: data-cta="\w+")?/, '<a class="btn b-line" data-cta="article_line"')
    .replace(/<a class="btn b-gold"(?: data-cta="\w+")? href="[^"]*">[^<]*<\/a>/, `<a class="btn b-gold" data-cta="article_form" href="/?${id ? `project=${id}&amp;` : ''}cta=blog#contact">${id ? '詢問這個建案' : '免費預約需求評估'}</a>`));
  for (const x of ['data-slot="end"', 'data-cta="article_line"', 'data-cta="article_form"']) if (!s.includes(x)) throw new Error(`blog/${f}: could not place ${x}`);
  s = s.replace(/<!--budget:(\d)-->[\s\S]*?<!--\/budget-->/g, (_, k) => `<!--budget:${k}-->${table(k)}<!--/budget-->`);
  if (/"@type": ?"VideoObject"/.test(s)) {
    const steps = p ? [{ b: PROJECT_PAGE, href: p.page }, S.guide] : VIDEO[name];
    if (!steps || !steps[0].href) throw new Error(`blog/${f}: no next step under the video, add it to VIDEO in scripts/build-articles.mjs`);
    if (!/<div class="vid">[\s\S]*?<\/iframe><\/div>/.test(s)) throw new Error(`blog/${f}: no video on the page`);
    s = s.replace(/<div class="vid">[\s\S]*?<\/iframe><\/div>/, m => m + '\n' + afterVideo(steps));
  }
  /* where the article sits on the site: a line above its title, and the same in the structured data */
  if (!s.includes('class="crumb"')) s = s.replace('<header class="hd"><div class="w2">', m => m + CRUMB);
  if (!s.includes('"BreadcrumbList"')) s = s.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, a, j, z) => { const d = JSON.parse(j), h1 = JSON.parse(j)['@graph'][0].headline;
    d['@graph'].push({ '@type': 'BreadcrumbList', itemListElement: [['首頁', '/'], ['小靖專欄', '/blog/'], [h1, `/blog/${f}`]].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: 'https://bangkokching.com' + u })) });
    return a + JSON.stringify(d) + z; });
  for (const x of ['class="crumb"', '"BreadcrumbList"']) if (!s.includes(x)) throw new Error(`blog/${f}: could not place ${x}`);
  if (p && /-rent-yield$/.test(name)) s = withRentSource(s, id, /租金/);
  if (s !== before) { fs.writeFileSync(file, s); n++; }
}
saveDict('articles', D);
console.log(`articles: ${files.length} checked, ${n} updated`);
