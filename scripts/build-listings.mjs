// Writes a page for every listing on the company listing sheet, in Chinese (listings/) and English (en/listings/),
// plus an index of all listings, so search engines can find and show each unit. Runs hourly in the workflow,
// after fetch-listing-photos.mjs and pick-listing-covers.mjs. Pages of listings that left the sheet are removed,
// and so are listings whose Google Photos album no longer opens (data/listing-links.json, check-listing-links.mjs).
// Also writes data/listing-pages.json (code → page, which the home page uses to link each card to its page, and a short
// summary of each listing), and refreshes the company's units on each area guide (scripts/area-listings.mjs).
// Shows only what the home page already shows: project, area, type, size, floor, price, photos. Never unit or house numbers.
// On top of that, each page works out from the sheet itself: price per sq m, the median for the same area and project,
// an estimated gross yield (sale) from rents of similar units, and, from data/condo-profiles.json, the development's
// developer, year, size, design idea, facilities and nearest station.
// Photos the pages show are saved in img/listings/ as WebP (needs sharp), so the pages don't hang on Google's links;
// a photo that can't be saved yet falls back to its Google link, and saved photos no page uses any more are deleted.
// Needs jsdom (for the English menu and footer) and sharp. Run: node scripts/build-listings.mjs
// For a test without the network: LISTINGS_CSV_DIR=dir with sale.csv and rent.csv.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { translatePage, hreflang } from './build-en.mjs';
import { checkListingPage } from './listing-page-check.mjs';
import { AREA_LISTINGS, areaOf, summary, injectAreaListings } from './area-listings.mjs';

const ORIGIN = 'https://bangkokching.com';
const root = path.resolve(new URL('..', import.meta.url).pathname);
const SHEET = '1Ge0EZTBJZLOGC6FzoX4pUQcmpNg7Dze3bkppj3FldO4', GID = { sale: '1250657676', rent: '0' };
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const json = (f, d) => { try { return JSON.parse(read(f)); } catch { return d; } };

/* ---------- data ---------- */
const csv = t => { const out = []; let r = [], f = '', q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++ } else q = false } else f += c } else if (c === '"') q = true; else if (c === ',') { r.push(f); f = '' } else if (c === '\n') { r.push(f); out.push(r); r = []; f = '' } else if (c !== '\r') f += c } if (f || r.length) { r.push(f); out.push(r) } return out };
async function sheet(m) {
  if (process.env.LISTINGS_CSV_DIR) return fs.readFileSync(path.join(process.env.LISTINGS_CSV_DIR, m + '.csv'), 'utf8');
  const r = await fetch(`https://docs.google.com/spreadsheets/d/${SHEET}/gviz/tq?tqx=out:csv&gid=${GID[m]}`);
  if (!r.ok) throw new Error('sheet ' + m + ': HTTP ' + r.status);
  return r.text();
}
const num = p => +String(p).replace(/[^\d.]/g, '') || 0;
function rows(t, mode) {
  const [h, ...rs] = csv(t); const ix = k => h.findIndex(x => x.trim().toLowerCase() === k.toLowerCase());
  const I = { s: ix('Management'), c: ix('SIC CODE'), n: ix('Condo Project'), f: ix('Fl'), z: ix('Size'), p: ix('Price'), t: ix('Type'), a: ix('Area'), l: ix('Link Pic'), d: ix('Check-Out_Date') };
  if ([I.s, I.c, I.n, I.p].some(i => i < 0)) throw new Error('sheet ' + mode + ': columns changed');
  return rs.filter(r => r[I.n] && r[I.p] && r[I.c] && /^(available|pending)$/i.test((r[I.s] || '').trim())).map(r => ({
    mode, code: r[I.c].trim(), n: r[I.n].trim().replace(/\s+/g, ' '), fl: (r[I.f] || '').trim(), size: +r[I.z] || 0, price: num(r[I.p]),
    type: (r[I.t] || '').trim(), area: (r[I.a] || '').trim().replace(/\s+/g, ' '), pic: /^https:\/\//.test(r[I.l] || '') ? r[I.l].trim() : '',
    pend: /pending/i.test(r[I.s]), date: I.d >= 0 ? (r[I.d] || '').trim() : ''
  })).filter(x => x.price > 0);
}

/* ---------- wording ---------- */
const typeOf = (t, en) => {
  const dup = /duplex/i.test(t), comb = /combined/i.test(t), m = t.match(/(\d)\s*B\s*(\d)\s*B/i);
  if (/^studio$/i.test(t)) return en ? 'Studio' : '套房';
  if (m) return en ? `${dup ? 'Duplex, ' : ''}${m[1]} bed ${m[2]} bath${comb ? ' (combined unit)' : ''}` : `${dup ? '樓中樓 ' : ''}${m[1]} 房 ${m[2]} 衛${comb ? '（合併戶）' : ''}`;
  if (dup) return en ? 'Duplex' : '樓中樓';
  return t;
};
const beds = t => { if (/^studio$/i.test(t)) return 0; const m = t.match(/(\d)\s*B\s*(\d)\s*B/i); return m ? +m[1] : null; };
const wan = n => n >= 1e4 ? (n / 1e4).toLocaleString('zh-TW', { maximumFractionDigits: 1 }) + ' 萬' : n.toLocaleString('en-US');
const priceOf = (x, en) => x.mode === 'sale'
  ? (en ? 'THB ' + (x.price >= 1e6 ? +(x.price / 1e6).toFixed(2) + 'M' : x.price.toLocaleString('en-US')) : wan(x.price) + '泰銖')
  : (en ? '฿' + x.price.toLocaleString('en-US') + '/month' : '฿' + x.price.toLocaleString('en-US') + '／月');
const ping = s => (s * .3025).toFixed(1);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const slug = c => c.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* Resale units on the site are the company's own stock; the company does not take outside owners' units to sell.
   OWN_NOTE goes on the listing index (under "For sale") and OWN_LINE on each sale page. Keep both languages in step. */
const OWN_NOTE = en => en
  ? `<section class="own" aria-labelledby="own-h"><h2 id="own-h">About our resale listings</h2><p>The resale units for sale on this site are CERTA's own current listings, offered to anyone looking to buy in Bangkok.</p><p>Our resale sales are limited to the company's own units. We do not currently take on units from outside owners to sell or market on their behalf.</p><p>If a unit interests you, message Sean on LINE for the latest price, condition and purchase details.</p></section>`
  : `<section class="own" aria-labelledby="own-h"><h2 id="own-h">關於公司旗下二手屋物件</h2><p>本網站的二手屋出售物件，為誠境物業管理旗下現有的銷售物件，提供有意在曼谷購屋的客戶查詢與諮詢。</p><p>目前二手屋銷售僅限公司旗下物件，暫不接受外部屋主委託出售或代售。</p><p>對物件有興趣，歡迎用 LINE 聯絡小靖，了解最新價格、屋況與購買資訊。</p></section>`;
const OWN_LINE = en => en
  ? `<p class="own"><b>About this resale unit</b>This unit is one of CERTA's own listings for sale. Our resale sales are limited to the company's own units; we do not currently take on units from outside owners to sell on their behalf.</p>`
  : `<p class="own"><b>關於這間二手屋</b>這間為誠境物業管理旗下現有的銷售物件。目前二手屋銷售僅限公司旗下物件，暫不接受外部屋主委託出售或代售。</p>`;
const LINEMSG = t => 'https://line.me/R/oaMessage/@bkkhouse/?' + encodeURIComponent(t);
const baht = n => '฿' + Math.round(n).toLocaleString('en-US');
const toks = a => (a || '').split(/\s*,\s*/).map(s => s.trim().toLowerCase()).filter(Boolean);
const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const avg = a => a.reduce((s, v) => s + v, 0) / a.length;
const perSqm = x => x.size > 0 ? x.price / x.size : 0;
const pct = r => Math.round(Math.abs(r) * 100);
// walking distance: metres under 1 km, else km
const dist = (m, en) => m >= 1000 ? (en ? `${(m / 1000).toFixed(1)} km` : `${(m / 1000).toFixed(1)} 公里`) : (en ? `${m} m` : `${m} 公尺`);
const near = sta => sta && sta.s && !(sta.m > 800);

/* ---------- photos saved on the site ---------- */
const IMG = 'img/listings';
const imgFile = (u, w, h) => `${IMG}/${crypto.createHash('sha1').update(u).digest('hex').slice(0, 16)}-${w}x${h}.webp`;
let sharp = null;
try { sharp = (await import('sharp')).default; } catch { console.log('sharp not installed: pages keep Google photo links'); }
const keepImg = new Set(), imgStat = { saved: 0, had: 0, failed: 0 };
const t0 = Date.now(), BUDGET = +process.env.PHOTO_BUDGET_MS || 8 * 60 * 1000; // the rest waits for the next hourly run
async function saveImg(u, w, h) {
  const f = imgFile(u, w, h), p = path.join(root, f); keepImg.add(f);
  if (fs.existsSync(p)) { imgStat.had++; return '/' + f; }
  if (!sharp || Date.now() - t0 > BUDGET) return null;
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(`${u}=w${w}-h${h}-c`, { signal: AbortSignal.timeout(20000) });
      if (!r.ok) { if (r.status === 404 || r.status === 403) break; throw new Error('HTTP ' + r.status); }
      const out = await sharp(Buffer.from(await r.arrayBuffer())).resize(w, h, { fit: 'cover' }).webp({ quality: 74 }).toBuffer();
      fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, out); imgStat.saved++; return '/' + f;
    } catch { }
  }
  imgStat.failed++; return null;
}
// the Google link stays as the fallback, so a photo that isn't saved yet still shows
const img = (x, i, w, h) => (x.local[`${i}:${w}x${h}`]) || `${x.photos[i]}=w${w}-h${h}-c`;
const SIZES = i => i ? [[640, 480]] : [[1280, 720], [480, 300]];

/* ---------- related reading, by listing type ---------- */
const PROJECT_PAGES = { 'aspire sukhumvit rama4': '/projects/aspire.html', 'life rama 4 - asoke': '/projects/life-rama4-asoke.html' };
const READ = {
  sale: ['check-bangkok-condo-real-price', 'bangkok-rental-yield-real-cost', 'bangkok-resale-exit'],
  rent: ['thailand-relocation-5-pitfalls', 'bangkok-cost-of-living-40k', 'buy-thailand-property-5-things']
};
const h1Of = f => { try { return read(f).match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, '').trim(); } catch { return ''; } };
const posts = Object.fromEntries(Object.entries(READ).map(([m, slugs]) => [m, slugs.map(s => ({ s, zh: h1Of(`blog/${s}.html`), en: h1Of(`en/blog/${s}.html`) })).filter(p => p.zh)]));

/* ---------- shared parts, taken from the project pages so the look stays the same ---------- */
const tplPage = read('projects/index.html');
const headTop = tplPage.match(/^[\s\S]*?<script src="\/js\/i18n\.js[^"]*"><\/script>/)[0].replace(/^<!DOCTYPE html><html[^>]*><head>/i, '');
const fonts = tplPage.match(/<link rel="preconnect"[\s\S]*?<\/noscript>/)[0];
const style = tplPage.match(/<style>[\s\S]*?<\/style>/)[0];
const icons = tplPage.match(/<link rel="(?:icon|apple-touch-icon)"[^>]*>/g).join('');
const navHtml = tplPage.match(/<nav>[\s\S]*?<\/nav>/)[0];
// GTM noscript, click events (line_click, consult_click…) and the desktop LINE QR code, as on every other page
const bodyTop = tplPage.match(/<noscript>[\s\S]*?(?=<nav>)/)[0];
const footHtml = tplPage.match(/<footer>[\s\S]*$/)[0].replace(/<\/body>\s*<\/html>\s*$/, '');
const extra = `<style>
.lgal{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin:0 0 24px}
.lgal .ph{position:relative;display:block;padding:0;border:0;background:none;cursor:zoom-in;border-radius:12px;overflow:hidden}.lgal .ph:first-child{grid-column:1/-1}
.lgal img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;background:var(--soft);transition:transform .3s}.lgal .ph:first-child img{aspect-ratio:16/9}.lgal .ph:hover img{transform:scale(1.03)}
.lgal .more{position:absolute;inset:0;display:grid;place-items:center;background:rgba(12,26,51,.55);color:#fff;font-size:22px;font-weight:700}
.lgal .all{position:absolute;right:12px;bottom:12px;background:rgba(12,26,51,.8);color:#fff;font-size:14px;border-radius:999px;padding:4px 14px}
dialog.lbx{width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:rgba(5,10,20,.96);color:#fff}dialog.lbx::backdrop{background:rgba(5,10,20,.96)}
.lbx img{position:absolute;inset:56px 64px;width:calc(100% - 128px);height:calc(100% - 112px);object-fit:contain}
.lbx button{position:absolute;background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:999px;width:48px;height:48px;font-size:26px;line-height:1;cursor:pointer}.lbx button:hover{background:rgba(255,255,255,.25)}
.lbx .x{top:10px;right:12px}.lbx .pv{left:10px;top:50%;margin-top:-24px}.lbx .nx{right:10px;top:50%;margin-top:-24px}.lbx .ct{position:absolute;top:20px;left:0;right:0;text-align:center;font-size:15px;color:#c4cbd8}
@media(max-width:640px){.lbx img{inset:56px 0;width:100%}.lbx .pv,.lbx .nx{top:auto;bottom:12px;margin:0}}
.facts{display:flex;gap:10px;flex-wrap:wrap;margin:6px 0 0;padding:0;list-style:none}.facts li{background:rgba(255,255,255,.08);border:1px solid rgba(201,155,70,.45);border-radius:999px;padding:2px 12px;font-size:14px}
.lprice{font-family:"Noto Serif TC",serif;font-weight:900;font-size:clamp(26px,4vw,34px);color:var(--gold2);margin:6px 0 0}
dl.spec{display:grid;grid-template-columns:max-content 1fr;gap:8px 18px;background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:16px 18px;margin:0 0 16px}dl.spec dt{color:var(--mute)}dl.spec dd{margin:0;font-weight:700}
.flag{display:inline-block;font-size:13px;font-weight:700;border-radius:999px;padding:2px 12px;margin-left:8px;background:#e8f7ee;color:#0a7a3e}.flag.p{background:#fff4dc;color:#8a5a00}
.lgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px;margin:0 0 24px}
.lc{display:block;background:var(--card);border:1px solid var(--bd);border-radius:14px;overflow:hidden;text-decoration:none;line-height:1.55}.lc:hover{border-color:var(--gold)}
.lc img,.lc .noimg{width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;background:var(--soft)}.lc .noimg{display:grid;place-items:center;color:var(--mute);font-size:14px}
.lc div{padding:10px 12px 12px}.lc b{display:block;font-size:16px}.lc .pr{color:#8a5a00;font-weight:700}.lc small{display:block;color:var(--mute);font-size:13px}
.ogal{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin:8px 0 10px}.ogal a{position:relative;display:block;border-radius:12px;overflow:hidden}.ogal img{display:block;width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;background:var(--soft)}.ogal span{position:absolute;left:8px;bottom:8px;background:rgba(12,26,51,.8);color:#fff;font-size:13px;border-radius:999px;padding:1px 10px}
.lcw{position:relative}.lcw .lc{height:100%}
.shr{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid rgba(201,155,70,.6);background:rgba(12,26,51,.78);color:#fff;font:inherit;font-size:14px;font-weight:700;cursor:pointer}.shr:hover{background:rgba(12,26,51,.95)}
.lcw .shr{position:absolute;top:8px;right:8px;min-height:36px;padding:0 12px;font-size:13px}
.hd .pr2{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin:6px 0 0}.hd .pr2 .shr{margin-left:auto;gap:4px;min-height:30px;padding:0 10px;font-size:10.5px}.hd .pr2 .lprice{margin:0}
.mbar{transition:transform .25s}.mbar.hide{transform:translateY(110%)}
.hcta{display:flex;gap:10px;flex-wrap:wrap;margin:16px 0 0}.hcta .btn{min-height:48px;padding:0 22px;font-size:16px}.hnote{margin:10px 0 0;font-size:14px;color:#c4cbd8}
@media(max-width:720px){.hcta .btn{flex:1 1 auto}}
.shtoast{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);background:#0c1a33;color:#fff;border:1px solid var(--gold);border-radius:999px;padding:10px 18px;font-size:15px;z-index:60;box-shadow:0 10px 30px -10px rgba(0,0,0,.5)}
.lgal .all{top:12px;bottom:auto}
.w3{max-width:1100px;margin:0 auto}.crumb{font-size:14px;color:#c4cbd8;margin:0 0 8px}.crumb a{color:var(--gold2)}
.own{background:var(--soft);border-left:3px solid var(--gold);border-radius:12px;padding:14px 18px;margin:0 0 24px;font-size:15px;line-height:1.75}.own h2,.own b{display:block;font-size:17px;margin:0 0 4px;padding:0;border:0;font-family:inherit;line-height:1.5}.own p{margin:4px 0 0}
</style>
<script>
/* share a listing: the phone's share sheet where there is one, else copy the link */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.shr');if(!b)return;e.preventDefault();e.stopPropagation();
 var en=location.pathname.indexOf('/en/')===0,u=location.origin+(en?'/en':'')+b.getAttribute('data-u'),t=b.getAttribute('data-t');
 var done=function(m){var o=document.createElement('div');o.className='shtoast';o.setAttribute('role','status');o.textContent=m;document.body.appendChild(o);setTimeout(function(){o.remove()},2200)};
 if(window.track)track('listing_share',{listing_code:b.getAttribute('data-c'),where:b.closest('.lcw')?'card':'page'});
 var copy=function(){var i=document.createElement('textarea');i.value=u;i.style.position='fixed';i.style.opacity='0';document.body.appendChild(i);i.select();try{document.execCommand('copy');done(en?'Link copied':'已複製連結')}catch(x){prompt(en?'Copy this link:':'複製這個連結：',u)}i.remove()};
 var clip=function(){if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){done(en?'Link copied':'已複製連結')},copy);else copy()};
 if(navigator.share)navigator.share({title:t,url:u}).catch(function(x){if(!x||x.name!=='AbortError')clip()});else clip();
},true);
/* the phone's bottom bar waits until the visitor scrolls, so it never covers the first photo,
   and while the header's own buttons (#hcta) are on screen, so the same buttons never show twice */
(function(){var v=false,f=function(){var b=document.querySelector('.mbar');if(b)b.classList.toggle('hide',scrollY<140||v)};addEventListener('scroll',f,{passive:true});
 addEventListener('DOMContentLoaded',function(){var h=document.getElementById('hcta');if(h&&'IntersectionObserver' in window)new IntersectionObserver(function(es){v=es[0].isIntersecting;f()}).observe(h);f()})})();
</script>`;

const PEV = read('scripts/property-events.js').replace(/^\/\/.*\n/gm, '').trim();
function page({ zhPath, lang, title, desc, image, ld, body, mbar, item }) {
  const en = lang === 'en', url = ORIGIN + zhPath;
  const html = `<!DOCTYPE html><html lang="zh-Hant"><head>${headTop}
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:locale" content="zh_TW"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">${image ? `<meta property="og:image" content="${esc(image)}">` : ''}<meta property="og:site_name" content="曼谷小靖 Sean">
<link rel="canonical" href="${url}">
${icons}${fonts}${style}${extra}<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script></head><body>
${bodyTop}${navHtml}
${body}
${mbar ? footHtml.replace(/<div class="mbar"[^>]*>[\s\S]*?<\/div>/, mbar) : footHtml}${item ? `<script>window.BC_ITEM=${JSON.stringify(item).replace(/</g, '\\u003c')};\n${PEV}</script>` : ''}</body></html>`;
  const zh = hreflang(html, url, ORIGIN + '/en' + zhPath);
  return en ? translatePage(zh, zhPath).html : zh;
}

/* ---------- pages ---------- */
/* what makes a unit worth more, in an agent's words: brand, location, floor, station, size */
const PREMIUM = /^(noble|ashton|the esse|park origin|park 24|khun by yoo|the residences at mandarin oriental|the reserve|quattro|hq by sansiri|98 wireless|supalai icon|oka haus|the fine|mayfair place|belle grand|rhythm)\b/i;
const PRIME = ['thonglor', 'ekkamai', 'phrom phong', 'asoke', 'chidlom', 'ploenchit', 'lumpini', 'sathorn', 'silom', 'saphan taksin', 'punnawithi'];
function valueOf(x, en, fl) {
  const sale = x.mode === 'sale', v = [], a = toks(x.area), n = esc(x.n);
  if (PREMIUM.test(x.n)) v.push(en
    ? `${n} is from its developer's premium line: better materials, facilities and building management than a standard project, and a name that buyers and tenants recognise on the resale and rental market.`
    : `${n} 屬於開發商的高端產品線，建材用料、公設規劃與物業管理都比一般建案高一個等級，在二手與租賃市場的品牌認可度高。`);
  const prime = a.find(t => PRIME.includes(t.replace(/\s+/g, ' ')));
  if (prime) v.push(en
    ? `It is in ${esc(x.area)}${sale ? `, one of Bangkok's prime areas and popular with expats and Japanese and Korean tenants. How easily a unit rents or resells still depends on prices in the building, the floor and its condition.` : `, one of Bangkok's prime areas and popular with expats and Japanese and Korean tenants.`}`
    : `位在 ${esc(x.area)} 精華生活圈${sale ? `，是外派人士與日韓租客常找房的地段。將來好不好租、好不好轉手，還要看同棟行情、樓層與屋況。` : `，是外派人士與日韓租客常找房的地段。`}`);
  else if (a.includes('rama 9')) v.push(en
    ? 'Rama 9 is Bangkok\'s new central business district: new malls, offices and the Orange Line keep adding to the area, so its value is still growing.'
    : 'Rama 9 是曼谷的新商業中心（New CBD），大型商場、辦公大樓與橘線地鐵陸續到位，區域價值仍在成長。');
  if (fl >= 20) v.push(en
    ? `On floor ${fl}: a high floor gets a better view, more light and more privacy. High floors carry a premium in every building, and rent and resell more easily.`
    : `位在 ${fl} 樓高樓層，景觀、採光與隱私都更好；同一棟高樓層本來就有溢價，出租與轉手也更有競爭力。`);
  if (near(x.sta)) v.push(en
    ? `Close to ${esc(x.sta.s)}${x.sta.m ? ` (about ${dist(x.sta.m, true)})` : ''}: units on the rail lines rent out faster, and the easy commute matters to people who live in them too.`
    : `鄰近 ${esc(x.sta.s)}${x.sta.m ? `（約 ${dist(x.sta.m)}）` : ''}，捷運沿線物件出租空檔短，自住通勤也方便。`);
  if (x.size >= 60) v.push(en
    ? `${x.size} sq m is a size new projects in central Bangkok rarely build any more; families and senior expats have few choices, and that scarcity supports the price.`
    : `${x.size} 平方米的大坪數在市中心新案越來越少見，家庭與高階外派的選擇有限，稀缺性支撐了價格。`);
  else if (sale && x.size && x.size < 35) v.push(en
    ? 'A compact size keeps the total price low, and it is the size most renters in Bangkok look for, so it lets quickly.'
    : '小坪數總價門檻低，也是曼谷租屋市場最搶手的坪數，出租去化快。');
  v.push(en
    ? `To judge the price properly, ask Sean's team for recent ${sale ? 'sale prices' : 'rents'} in the same building and how this unit's condition and fit-out compare, before you ${sale ? 'make an offer' : 'agree on the rent'}.`
    : `想更準確判斷值不值得，可以請小靖團隊整理同棟近期${sale ? '成交價' : '租金'}，以及屋況、裝修與家具的比較，再決定${sale ? '出價' : '是否承租或議價'}。`);
  return v;
}

/* building and facility photos from the developer's own page (scripts/fetch-official-photos.mjs) */
const OFFICIAL = json('data/condo-official-photos.json', {}).projects || {};
function officialGallery(x, en) {
  const o = OFFICIAL[x.n.toLowerCase()]; if (!o || !o.photos || !o.photos.length) return '';
  const dev = x.pro ? (en ? x.pro.dev_en : x.pro.dev) : '';
  return `<div class="ogal">${o.photos.map(ph => `<a href="${esc(ph.src)}" target="_blank" rel="noopener"><img src="${esc(ph.src)}" alt="${esc(x.n)} ${en ? 'official image' : '官方圖片'}" width="${ph.w}" height="${ph.h}" loading="lazy" decoding="async"></a>`).join('')}</div>
<p style="font-size:13px;color:var(--mute);margin-top:-4px">${en ? `Images: <a href="${esc(o.source)}" target="_blank" rel="noopener">${esc(dev)} official website</a>. Renderings and photos may differ from the finished building.` : `圖片來源：<a href="${esc(o.source)}" target="_blank" rel="noopener">${esc(dev)} 官網</a>。透視圖與實景可能有差異。`}</p>`;
}

/* about the development: developer, year, size, design idea, facilities (data/condo-profiles.json) */
function profile(x, en) {
  const p = x.pro; if (!p) return '';
  const n = esc(x.n), house = /house/i.test(p.scale_en);
  const intro = en
    ? `${n} was developed by ${esc(p.dev_en)}${p.year ? ` and completed in ${p.year}` : ''}: ${esc(p.scale_en)}.`
    : `${n} 由 ${esc(p.dev)} 開發${p.year ? `，${p.year} 年完工` : ''}，${house ? '是' : '規模為 '}${esc(p.scale)}。`;
  return `<h2>${en ? `About ${n}` : `${n} 社區介紹`}</h2>
<p>${intro}</p>
<p><b>${en ? 'Design' : '設計理念'}</b>　${esc(en ? p.concept_en : p.concept)}</p>
<p><b>${en ? 'Facilities' : '社區公設'}</b>　${esc(en ? p.fac_en : p.fac)}</p>${officialGallery(x, en)}`;
}

/* price check and key points, all worked out from the listing sheet */
function market(x, en) {
  const sale = x.mode === 'sale', A = x.mk || {}, pts = [], area = esc(x.area || (en ? 'this area' : '這一區'));
  const kind = en ? (sale ? 'units for sale' : 'rentals') : (sale ? '出售' : '出租');
  const ps = perSqm(x), fl = parseInt(x.fl, 10);
  // above the market: say what the unit offers, never that it costs more than the area
  const hi = !!((A.area && A.area.r >= .05) || (A.proj && A.proj.r >= .05) || (!A.area && A.all && ps > A.all.med * 1.05));
  if (hi) {
    pts.push(en ? `${sale ? 'Price' : 'Rent'} per sq m is ${baht(ps)}${sale ? '' : ' a month'}. Here is where this unit's value comes from:` : `每平方米${sale ? '單價' : '月租'} ${baht(ps)}。從曼谷房地產的角度，這間的價值在於：`);
    pts.push(...valueOf(x, en, fl));
  } else {
    if (A.area) {
      const r = A.area.r, d = pct(r);
      pts.push(en
        ? `${sale ? 'Price' : 'Rent'} per sq m is ${baht(ps)}${sale ? '' : ' a month'}. The median of the other ${A.area.n} ${kind} we list in ${area} is ${baht(A.area.med)}, so this unit is ${d < 5 ? 'in line with the area' : `about ${d}% below it`}.`
        : `每平方米${sale ? '單價' : '月租'} ${baht(ps)}，小靖團隊在 ${area} 的其他 ${A.area.n} 間${kind}物件中位數是 ${baht(A.area.med)}，這間${d < 5 ? '與同區行情相當' : `比同區低約 ${d}%`}。`);
      if (d >= 5) pts.push(en ? 'A lower price per sq m can be a good deal, or reflect an older building, a lower floor or less of a view: worth checking at the viewing.' : '單價較低可能是好價格，也可能反映屋齡、樓層或景觀，看房時值得一起確認。');
    }
    else if (A.all) pts.push(en
      ? `${sale ? 'Price' : 'Rent'} per sq m is ${baht(ps)}${sale ? '' : ' a month'}. We don't list enough ${kind} in ${area} to compare yet; across all ${A.all.n} ${kind} on this site the median is ${baht(A.all.med)}.`
      : `每平方米${sale ? '單價' : '月租'} ${baht(ps)}。小靖團隊在 ${area} 的${kind}物件還不夠多，暫時無法比較；網站上全部 ${A.all.n} 間${kind}物件的中位數是 ${baht(A.all.med)}。`);
    if (A.proj) {
      const d = pct(A.proj.r);
      pts.push(en
        ? `${A.proj.n === 1 ? 'The other unit' : `The other ${A.proj.n} units`} ${sale ? 'for sale' : 'for rent'} in ${esc(x.n)} ${A.proj.n === 1 ? 'is' : 'average'} ${baht(A.proj.avg)} per sq m; this one is ${d < 5 ? 'about the same' : `about ${d}% lower`}.`
        : `同建案其他 ${A.proj.n} 間${kind}物件平均每平方米 ${baht(A.proj.avg)}，這間${d < 5 ? '差不多' : `低約 ${d}%`}。`);
    }
  }
  if (A.yield) {
    const Y = A.yield, yy = (Y.y * 100).toFixed(1);
    pts.push(en
      ? `Rental estimate: ${Y.proj ? `units for rent in ${esc(x.n)}` : `${Y.n} rentals in ${area}`} ask about ${baht(Y.v)} per sq m a month, so this unit could rent for about ${baht(Y.rent)} a month, a gross yield of about ${yy}% a year before common fees, tax, furnishing and empty months.`
      : `收租試算：${Y.proj ? '同建案出租物件' : `${area} 的 ${Y.n} 間出租物件`}每平方米月租約 ${baht(Y.v)}，這間估計月租約 ${baht(Y.rent)}，毛投報約 ${yy}%（還沒扣管理費、稅費、家具與空租期）。`);
  }
  if (A.buy) pts.push(en
    ? `Thinking of buying instead? The ${A.buy.n} units for sale we list in ${area} have a median of ${baht(A.buy.med)} per sq m: about ${priceOf({ mode: 'sale', price: A.buy.price }, true)} for the same ${x.size} sq m.`
    : `想買不想租？小靖團隊在 ${area} 的 ${A.buy.n} 間出售物件每平方米中位數約 ${baht(A.buy.med)}，同樣 ${x.size} 平方米大約 ${wan(Math.round(A.buy.price))}泰銖。`);
  if (!hi && sale && x.size && x.size < 35) pts.push(en ? 'Units under 35 sq m have the lowest entry price and are the size most renters in Bangkok look for.' : '35 平方米以下的小坪數總價門檻低，也是曼谷租屋市場最多人找的坪數。');
  if (!hi && sale && x.size >= 60) pts.push(en ? 'At 60 sq m or more, this suits living in yourself or a family; tenants at this size are mostly families and expats on company packages.' : '60 平方米以上的大坪數適合自住或家庭，出租客群以家庭與外派人士為主。');
  if (!hi && fl >= 20) pts.push(en ? `On floor ${fl}: high floors usually get more light, better airflow and a wider view.` : `位在 ${fl} 樓，高樓層的採光、通風與視野通常較好。`);
  if (!hi && x.sta && x.sta.s) pts.push(en ? `The nearest station is ${esc(x.sta.s)}${x.sta.m ? `, about ${dist(x.sta.m, true)} away` : ''}.` : `最近的捷運站是 ${esc(x.sta.s)}${x.sta.m ? `，約 ${dist(x.sta.m)}` : ''}。`);
  if (x.pend) pts.push(en ? 'This unit is under negotiation: if you are interested, check on LINE soon.' : '這間目前洽談中，有興趣建議盡快用 LINE 確認。');
  const maps = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(x.n + ' Bangkok');
  const proj = PROJECT_PAGES[x.n.toLowerCase()];
  const reads = posts[x.mode] || [];
  return `<h2>${en ? 'Price check and key points' : '行情與重點整理'}</h2>
${pts.length ? `<ul>${pts.map(p => `<li>${p}</li>`).join('')}</ul>` : ''}
<p>📍 <a href="${maps}" target="_blank" rel="noopener">${en ? `See where ${esc(x.n)} is on Google Maps, with the stations and shops around it` : `在 Google 地圖看 ${esc(x.n)} 的位置、捷運站與周邊生活機能`}</a>${proj ? `<br>🏢 <a href="${proj}">${en ? `Read Sean's guide to ${esc(x.n)}` : `看小靖的 ${esc(x.n)} 建案介紹`}</a>` : ''}</p>
${pts.length ? `<p style="font-size:14px;color:var(--mute)">${en ? `Figures are worked out from the listings Sean's team has on this site, updated hourly, and are for reference only.` : '以上數字依小靖團隊目前在網站上的物件計算，每小時更新，僅供參考。'}</p>` : ''}
${reads.length ? `<h2>${en ? 'Before you ' + (sale ? 'buy' : 'rent') : (sale ? '買房前先看' : '租屋前先看')}</h2><ul>${reads.map(p => `<li><a href="/blog/${p.s}.html">${esc(en ? p.en || p.zh : p.zh)}</a></li>`).join('')}</ul>` : ''}`;
}

const main = async () => {
  const ALB = json('data/listing-photos.json', {}).albums || {}, COV = json('data/listing-covers.json', {}).covers || {};
  const BAD = new Set(json('data/listing-links.json', {}).bad || []);
  const PRO = json('data/condo-profiles.json', {}).projects || {};
  const sheetRows = [...rows(await sheet('sale'), 'sale'), ...rows(await sheet('rent'), 'rent')];
  if (sheetRows.length < 5) throw new Error('only ' + sheetRows.length + ' listings: not touching the pages');
  // a listing whose photo album no longer opens is taken off the site
  const all = sheetRows.filter(x => !(x.pic && BAD.has(x.pic)));
  sheetRows.filter(x => !all.includes(x)).forEach(x => console.log('album gone, listing removed:', x.mode, x.code, x.n));

  const seen = new Set();
  for (const x of all) {
    let s = slug(x.code); while (seen.has(x.mode + '/' + s)) s += '-2';
    seen.add(x.mode + '/' + s); x.slug = s; x.zhPath = `/listings/${x.mode}/${s}.html`; x.ag = areaOf(x);
    const al = x.pic && !BAD.has(x.pic) && ALB[x.pic] || [], ph = al.filter(it => typeof it === 'string');
    const c = COV[x.pic] && COV[x.pic].photo, cov = c && ph.includes(c) ? c : ph[0];
    x.photos = cov ? [cov, ...ph.filter(p => p !== cov)] : [];
    x.videos = al.filter(it => typeof it === 'object').length;
    x.pro = PRO[x.n.toLowerCase()] || null; x.sta = x.pro && x.pro.s ? { s: x.pro.s, m: x.pro.m } : null;
  }

  // save the photos the pages show (the first 9 of each listing) as WebP, a few at a time
  const jobs = all.flatMap(x => { x.local = {}; return x.photos.slice(0, 9).flatMap((u, i) => SIZES(i).map(([w, h]) => ({ x, u, i, w, h }))); });
  for (let k = 0; k < jobs.length; k += 6) await Promise.all(jobs.slice(k, k + 6).map(async j => { const s = await saveImg(j.u, j.w, j.h); if (s) j.x.local[`${j.i}:${j.w}x${j.h}`] = s; }));
  console.log(`photos: ${imgStat.had} already saved, ${imgStat.saved} saved now, ${imgStat.failed} failed, ${jobs.length - imgStat.had - imgStat.saved - imgStat.failed} left for the next run`);

  // what the sheet says about the market around each listing
  const sameArea = (x, y) => y !== x && y.size > 0 && toks(y.area).some(t => toks(x.area).includes(t));
  const sameProj = (x, y) => y !== x && y.size > 0 && y.n.toLowerCase() === x.n.toLowerCase();
  for (const x of all) {
    const ps = perSqm(x), A = {};
    const area = all.filter(y => y.mode === x.mode && sameArea(x, y)).map(perSqm);
    const proj = all.filter(y => y.mode === x.mode && sameProj(x, y)).map(perSqm);
    if (ps && area.length >= 3) A.area = { med: median(area), n: area.length, r: ps / median(area) - 1 };
    else if (ps) { const ev = all.filter(y => y !== x && y.mode === x.mode && y.size > 0).map(perSqm); if (ev.length >= 3) A.all = { med: median(ev), n: ev.length }; }
    if (ps && proj.length) A.proj = { avg: avg(proj), n: proj.length, r: ps / avg(proj) - 1 };
    if (x.mode === 'sale' && ps) {
      // rent per sq m: same project first, else the same area when there are enough rentals to go by
      const rp = all.filter(y => y.mode === 'rent' && sameProj(x, y)).map(perSqm), ra = all.filter(y => y.mode === 'rent' && sameArea(x, y)).map(perSqm);
      const base = rp.length ? { v: avg(rp), n: rp.length, proj: true } : ra.length >= 3 ? { v: median(ra), n: ra.length, proj: false } : null;
      if (base) { const rent = base.v * x.size, y = rent * 12 / x.price; if (y > .01 && y < .15) A.yield = { ...base, rent, y }; }
    }
    if (x.mode === 'rent' && x.size) {
      const sa = all.filter(y => y.mode === 'sale' && sameArea(x, y)).map(perSqm);
      if (sa.length >= 3) A.buy = { med: median(sa), n: sa.length, price: median(sa) * x.size };
    }
    x.mk = A;
  }

  const out = new Map(); // file → html
  const problems = []; // what checkListingPage finds; the pages are only written when there is nothing
  const crumbLd = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ORIGIN + u })) });
  const shareBtn = (x, en) => `<button type="button" class="shr" data-u="${x.zhPath}" data-c="${esc(x.code)}" data-t="${esc(x.n + '｜' + priceOf(x, en))}" aria-label="${en ? `Share the link to ${esc(x.n)}` : `分享 ${esc(x.n)} 的連結`}">🔗 ${en ? 'Share' : '分享'}</button>`;
  const card = (x, en) => `<div class="lcw"><a class="lc" href="${x.zhPath}">${x.photos[0] ? `<img src="${esc(img(x, 0, 480, 300))}" alt="${esc(x.n)}" loading="lazy" width="480" height="300">` : `<span class="noimg">${en ? 'Photos on request' : 'LINE 索取照片'}</span>`}<div><b>${esc(x.n)}</b><span class="pr">${esc(priceOf(x, en))}</span><small>${[x.area, typeOf(x.type, en), x.size ? x.size + (en ? ' sq m' : ' ㎡') : ''].filter(Boolean).map(esc).join(' · ')}</small></div></a>${shareBtn(x, en)}</div>`;

  for (const en of [false, true]) {
    const L = en ? 'en' : 'zh';
    for (const x of all) {
      const sale = x.mode === 'sale', ty = typeOf(x.type, en), pr = priceOf(x, en);
      /* another unit with the same project, layout, size and price: the listing number tells the two titles apart */
      const twin = all.some(y => y !== x && y.mode === x.mode && y.n === x.n && typeOf(y.type, en) === ty && y.size === x.size && priceOf(y, en) === pr);
      const title = en
        ? `${x.n} ${ty}, ${x.size} sq m for ${sale ? 'sale' : 'rent'} | ${pr}${twin ? ` | ${x.code}` : ''} | Bangkok Ching`
        : `${x.n} ${ty} ${x.size}㎡ ${sale ? '出售' : '出租'}｜${pr}${twin ? `｜${x.code}` : ''}｜曼谷小靖`;
      const desc = en
        ? `${x.n} in ${x.area || 'Bangkok'}, Bangkok, for ${sale ? 'sale' : 'rent'}: ${ty}, ${x.size} sq m${x.fl ? ', floor ' + x.fl : ''}, ${pr}. Listing ${x.code}. Photos${x.videos ? ' and video' : ''} on this page; message Sean on LINE to book a viewing.`
        : `曼谷 ${x.area} ${x.n}${sale ? '出售' : '出租'}：${ty}、${x.size} 平方米（約 ${ping(x.size)} 坪）${x.fl ? '、' + x.fl + ' 樓' : ''}，${pr}。物件編號 ${x.code}，附實拍照片${x.videos ? '與影片' : ''}，LINE 傳編號給小靖即可預約看房。`;
      const ask = en ? `I'd like to view ${x.n} (listing ${x.code})` : `想預約看屋：${x.n}（物件編號 ${x.code}）`;
      const askPrice = en ? `Hi Sean, I'd like the latest price for ${x.n} (listing ${x.code}).` : `想了解這間的最新價格：${x.n}（物件編號 ${x.code}）`;
      // the contact form on the home page fills in this unit (name, number, type, page) from these, so nobody types it again
      const form = (cta, viewing) => esc(`/?lc=${encodeURIComponent(x.code)}&lm=${x.mode}&ln=${encodeURIComponent(x.n)}&lp=${encodeURIComponent(x.zhPath)}${viewing ? '&intent=viewing' : ''}&cta=${cta}#contact`);
      const lineBtn = (href, label, cta, appt) => `<a class="btn b-line" href="${href}" target="_blank" rel="noopener"${appt ? ' data-appt' : ''} data-inq="line" data-cta="${cta}">${label}</a>`;
      const hcta = sale
        ? `<div class="hcta" id="hcta"><a class="btn b-gold" href="${form('listing_hero', true)}" data-appt data-inq="form" data-cta="listing_hero">${en ? 'Book a viewing' : '預約看房'}</a>${lineBtn(LINEMSG(askPrice), en ? 'Ask about this unit on LINE' : 'LINE 諮詢此物件', 'listing_hero')}</div><p class="hnote">${en ? 'Units change quickly: check the latest price, condition and availability, or arrange a viewing in person or by video.' : '物件變動快：可先確認最新價格、屋況與是否還在，也能安排實地或視訊看房。'}</p>`
        : `<div class="hcta" id="hcta">${lineBtn(LINEMSG(ask), en ? 'Book a viewing on LINE' : 'LINE 預約看房', 'listing_hero', true)}</div><p class="hnote">${en ? 'Check availability and the move-in date, and arrange a viewing.' : '可先確認是否還在、可入住日，並安排看房。'}</p>`;
      const mbar = sale
        ? `<div class="mbar" aria-label="${en ? 'Quick contact' : '快速聯絡'}">${lineBtn(LINEMSG(askPrice), en ? 'LINE: this unit' : 'LINE 諮詢此物件', 'listing_mbar')}<a class="btn b-gold" href="${form('listing_mbar', true)}" data-appt data-inq="form" data-cta="listing_mbar">${en ? 'Book a viewing' : '預約看房'}</a></div>`
        : `<div class="mbar" aria-label="${en ? 'Quick contact' : '快速聯絡'}">${lineBtn(LINEMSG(ask), en ? 'Book a viewing on LINE' : 'LINE 預約看房', 'listing_mbar', true)}<a class="btn b-gold" href="/listings/#rent">${en ? 'More rentals' : '看其他出租物件'}</a></div>`;
      const same = all.filter(y => y !== x && y.n === x.n).slice(0, 6);
      const near = all.filter(y => y !== x && y.n !== x.n && y.mode === x.mode && x.area && y.area.split(/\s*,\s*/).some(a => x.area.split(/\s*,\s*/).includes(a))).slice(0, 6);
      const spec = [
        [en ? 'Listing no.' : '物件編號', x.code],
        [en ? (sale ? 'Price' : 'Rent') : (sale ? '售價' : '租金'), pr + (sale ? (en ? ` (฿${x.price.toLocaleString('en-US')})` : `（฿${x.price.toLocaleString('en-US')}）`) : '')],
        [en ? 'Area' : '區域', x.area],
        [en ? 'Unit type' : '房型', ty],
        [en ? 'Size' : '室內坪數', x.size ? (en ? `${x.size} sq m` : `${x.size} 平方米（約 ${ping(x.size)} 坪）`) : ''],
        [en ? (sale ? 'Price per sq m' : 'Rent per sq m') : (sale ? '每平方米單價' : '每平方米月租'), x.size ? (en ? `${baht(perSqm(x))}${sale ? '' : '/month'}` : `${baht(perSqm(x))}${sale ? `（每坪約 ${wan(Math.round(perSqm(x) / .3025))}泰銖）` : ''}`) : ''],
        [en ? 'Floor' : '樓層', x.fl],
        [en ? 'Nearest station' : '最近捷運站', x.sta ? x.sta.s + (x.sta.m ? (en ? ` (about ${dist(x.sta.m, true)})` : `（約 ${dist(x.sta.m)}）`) : '') : ''],
        [en ? 'Status' : '狀態', x.pend ? (en ? 'Under negotiation' : '洽談中') : (en ? (sale ? 'Available to buy' : 'Available to rent') : (sale ? '可購買' : '可承租'))],
        [en ? 'Available from' : '可入住日', x.pend && x.date ? x.date : '']
      ].filter(r => r[1]);
      const nPh = x.photos.length, alt = i => `${esc(x.n)} ${en ? 'photo' : '照片'} ${i + 1}`;
      const imgs = x.photos.slice(0, 9).map((p, i) => `<button type="button" class="ph" data-i="${i}" aria-label="${en ? `View photo ${i + 1} of ${nPh}` : `看第 ${i + 1} 張照片（共 ${nPh} 張）`}"><img src="${esc(img(x, i, i ? 640 : 1280, i ? 480 : 720))}" alt="${alt(i)}" width="${i ? 640 : 1280}" height="${i ? 480 : 720}"${i ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async">${!i && nPh > 1 ? `<span class="all">${en ? `View all ${nPh} photos` : `看全部 ${nPh} 張照片`}</span>` : ''}${i === 8 && nPh > 9 ? `<span class="more">+${nPh - 9}</span>` : ''}</button>`).join('');
      // full-size photos for the viewer: Google's uncropped image (a listing whose album is gone is taken off the site)
      const full = x.photos.map(p => p + '=w1600-h1200');
      const crumbs = [[en ? 'Home' : '首頁', '/'], [en ? 'Listings' : '物件列表', '/listings/'], [x.n, x.zhPath]];
      const ld = { '@context': 'https://schema.org', '@graph': [
        { '@type': 'RealEstateListing', '@id': ORIGIN + x.zhPath + '#listing', name: `${x.n} ${ty}`, url: ORIGIN + x.zhPath, description: desc, inLanguage: 'zh-Hant',
          image: x.photos.slice(0, 5).map((p, i) => i ? img(x, i, 640, 480) : img(x, 0, 1280, 720)).map(u => u.startsWith('/') ? ORIGIN + u : u),
          offers: { '@type': 'Offer', price: x.price, priceCurrency: 'THB', businessFunction: sale ? 'http://purl.org/goodrelations/v1#Sell' : 'http://purl.org/goodrelations/v1#LeaseOut',
            availability: x.pend ? 'https://schema.org/LimitedAvailability' : 'https://schema.org/InStock', seller: { '@id': ORIGIN + '/#business' } },
          about: { '@type': 'Apartment', name: x.n, floorSize: x.size ? { '@type': 'QuantitativeValue', value: x.size, unitCode: 'MTK' } : undefined,
            numberOfBedrooms: beds(x.type) ?? undefined, address: { '@type': 'PostalAddress', addressLocality: 'Bangkok', addressRegion: x.area || undefined, addressCountry: 'TH' } } },
        crumbLd(crumbs)] };
      const body = `<header class="hd"><div class="w2"><p class="crumb"><a href="/listings/">${en ? 'All listings' : '全部物件'}</a> › ${esc(x.area)}</p><span class="cat">${en ? (sale ? 'For sale' : 'For rent') : (sale ? '出售物件' : '出租物件')}</span>${x.pend ? `<span class="flag p">${en ? 'Under negotiation' : '洽談中'}</span>` : ''}
<h1>${esc(x.n)}｜${esc(ty)}${x.size ? ` ${x.size}${en ? ' sq m' : '㎡'}` : ''}</h1><div class="pr2"><p class="lprice">${esc(pr)}</p>${shareBtn(x, en).replace(`aria-label=`, `data-page aria-label=`).replace(/🔗 (分享|Share)</, en ? '🔗 Share this unit<' : '🔗 分享這間物件<')}</div>
<ul class="facts">${[x.area, ty, x.size ? (en ? `${x.size} sq m` : `${x.size} ㎡（約 ${ping(x.size)} 坪）`) : '', x.fl ? (en ? `Floor ${x.fl}` : `${x.fl} 樓`) : ''].filter(Boolean).map(f => `<li>${esc(f)}</li>`).join('')}</ul>${hcta}</div></header>
<main><article class="w2">
${imgs ? `<div class="lgal" id="lgal">${imgs}</div>
<dialog class="lbx" id="lbx" aria-label="${en ? 'Photos' : '照片'}"><p class="ct" id="lbx-ct"></p><img id="lbx-img" alt=""><button type="button" class="pv" aria-label="${en ? 'Previous photo' : '上一張'}">‹</button><button type="button" class="nx" aria-label="${en ? 'Next photo' : '下一張'}">›</button><button type="button" class="x" aria-label="${en ? 'Close' : '關閉'}">×</button></dialog>
<script>(()=>{const P=${JSON.stringify(full).replace(/</g, '\\u003c')},A=${JSON.stringify(x.n + (en ? ' photo ' : ' 照片 ')).replace(/</g, '\\u003c')},d=document.getElementById('lbx'),im=document.getElementById('lbx-img'),ct=document.getElementById('lbx-ct');let k=0,sx=null;
const show=i=>{k=(i+P.length)%P.length;im.src=P[k];im.alt=A+(k+1);ct.textContent=(k+1)+' / '+P.length;new Image().src=P[(k+1)%P.length]};
document.getElementById('lgal').addEventListener('click',e=>{const b=e.target.closest('.ph');if(!b)return;show(+b.dataset.i);d.showModal()});
d.querySelector('.pv').onclick=()=>show(k-1);d.querySelector('.nx').onclick=()=>show(k+1);d.querySelector('.x').onclick=()=>d.close();
d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(k-1);if(e.key==='ArrowRight')show(k+1)});
d.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});d.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40)show(k+(dx<0?1:-1));sx=null});
d.addEventListener('close',()=>{im.removeAttribute('src')})})()</script>` : ''}
<dl class="spec">${spec.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
<p>${en
  ? `${esc(x.n)} is in ${esc(x.area || 'Bangkok')}. This ${esc(ty.toLowerCase())} unit is ${x.size} sq m${x.fl ? ` on floor ${esc(x.fl)}` : ''}, ${sale ? 'offered for sale at' : 'offered for rent at'} ${esc(pr)}. Listings change quickly: message Sean on LINE with listing no. ${esc(x.code)} to check availability, ask for the floor plan or book a viewing.`
  : `${esc(x.n)} 位於曼谷 ${esc(x.area)}，這間${esc(ty)}室內 ${x.size} 平方米（約 ${ping(x.size)} 坪）${x.fl ? `，位在 ${esc(x.fl)} 樓` : ''}，${sale ? '售價' : '月租'} ${esc(pr)}。物件狀態變動很快，用 LINE 傳物件編號 ${esc(x.code)} 給小靖，就能確認是否還在、索取格局圖或預約看房。`}</p>
${profile(x, en)}
${market(x, en)}
<div class="cta"><b>${en ? 'Interested in this unit?' : '對這間有興趣？'}</b><p>${en ? `Send the listing number on LINE and Sean's team will reply with details and viewing times.` : '用 LINE 傳物件編號，小靖團隊會回覆詳細資料與可看房時間。'}</p><div class="row">${lineBtn(LINEMSG(ask), en ? 'Book a viewing on LINE' : 'LINE 預約看房', 'listing_box', true)}${sale ? `<a class="btn b-gold" href="${form('listing_box')}" data-inq="form" data-cta="listing_box">${en ? 'Ask about this unit' : '填表詢問這間'}</a>` : ''}${x.photos.length || x.videos ? `<a class="btn b-ghost" href="${en ? '/en/' : '/'}#listing-${encodeURIComponent(x.code)}">${en ? (x.videos ? '▶ Video tour & all photos' : 'All photos') : (x.videos ? '▶ 看房影片與全部照片' : '看全部照片')}</a>` : ''}</div></div>
${sale ? OWN_LINE(en) : ''}
${same.length ? `<h2>${en ? `More units at ${esc(x.n)}` : `${esc(x.n)} 其他物件`}</h2><div class="lgrid">${same.map(y => card(y, en)).join('')}</div>` : ''}
${near.length ? `<h2>${en ? `More ${sale ? 'for sale' : 'for rent'} nearby` : `附近其他${sale ? '出售' : '出租'}物件`}</h2><div class="lgrid">${near.map(y => card(y, en)).join('')}</div>` : ''}
${x.ag ? `<p class="vcap"><a href="/areas/${x.ag}.html" style="color:var(--gold);font-weight:700">${en ? `See the ${esc(AREA_LISTINGS[x.ag].en)} area guide: transport, amenities, rents and projects →` : `看 ${esc(AREA_LISTINGS[x.ag].name)} 區域指南：交通、生活機能、租金與建案 →`}</a></p>` : ''}
<p><a href="/listings/">${en ? '← All Bangkok listings' : '← 看全部曼谷物件'}</a></p>
</article></main>`;
      const file = path.join(L === 'en' ? 'en' : '', x.zhPath.slice(1));
      out.set(file, page({ zhPath: x.zhPath, lang: L, title, desc, image: x.photos[0] ? x.photos[0] + '=w1200-h630-c' : '', ld, body, mbar,
        item: { id: x.code, type: sale ? 'resale' : 'rental', name: x.n, area: x.ag || undefined } }));
      for (const b of checkListingPage({ html: out.get(file), en, code: x.code, zhPath: x.zhPath, media: !!(x.photos.length || x.videos) })) problems.push(`${file}: ${b}`);
    }

    // index of all listings, grouped by sale / rent, then area
    const groups = ['sale', 'rent'].map(m => [m, all.filter(x => x.mode === m).sort((a, b) => (a.area || 'zzz').localeCompare(b.area || 'zzz') || a.price - b.price)]);
    const nS = groups[0][1].length, nR = groups[1][1].length;
    const title = en ? `Bangkok condos for sale and rent (${nS + nR} listings) | Bangkok Ching` : `曼谷公寓出售・曼谷租屋（共 ${nS + nR} 間）｜二手屋與租屋物件｜曼谷小靖`;
    const desc = en
      ? `${nS} Bangkok condos for sale and ${nR} for rent, with real photos, prices, size and floor. Updated hourly from Sean's team listings. Message the listing number on LINE to book a viewing.`
      : `曼谷二手公寓出售 ${nS} 間、曼谷租屋 ${nR} 間，每間都有實拍照片、價格、坪數與樓層，每小時與小靖團隊的物件表同步。看中哪一間，用 LINE 傳物件編號就能預約看房。`;
    const ld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'CollectionPage', '@id': ORIGIN + '/listings/', url: ORIGIN + '/listings/', name: title, description: desc, inLanguage: 'zh-Hant',
        mainEntity: { '@type': 'ItemList', numberOfItems: nS + nR, itemListElement: all.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGIN + x.zhPath, name: x.n })) } },
      crumbLd([[en ? 'Home' : '首頁', '/'], [en ? 'Listings' : '物件列表', '/listings/']])] };
    const body = `<header class="hd"><div class="w3"><span class="cat">${en ? 'Listings' : '物件列表'}</span><h1>${en ? 'Bangkok condos for sale and rent' : '曼谷公寓出售・曼谷租屋'}</h1><p style="color:#c4cbd8;margin:0">${esc(desc)}</p></div></header>
<main><div class="w3">
${groups.map(([m, xs]) => `<h2 id="${m}">${en ? (m === 'sale' ? `For sale (${xs.length})` : `For rent (${xs.length})`) : (m === 'sale' ? `出售物件（${xs.length} 間）` : `出租物件（${xs.length} 間）`)}</h2>${m === 'sale' ? OWN_NOTE(en) : ''}<div class="lgrid">${xs.map(x => card(x, en)).join('')}</div>`).join('\n')}
<div class="cta"><b>${en ? `Didn't find the right one?` : '沒看到適合的？'}</b><p>${en ? 'Tell Sean your budget, area and unit type on LINE: the team also has units that are not listed here.' : '在 LINE 告訴小靖預算、區域和房型，團隊還有很多沒有放上網站的物件。'}</p><div class="row"><a class="btn b-line" href="https://line.me/R/ti/p/@bkkhouse" target="_blank" rel="noopener">${en ? 'Ask Sean on LINE' : 'LINE 請小靖幫我找'}</a></div></div>
</div></main>`;
    out.set(path.join(en ? 'en' : '', 'listings/index.html'), page({ zhPath: '/listings/', lang: L, title, desc, image: ORIGIN + '/img/sean-grey.jpg', ld, body }));
  }

  // a wrong link or a missing button never goes online: stop here and keep the pages of the last build (::error:: shows on the workflow run)
  if (problems.length) {
    problems.forEach(b => console.log('ERROR    ' + b));
    console.log(`::error title=Listing pages not updated::${problems.length} problems, first: ${problems[0]}`);
    throw new Error('listing pages failed their check, nothing written');
  }

  // write, and remove pages of listings that are gone
  let changed = 0, removed = 0;
  for (const [f, html] of out) {
    const p = path.join(root, f); fs.mkdirSync(path.dirname(p), { recursive: true });
    if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== html) { fs.writeFileSync(p, html); changed++; }
  }
  for (const d of ['listings/sale', 'listings/rent', 'en/listings/sale', 'en/listings/rent']) {
    const dir = path.join(root, d); if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) if (!out.has(path.join(d, f))) { fs.unlinkSync(path.join(dir, f)); removed++; }
  }
  // saved photos that no page uses any more (listing gone, album changed); project pages show some of them in their gallery, so those stay
  const imgDir = path.join(root, IMG); let imgGone = 0;
  for (const f of fs.readdirSync(path.join(root, 'projects'))) if (f.endsWith('.html'))
    for (const m of fs.readFileSync(path.join(root, 'projects', f), 'utf8').matchAll(/\/(img\/listings\/[\w-]+\.webp)/g)) keepImg.add(m[1]);
  if (fs.existsSync(imgDir)) for (const f of fs.readdirSync(imgDir)) if (!keepImg.has(IMG + '/' + f)) { fs.unlinkSync(path.join(imgDir, f)); imgGone++; }
  if (imgGone) console.log(`photos: ${imgGone} no longer used, deleted`);
  const map = Object.fromEntries(all.map(x => [x.code, x.zhPath]));
  const items = all.map(x => summary(x, priceOf(x, false), typeOf(x.type, false), x.photos[0] ? img(x, 0, 480, 300) : ''));
  fs.writeFileSync(path.join(root, 'data/listing-pages.json'), JSON.stringify({ pages: map, items }, null, 1) + '\n');
  const areaPages = injectAreaListings(root, items);
  if (areaPages) console.log(`area guides: listings refreshed on ${areaPages} pages`);
  console.log(`listings: ${all.length} (${changed} pages written, ${removed} removed)`);
};
main().catch(e => { console.error(e.message); process.exit(1); });
