// Builds the search page (search/index.html): every new project in data/properties.json and the company's own
// units for sale (data/listing-pages.json, mode "sale"), with filters for area, budget, unit type, size, developer,
// rail line, new or resale, and sales status. Rentals are not part of the search, and the page never takes
// listings from outside owners: it shows only the company's own units and the projects in the database.
// The project cards are written into the page (so they are there without JavaScript and for search engines); the
// company's units are refreshed in the browser from data/listing-pages.json, which build-listings.mjs rewrites
// hourly, so a sold unit drops off without rebuilding this page.
// Filter options with nothing behind them are left out. English: js/i18n/src/generated/search.json (written here).
// Run: node scripts/build-search.mjs, then node scripts/i18n-build.mjs, node scripts/build-en.mjs, node scripts/build-sitemap.mjs
import fs from 'fs';
import path from 'path';
import { loadProperties, listed, LABELS, ENUMS, STALE_AFTER, projectOfListing, priceTop } from './property-db.mjs';
import { DB_CSS, card, dict, saveDict, areaName, unitTypeEn, esc, ORIGIN } from './db-render.mjs';
import { AREA_LISTINGS } from './area-listings.mjs';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const write = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== s) fs.writeFileSync(f, s); };

const DB = loadProperties(), PS = listed(DB).filter(p => p.sales_status !== 'sold_out');
const DAYS = { ...STALE_AFTER, ...(DB.stale_after || {}) }.price;
const D = dict(), L = D.L;
const T = (zh, en) => esc(L(zh, en));
let items = []; try { items = (JSON.parse(read('data/listing-pages.json')).items || []).filter(x => x.mode === 'sale'); } catch {}

/* what each project offers, for the filters */
const bedsOf = p => [...new Set((p.unit_types || []).map(t => t === '套房' ? 0 : (t.match(/^(\d) 房/) || [])[1]).filter(v => v != null).map(Number))];
const linesOf = p => [p.nearest_bts && /^BTS/.test(p.nearest_bts.station) && 'BTS', p.nearest_mrt && 'MRT'].filter(Boolean);
const FROM = [L('建案與二手屋搜尋', 'property search'), 'property search'];
/* shown on a card only when the chosen budget is above the starting price: the larger units are what fits it */
const fitNote = p => {
  const { top, known } = priceTop(p); if (!(top > p.starting_price)) return '';
  const zh = known ? `較大的房型符合這個預算，最高約 ${(top / 1e4).toLocaleString('en-US')} 萬泰銖（參考價）` : '較大的房型依面積推估可能符合這個預算，實際價格請詢問';
  const en = known ? `Larger units fit this budget, up to about THB ${+(top / 1e6).toFixed(2)}M (indicative)` : 'Larger units may fit this budget, estimated from their size; ask for actual prices';
  return `<small class="dbf" data-f="fit" hidden>${esc(L(zh, en))}</small>`;
};
/* shown when both a budget and a bedroom count are chosen: the price range is the whole project's, not that unit type's */
const typeNote = p => bedsOf(p).length > 1 ? `<small class="dbf" data-f="type" hidden>${esc(L('預算是用整個建案的價格範圍比對，你選的房型實際價格請詢問', 'The budget is matched against the whole project\'s price range; ask for the price of the unit type you chose'))}</small>` : '';
/* a project without unit types or sizes on file stays in the results of those filters, and says why */
const unknownNote = p => !bedsOf(p).length || p.unit_sizes?.min == null ? `<small class="dbf" data-f="unknown" hidden>${esc(L('這個建案的房型或面積資料待確認，是否符合請詢問', 'Unit types or sizes for this project are still to be confirmed; ask whether it fits'))}</small>` : '';
const pcards = PS.sort((p, q) => (q.page ? 1 : 0) - (p.page ? 1 : 0) || (p.starting_price || 1e12) - (q.starting_price || 1e12)).map(p => {
  const html = card(p, DB, L, FROM, { cta: 'search', kind: L('新建案', 'New project') })
    .replace('<ul>', () => fitNote(p) + typeNote(p) + unknownNote(p) + `<ul><li>${esc(L(areaName(p.primary_area), areaName(p.primary_area, true)))}</li>`);
  const attrs = { kind: 'new', area: p.primary_area, areas: [p.primary_area, ...(p.nearby_areas || [])].join(' '), price: p.starting_price || '', top: priceTop(p).top || '', beds: bedsOf(p).join(' '),
    smin: p.unit_sizes?.min ?? '', smax: p.unit_sizes?.max ?? p.unit_sizes?.min ?? '', dev: p.developer.split(' × ')[0], line: linesOf(p).join(' '), status: p.sales_status, page: p.page ? 1 : 0 };
  return html.replace('<div class="dbc"', `<div class="dbc"${Object.entries(attrs).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}`);
});

/* filter options: only those with something behind them */
const areasUsed = new Set([...PS.flatMap(p => [p.primary_area, ...(p.nearby_areas || [])]), ...items.map(x => x.slug).filter(Boolean)]);
const devs = [...new Set(PS.map(p => p.developer.split(' × ')[0]))].sort();
const lines = new Set(PS.flatMap(linesOf));
const statuses = ENUMS.sales_status.filter(s => PS.some(p => p.sales_status === s));
const BUDGET = [['0-3000000', '300 萬泰銖以下', 'Under THB 3M'], ['3000000-5000000', '300 萬到 500 萬泰銖', 'THB 3M to 5M'], ['5000000-10000000', '500 萬到 1,000 萬泰銖', 'THB 5M to 10M'], ['10000000-', '1,000 萬泰銖以上', 'Over THB 10M']];
const BEDS = [['0', '套房', 'Studio'], ['1', '1 房', '1 bedroom'], ['2', '2 房', '2 bedrooms'], ['3', '3 房以上', '3+ bedrooms']];
const SIZE = [['0-30', '30 平方米以下', 'Under 30 sq m'], ['30-50', '30 到 50 平方米', '30 to 50 sq m'], ['50-80', '50 到 80 平方米', '50 to 80 sq m'], ['80-', '80 平方米以上', 'Over 80 sq m']];
const sel = (id, label, en, opts) => `<label class="sf"><span>${T(label, en)}</span><select id="${id}" name="${id}"><option value="">${T('不限', 'Any')}</option>${opts.map(([v, z, e]) => `<option value="${esc(v)}">${e == null ? esc(z) : T(z, e)}</option>`).join('')}</select></label>`;
const filters = '<form class="sform" id="sform" onsubmit="return false">'
  + sel('f-area', '區域', 'Area', [...Object.keys(AREA_LISTINGS).filter(s => areasUsed.has(s)).map(s => [s, areaName(s), areaName(s, true)]), ...(items.some(x => !x.slug) ? [['other', '其他區域（公司二手屋）', 'Other areas (our resale units)']] : [])])
  + sel('f-kind', '新建案／二手屋', 'New or resale', [['new', '新建案', 'New projects'], ...(items.length ? [['resale', '公司旗下二手屋', 'Our resale units']] : [])])
  + sel('f-budget', '預算（總價）', 'Budget (total price)', BUDGET)
  + sel('f-beds', '房型', 'Bedrooms', BEDS)
  + sel('f-size', '面積', 'Size', SIZE)
  + sel('f-dev', '建商', 'Developer', devs.map(d => [d, d]))
  + (lines.size ? sel('f-line', '捷運', 'Rail', [...lines].map(l => [l, `${l} 沿線`, `Near the ${l}`])) : '')
  + sel('f-status', '新建案狀態', 'New-project status', statuses.map(s => [s, ...LABELS.sales_status[s]]))
  + `<button type="button" class="sreset" id="sreset">${T('清除條件', 'Clear filters')}</button></form>`;

const CSS = '<style>' + DB_CSS
  + '.crumb{font-size:14px;color:#c4cbd8;margin:0 0 10px}.crumb a{color:var(--gold2);text-decoration:none}'
  + '.sform{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:14px;margin:0 0 14px}'
  + '@media(max-width:600px){.sform{grid-template-columns:1fr 1fr;gap:8px;padding:12px}.sform .sf{font-size:13px;min-width:0}.sform .sf select{width:100%;min-width:0}.sform .sreset{grid-column:1/-1}}'
  + '.sf{display:flex;flex-direction:column;justify-content:space-between;gap:4px;font-size:14px;font-weight:700}.sf select{min-height:44px;border:1px solid var(--bd);border-radius:10px;padding:0 10px;font:inherit;font-weight:400;background:#fff}'
  + '.sreset{align-self:end;min-height:44px;border:1px solid var(--gold);background:transparent;color:#8a6420;font-weight:700;border-radius:999px;cursor:pointer;font:inherit}'
  + '.scount{margin:0 0 8px;color:var(--mute);font-size:15px}.sempty{background:var(--soft);border-radius:14px;padding:18px;margin:8px 0 16px}.sempty[hidden]{display:none}'
  + '.dbc[hidden]{display:none}.salt{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.salt button{min-height:44px;border:1px solid var(--gold);background:var(--card);color:#8a6420;font:inherit;font-weight:700;border-radius:999px;padding:0 16px;cursor:pointer}'
  + '.dbf{display:block;font-size:13px;line-height:1.5;background:#fbf1dc;color:#6d4a0c;border-radius:8px;padding:4px 8px;margin:4px 0}.dbf[hidden]{display:none}'
  + '.snote{font-size:14px;color:var(--mute)}'
  + '</style>';

/* the company's units, as the browser draws them again from data/listing-pages.json (same markup here and in the script) */
const lbeds = ty => /套房/.test(ty) ? 0 : +((ty.match(/(\d) 房/) || [])[1] ?? -1);
/* developer and rail line of a unit whose building is one of the projects; other buildings have neither on file */
const ofProject = name => { const p = projectOfListing(DB, name); return p ? [p.developer.split(' × ')[0], linesOf(p).join(' ')] : ['', '']; };
const BUILDINGS = Object.fromEntries(DB.properties.flatMap(p => [p.project_name_en, ...(p.listing_names || [])].map(n => [n.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), ofProject(n)])));
const lcard = (x) => `<div class="dbc" data-pid="${esc(x.code)}" data-ptype="resale" data-pname="${esc(x.n)}" data-parea="${esc(x.slug || 'other')}" data-kind="resale" data-area="${esc(x.slug || 'other')}" data-areas="${esc(x.slug || 'other')}" data-price="${x.price || ''}" data-beds="${lbeds(x.ty)}" data-smin="${x.size || ''}" data-smax="${x.size || ''}" data-dev="${esc(ofProject(x.n)[0])}" data-line="${ofProject(x.n)[1]}" data-status="resale" data-page="0">`
  + `<a class="dbi" href="${esc(x.zhPath)}">${x.img ? `<img src="${esc(x.img)}" alt="${esc(x.n)}" loading="lazy" width="480" height="300">` : `<span class="noimg">${esc(x.n)}</span>`}</a>`
  + `<div class="dbb"><div class="dbk"><span class="kind r">公司旗下二手屋</span></div><a class="dbn" href="${esc(x.zhPath)}"><b>${esc(x.n)}</b></a><span class="dbp">${esc(x.pr)}</span>`
  + `<ul><li>${esc(x.ty)}</li>${x.size ? `<li>${x.size} ㎡</li>` : ''}${x.area ? `<li>${esc(x.area)}</li>` : ''}</ul><small class="dbv">物件編號 ${esc(x.code)}</small>`
  + `<div class="dbx"><a class="go" href="${esc(x.zhPath)}">看物件介紹</a><a class="ln" href="https://line.me/R/oaMessage/@bkkhouse/?${encodeURIComponent(`想詢問這間：${x.n}（物件編號 ${x.code}）`)}" target="_blank" rel="noopener" data-inq="line" data-cta="search">LINE 詢問</a></div></div></div>`;
L('公司旗下二手屋', 'Our resale unit'); L('看物件介紹', 'View listing'); L('新建案', 'New project');

const tpl = read('projects/index.html');
const headTpl = tpl.slice(0, tpl.indexOf('<header class="hd">')), footTpl = tpl.slice(tpl.indexOf('</main>'));
const urlPath = '/search/', url = ORIGIN + urlPath;
const title = L('曼谷建案與二手屋搜尋：依區域、預算、房型找房｜曼谷小靖', 'Bangkok condo search: new projects and resale units by area, budget and size | Bangkok Ching');
const desc = L(`一次搜尋曼谷市中心 ${PS.length} 個新建案和新享物業旗下的二手屋出售物件，可依區域、預算、房型、面積、建商、捷運與銷售狀態篩選。每個起價都標明來源與確認日期。`,
  `Search ${PS.length} new projects in central Bangkok and SIChomes' own resale units in one place, by area, budget, bedrooms, size, developer, rail line and sales status. Every starting price shows its source and the date it was checked.`);
const ld = [
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['首頁', '/'], ['推薦建案', '/projects/'], ['建案與二手屋搜尋', urlPath]].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: ORIGIN + u })) },
  { '@context': 'https://schema.org', '@type': 'ItemList', name: '曼谷新建案', itemListElement: PS.filter(p => p.page).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGIN + p.page, name: p.project_name_en })) },
];
L('首頁', 'Home'); L('推薦建案', 'Featured Projects'); L('建案與二手屋搜尋', 'Property search'); L('曼谷新建案', 'New projects in Bangkok');
const head = headTpl
  .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
  .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`)
  .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`)
  .replace(/<link rel="alternate" hreflang="[^"]*" href="[^"]*">/g, '')
  .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(title)}">`)
  .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(desc)}">`)
  .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`)
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, ld.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join(''))
  .replace('</head>', CSS + '</head>');

const SCRIPT = `<script>(function(){
var EN=location.pathname.indexOf('/en/')===0,R=document.getElementById('sr'),F=document.getElementById('sform'),C=document.getElementById('scount'),E=document.getElementById('sempty');
var PB=${JSON.stringify(BUILDINGS)};
var $=function(id){var e=document.getElementById(id);return e?e.value:''};
var rng=function(v){if(!v)return null;var a=v.split('-');return[+a[0]||0,a[1]?+a[1]:Infinity]};
function ok(c){var d=c.dataset,v;
 if((v=$('f-area'))&&(' '+d.areas+' ').indexOf(' '+v+' ')<0)return false;
 if((v=$('f-kind'))&&d.kind!==v)return false;
 /* a project runs from its starting price to its largest units, so it fits when that range meets the budget; a resale unit has one price */
 if((v=rng($('f-budget')))&&!(d.price&&+d.price<v[1]&&+(d.top||d.price)>=v[0]))return false;
 if((v=$('f-beds'))!==''){var b=(d.beds||'').split(' ').filter(Boolean).map(Number);if(!(d.kind==='new'&&!b.length)&&!b.some(function(x){return v==='3'?x>=3:x===+v}))return false}
 if((v=rng($('f-size')))&&!(d.kind==='new'&&d.smin==='')&&!(d.smin!==''&&+d.smax>=v[0]&&+d.smin<v[1]))return false;
 if((v=$('f-dev'))&&d.dev!==v)return false;
 if((v=$('f-line'))&&(' '+d.line+' ').indexOf(' '+v+' ')<0)return false;
 if((v=$('f-status'))&&d.status!==v)return false;
 return true}
var S=[].slice.call(F.querySelectorAll('select')),N=0;
/* when nothing matches: which single filter, once removed, brings results back */
function count(){return[].filter.call(R.querySelectorAll('.dbc'),ok).length}
function lab(s){return s.parentNode.querySelector('span').textContent.replace(/ ?[（(].*/,'')}
function alts(){var A=document.getElementById('salt');A.textContent='';S.filter(function(s){return s.value}).map(function(s){var v=s.value;s.value='';var c=count();s.value=v;return{s:s,c:c}}).filter(function(x){return x.c}).sort(function(a,b){return b.c-a.c}).slice(0,3).forEach(function(x){
 var b=document.createElement('button'),l=lab(x.s);b.type='button';b.textContent=EN?('Any '+l.toLowerCase()+' ('+x.c+')'):('不限'+l+'（'+x.c+' 筆）');
 b.addEventListener('click',function(){x.s.value='';run();sent('alternative')});A.appendChild(b)});A.hidden=!A.firstChild;document.getElementById('sfree').hidden=!A.hidden}
function run(){var n=0,nn=0,bg=rng($('f-budget'));[].forEach.call(R.querySelectorAll('.dbc'),function(c){var s=ok(c),d=c.dataset;c.hidden=!s;
 [].forEach.call(c.querySelectorAll('.dbf'),function(f){var k=f.dataset.f;f.hidden=!(k==='fit'?bg&&+d.price<bg[0]:k==='type'?bg&&$('f-beds')!=='':($('f-beds')!==''&&!d.beds)||($('f-size')&&!d.smin))});if(s){n++;if(c.dataset.kind==='new')nn++}});N=n;
 C.textContent=EN?(n+(n===1?' result':' results')+(n?': '+nn+' new project'+(nn===1?'':'s')+', '+(n-nn)+' of our resale units':'')):('共 '+n+' 筆結果'+(n?'：新建案 '+nn+' 個、公司旗下二手屋 '+(n-nn)+' 間':''));E.hidden=n>0;if(!n)alts();
 document.getElementById('sonly').hidden=!($('f-status')||$('f-dev')||$('f-line'))||$('f-kind')==='new';
 W.href=ask();
 /* the filters go in the address; anything else in it (utm_source and so on) stays */
 var u=new URLSearchParams(location.search);S.forEach(function(s){var k=s.id.slice(2);if(s.value)u.set(k,s.value);else u.delete(k)});
 var q=u.toString();q=location.pathname+(q?'?'+q:'')+location.hash;if(q!==location.pathname+location.search+location.hash)try{history.replaceState(null,'',q)}catch(e){}}
/* the filters in words, for the LINE message a visitor sends from this page */
var W=document.getElementById('swish');
function words(){return S.filter(function(s){return s.value}).map(function(s){return lab(s)+(EN?': ':'：')+s.options[s.selectedIndex].textContent})}
function ask(){var w=words();return'https://line.me/R/oaMessage/@bkkhouse/?'+encodeURIComponent(EN?"I couldn't find the right property on the website. "+(w.length?'I searched for: '+w.join(', ')+'. ':'')+'My budget and needs are: ':'我在網站上沒找到適合的建案'+(w.length?'，我的搜尋條件：'+w.join('、'):'')+'。我的預算和需求是：')}
/* one GA4 event per search: each filter on its own, and how many results it had. how = filters, home (the search box on the home page or any link with filters) or alternative */
function fstr(){return S.filter(function(s){return s.value}).map(function(s){return s.id.slice(2)+'='+s.value}).join('&').slice(0,100)||'(none)'}
window.BC_SEARCH=fstr;
function sent(how){if(!window.track)return;var g=function(k){return $('f-'+k)||'(any)'};
 track('property_search',{search_from:how,search_area:g('area'),search_kind:g('kind'),search_budget:g('budget'),search_beds:g('beds'),search_size:g('size'),search_developer:g('dev'),search_line:g('line'),search_status:g('status'),results:N,zero_results:N?'no':'yes',filters:fstr()})}
var t;F.addEventListener('change',function(){run();clearTimeout(t);t=setTimeout(function(){sent('filters')},800)});
document.getElementById('sreset').addEventListener('click',function(){F.reset();run()});
var u=new URLSearchParams(location.search);S.forEach(function(s){var v=u.get(s.id.slice(2));if(v&&[].some.call(s.options,function(o){return o.value===v}))s.value=v});
/* the company's units: the latest list, drawn the same way as the build does */
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var lb=function(ty){if(/套房/.test(ty))return 0;var m=String(ty).match(/(\\d) 房/);return m?+m[1]:-1};
var P=function(p){return(EN?'/en':'')+p};
function lc(x){var h=esc(P(x.zhPath)),a=esc(x.slug||'other'),b=PB[String(x.n).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()]||['',''];return '<div class="dbc" data-pid="'+esc(x.code)+'" data-ptype="resale" data-pname="'+esc(x.n)+'" data-parea="'+a+'" data-kind="resale" data-area="'+a+'" data-areas="'+a+'" data-price="'+(x.price||'')+'" data-beds="'+lb(x.ty)+'" data-smin="'+(x.size||'')+'" data-smax="'+(x.size||'')+'" data-dev="'+esc(b[0])+'" data-line="'+b[1]+'" data-status="resale" data-page="0">'
 +'<a class="dbi" href="'+h+'">'+(x.img?'<img src="'+esc(x.img)+'" alt="'+esc(x.n)+'" loading="lazy" width="480" height="300">':'<span class="noimg">'+esc(x.n)+'</span>')+'</a>'
 +'<div class="dbb"><div class="dbk"><span class="kind r">公司旗下二手屋</span></div><a class="dbn" href="'+h+'"><b>'+esc(x.n)+'</b></a><span class="dbp">'+esc(x.pr)+'</span>'
 +'<ul><li>'+esc(x.ty)+'</li>'+(x.size?'<li>'+x.size+' ㎡</li>':'')+(x.area?'<li>'+esc(x.area)+'</li>':'')+'</ul><small class="dbv">物件編號 '+esc(x.code)+'</small>'
 +'<div class="dbx"><a class="go" href="'+h+'">看物件介紹</a><a class="ln" href="https://line.me/R/oaMessage/@bkkhouse/?'+encodeURIComponent('想詢問這間：'+x.n+'（物件編號 '+x.code+'）')+'" target="_blank" rel="noopener" data-inq="line" data-cta="search">LINE 詢問</a></div></div></div>'}
fetch('/data/listing-pages.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(d){if(!d||!d.items)return;
 var xs=d.items.filter(function(x){return x.mode==='sale'}).sort(function(a,b){return a.price-b.price});
 [].forEach.call(R.querySelectorAll('.dbc[data-kind="resale"]'),function(c){c.remove()});
 R.insertAdjacentHTML('beforeend',xs.map(lc).join(''));run()}).catch(function(){});
run();
/* arrived with filters already chosen: count that search too, but not a reload or the back button */
if(S.some(function(s){return s.value})){var nv=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];if(!nv||nv.type==='navigate')sent('home')}
})();</script>`;

const html = head
  + `<header class="hd"><div class="w2"><p class="crumb"><a href="/projects/">${T('推薦建案', 'Featured Projects')}</a></p><span class="cat">${T('建案與二手屋搜尋', 'Property search')}</span><h1>${T('曼谷建案與二手屋搜尋', 'Bangkok new projects and resale search')}</h1>`
  + `<p style="margin:0;color:#c4cbd8">${T(`這裡收錄曼谷市中心六大區域的 ${PS.length} 個新建案，以及新享物業旗下目前出售中的二手屋。用區域、預算、房型、面積、建商和捷運篩選，找到後按 LINE 詢問，小靖會回覆最新價格與可看房時間。`, `Here are ${PS.length} new projects across six central Bangkok areas, plus the resale units SIChomes has for sale right now. Filter by area, budget, bedrooms, size, developer and rail line, then ask on LINE and Sean will reply with the latest prices and viewing times.`)}</p></div></header>\n`
  + `<main><div class="w2" style="max-width:1100px">\n${filters}\n`
  + `<p class="scount" id="scount" aria-live="polite"></p><p class="snote" id="sonly" hidden>${T('新建案狀態、建商和捷運的條件主要用來篩選新建案；公司旗下二手屋只有部分社區有建商與捷運資料，想看全部二手屋請清除這幾個條件。', 'The status, developer and rail filters are mainly for new projects. Only some of our resale units have a developer and rail line on file, so clear these filters to see all resale units.')}</p>`
  + `<div class="sempty" id="sempty" hidden><b>${T('沒有符合條件的建案或物件', 'No projects or units match these filters')}</b><p>${T('可以放寬其中一個條件，或直接告訴小靖你的需求，我們幫你找。', 'Try loosening one of the filters, or tell Sean what you need and we will look for you.')}</p><div class="salt" id="salt"></div><p id="sfree" hidden>${T('這組條件要放寬兩個以上才會有結果，建議先清除條件再重新選。', 'These filters need at least two changes to find anything; clear them and start again.')}</p><p><a class="btn b-line" id="swish" data-cta="search_empty" href="https://line.me/R/oaMessage/@bkkhouse/?${encodeURIComponent(L('我在網站上沒找到適合的建案，我的預算和需求是：', "I couldn't find the right property on the website. My budget and needs are:"))}" target="_blank" rel="noopener">${T('LINE 告訴小靖你的需求', 'Tell Sean on LINE')}</a></p></div>\n`
  + `<div class="dbl" id="sr">${pcards.join('')}${items.sort((a, b) => a.price - b.price).map(lcard).join('')}</div>\n`
  + `<p class="snote">${T('新建案的價格是起價，來源寫在價格下方：建商官網公開起價、小靖團隊向銷售管道或參考公開市場價格確認，或合作銷售管道提供；還沒確認的標示「價格待確認」。用預算篩選時，會一起列出較大房型可能落在這個預算的建案，沒有各房型價格的，用起價和面積推估。二手屋是新享物業旗下物件的售價。資料庫收錄不代表建商代理權，實際價格、可售戶數與付款條件以建商或屋主最新資料為準。每張新建案卡片都標了價格與銷售狀態的確認日期，超過 ' + DAYS + ' 天會標示「需要更新」。', 'New-project prices are starting prices, with the source under each one: published on the developer\'s website, confirmed by Sean\'s team with the sales channel or against public market prices, or provided by a partner sales channel; any not yet confirmed say "Price to be confirmed". The budget filter also lists projects whose larger units may fall within the budget; where we have no price by unit type, we estimate from the starting price and unit size. Resale prices are the asking prices of units SIChomes handles. Being listed here does not mean we are the developer\'s agent; actual prices, availability and payment terms follow the developer\'s or owner\'s latest information. Each new-project card shows when the price and sales status were checked and is marked "Needs updating" after ' + DAYS + ' days.')}</p>\n`
  + `<p class="snote">${T('本頁不含出租物件；想租房可以直接加 LINE 詢問。', 'Rentals are not included here; for rentals, ask on LINE.')}</p>\n`
  + `</div>` + SCRIPT + footTpl;
write('search/index.html', html);
saveDict('search', D);
console.log(`search: ${PS.length} projects, ${items.length} company units for sale`);
