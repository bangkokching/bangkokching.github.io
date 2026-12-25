// Builds the "which one in this area" comparison articles (blog/<slug>.html), three projects each, from:
//  - scripts/compare/content.mjs: the text, Chinese and English, and the facts the database does not hold
//  - data/properties.json (price, its source and date, status, sizes, units) and yield-model.mjs (yields)
// so a price changed in the database changes here too. Head, menu, author box and footer are copied from TEMPLATE, a hand-written article.
// Also writes the cards of these articles at the top of blog/index.html and rebuilds that page's ItemList from its cards.
// build-areas.mjs links to each article from its area page and its three project pages; build-articles.mjs fills the two "next step" boxes.
// English: js/i18n/src/blog-<slug>.json (the article) and generated/compare.json (titles, used on other pages too), both written here.
// Run by scripts/build-all.mjs, before build-areas. To add an article, add it to COMPARES and put its cover at img/compare/<slug>.jpg.
import fs from 'fs';
import path from 'path';
import { loadProperties, hasPrice, priceText, priceLabel, priceBasisText, sizeText } from './property-db.mjs';
import { dict, saveDict, esc, statusText, unitTypeEn, areaName } from './db-render.mjs';
import { HAND, yieldOf, range, num } from './yield-model.mjs';
import C from './project-pages/new-batch.mjs';
import X from './project-pages/extra.mjs';
import { COMPARES, PROJECTS, NO_PETS } from './compare/content.mjs';

const O = 'https://bangkokching.com', TEMPLATE = 'blog/bangkok-condos-under-5m-compare.html';
const root = path.resolve(new URL('..', import.meta.url).pathname);
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const write = (rel, s) => { const f = path.join(root, rel); if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== s) fs.writeFileSync(f, s); };
const DB = loadProperties(), byId = Object.fromEntries(DB.properties.map(p => [p.property_id, p]));
const RENT = { ...HAND, ...Object.fromEntries(Object.entries({ ...C, ...X }).filter(([, c]) => c.rent).map(([id, c]) => [id, c.rent])) };
const yields = id => PROJECTS[id].noYield ? null : yieldOf({ ...RENT[id], price: byId[id].starting_price });
const perSqm = id => Math.round(byId[id].starting_price / (PROJECTS[id].sqm || RENT[id].size) / 1000) * 1000;

/* the figures behind {p:id} and the other tokens of content.mjs */
const TOKEN = {
  p: (id, en) => en ? priceText(byId[id], true).replace(/^From /, '') : priceText(byId[id]).replace(/起$/, ''),
  s: (id, en) => en ? `THB ${num(perSqm(id))}` : `${perSqm(id) / 1e4} 萬泰銖`,
  r: (id, en) => { const r = RENT[id].rents, a = [...new Set([r[0], r[r.length - 1]])].map(num); return en ? `THB ${a.join(' to ')}` : `${a.join(' 到 ')} 泰銖`; },
  g: (id, en) => range(yields(id), 'g', en ? ' to ' : ' 到 '),
  n: (id, en) => range(yields(id), 'n', en ? ' to ' : ' 到 '),
};
const fill = (t, en) => t.replace(/\{([psrgn]):([\w-]+)\}/g, (_, k, id) => TOKEN[k](id, en));
const dateZh = d => { const [y, m, n] = d.split('-').map(Number); return `${y} 年 ${m} 月 ${n} 日`; };
const dateEn = d => { const [y, m, n] = d.split('-').map(Number); return `${n} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${y}`; };

/* the dictionary key js/i18n.js makes of an element's HTML: inline children as ⟦n⟧…⟦/n⟧, or ⟦n/⟧ without Chinese in the Chinese page */
const INLINE = /<(a|b|small|span)\b[^>]*>([\s\S]*?)<\/\1>/g, text = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const keys = (zh, en) => {
  const own = [...zh.matchAll(INLINE)].map(m => /[\u3400-\u9fff]/.test(m[2])), k = s => { let n = 0; return text(s.replace(INLINE, (_, t, x) => { const i = n++; return own[i] ? `⟦${i}⟧${x}⟦/${i}⟧` : `⟦${i}/⟧`; })); };
  return [k(zh), k(en)];
};

const tpl = read(TEMPLATE);
const cut = (a, b) => { const i = tpl.indexOf(a), j = tpl.indexOf(b, i); if (i < 0 || j < 0) throw new Error(`${TEMPLATE}: no ${a} … ${b} to copy`); return tpl.slice(i, j + b.length); };
const PART = { top: tpl.slice(0, tpl.indexOf('<title>')), css: cut('<link rel="icon"', '</style>').replace(/<\/style>$/, ''), body: cut('</head>', '</nav>'), author: cut('<aside class="author"', '</aside>'), end: tpl.slice(tpl.indexOf('</article>')) };
/* the comparison table: the first column stays in view while the projects scroll sideways on a phone */
const CSS = '.tbl.vs table{table-layout:fixed;min-width:680px;font-size:14.5px;overflow:visible;border-collapse:separate;border-spacing:0}.tbl.vs th:first-child{width:118px;position:sticky;left:0;z-index:1;background:var(--soft)}'
  + '.tbl.vs thead a{color:#8a6420}.tbl.vs tr:last-child td{font-weight:400}.tbl.vs small{display:block;color:var(--mute);font-size:12.5px;line-height:1.5}.tbl.vs .ask{color:#8a6420;font-weight:700}.vs-hint{display:none;font-size:13px;color:var(--mute);margin:0 0 6px}@media(max-width:760px){.vs-hint{display:block}.tbl.vs th:first-child{width:96px}}'
  + '.pjv{background:var(--card);border:1px solid var(--bd);border-radius:18px;overflow:hidden;margin:0 0 22px}.pjv>img{width:100%;aspect-ratio:16/8;object-fit:cover}.pjv>div{padding:16px 18px 18px}.pjv h3{font-size:20px;margin:0 0 2px}.pjv .pr{font-weight:700;color:#8a6420;margin:0 0 10px}'
  + '.pjv .gb{display:grid;grid-template-columns:1fr 1fr;gap:4px 22px}.pjv h4{margin:0 0 4px;font-size:16px}.pjv ul{margin:0 0 10px;padding-left:20px;line-height:1.7;font-size:16px}.pjv .row{display:flex;gap:10px;flex-wrap:wrap}@media(max-width:640px){.pjv .gb{grid-template-columns:1fr}.pjv .row .btn{flex:1}}'
  + '.src{font-size:15px;line-height:1.8;padding-left:20px;margin:0 0 16px}.src a{color:#8a6420}';

const core = dict();
const saveArticle = (slug, m) => write(`js/i18n/src/blog-${slug}.json`, '{\n' + [...m].map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n') + '\n}\n');
const line = msg => 'https://line.me/R/oaMessage/@bkkhouse/?' + encodeURIComponent(msg);

for (const c of COMPARES) {
  const url = `/blog/${c.slug}.html`, img = `/img/compare/${c.slug}.jpg`;
  if (!fs.existsSync(path.join(root, img))) throw new Error(`${c.slug}: no cover at ${img}`);
  const D = dict();
  /* a text of the page; its English goes into the article's dictionary. H: may hold inline HTML, T: plain text */
  const H = (zh, en) => { D.L(...keys(zh, en)); return zh; };
  const T = pair => { const [zh, en] = [fill(pair[0]), fill(pair[1], true)]; D.L(zh, en); return esc(zh); };
  const plain = pair => { const [zh, en] = [fill(pair[0]), fill(pair[1], true)]; D.L(zh, en); return zh; };
  const title = core.L(...c.title), desc = core.L(...c.desc);
  core.L(`${title} →`, `${c.title[1]} →`);
  core.L(`${title}｜曼谷小靖`, `${c.title[1]} | Bangkok Ching`);
  const seo = core.L(`${c.seo[0]}｜曼谷小靖`, `${c.seo[1]} | Bangkok Ching`);
  const name = id => PROJECTS[id].name, link = id => `<a href="/projects/${id}.html">${esc(name(id))}</a>`;

  /* ---------- the table ---------- */
  const rent = (id, en) => { const R = RENT[id], a = [...new Set([R.rents[0], R.rents[R.rents.length - 1]])].map(num).join('–'); return en ? `${R.size} sq m: THB ${a}` : `${R.size} 平方米：${a} 泰銖`; };
  const both = (a, b) => [`${a[0]}<small>${b[0]}</small>`, `${a[1]}<small>${b[1]}</small>`];
  const ROWS = [
    [['起價', 'Starting price'], id => both([priceLabel(byId[id], DB), priceLabel(byId[id], DB, true)], [`${priceBasisText(byId[id])}（${byId[id].price_last_verified}）`, `${priceBasisText(byId[id], true)} (${byId[id].price_last_verified})`])],
    [['入門戶每平方米單價', 'Price per sq m, entry unit'], id => [`約 ${TOKEN.s(id)}`, `About ${TOKEN.s(id, true)}`]],
    [['預估月租', 'Estimated monthly rent'], id => both([rent(id), rent(id, true)], PROJECTS[id].rent)],
    [['預估淨投報', 'Estimated net yield'], id => PROJECTS[id].noYield || [`約 ${TOKEN.n(id)}`, `About ${TOKEN.n(id, true)}`]],
    [['銷售狀態', 'Sales status'], id => [statusText(byId[id]), statusText(byId[id], true)]],
    [['完工', 'Completion'], id => PROJECTS[id].done],
    [['離捷運', 'Distance to the train'], id => PROJECTS[id].rail],
    [['房型', 'Unit types'], id => [byId[id].unit_types.join('、'), byId[id].unit_types.map(unitTypeEn).join(', ')]],
    [['室內面積', 'Unit sizes'], id => [sizeText(byId[id]), sizeText(byId[id], true)]],
    [['建築規模', 'Buildings'], id => PROJECTS[id].build],
    [['總戶數', 'Total units'], id => [`${num(byId[id].total_units)} 戶`, `${num(byId[id].total_units)} units`]],
    [['公共管理費（每月）', 'Common fee (monthly)'], id => PROJECTS[id].fee],
    ...(c.ids.every(id => !PROJECTS[id].pets || PROJECTS[id].pets === NO_PETS) ? [] : [[['寵物', 'Pets'], id => PROJECTS[id].pets]]),
    [['剩餘外國人配額', 'Foreign quota left'], id => { if (byId[id].foreign_quota_status !== 'ask_developer') throw new Error(`${id}: foreign quota has been checked, write how to show it here`); 
      /* the visitor asks Sean, who checks with the developer: the cell opens LINE with the project and the question filled in */
      const ask = `我想確認 ${name(id)} 目前剩餘的外國人配額。頁面：${O}${url}`;
      D.L(ask, `Hi Sean, I would like to check the foreign quota left at ${name(id)}. Page: ${O}/en${url}`);
      const a = t => `<a class="ask" data-cta="article_line" data-pid="${id}" data-ptype="new_project" data-parea="${byId[id].primary_area}" href="${esc(line(ask))}" target="_blank" rel="noopener">${t}</a>`;
      D.L('用 LINE 跟小靖確認', 'Check with Sean on LINE');
      return [a('用 LINE 跟小靖確認'), a('Check with Sean on LINE')]; }],
  ];
  const table = `<p class="vs-hint">${H('表格可以左右滑動', 'Swipe sideways to see the whole table')}</p><div class="tbl vs"><table><thead><tr><th scope="col">${H('比較項目', 'Compared on')}</th>${c.ids.map(id => `<th scope="col">${link(id)}</th>`).join('')}</tr></thead><tbody>`
    + ROWS.map(([h, f]) => `<tr><th scope="row">${H(...h)}</th>${c.ids.map(id => `<td>${H(...f(id))}</td>`).join('')}</tr>`).join('') + '</tbody></table></div>';

  /* ---------- one box per project: pros, cons, who it suits, and an enquiry that names the project ---------- */
  const boxes = c.ids.map(id => { const p = c.pros[id], li = a => `<ul>${a.map(t => `<li>${T(t)}</li>`).join('')}</ul>`;
    const ask = `我在比較${c.ids.map(name).join('、')}，想了解 ${name(id)} 的最新價格與可售戶別。頁面：${O}${url}`;
    D.L(ask, `Hi Sean, I am comparing ${c.ids.map(name).join(', ')} and would like the latest prices and available units at ${name(id)}. Page: ${O}/en${url}`);
    return `<div class="pjv" data-pid="${id}" data-ptype="new_project" data-parea="${byId[id].primary_area}"><img src="${PROJECTS[id].img}" alt="${esc(H(`${name(id)} 外觀或公設`, `${name(id)}, exterior or facilities`))}" loading="lazy"><div><h3>${esc(name(id))}</h3>`
      + `<p class="pr">${H(priceLabel(byId[id], DB), priceLabel(byId[id], DB, true))}</p><div class="gb"><div><h4>${H('優點', 'Pros')}</h4>${li(p.good)}</div><div><h4>${H('缺點', 'Cons')}</h4>${li(p.bad)}</div></div>`
      + `<p class="fit">${H(`<b>適合誰：</b>${esc(p.fit[0])}`, `<b>Best for: </b>${esc(p.fit[1])}`)}</p>`
      + `<div class="row"><a class="btn b-line" data-cta="article_line" href="${esc(line(ask))}" target="_blank" rel="noopener">${H('LINE 問這個建案', 'Ask about it on LINE')}</a><a class="btn b-ghost" href="/projects/${id}.html">${H('看建案完整資料', 'See the full project details')}</a></div></div></div>`; }).join('\n');

  const faq = c.faq.map(([q, a]) => [plain(q), plain(a)]);
  const day = [dateZh(c.updated), dateEn(c.updated)];
  const msg = `我想比較${c.ids.map(name).join('、')}，我的預算和用途是：`;
  D.L(msg, `Hi Sean, I would like to compare ${c.ids.map(name).join(', ')}. My budget and purpose:`);
  const blogTitle = f => (read(`blog/${f}.html`).match(/<h1>([^<]*)<\/h1>/) || [])[1], thumb = f => (read(`blog/${f}.html`).match(/<meta property="og:image" content="([^"]*)"/) || [])[1].replace(O, '');
  const listName = H(`${areaName(c.area)} 建案比較`, `${areaName(c.area, true)} condo comparison`);

  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'BlogPosting', headline: title, description: desc, image: O + img, datePublished: c.published, dateModified: c.updated, inLanguage: 'zh-Hant',
      author: { '@type': 'Person', '@id': O + '/#sean', name: '曼谷小靖 Sean', url: O + '/' }, publisher: { '@id': O + '/#business' }, mainEntityOfPage: O + url,
      about: c.ids.map(id => ({ '@type': 'ApartmentComplex', name: name(id), url: `${O}/projects/${id}.html` })), citation: c.ids.map(id => PROJECTS[id].src) },
    { '@type': 'ItemList', name: listName, numberOfItems: c.ids.length, itemListElement: c.ids.map((id, i) => ({ '@type': 'ListItem', position: i + 1, name: name(id), url: `${O}/projects/${id}.html` })) },
    { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@type': 'BreadcrumbList', itemListElement: [['首頁', '/'], ['小靖專欄', '/blog/'], [title, url]].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: O + u })) },
  ] };

  const head = PART.top + `<title>${esc(seo)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${O + url}">\n`
    + `<meta property="og:type" content="article"><meta property="og:locale" content="zh_TW"><meta property="og:title" content="${esc(title)}｜曼谷小靖"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${O + url}"><meta property="og:image" content="${O + img}">\n`
    + PART.css + CSS + `</style><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
  const pj = `<div class="pj">${c.ids.map(id => `<a href="/projects/${id}.html"><img src="${PROJECTS[id].img}" alt="" loading="lazy"><span>${esc(name(id))}<small>${priceLabel(byId[id], DB)}</small></span></a>`).join('')}</div>`;
  const html = head + PART.body
    + `\n<header class="hd"><div class="w2"><span class="cat">${core.L('建案比較', 'Project Comparison')}</span><h1>${esc(title)}</h1><div class="meta"><img src="/img/sean-grey.jpg" alt=""><span>${H(`曼谷小靖 Sean・資料更新 ${day[0]}`, `Bangkok Ching Sean · Updated ${day[1]}`)}</span></div></div></header>`
    + `\n<main><article class="w2">\n<img class="hero" src="${img}" alt="${esc(H(`${c.ids.map(name).join('、')} 外觀`, `${c.ids.map(name).join(', ')}, exteriors`))}"><p class="vcap">${H('圖片為建商官方照片或效果圖，實際以現場為準。', 'Images are official developer photos or renderings; the actual site prevails.')}</p>`
    + `\n<div class="qa"><b>${H('小靖快答', "Sean's quick answer")}</b><ul>${c.quick.map(t => `<li>${T(t)}</li>`).join('')}</ul><small>${H(`資料截止：${day[0]}`, `Data current to ${day[1]}`)}</small></div>`
    + `\n<p>${T(c.intro)}</p>`
    + `\n<h2>${H('三個建案比較表：價格、交通、投報一次看', 'Comparison table: price, transport and yield')}</h2>${table}`
    + `<p class="small">${H('租金標示「泰國公開資料行情顯示」的來自平台的出租刊登，刊登價通常比成交價高；標示「實際成交」的是小靖團隊真的租出去的價格。官網沒有寫的項目標示「官網未公布」，不代表沒有。', 'Rents marked "public market data in Thailand" are asking rents on platforms, which usually ask more than the agreed rent; those marked "actual letting" are what Sean\'s team actually let units for. "Not published" means the developer\'s site does not say, not that the answer is no.')}</p>`
    + `<p class="small">${H('預估淨投報 =（年租金 − 公共管理費 − 8% 房屋管理費）÷ 初始總投入成本（房價、過戶費、維修基金、家具及家電）。未計入空租期、招租佣金、維修與稅費，實際會比較低，也不是保證收益。', 'Estimated net yield = (annual rent − common fee − 8% house management fee) ÷ total initial outlay (price, transfer fee, sinking fund, furniture and appliances). Vacancy, letting fees, repairs and taxes are not included, so actual returns will be lower and are not guaranteed.')}</p>`
    + `\n<div class="mini"><span></span></div>`
    + c.sections.map(x => `\n<h2>${T(x.h)}</h2>${x.p.map(t => `<p>${T(t)}</p>`).join('')}`).join('')
    + `\n<h2>${H('三個建案的優點和缺點', 'Pros and cons of each project')}</h2>\n${boxes}`
    + `\n<h2>${H('依你的需求，先看哪一個？', 'Which one should you look at first?')}</h2><div class="tbl use"><table><thead><tr><th>${H('你的需求', 'What you want')}</th><th>${H('先看這個', 'Look at this first')}</th></tr></thead><tbody>${c.pick.map(([a, b]) => `<tr><td>${T(a)}</td><td>${T(b)}</td></tr>`).join('')}</tbody></table></div>`
    + `\n<h2>${H('下訂前，每個建案要問清楚什麼？', 'What should you ask before booking?')}</h2><ul class="pts">${c.ask.map(t => `<li>${T(t)}</li>`).join('')}</ul>`
    + `\n<section class="faq"><h2>${H('常見問題', 'FAQ')}</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`
    + `\n<h2>${H('資料來源', 'Sources')}</h2><ul class="src">${c.ids.map(id => `<li><a href="${PROJECTS[id].src}" target="_blank" rel="noopener">${H(`${name(id)} 建商官網`, `${name(id)}, developer's website`)}</a></li>`).join('')}<li>${H('租金與部分管理費：DDproperty、FazWaz、Keller Henson、Aster of Asia 等房產平台的公開刊登，以及小靖團隊的出租紀錄，細節寫在各建案頁。', "Rents and some common fees: public listings on property portals such as DDproperty, FazWaz, Keller Henson and Aster of Asia, plus Sean's team's own letting records. Details are on each project page.")}</li></ul>`
    + `\n<div class="mini"><span></span></div>\n${PART.author}`
    + `<div class="cta"><b>${H('還在這三個之間猶豫？', 'Still deciding between the three?')}</b><p>${H('加 LINE 告訴小靖你的預算和用途，我幫你比較三個建案目前的價目表和可售戶別，也可以安排看屋。', 'Tell Sean your budget and purpose on LINE. I will compare the current price lists and available units at all three for you, and can arrange viewings.')}</p><div class="row"><a class="btn b-line" href="${esc(line(msg))}" target="_blank" rel="noopener">${H('LINE 詢問小靖', 'Ask Sean on LINE')}</a><a class="btn b-gold" href="/?cta=blog#contact">免費預約需求評估</a></div></div>`
    + `\n<section class="rel"><h3>${H('文中建案', 'Projects in this article')}</h3>${pj}</section>`
    + `\n<section class="rel"><h3>${H('延伸閱讀', 'Further reading')}</h3><ul>${c.reads.map(f => `<li><a href="/blog/${f}.html"><img src="${thumb(f)}" alt="" loading="lazy">${blogTitle(f)}</a></li>`).join('')}</ul></section>`
    + `\n<p class="note">${H('價格、租金與距離為資料更新當時的內容，實際以建商最新公告、租屋市場與個案為準。資料整理：曼谷小靖 Sean（誠境物業管理 CERTA）。', 'Prices, rents and distances are as of the update date; the developer\'s latest announcement, the rental market and each unit prevail. Compiled by Bangkok Ching Sean (CERTA Property Management).')}</p>\n`
    + PART.end;
  write(url.slice(1), html);
  /* titles of the further-reading articles, in English from their own dictionaries */
  for (const f of c.reads) { const t = text(blogTitle(f)), e = [`blog-${f}`, 'blog-index', 'core'].map(n => JSON.parse(read(`js/i18n/src/${n}.json`))[t]).find(Boolean); if (!e) throw new Error(`${c.slug}: no English title for ${f}`); D.L(t, e); }
  saveArticle(c.slug, D.m);
}

/* ---------- the blog index: cards first, then its ItemList from all cards on the page ---------- */
{
  const strip = s => s.replace(/<!--compare-->[\s\S]*?<!--\/compare-->/, '');
  let s = strip(read('blog/index.html'));
  const at = '<div class="w2 list">';
  if (!s.includes(at)) throw new Error('blog/index.html: no list to put the cards in');
  s = s.replace(at, () => at + '<!--compare-->' + COMPARES.map(c => `<a class="card" href="/blog/${c.slug}.html"><img src="/img/compare/${c.slug}.jpg" alt="" loading="lazy"><div><span class="cat">建案比較</span><h2>${esc(c.title[0])}</h2><p>${esc(c.desc[0])}</p></div></a>`).join('') + '<!--/compare-->');
  const cards = [...s.matchAll(/<a class="card" href="(\/blog\/[\w-]+\.html)">[\s\S]*?<h2>([\s\S]*?)<\/h2>/g)];
  s = s.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (m, j) => {
    const o = JSON.parse(j), list = o['@graph'][0].mainEntity;
    list.numberOfItems = cards.length;
    list.itemListElement = cards.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: O + x[1], name: text(x[2]) }));
    return `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
  });
  write('blog/index.html', s);
}
saveDict('compare', core);
console.log(`comparison articles: ${COMPARES.length}`);
