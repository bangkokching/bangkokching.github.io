// Builds the project pages written from the developers' own pages (projects/<id>.html) for the projects in
// scripts/project-pages/*.mjs, and their English dictionaries (js/i18n/src/projects-<id>.json).
// Page chrome (head scripts, styles, menu, footer, phone bar, photo viewer) is copied from projects/goodday-101.html,
// so the new pages look and track like the others. Price, sales status, developer and photos come from
// data/properties.json, so a price change there reaches the page on the next build. Rents and yields are Sean's
// estimates from public rental listings, each with its method and date (approved by S for the older pages); the text
// never states a discount or a number of units left. Optional content fields: tours (developer 360° tours), videos
// (developer YouTube videos), metaDesc (meta description), prices (price table), rent (rent and yield worksheet; let: true when its rents are actual lettings, not listings), deep (location Q&A), pros/cons/verdict.
// After this: node scripts/build-project-cta.mjs, node scripts/build-areas.mjs, node scripts/i18n-build.mjs,
// node scripts/build-en.mjs, node scripts/build-sitemap.mjs
import fs from 'fs';
import path from 'path';
import { loadProperties, priceText, priceLabel, priceBasis, priceBasisText, LABELS, priceSourceHtml } from './property-db.mjs';
import { yieldOf, num, pct, costNote, ASSUME } from './yield-model.mjs';
import { projectName, areaName, esc, ORIGIN, dict as genDict, saveDict } from './db-render.mjs';
import A from './project-pages/rama4-thonglor.mjs';
import B from './project-pages/onnut-river-phromphong.mjs';
import C from './project-pages/new-batch.mjs';
import X from './project-pages/extra.mjs';

/* extra.mjs adds the thicker sections (tours, rent, location Q&A...) to the pages of A and B */
const CONTENT = Object.fromEntries(Object.entries({ ...A, ...B, ...C }).map(([k, v]) => [k, { ...v, ...(X[k] || {}) }]));
const root = path.resolve(new URL('..', import.meta.url).pathname);
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const write = (rel, s) => { const f = path.join(root, rel); if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== s) fs.writeFileSync(f, s); };
const UPDATED = '2026-12-22', UPDATED_ZH = '2026 年 12 月 22 日', UPDATED_EN = '22 December 2026';

const tpl = read('projects/goodday-101.html');
const cut = (s, a, b) => s.slice(s.indexOf(a), b ? s.indexOf(b, s.indexOf(a)) : undefined);
const headTop = tpl.slice(0, tpl.indexOf('<title>'));
const headStyles = cut(tpl, '<link rel="icon"', '<script type="application/ld+json">').replace(/<style id="cta-css">[\s\S]*?<\/style>/, '');
const bodyTop = cut(tpl, '<body>', '<header class="hd">');
const footer = cut(tpl, '</article></main><footer>', '<div class="mbar"');
const mbar = cut(tpl, '<div class="mbar"', '<script>track(');
const lightbox = cut(tpl, '<script data-lb>', '<!--pev-->');

/* the developer's background, shared by its projects ([Chinese, English]) */
const DEV = {
  ap: ['AP Thailand 是誰？建商背景介紹', 'Who is AP Thailand? About the developer', [
    ['AP Thailand 成立於 1991 年，是泰國證券交易所的上市公司，也是泰國前三大的住宅建商。旗下公寓品牌依定位分成 Rhythm、Life、Aspire 等，Life 主打捷運沿線、坪數實用的都會公寓，Aspire 則是總價比較親民的入門品牌。', 'Founded in 1991 and listed on the Stock Exchange of Thailand, AP Thailand is one of the country\'s three largest residential developers. Its condo brands include Rhythm, Life and Aspire: Life focuses on practical city condos along the rail lines, while Aspire is the more affordable entry-level brand.'],
    ['AP 從 2014 年起和日本三菱地所合作開發公寓，很多 Life 和 Aspire 建案都是雙方合資。實際的施工品質，還是要看各建案的驗屋結果。', 'Since 2014 AP has developed condos in partnership with Japan\'s Mitsubishi Estate, and many Life and Aspire projects are joint ventures. Actual build quality still has to be judged project by project at inspection.'],
  ]],
  sansiri: ['Sansiri 是誰？建商背景介紹', 'Who is Sansiri? About the developer', [
    ['Sansiri 成立於 1984 年，是泰國證券交易所的上市公司，也是泰國規模最大的住宅建商之一，開發過公寓、獨棟別墅和整個社區型的大型開發案。曼谷的 T77 社區就是 Sansiri 總部所在地，從學校、商場到公園都由它一手規劃。', 'Founded in 1984 and listed on the Stock Exchange of Thailand, Sansiri is one of the country\'s largest residential developers, building condos, detached houses and whole communities. Its head office is in Bangkok\'s T77 community, which it master-planned, from the school and mall to the park.'],
  ]],
  noble: ['Noble 是誰？建商背景介紹', 'Who is Noble? About the developer', [
    ['Noble Development 成立於 1991 年，是泰國證券交易所的上市建商，以設計感強、地段集中在曼谷市中心和捷運沿線聞名。', 'Founded in 1991 and listed on the Stock Exchange of Thailand, Noble Development is known for strong design and for building in central Bangkok along the rail lines.'],
  ]],
  ananda: ['Ananda 是誰？建商背景介紹', 'Who is Ananda? About the developer', []],
  sc: ['SC Asset 是誰？建商背景介紹', 'Who is SC Asset? About the developer', [
    ['SC Asset 是泰國證券交易所的上市建商，開發獨棟別墅、聯排住宅和公寓，公寓品牌有 COBE、Reference 等，曼谷的 Rosewood Residences 也是它的作品。SC 很重視售後服務，有自己的住戶服務體系。', 'SC Asset is a developer listed on the Stock Exchange of Thailand that builds detached houses, townhomes and condos; its condo brands include COBE and Reference, and Rosewood Residences Bangkok is also its work. SC puts weight on after-sales service and runs its own resident service programme.'],
  ]],
  supalai: ['Supalai 是誰？建商背景介紹', 'Who is Supalai? About the developer', [
    ['Supalai 是泰國證券交易所的上市建商，也是泰國規模最大的住宅建商之一，在曼谷和各府都有大量公寓與透天社區。Supalai 的定位偏向實用、價格親民，常見的特色是坪數給得比較大方。', 'Supalai is listed on the Stock Exchange of Thailand and is one of the country\'s largest residential developers, with many condos and housing estates in Bangkok and the provinces. Its positioning is practical and keenly priced, and its units are often generously sized.'],
  ]],
  eastern: ['Eastern Star 是誰？建商背景介紹', 'Who is Eastern Star? About the developer', [
    ['Eastern Star Real Estate 是泰國證券交易所的上市建商，旗下 QUINTARA 等住宅品牌重視設計和實用的空間規劃，並導入電動車充電、數位門禁和人臉辨識等智慧居住設備。', 'Eastern Star Real Estate is listed on the Stock Exchange of Thailand. Its residential brands, including QUINTARA, focus on design and practical layouts, with smart-living features such as EV charging, digital door locks and facial recognition.'],
  ]],
};
const devKey = p => /^AP/.test(p.developer) ? 'ap' : /^Sansiri/.test(p.developer) ? 'sansiri' : /^Noble/.test(p.developer) ? 'noble' : /^Ananda/.test(p.developer) ? 'ananda'
  : /^SC Asset/.test(p.developer) ? 'sc' : /^Supalai/.test(p.developer) ? 'supalai' : /^Eastern Star/.test(p.developer) ? 'eastern' : null;
const devName = p => p.developer.split(' × ')[0];

const FOREIGN = [
  ['依泰國公寓法，外國人可以用自己的名字持有公寓，每棟大樓的外國人名額是總面積的 49%。購屋款要從海外匯入泰國，並由銀行開立外匯證明（FET），過戶時土地廳會查驗這份文件。', 'Under Thailand\'s Condominium Act, foreigners can own a condo in their own name, up to 49% of each building\'s total floor area. The purchase money must be transferred into Thailand from abroad and the bank must issue a foreign exchange transaction certificate (FET), which the Land Office checks on transfer.'],
  ['買預售屋通常分成訂金、簽約金、工程期分期款和交屋尾款；買成屋則是付訂金後約 30 天內過戶。本案剩餘的外國人配額需向建商確認，下訂前要先問清楚。小靖可以協助詢問配額、比價和陪同過戶。', 'Off-plan purchases are usually paid as a deposit, a contract payment, instalments during construction and a final payment on transfer; for a completed unit, transfer typically follows within about 30 days of the deposit. The foreign quota still available in this project has to be confirmed with the developer, so ask before you commit. Sean can help you ask, compare prices and accompany you to the transfer.'],
];
/* build-project-cta.mjs puts a LINE button in place of this text on the page */
const QUOTA = ['剩餘外國人配額', 'Remaining foreign quota', '需向建商確認', 'To be confirmed with the developer'];
const TRANSFER = ['過戶時的費用包括過戶費、印花稅或特別營業稅、預扣稅等。新建案常見的做法是過戶費 2% 由買賣雙方各付一半，其他稅費多由賣方負擔，實際依合約為準。如果要出租，還要準備家具及家電費用，以及每年的房屋管理費。', 'Transfer costs include the transfer fee, stamp duty or specific business tax, and withholding tax. For new projects the 2% transfer fee is commonly split between buyer and seller, with most other taxes paid by the seller, but the contract decides. If you plan to let, also budget for furniture and appliances and the yearly house management fee.'];

/* what the starting price is, under the price text; one wording per kind of source (see PRICE_BASIS in property-db.mjs) */
const PRICE_NOTE = {
  developer: [d => `起價為建商官網公開起價，資料確認日期 ${d}`, d => `The starting price is the one published on the developer's website, checked on ${d}.`],
  partner: [d => `起價由合作銷售管道提供（新聯捷國際地產公開的建案頁），不是建商官網公告，資料確認日期 ${d}`, d => `The starting price was provided by a partner sales channel (New Vision Thailand's published project page), not the developer's website, checked on ${d}.`],
  channel: [d => `起價由小靖團隊向銷售管道確認，不是建商官網公告，資料確認日期 ${d}`, d => `The starting price was confirmed by Sean's team with the sales channel on ${d}; it is not published on the developer's website.`],
  market: [d => `起價由小靖團隊參考公開市場價格後確認，不是建商官網公告，資料確認日期 ${d}`, d => `The starting price was confirmed by Sean's team against public market prices on ${d}; it is not published on the developer's website.`],
  none: [() => '價格待確認', () => 'The price is still to be confirmed.'],
};

const blogTitle = (slug, en) => { const m = read((en ? 'en/' : '') + 'blog/' + slug + '.html').match(/<h1>([^<]*)<\/h1>/); return m ? m[1].replace(/&amp;/g, '&') : slug; };

/* one line for each new page's card on /projects/ (and on the area guides, which copy those cards) */
const CARD = {
  'life-sukhumvit-rama4': ['AP 新預售，BTS Phra Khanong 550 公尺，46 層 1,054 戶。', 'New AP pre-sale, 550 m from BTS Phra Khanong, 46 storeys and 1,054 units.'],
  'noble-form-thonglor': ['Noble 通羅 46 層高樓，已完工，走路 1 分鐘到 The Commons。', 'Noble\'s completed 46-storey Thong Lo tower, a minute\'s walk from The Commons.'],
  'culture-thonglor': ['Ananda 已完工公寓，BTS Thong Lo 250 公尺，24 小時共享工作空間。', 'A completed Ananda condo 250 m from BTS Thong Lo, with a 24-hour co-working space.'],
  'via-61': ['Sansiri 低密度豪宅，全案 57 戶，BTS Ekkamai 370 公尺。', 'Low-density Sansiri luxury with just 57 units, 370 m from BTS Ekkamai.'],
  'via-34': ['Sansiri 低層豪宅，45 戶，2025 年完工，寵物友善。', 'Low-rise Sansiri luxury with 45 units, completed in 2025, pet-friendly.'],
  'aspire-onnut-station': ['AP 入門品牌，BTS On Nut 200 公尺，37 層 696 戶。', 'AP\'s entry-level brand, 200 m from BTS On Nut, 37 storeys and 696 units.'],
  'aspire-sukhumvit-103': ['AP 低層寵物友善社區，6 棟 1,126 戶，有寵物美容與寵物花園。', 'A low-rise, pet-friendly AP community: 6 buildings, 1,126 units, pet grooming and a pet garden.'],
  'goodday-sukhumvit-93': ['AP 已完工低層社區，附家具可直接入住，1 房 26 到 35 平方米。', 'A completed, fully furnished low-rise AP community; one-bedrooms of 26 to 35 sq m.'],
  'life-charoennakhon-sathorn': ['AP 河西岸高樓，BTS Krung Thon Buri 600 公尺，一站到 Sathorn。', 'AP\'s west-bank tower, 600 m from BTS Krung Thon Buri, one stop from Sathorn.'],
  'rhythm-charoennakhon-iconic': ['AP × 三菱地所，ICONSIAM 對面的河景豪宅，已完工。', 'AP × Mitsubishi Estate riverside luxury opposite ICONSIAM, completed.'],
  'noble-emmerse-phromphong': ['Noble 在 Phrom Phong 的新預售，BTS 350 公尺，預計 2031 年完工。', 'New Noble pre-sale in Phrom Phong, 350 m from the BTS, completion expected in 2031.'],
};
const G = genDict(), cards = [];
/* a space between Chinese and a name in Latin letters that follows it */
const gap = t => (/^[A-Za-z0-9]/.test(t) ? ' ' : '') + t;

const DB = loadProperties(), byId = Object.fromEntries(DB.properties.map(p => [p.property_id, p]));
let built = 0;
for (const [id, c] of Object.entries(CONTENT)) {
  const p = byId[id];
  if (!p) throw new Error(`${id}: not in data/properties.json`);
  const dict = new Map();
  const L = (zh, en) => { const k = zh.replace(/\s+/g, ' ').trim(); if (/[\u3400-\u9fff]/.test(k)) dict.set(k, en.replace(/\s+/g, ' ').trim()); return zh; };
  const T = ([zh, en]) => esc(L(zh, en));
  const name = projectName(p), nameEn = p.project_name_en, N = esc(name);
  const price = [priceText(p), priceText(p, true)], status = LABELS.sales_status[p.sales_status];
  const url = `${ORIGIN}/projects/${id}.html`, area = [areaName(p.primary_area), areaName(p.primary_area, true)];
  const imgs = (p.images || []).filter(i => i.src), credit = imgs[0] && imgs[0].credit ? [imgs[0].credit_zh || imgs[0].credit, imgs[0].credit] : null;
  const dk = devKey(p), dev = DEV[dk];
  const wan = n => `${(n / 10000).toLocaleString('en-US', { maximumFractionDigits: 1 })} 萬泰銖`, mil = n => `THB ${(n / 1e6).toFixed(2).replace(/\.?0+$/, '')}M`;
  /* rent worksheet: rents[] are monthly scenarios; the formula and its defaults are in yield-model.mjs */
  const R = c.rent && c.rent.price ? { ...c.rent, ...yieldOf(c.rent) } : null;
  const scen = n => n === 3 ? [['保守', 'Conservative'], ['中間', 'Middle'], ['樂觀', 'Optimistic']] : [['保守', 'Conservative'], ['樂觀', 'Optimistic']];
  const faq = [...c.faq];
  if (c.rent) {
    const r = c.rent, lo = r.rents[0], hi = r.rents[r.rents.length - 1];
    faq.push([`${name} 預估月租多少？`, `What rent can ${nameEn} expect?`,
      `參考${gap(r.ref[0])}，小靖估${r.label[0]}${/[A-Za-z]$/.test(r.label[0]) ? ' ' : ''}月租約 ${num(lo)} 到 ${num(hi)} 泰銖。${r.let ? '這是依實際出租成交的估算，每間成交價依樓層與屋況不同。' : '這是依公開刊登租金的試算，實際以成交為準。'}`,
      `Based on ${r.ref[1]}, Sean estimates THB ${num(lo)} to ${num(hi)} a month for ${r.label[1]}. ${r.let ? 'This is an estimate from actual lettings; each deal varies with floor and condition.' : 'This is an estimate from public listings; actual rents depend on the deal.'}`]);
    if (R) faq.push([`${name} 淨投報多少？`, `What is the net yield at ${nameEn}?`,
      `以 ${wan(R.price)}、${r.label[0]}${/[A-Za-z]$/.test(r.label[0]) ? ' ' : ''}試算，扣掉公共管理費和 8% 房屋管理費後，除以初始總投入成本 ${num(R.invest)} 泰銖，預估淨投報約 ${pct(R.rows[0].n)} 到 ${pct(R.rows[R.rows.length - 1].n)}。這是試算，未計入空租期、招租佣金、維修和稅費。`,
      `Working from ${mil(R.price)} for ${r.label[1]}, the estimated net yield is about ${pct(R.rows[0].n)} to ${pct(R.rows[R.rows.length - 1].n)}: rent less the common fee and an 8% house management fee, divided by a total initial outlay of THB ${num(R.invest)}. Vacancies, letting fees, repairs and taxes are not included.`]);
    faq.push([`${name} 管理費多少？`, `What is the common fee at ${nameEn}?`, r.feeSrc[0], r.feeSrc[1]]);
  }

  /* Google shows about 60 half-width characters: leave out the last parts of the tag when the price would be cut off */
  const width = s => [...s].reduce((n, ch) => n + (ch.codePointAt(0) > 0x2e7f || '・｜'.includes(ch) ? 2 : 1), 0);
  const fit = (n, tag, pr, bar, dot) => { let t = tag.split(dot); while (t.length && width(n + bar + [...t, pr].join(dot)) > 60) t = t.slice(0, -1); return n + bar + [...t, pr].join(dot); };
  const title = L(fit(name, c.tag[0], price[0], '｜', '・') + '｜曼谷小靖', fit(nameEn, c.tag[1], price[1], ' | ', ' · ') + ' | Bangkok Ching');
  /* metaDesc: a description of its own for the search result, with {price} where the starting price goes */
  const desc = c.metaDesc ? L(...c.metaDesc.map((d, i) => d.replace('{price}', price[i]))) : L(`${c.desc[0]}${price[0]}。曼谷房地產顧問小靖 Sean 整理建案規格、房型、交通與建商資料，LINE 免費索取最新價目表。`,
    `${c.desc[1]} ${price[1]}. Bangkok property advisor Sean sets out the specifications, unit types, transport and developer details; get the latest price list free on LINE.`);
  L(...c.desc); // the project's description in the structured data, in English on the English page
  const specs = [['建案名稱', 'Project', name, nameEn], ['價格', 'Price', ...price], ['區域', 'Area', ...c.area], ...c.specs, ['開發商', 'Developer', p.developer, p.developer], ['銷售狀態', 'Sales status', ...status], ...(p.foreign_quota_status === 'ask_developer' ? [QUOTA] : [])];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'ApartmentComplex', '@id': url + '#project', name: nameEn, description: c.desc[0], url, image: imgs.map(i => ORIGIN + i.src),
      address: { '@type': 'PostalAddress', streetAddress: p.address || c.area[1], addressLocality: 'Bangkok', addressCountry: 'TH' },
      ...(p.total_units ? { numberOfAccommodationUnits: p.total_units } : {}),
      additionalProperty: specs.slice(1).filter(s => s !== QUOTA).map(([k, , v]) => ({ '@type': 'PropertyValue', name: k, value: v })) },
    { '@type': 'WebPage', '@id': url, url, name: title, description: desc, inLanguage: 'zh-Hant', about: { '@id': url + '#project' }, author: { '@id': ORIGIN + '/#sean' }, publisher: { '@id': ORIGIN + '/#business' }, dateModified: UPDATED },
    { '@type': 'BreadcrumbList', itemListElement: [['首頁', '/'], ['推薦建案', '/projects/'], [name, `/projects/${id}.html`]].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: ORIGIN + u })) },
    { '@type': 'FAQPage', mainEntity: faq.map(([q, , a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ] };
  for (const [q, qe, a, ae] of faq) { L(q, qe); L(a, ae); }

  const head = headTop
    + `<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">\n`
    + `<meta property="og:type" content="article"><meta property="og:locale" content="zh_TW"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">`
    + (imgs[0] ? `<meta property="og:image" content="${ORIGIN + imgs[0].src}">` : `<meta property="og:image" content="${ORIGIN}/img/projects/g/nue-2.jpg">`) + '\n'
    + headStyles + `<script type="application/ld+json">${JSON.stringify(ld)}</script></head>\n`;

  const basis = priceBasis(p), checked = p.price_last_verified;
  const trust = [['✓ 真人顧問親自篩選', '✓ Hand-picked by a real advisor'], (basis === 'developer' ? ['✓ 規格與價格來自建商官網', '✓ Specs and prices from the developer'] : ['✓ 規格來自建商官網', '✓ Specs from the developer']), ['✓ 起價標明來源與日期', '✓ Price source and date shown'], ['✓ 可預約實地看房', '✓ Viewings on request']];
  const hdr = `<header class="hd"><div class="w2"><span class="cat">${T(['推薦建案', 'Featured Projects'])}</span><h1>${N}</h1>`
    + `<p style="margin:0 0 6px;font-size:20px;color:var(--gold2);font-weight:700">${T(price)}</p>${priceSourceHtml(p, DB)}`
    + `<div class="facts"><span>${T(status)}</span><span>${esc(p.developer)}</span><span>${T(c.tag)}</span></div>`
    + `<div class="trust">${trust.map(t => `<span>${T(t)}</span>`).join('')}</div>`
    + `<p class="upd">${esc(L(`資料更新：${UPDATED_ZH}`, `Updated: ${UPDATED_EN}`))}</p></div></header>\n`;

  const areaLink = `<a href="/areas/${p.primary_area}.html">${esc(L(`看 ${area[0]} 區域指南`, `See the ${area[1]} area guide`))}</a>`;
  L(`資料截止：${UPDATED_ZH}・⟦0⟧看 ${area[0]} 區域指南⟦/0⟧`, `Data as of ${UPDATED_EN} · ⟦0⟧See the ${area[1]} area guide⟦/0⟧`);
  const qa = `<!--qa--><div class="sqa"><b>${T(['小靖快答', 'Sean\'s quick answer'])}</b><ul>${c.quick.map(q => `<li>${T(q)}</li>`).join('')}</ul><small>${esc(`資料截止：${UPDATED_ZH}・`)}${areaLink}</small></div><!--/qa-->\n`;

  let gal = '';
  if (imgs.length) {
    gal = `<div class="gal">${imgs.map((i, n) => `<img src="${i.src}" alt="${esc(credit ? L(`${name} 官方圖片 ${n + 1}（${credit[0]}）`, `${nameEn} official image ${n + 1} (${credit[1]})`) : L(`${name} 官方圖片 ${n + 1}`, `${nameEn} official image ${n + 1}`))}" loading="lazy" onerror="this.remove()">`).join('')}</div>`;
    if (credit) {
      L(`照片來源：⟦0⟧${credit[0]}⟦/0⟧。建商公開的透視圖或實景照，實際以現場為準。`, `Images: ⟦0⟧${credit[1]}⟦/0⟧. Renderings or photos published by the developer; the finished building may differ.`);
      gal += `<p class="galnote">照片來源：<a href="${esc(imgs[0].source)}" target="_blank" rel="noopener">${esc(credit[0])}</a>。建商公開的透視圖或實景照，實際以現場為準。</p>\n`;
    } else {
      /* official images supplied without a credit line (S, 2026-12-22) */
      L('建商公開的透視圖或實景照，實際以現場為準。', 'Renderings or photos published by the developer; the finished building may differ.');
      gal += `<p class="galnote">建商公開的透視圖或實景照，實際以現場為準。</p>\n`;
    }
  } else {
    L('建商官網目前沒有公開可以使用的外觀照片，公布後小靖會補上。', 'The developer has not yet published an exterior image we can use; Sean will add one when it does.');
    gal = `<p class="galnote">建商官網目前沒有公開可以使用的外觀照片，公布後小靖會補上。</p>\n`;
  }

  const table = rows => `<table class="sp">${rows.map(([a, ae, b, be]) => `<tr><th>${T([a, ae])}</th><td>${T([b, be])}</td></tr>`).join('')}</table>`;
  const h2 = (zh, en) => `<h2>${T([zh, en])}</h2>`;
  const ps = list => list.map(x => `<p>${T(x)}</p>`).join('');
  const pts = list => `<ul class="pts">${list.map(x => `<li>${T(x)}</li>`).join('')}</ul>`;
  const lineHref = t => 'https://line.me/R/oaMessage/@bkkhouse/?' + encodeURIComponent(t);

  const devSec = dev ? h2(dev[0], dev[1]) + ps([...(c.dev ? [c.dev[1]] : dev[2]), c.devExtra]) : '';
  const reads = [...c.reads.map(s => [`/blog/${s}.html`, blogTitle(s), blogTitle(s, true)])];
  reads.forEach(([, z, e]) => L(z, e));
  const others = DB.properties.filter(o => o.page && o.property_id !== id && o.listed !== false && o.primary_area !== p.primary_area).slice(0, 4);
  const otherList = others.map(o => { const on = projectName(o), op = [priceLabel(o, DB), priceLabel(o, DB, true)], im = (o.images || []).find(i => i.src);
    return `<li><a href="${o.page}">${im ? `<img src="${im.src}" alt="" loading="lazy">` : ''}${esc(L(`${on}｜${op[0]}`, `${o.project_name_en} | ${op[1]}`))}</a></li>`; }).join('');

  const tbl = (head, rows) => `<div class="tbl"><table><thead><tr>${head.map(h => `<th>${T(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${typeof x === 'string' ? esc(x) : T(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const tours = c.tours ? `<section class="vt">${h2('360° 樣品屋線上看', '360° virtual tours')}<p>${T(c.tours.note || ['以下是建商官方提供的 360° 導覽，點開可以在手機或電腦上自由走看（連結開啟建商的導覽頁面）。', 'These are the developer\'s own 360° tours; open one to look around on a phone or computer (the links open the developer\'s tour pages).'])}</p><ul class="pts">${c.tours.items.map(([z, e, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${T([z, e])}</a></li>`).join('')}</ul></section>\n` : '';
  const videos = c.videos ? h2('建商官方影片', 'Developer videos') + c.videos.map(([v, z, e]) => `<div class="vid" style="margin-top:0"><iframe src="https://www.youtube-nocookie.com/embed/${v}" title="${esc(L(z, e))}" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><p class="vcap">${T([z, e])}・<a href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener" style="color:var(--gold);font-weight:700">${T(['在 YouTube 觀看', 'Watch on YouTube'])}</a></p>`).join('') + '\n' : '';
  const priceSec = h2(`${name} 的價格是多少？`, `How much does ${nameEn} cost?`) + ps(c.priceText)
    + (c.prices ? tbl([['房型', 'Unit type'], ['坪數', 'Size'], ['價格', 'Price']], c.prices.rows.map(([a, ae, b, be, d, de]) => [[a, ae], [b, be], [d, de]])) + `<p class="small">${T(c.prices.note)}</p>` : '')
    + `<p class="small">${T([PRICE_NOTE[basis][0](checked) + `；下面的租金與投報是小靖依${c.rent && c.rent.let ? '實際出租成交' : '公開刊登租金'}的試算，不是保證收益，也不是建商的承諾。`, PRICE_NOTE[basis][1](checked) + ` The rents and yields below are Sean's estimates from ${c.rent && c.rent.let ? 'actual lettings' : 'public rental listings'}, not guaranteed returns or developer promises.`])}</p>\n`;
  let rentSec = '';
  if (c.rent) {
    const r = c.rent;
    rentSec = h2(`${name} 的租金行情和投報率多少？`, `What rent and yield can ${nameEn} achieve?`) + ps(r.basis);
    if (r.table) rentSec += tbl([['房型與坪數', 'Unit and size'], ['刊登月租', 'Listed monthly rent']], r.table.map(([a, ae, b, be]) => [[a, ae], [b, be]])) + `<p class="small">${T(r.tableNote)}</p>`;
    if (R) {
      const sc = scen(R.rows.length);
      rentSec += `<h3>${T(['毛投報率大概多少？', 'What is the gross yield?'])}</h3><p>${T([`以 ${wan(R.price)}買到${r.label[0]}來算：`, `Assuming ${r.label[1]} bought for ${mil(R.price)}:`])}</p>`
        + tbl([['情境', 'Scenario'], ['月租', 'Monthly rent'], ['年租金', 'Annual rent'], ['毛投報', 'Gross yield']], R.rows.map((x, i) => [sc[i], [`${num(x.m)} 泰銖`, `THB ${num(x.m)}`], [`${num(x.y)} 泰銖`, `THB ${num(x.y)}`], [`約 ${pct(x.g)}`, `About ${pct(x.g)}`]]))
        + `<h3>${T(['扣掉成本之後，淨投報還剩多少？', 'What is left after costs?'])}</h3><p>${T([`公共管理費${r.feeShort[0]}，再扣掉年租金 8% 的房屋管理費，除以初始總投入成本：`, `Taking the common fee ${r.feeShort[1]}, less a house management fee of 8% of annual rent, divided by the total initial outlay:`])}</p>`
        + tbl([['項目', 'Item'], ...sc], [
          [['年租金', 'Annual rent'], ...R.rows.map(x => num(x.y))],
          [[`公共管理費（${r.size} 平方米）`, `Common fee (${r.size} sq m)`], ...R.rows.map(() => '−' + num(R.fee12))],
          [['房屋管理費 8%', 'House management fee 8%'], ...R.rows.map(x => '−' + num(x.manage))],
          [['年度淨收入', 'Annual net income'], ...R.rows.map(x => num(x.net))],
          [['初始總投入成本', 'Total initial outlay'], ...R.rows.map(() => num(R.invest))],
          [['預估淨投報', 'Estimated net yield'], ...R.rows.map(x => [`約 ${pct(x.n)}`, `About ${pct(x.n)}`])],
        ])
        + `<p class="small">${T(costNote(R))}</p><p class="small">${T([`${ASSUME[0]}租金參考資料整理於 ${UPDATED_ZH}。`, `${ASSUME[1]} Rent references compiled on ${UPDATED_EN}.`])}</p>`;
    } else if (r.noYield) rentSec += `<p>${T(r.noYield)}</p><p class="small">${T(['租金參考資料整理於 ' + UPDATED_ZH + '，刊登價通常比成交價高一點。', 'Rent references compiled on ' + UPDATED_EN + '; asking rents are usually a little above agreed rents.'])}</p>`;
    rentSec += '\n';
  }
  const costSec = h2(`買 ${name} 要準備哪些持有成本？`, `What ownership costs come with ${nameEn}?`)
    + (c.rent && c.rent.fee ? ps([
      [`買公寓除了總價，每年還有管理費要繳。${c.rent.feeSrc[0]}以 ${c.rent.size} 平方米計算，一年大約 ${num(c.rent.fee * c.rent.size * 12)} 泰銖。`, `Besides the price, a condo has an annual common fee. ${c.rent.feeSrc[1]} For ${c.rent.size} sq m that is about THB ${num(c.rent.fee * c.rent.size * 12)} a year.`],
      c.rent.sink ? [`交屋時還要一次繳清維修基金，${c.rent.sink[0]}。這筆錢用在大樓未來的大型維修，不會退還。`, `A one-off sinking fund is also paid on transfer: ${c.rent.sink[1]}. It pays for major future repairs to the building and is not refundable.`]
        : ['交屋時還要一次繳清維修基金，金額依建商公告，常見是每平方米 500 到 1,000 泰銖。這筆錢用在大樓未來的大型維修，不會退還。', 'A one-off sinking fund is also paid on transfer, as set by the developer, commonly THB 500 to 1,000 per sq m. It pays for major future repairs to the building and is not refundable.'],
      TRANSFER])
      : ps([[`買公寓除了總價，每年還有管理費，交屋時也要一次繳清維修基金。${name} 的管理費和維修基金請以建商或管委會的正式公告為準，用 LINE 詢問時小靖會一起確認。`, `Besides the price, a condo has an annual common fee, and a one-off sinking fund is paid on transfer. For ${nameEn}, go by the developer's or juristic person's official figures; Sean will confirm them when you ask on LINE.`], TRANSFER])) + '\n';
  const deepSec = c.deep ? h2(`${name} 周邊生活機能深入看`, `${nameEn}: the neighbourhood in depth`)
    + c.deep.map(([q, qe, body, dist]) => `<h3>${T([q, qe])}</h3>${dist ? tbl([['地點', 'Place'], ['距離', 'Distance']], dist.map(([a, ae, b, be]) => [[a, ae], [b, be]])) : ''}${body.map(x => Array.isArray(x[0]) ? pts(x) : `<p>${T(x)}</p>`).join('')}`).join('') + '\n' : '';
  const pcSec = c.pros ? h2(`${name} 的優點和缺點？`, `${nameEn}: pros and cons`) + `<h3>${T(['優點', 'Pros'])}</h3>` + pts(c.pros) + `<h3>${T(['缺點', 'Cons'])}</h3>` + pts(c.cons)
    + (c.verdict ? h2(`小靖的結論：${name} 值得買嗎？`, `Sean's verdict: is ${nameEn} worth buying?`) + ps(c.verdict) : '') + '\n' : '';

  const main = `<main><article class="w2">\n${qa}${gal}${tours}`
    + `<p class="lead" style="font-size:18px">${T(c.lead)}</p>\n`
    + h2('建案重點', 'Highlights') + pts(c.points) + '\n'
    + `<div class="mini"><span>${T(['想要價目表、格局圖與付款方式？', 'Want the price list, floor plans and payment terms?'])}</span><a class="btn b-line" href="${lineHref(L(`索取建案資料：${name}`, `Project details request: ${nameEn}`))}" target="_blank" rel="noopener">${T(['LINE 諮詢此建案', 'Ask about it on LINE'])}</a><a class="btn b-gold" href="/?project=${id}#contact">${T(['索取建案分析', 'Get the project analysis'])}</a></div>\n`
    + h2('建案規格', 'Project specifications') + table(specs) + '\n'
    + videos
    + h2('房型與坪數', 'Unit types and sizes') + table(c.units) + `<p class="small">${T(c.unitsNote)}</p>\n`
    + h2('公共設施', 'Facilities') + pts(c.facilities) + '\n'
    + h2('生活機能與交通', 'Amenities and transport') + table(c.transport) + `<p>${T(c.transportNote)}</p>\n`
    + h2('小靖怎麼看：適合誰買？', 'Sean\'s take: who is it for?') + pts(c.suits) + '\n'
    + `<div class="xp">` + priceSec + rentSec + costSec + deepSec + pcSec + `</div>\n`
    + devSec + '\n'
    + h2(`外國人怎麼買 ${name}？`, `How can foreigners buy at ${nameEn}?`) + ps(FOREIGN) + '\n'
    + h2(`延伸閱讀：${name} 與買房指南`, `Further reading: ${nameEn} and buying guides`)
    + `<ul class="pts"><li><a href="/areas/${p.primary_area}.html">${esc(L(`${area[0]} 區域指南：交通、生活機能與全部建案`, `${area[1]} area guide: transport, amenities and all projects`))}</a></li>${reads.map(([u, z]) => `<li><a href="${u}">${esc(z)}</a></li>`).join('')}</ul>\n`
    + h2('建案位置', 'Location') + `<div class="map"><iframe src="https://maps.google.com/maps?q=${encodeURIComponent(c.map)}&amp;output=embed" title="${esc(L(`${name} 地圖`, `${nameEn} map`))}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>`
    + `<p class="vcap"><a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(c.map)}" target="_blank" rel="noopener" style="color:var(--gold);font-weight:700">${T(['在 Google 地圖開啟', 'Open in Google Maps'])}</a></p>\n`
    + `<section class="faq"><h2>${T(['常見問題', 'FAQ'])}</h2>${faq.map(([q, qe, a, ae]) => `<details><summary>${T([q, qe])}</summary><p>${T([a, ae])}</p></details>`).join('')}</section>`
    + `<div class="cta"><b>${esc(L(`想知道 ${name} 適不適合你？`, `Is ${nameEn} right for you?`))}</b><p>${T(['留下你的預算與用途，免費索取建案分析；也可以加 LINE 索取價目表、格局圖與付款方式，或預約看屋、視訊帶看。', 'Tell us your budget and plans for a free project analysis, or add us on LINE for the price list, floor plans and payment terms, or to book an in-person or video viewing.'])}</p><div class="row"><a class="btn b-line" href="${lineHref(`索取建案資料：${name}`)}" target="_blank" rel="noopener">${T(['LINE 諮詢此建案', 'Ask about it on LINE'])}</a><a class="btn b-gold" href="/?project=${id}#contact">${T(['索取完整建案分析', 'Get the full project analysis'])}</a></div></div>\n`
    + `<section class="rel"><h3>${T(['其他推薦建案', 'More featured projects'])}</h3><ul>${otherList}</ul></section>\n`
    + `<p class="note">${T([`${basis === 'developer' ? '規格、房型、距離與價格' : '規格、房型與距離'}整理自${credit ? ' ' + credit[0] : '建商官網'}${/nvtproperty/.test(p.source_url || '') ? '與新聯捷國際地產的公開建案頁' : ''}，資料確認日期 ${p.last_verified_at}；實際以建商最新公告為準。資料整理：曼谷小靖 Sean（誠境物業管理 CERTA）。`,
      `${basis === 'developer' ? 'Specifications, unit types, distances and prices' : 'Specifications, unit types and distances'} are taken from ${credit ? credit[1] : 'the developer\'s website'}${/nvtproperty/.test(p.source_url || '') ? ' and New Vision Thailand\'s published project page' : ''}, checked on ${p.last_verified_at}; the developer\'s latest announcement prevails. Compiled by Sean, Bangkok Ching (CERTA).`])}</p>\n`;

  const html = head + bodyTop + hdr + main + footer + mbar
    + `<script>track('project_view',{project_id:'${id}',view_type:'project_page',page_type:'project',area_id:'${p.primary_area}'})</script>` + lightbox + '</body></html>';
  write(`projects/${id}.html`, html);

  /* English: keep what the page dictionary already holds for this page (texts added by other scripts), refresh ours */
  const df = path.join(root, `js/i18n/src/projects-${id}.json`);
  const old = fs.existsSync(df) ? JSON.parse(fs.readFileSync(df, 'utf8')) : {};
  const out = { ...old, ...Object.fromEntries(dict) };
  const s = '{\n' + Object.entries(out).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n') + '\n}\n';
  if (!fs.existsSync(df) || fs.readFileSync(df, 'utf8') !== s) fs.writeFileSync(df, s);

  /* its card on /projects/ */
  const cimg = imgs[0] ? imgs[0].src : `/img/projects/db/${id}/card.webp`;
  G.L(c.tag[0], c.tag[1]); G.L(`${c.tag[0]}｜${p.developer}`, `${c.tag[1]} | ${p.developer}`); G.L(...(c.card || CARD[id])); G.L(name, nameEn);
  const plabel = [priceLabel(p, DB), priceLabel(p, DB, true)], pbasis = [priceBasisText(p), priceBasisText(p, true)];
  G.L(...plabel); G.L(...pbasis); G.L(...status);
  cards.push(`<a class="pc" href="/projects/${id}.html"><img src="${cimg}" alt="${esc(name)}" loading="lazy"><div><span class="cat">${esc(status[0])}</span><h2>${N}</h2><p class="pr">${esc(plabel[0])}</p>${basis === 'none' ? '' : `<p class="po" style="font-size:13px">${esc(pbasis[0])}</p>`}<p>${esc(c.tag[0])}｜${esc(p.developer)}</p><p>${esc((c.card || CARD[id])[0])}</p></div></a>`);

  /* the database record points at the page */
  if (p.page !== `/projects/${id}.html`) p.page = `/projects/${id}.html`;
  built++;
}
{
  const rel = 'projects/index.html', f = read(rel), block = `<!--dbcards-->${cards.join('')}<!--/dbcards-->`;
  let t = f.replace(/<!--dbcards-->[\s\S]*?<!--\/dbcards-->/, '');
  const at = t.indexOf('</div>\n<div class="w2"><div class="cta">');
  if (at < 0) throw new Error('projects/index.html: no place for the new cards');
  t = t.slice(0, at) + block + t.slice(at);
  write(rel, t);
  saveDict('project-cards', G);
}
const dbFile = path.join(root, 'data/properties.json'), dbText = JSON.stringify(DB, null, 1) + '\n';
if (fs.readFileSync(dbFile, 'utf8') !== dbText) fs.writeFileSync(dbFile, dbText);
console.log(`project pages built: ${built}`);
