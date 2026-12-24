// The company's own resale and rental units on each area guide (areas/<slug>.html).
// scripts/build-listings.mjs (hourly) saves a short summary of every listing in data/listing-pages.json (items) and
// rewrites the block between <!--listings--> and <!--/listings--> on each area page; scripts/build-areas.mjs fills the
// same block from that summary when it rebuilds the pages. English comes from js/i18n/src/core.json and patterns.js,
// so the block is translated like the rest of the page by scripts/build-en.mjs.
// Which area a unit belongs to: its project name first (some sheet "Area" values are station names or a
// neighbouring district), then the sheet's Area value. Units that fit no area guide are left out.
import fs from 'fs';
import path from 'path';

export const AREA_LISTINGS = {
  'rama9': {
    en: 'Rama 9 / Ratchada',
    name: 'Rama 9／Ratchada',
    areas: ['rama 9', 'ratchada', 'huai khwang', 'phetchaburi', 'makkasan'],
    names: ['tc green', 'cobe ratchada-rama 9'],
  },
  'rama4': {
    en: 'Rama 4 / Phra Khanong',
    name: 'Rama 4／Phra Khanong',
    areas: ['rama 4', 'phra khanong'],
    names: ['life rama 4 - asoke', 'aspire sukhumvit rama4', 'ideo sukhumvit rama 4', 'life sukhumvit 48', 'oka haus sukhumvit 36'],
  },
  'thonglor-ekkamai': {
    en: 'Thong Lo / Ekkamai',
    name: '通羅／Ekkamai',
    areas: ['thonglor', 'thong lo', 'ekkamai'],
    names: [],
  },
  'onnut-udomsuk': {
    en: 'On Nut / Udomsuk / Bang Na',
    name: 'On Nut／Udomsuk／Bang Na',
    areas: ['on nut', 'onnut', 'bang chak', 'punnawithi', 'udomsuk', 'udom suk', 'bang na', 'bangna', 'bearing'],
    names: [],
  },
  'charoen-nakhon': {
    en: 'Charoen Nakhon Riverside',
    name: 'Charoen Nakhon 河岸',
    areas: ['charoen nakhon', 'charoennakhon'],
    names: ['chapter charoennakhon-riverside', 'chapter charoennakhorn-riverside'],
  },
  'asoke-phromphong': {
    en: 'Asoke / Phrom Phong',
    name: 'Asoke／Phrom Phong',
    areas: ['asoke', 'asok', 'phrom phong'],
    names: ['park 24', 'the seed musee sukhumvit 26'],
  },
  /* the order matters: a unit goes to the first area that knows one of its area names */
  'silom-sathorn': {
    en: 'Silom / Sathorn',
    name: 'Silom／Sathorn',
    areas: ['silom', 'sathorn', 'lumpini', 'lumphini', 'sala daeng', 'chong nonsi', 'saphan taksin'],
    names: ['the cube urban sathorn - chan'],
  },
  'ploenchit-chidlom': {
    en: 'Phloen Chit / Chit Lom',
    name: 'Phloen Chit／Chit Lom',
    areas: ['ploenchit', 'phloen chit', 'chidlom', 'chit lom', 'lang suan', 'langsuan'],
    names: [],
  },
  'ari-saphankhwai': {
    en: 'Ari / Saphan Khwai',
    name: 'Ari／Saphan Khwai',
    areas: ['ari', 'saphan kwai', 'saphan khwai', 'sanam pao'],
    names: [],
  },
  'phayathai-ratchathewi': {
    en: 'Phaya Thai / Ratchathewi',
    name: 'Phaya Thai／Ratchathewi',
    areas: ['phaya thai', 'phayathai', 'ratchathewi', 'victory monument'],
    names: [],
  },
  'ladprao-chatuchak': {
    en: 'Lat Phrao / Chatuchak',
    name: 'Lat Phrao／Chatuchak',
    areas: ['lat phrao', 'ladprao', 'chatuchak', 'jatujak', 'mo chit'],
    names: [],
  },
};

const toks = a => (a || '').split(/\s*,\s*/).map(s => s.trim().toLowerCase().replace(/\s+/g, ' ')).filter(Boolean);
export function areaOf(x) {
  const n = (x.n || '').toLowerCase().replace(/\s+/g, ' ');
  for (const [slug, a] of Object.entries(AREA_LISTINGS)) if (a.names.includes(n)) return slug;
  const t = toks(x.area);
  for (const [slug, a] of Object.entries(AREA_LISTINGS)) if (t.some(v => a.areas.includes(v))) return slug;
  return null;
}

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const baht = n => '฿' + Math.round(n).toLocaleString('en-US');
const SHOW = 6;

export const AREA_LISTINGS_CSS = '.alst .lgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px;margin:8px 0 10px}'
  + '.alst .lc{display:block;background:var(--card);border:1px solid var(--bd);border-radius:14px;overflow:hidden;text-decoration:none;line-height:1.55;color:inherit}.alst .lc:hover{border-color:var(--gold)}'
  + '.alst .lc img,.alst .lc .noimg{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;background:var(--soft)}.alst .lc .noimg{display:grid;place-items:center;color:var(--mute);font-size:14px}'
  + '.alst .lc div{padding:10px 12px 12px}.alst .lc b{display:block;font-size:16px}.alst .lc .pr{display:block;color:#8a5a00;font-weight:700}.alst .lc small{display:block;color:var(--mute);font-size:13px}'
  + '.alst h3{margin:18px 0 4px;font-size:18px}.alst .more{margin:0 0 8px;font-size:15px}.alst .more a{color:#8a6420;font-weight:700}';

const card = x => `<a class="lc" href="${esc(x.zhPath)}">${x.img ? `<img src="${esc(x.img)}" alt="${esc(x.n)}" loading="lazy" width="480" height="300">` : '<span class="noimg">LINE 索取照片</span>'}<div><b>${esc(x.n)}</b><span class="pr">${esc(x.pr)}</span><small>${x.area ? esc(x.area) + ' · ' : ''}<span>${esc(x.ty)}</span>${x.size ? ` · ${x.size} ㎡` : ''}</small></div></a>`;

/* the block for one area; empty when the company has no unit there right now */
export function listingBlock(slug, items) {
  const a = AREA_LISTINGS[slug], mine = items.filter(x => areaOf(x) === slug);
  if (!a || !mine.length) return '';
  const by = m => mine.filter(x => x.mode === m).sort((p, q) => p.price - q.price);
  const sale = by('sale'), rent = by('rent');
  const med = xs => { const v = xs.filter(x => x.size > 0).map(x => x.price / x.size); return v.length >= 3 ? median(v) : 0; };
  const ms = med(sale), mr = med(rent);
  const stats = [ms ? `<li>出售物件每平方米單價中位數約 ${baht(ms)}。</li>` : '', mr ? `<li>出租物件每平方米月租中位數約 ${baht(mr)}。</li>` : ''].join('');
  const group = (xs, m) => !xs.length ? '' : `<h3>${m === 'sale' ? '出售中' : '出租中'}</h3><div class="lgrid">${xs.slice(0, SHOW).map(card).join('')}</div>`
    + (xs.length > SHOW ? `<p class="more"><a href="/listings/#${m}">看這一區全部 ${xs.length} 間${m === 'sale' ? '出售' : '出租'}物件 →</a></p>` : '');
  return `<section class="alst" id="listings"><h2>小靖手上的 ${a.name} 物件</h2>`
    + `<p>目前有 ${sale.length} 間出售、${rent.length} 間出租物件，都是誠境物業管理旗下物件，每小時與物件表同步。</p>`
    + (stats ? `<ul class="pts">${stats}</ul>` : '')
    + group(sale, 'sale') + group(rent, 'rent')
    + (sale.length ? '<p class="vcap">二手屋出售僅限誠境物業管理旗下物件，暫不接受外部屋主委託出售或代售。</p>' : '')
    + '</section>';
}

/* summary of one listing, as build-listings.mjs saves it */
/* slug: the area guide the unit belongs to (null outside them), used by the search page (search/index.html) */
export const summary = (x, pr, ty, img) => ({ code: x.code, mode: x.mode, n: x.n, area: x.area, ty, size: x.size, price: x.price, pr, zhPath: x.zhPath, img: img || '', slug: areaOf(x) });

/* rewrite the block on every area page that has the markers; returns how many pages changed */
export function injectAreaListings(root, items) {
  let n = 0;
  for (const slug of Object.keys(AREA_LISTINGS)) {
    const f = path.join(root, 'areas', slug + '.html');
    if (!fs.existsSync(f)) continue;
    const s = fs.readFileSync(f, 'utf8');
    const t = s.replace(/<!--listings-->[\s\S]*?<!--\/listings-->/, () => '<!--listings-->' + listingBlock(slug, items) + '<!--/listings-->');
    if (t !== s) { fs.writeFileSync(f, t); n++; }
  }
  return n;
}
