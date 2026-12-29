// Adds the inquiry buttons to every project page (projects/<id>.html), between marker comments so it can run again:
//  - <!--crumb-->: the visible breadcrumb above the title, the same three levels as the page's BreadcrumbList
//  - og:site_name and twitter:card, for the preview when the page is shared
//  - <!--hcta-->: "ask about this project" and "LINE about this project", in the header next to the price
//  - <!--inq-->: three choices before the FAQ (latest price on LINE, book a viewing, project analysis)
//  - the foreign quota row of the specification table: while the quota is not confirmed, a LINE button instead of a text
//  - the buttons in the page's own text, in the middle (project_mid) and at the end (project_end): the attributes GA4 needs, the links stay as they are
//  - the phone's bottom bar, with this project's own LINE message and form link
//  - <!--rent-src-->: where the rents come from (scripts/rent-sources.mjs)
//  - <!--pev-->: GA4 property events for the page (property_view, property_inquiry, appointment_click), no personal data
// The form links (/?project=<id>&cta=...#contact) let the contact form on the home page fill in the project's name,
// type and page by itself (index.html, "the property a visitor asks about").
// English: the shared texts are in js/i18n/src/core.json, the ones with the project's name in js/i18n/src/patterns.js.
// Run: node scripts/build-project-cta.mjs, then node scripts/build-en.mjs
import fs from 'fs';
import path from 'path';
import { loadProperties } from './property-db.mjs';
import { withRentSource } from './rent-sources.mjs';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const dir = path.join(root, 'projects');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const LINEMSG = t => 'https://line.me/R/oaMessage/@bkkhouse/?' + encodeURIComponent(t);
const unesc = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

const CSS = `<style id="cta-css">
.hcta{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0 0}.hcta .btn{min-height:48px;padding:0 22px;font-size:16px}
.hnote{margin:10px 0 0;font-size:14px;color:#c4cbd8}
.inq{background:var(--soft);border:1px solid var(--bd);border-top:3px solid var(--gold);border-radius:16px;padding:20px;margin:32px 0}.inq h2{margin:0 0 4px;padding:0;border:0}.inq>p{margin:0 0 14px;color:var(--mute);font-size:15px}
.inqg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.io{display:flex;flex-direction:column;gap:2px;background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:12px 14px;text-decoration:none;color:var(--ink);line-height:1.5;min-height:48px}.io:hover{border-color:var(--gold)}
.io b{font-size:16px;color:var(--ink)}.io b::after{content:" →";color:var(--gold)}.io span{font-size:13.5px;color:var(--mute)}.io.ln b::before{content:"";display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--line);margin-right:6px}
@media(max-width:720px){.inqg{grid-template-columns:1fr}.hcta .btn{flex:1 1 auto}}
/* the button in the specification table: smaller than the others, and its text may wrap on a phone */
.sp td .qask{padding:8px 18px;min-height:44px;font-size:15px;line-height:1.4;text-align:center;white-space:normal}
.mbar{transition:transform .25s}.mbar.off{transform:translateY(110%)}
</style>`;

const PEV = fs.readFileSync(path.join(root, 'scripts/property-events.js'), 'utf8').replace(/^\/\/.*\n/gm, '').trim();

const ASK_QUOTA = new Set(loadProperties().properties.filter(p => p.foreign_quota_status === 'ask_developer').map(p => p.property_id));
const AREA = Object.fromEntries(loadProperties().properties.map(p => [p.property_id, p.primary_area]));

let n = 0;
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.html') && f !== 'index.html')) {
  const id = f.slice(0, -5), p = path.join(dir, f);
  let s = fs.readFileSync(p, 'utf8');
  const h1 = s.match(/<h1>([^<]+)<\/h1>/);
  if (!h1) { console.log(f + ': no <h1>, skipped'); continue; }
  const name = unesc(h1[1].trim()), N = esc(name);
  const form = (cta, extra = '') => `/?project=${id}${extra}&amp;cta=${cta}#contact`;
  const ask = LINEMSG(`我想詢問建案：${name}`), price = LINEMSG(`想了解這個建案的最新價格：${name}`);

  const hcta = `<!--hcta--><div class="hcta" id="hcta"><a class="btn b-gold" href="${form('project_hero')}" data-inq="form" data-cta="project_hero">詢問這個建案</a><a class="btn b-line" href="${ask}" target="_blank" rel="noopener" data-inq="line" data-cta="project_hero">LINE 諮詢此建案</a></div><p class="hnote">免費索取最新價目表、格局圖與付款方式，也可以預約實地或視訊看房。</p><!--/hcta-->`;
  const inq = `<!--inq--><section class="inq" aria-labelledby="inq-h"><h2 id="inq-h">對 ${N} 有興趣？</h2><p>選一個你現在最需要的，小靖團隊會針對這個建案回覆你。</p><div class="inqg"><a class="io ln" href="${price}" target="_blank" rel="noopener" data-inq="line" data-cta="project_price"><b>了解最新價格</b><span>用 LINE 索取最新價目表與可選戶別</span></a><a class="io" href="${form('project_viewing', '&amp;intent=viewing')}" data-appt data-inq="form" data-cta="project_viewing"><b>預約看房</b><span>實地或視訊看房，留下聯絡方式約 1 分鐘</span></a><a class="io" href="${form('project_analysis')}" data-inq="form" data-cta="project_analysis"><b>索取建案分析</b><span>投資或自住適不適合，小靖依你的預算給建議</span></a></div></section><!--/inq-->`;
  const quota = `<a class="btn b-line qask" href="${LINEMSG(`想了解這個建案最新的銷售單位、價格和剩餘外國人配額：${name}`)}" target="_blank" rel="noopener" data-inq="line" data-cta="project_quota">詢問小靖最新銷售單位及價格</a>`;
  const mbar = `<div class="mbar" aria-label="快速聯絡"><a class="btn b-line" href="${ask}" target="_blank" rel="noopener" data-inq="line" data-cta="project_mbar">LINE 諮詢此建案</a><a class="btn b-gold" href="${form('project_mbar')}" data-inq="form" data-cta="project_mbar">詢問這個建案</a></div>`;
  const item = JSON.stringify({ id, type: 'new_project', name, area: AREA[id] }).replace(/</g, '\\u003c');
  const pev = `<!--pev--><script>window.BC_ITEM=${item};\n${PEV}\n/* the bottom bar waits while the header's own buttons are on screen */\n(function(){var b=document.querySelector('.mbar'),h=document.getElementById('hcta');if(b&&h&&'IntersectionObserver' in window)new IntersectionObserver(function(es){b.classList.toggle('off',es[0].isIntersecting)}).observe(h)})();</script><!--/pev-->`;

  const crumb = `<!--crumb--><p class="crumb" style="font-size:14px;color:#c4cbd8;margin:0 0 8px"><a href="/" style="color:var(--gold2)">首頁</a> › <a href="/projects/" style="color:var(--gold2)">推薦建案</a> › ${N}</p><!--/crumb-->`;

  const before = s;
  s = s.replace(/<!--crumb-->[\s\S]*?<!--\/crumb-->/, '');
  s = s.replace('<header class="hd"><div class="w2">', '<header class="hd"><div class="w2">' + crumb);
  s = s.replace(/<meta property="og:site_name"[^>]*>|<meta name="twitter:card"[^>]*>/g, '');
  s = s.replace(/<meta property="og:image" content="[^"]*">/, m => m + '<meta property="og:site_name" content="曼谷小靖"><meta name="twitter:card" content="summary_large_image">');
  s = s.replace(/<style id="cta-css">[\s\S]*?<\/style>/, '');
  s = s.replace('</head>', CSS + '</head>');
  s = s.replace(/<!--hcta-->[\s\S]*?<!--\/hcta-->/, '');
  s = s.replace(/(<p class="upd">[^<]*<\/p>)(<\/div><\/header>)/, `$1${hcta}$2`);
  s = s.replace(/<!--inq-->[\s\S]*?<!--\/inq-->/, '');
  s = s.replace('<section class="faq">', inq + '<section class="faq">');
  s = s.replace(/<div class="mbar" aria-label="快速聯絡">[\s\S]*?<\/div>/, mbar);
  if (ASK_QUOTA.has(id)) {
    s = s.replace(/(<tr><th>剩餘外國人配額<\/th><td>)[\s\S]*?(<\/td><\/tr>)/, (_, a, b) => a + quota + b);
    if (!s.includes('data-cta="project_quota"')) throw new Error(`${f}: no foreign quota row for the LINE button`);
  }
  /* one LINE button and one form button in each: .mini in the text, .cta at the end */
  for (const [cls, cta] of [['mini', 'project_mid'], ['cta', 'project_end']]) {
    s = s.replace(new RegExp(`<div class="${cls}">[\\s\\S]*?</div>`), box => box.replace(/<a class="btn (b-line|b-gold)"([^>]*?)(?: data-inq="\w+" data-cta="\w+")?>/g, (_, k, rest) => `<a class="btn ${k}"${rest} data-inq="${k === 'b-line' ? 'line' : 'form'}" data-cta="${cta}">`));
    if (s.split(`data-cta="${cta}"`).length !== 3) throw new Error(`${f}: expected one LINE and one form button in .${cls}`);
  }
  s = withRentSource(s, id, /租金行情和投報率/);
  s = s.replace(/<!--pev-->[\s\S]*?<!--\/pev-->/, '');
  s = s.replace('</body>', pev + '</body>');
  for (const m of ['<!--crumb-->', 'name="twitter:card"', '<!--hcta-->', '<!--inq-->', '<!--pev-->', 'id="cta-css"', 'data-cta="project_mbar"']) if (!s.includes(m)) throw new Error(`${f}: could not place ${m}`);
  if (s !== before) { fs.writeFileSync(p, s); n++; }
}
console.log(`project pages updated: ${n}`);
