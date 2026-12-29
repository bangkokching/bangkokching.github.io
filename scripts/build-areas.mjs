// Builds the area guides (areas/*.html): one page per Bangkok area with its featured projects, and adds
// "nearby projects" links to every project page and to the blog articles about those projects.
// Page chrome (head, menu, footer) is copied from projects/index.html, and the project cards are the same cards
// that page shows, so a change there carries over here on the next build.
// Area pictures: img/areas/ (Charoen Nakhon: Sansiri's official LOVE Charoen Nakhon gallery render; Asoke: Ananda's
// official Ashton Asoke photo in img/projects/official/). Each page also lists the company's own units in the area
// (scripts/area-listings.mjs), filled from data/listing-pages.json and refreshed hourly by scripts/build-listings.mjs.
// The home page gets the same area links as the project list (in #projects).
// English: js/i18n/src/areas-<slug>.json (each area page), core.json (text shared with the project and blog pages).
// Run: node scripts/build-areas.mjs, then node scripts/i18n-build.mjs, node scripts/build-en.mjs, node scripts/build-sitemap.mjs
import fs from 'fs';
import path from 'path';
import { AREA_LISTINGS_CSS, injectAreaListings, areaOf } from './area-listings.mjs';
import { loadProperties, listed, hasPrice, priceText, priceLabel, priceBasisText, stationText, LABELS } from './property-db.mjs';
import { yieldOf, handYields, range } from './yield-model.mjs';
import C from './project-pages/new-batch.mjs';
import X from './project-pages/extra.mjs';
import { COMPARES } from './compare/content.mjs';
import STATION_AREAS, { STATIONS } from './station-areas.mjs';
import { DB_CSS, card as dbCard, dict, saveDict, projectName, areaName } from './db-render.mjs';

const ORIGIN = 'https://bangkokching.com';
const root = path.resolve(new URL('..', import.meta.url).pathname);
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const write = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== s) fs.writeFileSync(f, s); };
const UPDATED = '2026-12-22', UPDATED_ZH = '2026 年 12 月 22 日';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* name, station and picture as on each project page; price and sales status come from data/properties.json, the net yield
   from yield-model.mjs, both below */
const P = {
  'nue-rama9': { name: '諾博尚璽 Nue Epic Asok-Rama 9', station: 'MRT Rama 9 約 450 公尺', img: '/img/projects/nue-rama9.jpg' },
  'klos-ratchada7': { name: 'KLOS Ratchada 7 近悅', station: 'MRT 泰國文化中心站約 500 公尺', img: '/img/projects/klos-ratchada7.jpg' },
  'life-ratchada-rama9': { name: 'Life Ratchada-Rama 9', station: 'MRT Phra Ram 9／泰國文化中心站約 750 公尺', img: '/img/projects/g/lrr9-1.jpg' },
  'life-rama4-asoke': { name: 'Life Rama4-Asoke', station: 'MRT 詩麗吉國際會議中心站約 450 公尺', img: '/img/projects/life-card.jpg' },
  'aspire': { name: 'Aspire Sukhumvit-Rama 4', station: 'BTS Phra Khanong 約 600 公尺', img: '/img/projects/g/aspire-1.jpg' },
  'xelf': { name: 'Xelf by Sansiri', station: 'BTS Thong Lor 約 900 公尺（有接駁車）', img: '/img/projects/xelf-card.jpg' },
  'xt10-ekkamai': { name: 'XT 10 Ekkamai', station: 'BTS Ekkamai 約 1.5 公里（有接駁車）', img: '/img/projects/xt10-ekkamai.jpg' },
  'valles-haus': { name: 'Valles Haus', station: 'BTS On Nut 約 1.3 公里（有接駁車）', img: '/img/projects/valles-haus.jpg' },
  'goodday-101': { name: 'Good Day Sukhumvit 101', station: 'BTS Punnawithi 約 1.6 公里（有接駁車）', img: '/img/projects/goodday-101.jpg' },
  'life-udomsuk-station': { name: 'Life Udomsuk Station', station: 'BTS Udomsuk 約 100 公尺', img: '/img/projects/g/ud-3.jpg' },
  'love-charoen-nakhon': { name: 'LOVE Charoen Nakhon', station: 'BTS Krung Thon Buri 約 1.5 公里', img: '/img/projects/g/love-1.jpg' },
};

/* blog articles about one project, by file-name prefix */
const BLOG_PROJECT = [
  [/^aspire-(rama4|sukhumvit-rama4)-/, 'aspire'], [/^goodday-101-/, 'goodday-101'], [/^klos-ratchada7-/, 'klos-ratchada7'],
  [/^nue-epic-rama9-/, 'nue-rama9'], [/^valles-haus-/, 'valles-haus'], [/^xelf-sansiri-/, 'xelf'], [/^xt10-ekkamai-/, 'xt10-ekkamai'],
];
/* blog articles about an area rather than one project */
const BLOG_AREA = { 'central-grand-rama9': 'rama9', ...Object.fromEntries(COMPARES.map(c => [c.slug, c.area])) };

const AREAS = [
  {
    slug: 'rama9', name: 'Rama 9 / Ratchada', img: '/img/projects/g/nue-2.jpg',
    title: '曼谷 Rama 9／Ratchada 拉瑪九買房指南：建案、二手屋與租金｜曼谷小靖',
    h1: 'Rama 9／Ratchada 買房指南：新 CBD 生活圈與推薦建案',
    desc: 'Rama 9 拉瑪九是曼谷的新 CBD，約 19 棟 A 級商辦、MRT 藍線與未來橘線交會。小靖整理 Rama 9／Ratchada 的交通、生活機能、租金行情、推薦建案，以及誠境物業管理旗下的二手屋與出租物件。',
    lead: 'Rama 9 是曼谷的新 CBD，泰國證券交易所、G Tower 和大約 19 棟 A 級商辦都在這裡；往北的 Ratchada 則是熱鬧、好出租的生活圈。這一頁整理這一區的交通、生活機能和租金行情，還有我推薦的建案。',
    card: '新 CBD，約 19 棟 A 級商辦，MRT 藍線與未來橘線交會，上班族租客多。',
    quick: [
      '適合鎖定上班族租客的投資人：Rama 9 一帶約有 19 棟 A 級商辦，很多企業總部和好幾個國家的大使館都在這裡。',
      '交通：MRT 藍線 Rama 9 站和泰國文化中心站，未來橘線會在泰國文化中心站交會，往下一站 Phetchaburi 可以轉機場線。',
      '', // written from the data below
    ],
    sections: [
      { h: 'Rama 9／Ratchada 在曼谷的哪裡？', p: ['Rama 9 位在 Asok 北邊，屬於 Huai Khwang 和 Din Daeng 一帶。Rama 9 路和 Ratchadaphisek 路交會的十字路口是商業中心，周圍有 Central Rama 9、G Tower、Fortune Town 和 CP Tower 商辦。', '沿著 Ratchadaphisek 路往北，經過泰國文化中心站，就是 Ratchada 和 Huai Khwang 的生活圈。Rama 9 偏商辦，Ratchada 偏生活和夜市，兩邊搭 MRT 都只差一站。'] },
      { h: 'Asoke 北側：Phetchaburi 和 Makkasan 一帶', p: ['從素坤逸路的 Asok 路口沿著 Asok-Din Daeng 路往北，過了 Phetchaburi 路就是 MRT Phetchaburi 站，這裡和機場線 Makkasan 站相通，再往北一站就是 Rama 9。很多名字有「Asoke」的建案，像 Life Asoke、Life Asoke Hype、Rhythm Asoke 2 和 Ashton Asoke Rama 9，其實都在 Phetchaburi 到 Rama 9 之間，生活圈和 Rama 9 比較接近。', '想找素坤逸路上、BTS Asok 和 MRT Sukhumvit 站附近的物件，可以看 <a href="/areas/asoke-phromphong.html">Asoke／Phrom Phong 區域指南</a>。'] },
      { h: '交通方便嗎？', pts: ['MRT 藍線：Rama 9 站和泰國文化中心站，到 Sukhumvit、Silom 都不用轉車。', '機場：從 MRT Rama 9 搭一站到 Phetchaburi，轉乘 Makkasan 站的機場線，就能直達素萬那普機場。', '未來 MRT 橘線：會在泰國文化中心站和藍線交會，往東到 Min Buri 一帶，往西連到市中心。'] },
      { h: '生活機能怎麼樣？', pts: ['Central Rama 9：地下室有 TOPS 超市，也直接連到 MRT 站，吃飯、辦電話、跑銀行都在這裡。', 'Fortune Town、Esplanade 和 Big C Place Ratchadaphisek：日常採買和電腦用品都買得到。', 'The Street Ratchada：24 小時營業的商場，加班晚回家也有地方吃飯。', 'Grand Rama 9：Central 集團的第二期開發，佔地 24 萬平方公尺，預計 2028 年第二季完工。'] },
      { h: '誰會來租？租金行情多少？', p: ['Rama 9 和 Ratchada 的租客以上班族為主，很多中國企業也把總部設在這裡，附近的中國租客和學生不少，小坪數單位的需求一直都在。', '泰國公開資料行情顯示（FazWaz 刊登）：MRT Rama 9 站附近已完工的 Life Asoke Rama 9，32 平方米 1 房月租約 23,000 泰銖；Din Daeng 區 1 房的一般行情約 15,200 泰銖。我試算這一區 26 到 28 平方米的 1 房，大多抓月租 15,000 到 17,000 泰銖。', '小靖團隊在這一區有不少出售和出租物件，上面「小靖手上的物件」列出目前可租、可買的單位和每平方米中位數，每小時自動更新，可以和上面的行情對照。'] },
      { h: '這一區要注意什麼？', pts: ['大型社區多：Nue Epic Asok-Rama 9 全案 3,107 戶，交屋後同社區會有很多單位同時出租和轉售。', '高樓林立：想住安靜的住宅區，或需要國際學校就在附近的人，可以再比較其他區域。', '預售案要等：推薦建案裡有預售也有已完工，買預售要考慮施工進度和交屋時的市場狀況。'] },
    ],
    projects: ['nue-rama9', 'klos-ratchada7', 'life-ratchada-rama9', 'aspire-huai-khwang', 'thebase-urban-rama9', 'cobe-ratchada-rama9'],
    reads: ['central-grand-rama9', 'nue-epic-rama9-location', 'klos-ratchada7-location', 'nue-epic-rama9-rent-yield', 'klos-ratchada7-rent-yield', 'thailand-property-budget-cash'],
    faq: [
      ['Rama 9 適合買房出租嗎？', '適合想鎖定上班族租客的投資人。Rama 9 一帶約有 19 棟 A 級商辦，泰國證券交易所和許多企業總部都在這裡，還能轉乘機場線，租屋需求穩定。要注意的是大型社區多，同社區的出租競爭也多。'],
      ['Rama 9 到素萬那普機場方便嗎？', '方便。從 MRT Rama 9 搭一站到 Phetchaburi，轉乘 Makkasan 站的機場線，就能直達素萬那普機場。'],
      ['Rama 9／Ratchada 有哪些推薦建案？', '小靖目前推薦 3 個：諾博尚璽 Nue Epic Asok-Rama 9（299 萬泰銖起，預售）、KLOS Ratchada 7（319 萬泰銖起，已完工）和 Life Ratchada-Rama 9（356 萬泰銖起，預售）。'],
      ['Rama 9 的 1 房月租大概多少？', '泰國公開資料行情顯示（FazWaz 刊登）：Din Daeng 區 1 房的一般行情約 15,200 泰銖；小靖試算這一區 26 到 28 平方米的 1 房，大多抓 15,000 到 17,000 泰銖。'],
      ['Rama 9 和 Asoke 差在哪？', 'Rama 9 是新 CBD，商辦和大型商場集中，建案多、每平方米單價比 Asok 低；Asok 在素坤逸路上，BTS 和 MRT 交會，生活機能更成熟，單價也比較高。很多名字有 Asoke 的建案其實在 Phetchaburi 到 Rama 9 之間，買之前要先看清楚最近的捷運站。'],
    ],
  },
  {
    slug: 'rama4', name: 'Rama 4 / Phra Khanong', img: '/img/projects/g/life-1.jpg',
    title: '曼谷 Rama 4／Phra Khanong 買房指南：建案、二手屋與租金｜曼谷小靖',
    h1: 'Rama 4／Phra Khanong 買房指南：One Bangkok 商業走廊與推薦建案',
    desc: 'Rama 4 拉瑪四路沿線有 One Bangkok、Dusit Central Park 和詩麗吉國家會議中心，往東到 Phra Khanong 房價低不少。小靖整理 Rama 4／Phra Khanong 的交通、生活機能、租金行情、推薦建案，以及誠境物業管理旗下的二手屋與出租物件。',
    lead: 'Rama 4 拉瑪四路是曼谷市中心往東的主要幹道，沿線有 One Bangkok、Dusit Central Park 和詩麗吉國家會議中心，是這幾年變化最大的商業走廊之一。往東走到 Phra Khanong，房價和租金都比通羅低不少。',
    card: '', // written from the data below
    quick: [
      '適合鎖定新商業區上班族租客的投資人：One Bangkok、Dusit Central Park 和詩麗吉國家會議中心都在這條路上。',
      '', // written from the data below
      'Life Rama4-Asoke 和 Aspire 都已完工，交屋後就能出租；BTS Phra Khanong 附近也有很多已完工的社區。',
    ],
    sections: [
      { h: 'Rama 4 在曼谷的哪裡？', p: ['Rama 4 路從 Silom、Lumphini 一路往東，經過 Khlong Toei 和詩麗吉國家會議中心，接到 Sukhumvit 的通羅和 Phra Khanong 一帶。', '我推薦的建案，分別在詩麗吉會議中心附近（Life Rama4-Asoke）、通羅南邊的 Sukhumvit 36 巷口（Xelf）和 Phra Khanong（Aspire、Life Sukhumvit-Rama 4）。'] },
      { h: '交通方便嗎？', pts: ['MRT 藍線：詩麗吉國際會議中心站，Life Rama4-Asoke 走路約 450 公尺。', 'BTS：Thong Lor、Phra Khanong 站在北邊的 Sukhumvit 路上，Xelf 和 Aspire 都有接駁車往返。', '開車：Rama 4 是曼谷重要的交通幹道，上高速公路方便；從 Aspire 開車約 10 分鐘到 One Bangkok。'] },
      { h: 'Phra Khanong 一帶：走路到 BTS 的成屋', p: ['Rama 4 路往東、靠近 BTS Phra Khanong 的這一段，已完工的社區很多，走路就能到 BTS：IDEO Sukhumvit Rama 4 離 BTS Phra Khanong 約 500 公尺、Life Sukhumvit 48 約 560 公尺、Aspire Sukhumvit-Rama 4 約 600 公尺。', '從 Phra Khanong 搭 BTS 到通羅、Asok 只要幾站，總價和租金卻比通羅低，適合想買成屋、馬上出租的人。'] },
      { h: '生活機能怎麼樣？', pts: ['新商業區：One Bangkok、Dusit Central Park 都在 Rama 4 路上。', '購物：K Village、Emsphere、Emporium 離 Life Rama4-Asoke 約 1 到 1.7 公里；Phra Khanong 有 Summer Hill、W District 和 Gateway Ekamai。', '醫療：MedPark 醫院離 Life Rama4-Asoke 約 2 公里，Kluaynamthai 醫院離 Aspire 約 130 公尺。'] },
      { h: '誰會來租？租金行情多少？', p: ['租客以在新商業區和市中心上班的人為主，歐美上班族也不少。', '泰國公開資料行情顯示（FazWaz 刊登）：Life Rama4-Asoke 26 平方米套房月租約 20,000 泰銖，Khlong Toei 區 1 房的一般行情約 18,700 泰銖。往東到 Phra Khanong，我的 Aspire 27 平方米套房實際出租約 14,000 泰銖。以 2026 年 12 月小靖團隊的出租物件來看，這一區每平方米月租的中位數比通羅／Ekkamai 低約兩成，對租客很划算。'] },
      { h: '這一區要注意什麼？', pts: ['大社區出租競爭：Life Rama4-Asoke 全案 1,237 戶、Aspire 1,323 戶，出租時要靠裝潢、樓層和景觀做出差異。', '視野會變：Aspire 前方基地還有 AP 的新案，部分座向的視野會受影響。', '坪數小：Xelf 最小戶型只有 23.75 平方米，每平方米單價也不算低。'] },
    ],
    projects: ['life-rama4-asoke', 'aspire', 'life-sukhumvit-rama4', 'xelf'],
    reads: ['aspire-rama4-location', 'aspire-sukhumvit-rama4-review', 'aspire-rama4-rent-yield', 'xelf-sansiri-location', 'thailand-property-budget-cash'],
    faq: [
      ['Rama 4 適合買房出租嗎？', '適合想鎖定新商業區上班族的投資人。One Bangkok、Dusit Central Park 和詩麗吉國家會議中心都在這條路上，租屋需求穩定。要注意大社區的出租競爭。'],
      ['Rama 4 有哪些推薦建案？', '小靖目前推薦 3 個：Life Rama4-Asoke（459 萬泰銖起，已完工）、Aspire Sukhumvit-Rama 4（200 多萬泰銖起，已完工）和 Xelf by Sansiri（359 萬泰銖起，預售）。'],
      ['Rama 4 的套房月租大概多少？', '泰國公開資料行情顯示（FazWaz 刊登）：Life Rama4-Asoke 26 平方米套房約 20,000 泰銖；往東到 Phra Khanong，Aspire 27 平方米套房小靖實際出租約 14,000 泰銖。'],
      ['Rama 4／Phra Khanong 和通羅差在哪？', '通羅是日本人和外派人士的生活圈，租金和單價都高；Phra Khanong 離通羅只有幾站 BTS。以 2026 年 12 月小靖團隊的物件來看，這一區每平方米月租的中位數比通羅／Ekkamai 低約兩成，單價也比較低，適合想用較低總價、鎖定上班族租客的人。'],
    ],
  },
  {
    slug: 'asoke-phromphong', name: 'Asoke / Phrom Phong', img: '/img/projects/official/ashton-asoke/1.webp',
    title: '曼谷 Asoke／Phrom Phong 買房指南：素坤逸市中心二手公寓與租金｜曼谷小靖',
    h1: 'Asoke／Phrom Phong 買房指南：素坤逸市中心的二手公寓與租屋',
    desc: 'Asoke 和 Phrom Phong 是素坤逸路最核心的一段，BTS 和 MRT 在 Asok 交會，Phrom Phong 有 EmQuartier、Emporium 和日本人生活圈。小靖整理這一區的交通、生活機能、價格與租金，以及誠境物業管理旗下的二手屋和出租物件。',
    lead: 'Asoke（Asok）和 Phrom Phong 是曼谷素坤逸路最核心的一段：BTS 素坤逸線和 MRT 藍線在 Asok 交會，往東一站的 Phrom Phong 有 EmQuartier、Emporium 和日本人生活圈。這一區幾乎都是完工多年的社區，這一頁整理交通、生活機能、價格與租金，以及小靖團隊手上的物件。',
    card: '素坤逸市中心，BTS 與 MRT 在 Asok 交會，完工的品牌社區多，適合買成屋。',
    quick: [
      '適合想買成屋、重視地段的人：Asok 是 BTS 和 MRT 的交會站，Phrom Phong 是日本人和外派人士的生活圈，兩邊都以完工多年的社區為主。',
      '價格比較高：以 2026 年 12 月公司旗下的出售物件來看，這一區每平方米單價大約在 19 萬到 27 萬泰銖之間，比 Rama 9、Rama 4 高不少。',
      '新建案不多：Noble Emmerse Phrom Phong 是預售，其他介紹的建案都已完工；這一頁也列出誠境物業管理旗下的二手屋和出租物件，每小時更新。',
    ],
    sections: [
      { h: 'Asoke／Phrom Phong 在曼谷的哪裡？', p: ['Asok 是素坤逸路和 Asok Montri 路交會的路口，大約在 Sukhumvit 19 到 21 巷，往北接 Ratchadaphisek 路；往東經過 BTS Phrom Phong，大約是 Sukhumvit 24 到 39 巷，再往東就是通羅。', '這一段屬於 Watthana 和 Khlong Toei 區，往南走到 Rama 4 路，就是詩麗吉國家會議中心和班嘉奇蒂森林公園（Benjakitti Park）。'] },
      { h: '交通方便嗎？', pts: ['BTS 素坤逸線：Asok 站和 Phrom Phong 站，往 Siam 和通羅都很直接。', 'MRT 藍線：Sukhumvit 站在 Asok 路口，和 BTS Asok 站相連，往 Rama 9、Silom 都不用轉車；Phrom Phong 往南也可以到 MRT 詩麗吉國際會議中心站。', '機場：從 MRT Sukhumvit 搭一站到 Phetchaburi，轉乘 Makkasan 站的機場線，就能直達素萬那普機場。'] },
      { h: '生活機能怎麼樣？', pts: ['Asok：Terminal 21 就在 BTS Asok 站旁，Interchange 21、Exchange Tower 等商辦也集中在路口一帶。', 'Phrom Phong：EmQuartier 和 Emporium 在 BTS 站兩側，附近有不少日系超市、餐廳和診所。', '公園：Benjasiri 公園就在 Emporium 旁邊，往南是班嘉奇蒂森林公園。'] },
      { h: '這一區有哪些社區？', pts: ['Asok 一帶：Ashton Asoke（Ananda，2017 年完工，離 MRT Sukhumvit 約 100 公尺）、Noble Recole（Noble，2019 年完工，離 BTS Asok 約 500 公尺）、The Esse Asoke（Singha Estate，2019 年完工，離 MRT Sukhumvit 約 500 公尺）、Noble BE19（Noble，2020 年完工，離 MRT Sukhumvit 約 700 公尺）。', 'Phrom Phong 一帶：Noble BE33（2017 年完工，離 BTS Phrom Phong 約 700 公尺）、Park 24（Origin，2018 年完工，離 MRT 詩麗吉國際會議中心站約 600 公尺）、The Seed Musee Sukhumvit 26（Pruksa，2008 年完工的 8 層低樓層社區）。', '以上是公司旗下目前或近期有物件的社區，最新可買、可租的單位看下面的物件列表。'] },
      { h: '誰會來租？租金行情多少？', p: ['租客以在 Asok 一帶上班的人、外派人士和日本家庭為主，好地段的社區出租需求穩定。', '以 2026 年 12 月小靖團隊的物件來看，Ashton Asoke 35 平方米 1 房月租約 27,000 泰銖，Park 24 的 27 平方米套房約 17,000 泰銖；出售物件每平方米單價大約 19 萬到 27 萬泰銖。最新價格和租金以下面的物件列表為準，每小時更新。'] },
      { h: '這一區要注意什麼？', pts: ['總價高：同樣的預算，在這一區買到的坪數會比 Rama 9、Rama 4 或 On Nut 小很多。', '屋齡差很多：這一區有 2008 年完工的 The Seed Musee，也有 2019、2020 年完工的 Noble Recole、Noble BE19，買二手前要看清楚屋況、管理費和公設維護。', '名字有「Asoke」的建案不一定在這裡：Life Asoke、Ashton Asoke Rama 9 在 Phetchaburi 到 Rama 9 之間，請看 <a href="/areas/rama9.html">Rama 9／Ratchada 區域指南</a>；Life Rama4-Asoke 在 Rama 4 路上，請看 <a href="/areas/rama4.html">Rama 4／Phra Khanong 區域指南</a>。'] },
      { h: '和其他區域怎麼比？', pts: ['預算有限、想用預售價進場：看 Rama 9／Ratchada 或 Rama 4／Phra Khanong，離 Asok 都只有幾站。', '想要日本和外派租客、又想要預售價：看通羅／Ekkamai 的預售建案。', '想要成屋、市中心地段：Asoke／Phrom Phong 是素坤逸路上最核心的一段。'] },
    ],
    projects: ['noble-emmerse-phromphong', 'noble-be33', 'noble-around-sukhumvit-33', 'quintara-mhyzen-phromphong'],
    reads: ['check-bangkok-condo-real-price', 'bangkok-resale-exit', 'bangkok-rental-yield-real-cost', 'thailand-condo-buying-process-costs', 'thailand-property-budget-cash'],
    faq: [
      ['Asoke 和 Phrom Phong 適合買房出租嗎？', '適合重視地段、想買成屋馬上出租的人。Asok 是 BTS 和 MRT 的交會站，Phrom Phong 是日本人和外派人士的生活圈，出租需求穩定；缺點是每平方米單價高，同樣預算買到的坪數比較小。'],
      ['Asoke／Phrom Phong 有推薦的預售建案嗎？', '有，但不多。Noble Emmerse Phrom Phong 是目前這一區介紹的預售案，官網預計 2031 年 8 月完工；其他介紹的建案都已完工。預算想再低一點，可以看 Rama 9／Ratchada 或 Rama 4／Phra Khanong 的預售案。'],
      ['Asoke 一帶的公寓每平方米多少錢？', '以 2026 年 12 月公司旗下的出售物件來看，這一區每平方米單價大約在 19 萬到 27 萬泰銖之間，實際要看社區、樓層和屋況。'],
      ['Life Asoke、Ashton Asoke Rama 9 算 Asoke 嗎？', '不算在這一頁。這些建案名字有 Asoke，但實際在 Phetchaburi 到 Rama 9 之間，最近的是 MRT Phetchaburi 或 Rama 9 站，請看 Rama 9／Ratchada 區域指南。'],
    ],
    note: '價格、租金與距離整理自誠境物業管理旗下物件與開發商公開資料，資料更新：2026 年 12 月 21 日；實際以最新物件資訊為準。資料整理：曼谷小靖 Sean（誠境物業管理 CERTA）。',
  },
  {
    slug: 'thonglor-ekkamai', name: '通羅／Ekkamai', img: '/img/projects/g/xt10-1.jpg',
    title: '曼谷通羅／Ekkamai 買房指南：日本區建案、二手屋與租金｜曼谷小靖',
    h1: '通羅／Ekkamai 買房指南：日本區生活圈與推薦建案',
    desc: '通羅和 Ekkamai 是曼谷日本人和外派人士最集中的生活圈，租金高、出租穩定。小靖整理通羅／Ekkamai 的交通、生活機能、租金行情、推薦建案，以及誠境物業管理旗下走路到 BTS 的成屋物件。',
    lead: '通羅和 Ekkamai 是曼谷日本人和外派人士最集中的生活圈，日系超市、餐廳、咖啡廳、國際學校和醫院都在附近，租金比外圍區域高，出租也比較穩定。',
    card: '日本人與外派人士最集中的生活圈，租金高、出租穩定。',
    quick: [
      '適合鎖定日本和外派租客的投資人：這一區的租客生活需求在附近都能滿足，租金比外圍區域高。',
      '', // written from the data below
      '想要已完工、走路就到 BTS 的社區也不少，例如 Noble Remix 離 BTS Thong Lo 約 150 公尺、The Esse Sukhumvit 36 約 180 公尺，可以看下面公司旗下的物件。',
    ],
    sections: [
      { h: '通羅／Ekkamai 在曼谷的哪裡？', p: ['通羅是 Sukhumvit 55 巷，Ekkamai 是 Sukhumvit 63 巷，大多屬於 Watthana 區，往南一直延伸到 Rama 4 路。', 'XT 10 Ekkamai 在 Ekkamai 10 巷和 12 巷之間；Xelf 在 Rama 4 路靠近 Sukhumvit 36 巷，屬於 Khlong Toei 區，往北就是通羅的餐廳和夜生活。'] },
      { h: '交通方便嗎？', pts: ['BTS：Thong Lor 站和 Ekkamai 站，搭到 Asok、Siam 都很直接。', '接駁車：Xelf 離 BTS Thong Lor 約 900 公尺，接駁車約每 30 分鐘一班；XT 10 離 BTS Ekkamai 約 1.5 公里，也有接駁車。', '每天一定要走路搭捷運的人，要把接駁的時間算進去。'] },
      { h: '已完工、走路到 BTS 的社區', pts: ['BTS Thong Lo：Noble Remix 約 150 公尺、The Esse Sukhumvit 36 約 180 公尺、Quattro by Sansiri 約 550 公尺、HQ by Sansiri 約 800 公尺（有 BTS 接駁車）。', 'BTS Ekkamai：Wyndham Garden Sukhumvit 42 約 300 公尺、Mode Sukhumvit 61 約 440 公尺。', '這些都是完工多年的社區，可以直接看屋、馬上出租；價格和租金以下面公司旗下物件的最新資料為準。'] },
      { h: '生活機能怎麼樣？', pts: ['Donki Mall：離 XT 10 約 150 公尺，有日系超市和餐廳。', '通羅和 Ekkamai 是曼谷餐廳、咖啡廳和酒吧最集中的區域之一。', '學校和醫院：Ekkamai 國際學校離 XT 10 約 600 公尺，Samitivej Sukhumvit 醫院約 1.6 公里。'] },
      { h: '誰會來租？租金行情多少？', p: ['租客以日本人、外派人士和在附近上班的人為主。以 2026 年 12 月小靖團隊的出租物件來看，這一區 1 房的月租大約從 23,000 泰銖（Rhythm Sukhumvit 36-38，33 平方米）到 50,000 泰銖（Khun By Yoo，約 50 平方米），每平方米月租的中位數是 6 個區域指南裡最高的。', '我估 XT 10 Ekkamai 的租金每平方米每月約 750 泰銖，25 平方米約 18,750 泰銖；Xelf 23.75 平方米的 1 房約 15,000 到 17,000 泰銖。'] },
      { h: '這一區要注意什麼？', pts: ['每平方米單價高：用小坪數換地段，要先確認空間夠不夠用。', '預售等待期：依 Sansiri 官網，Xelf 預計 2028 年 8 月完工，XT 10 預計 2029 年 5 月完工。', '離捷運不一定是走路幾分鐘：XT 10 Ekkamai 和 Xelf 都要靠接駁車、計程車或摩托計程車。'] },
    ],
    projects: ['xt10-ekkamai', 'xelf', 'noble-form-thonglor', 'culture-thonglor', 'via-61', 'via-34', 'rhythm-ekkamai-estate'],
    reads: ['xt10-ekkamai-location', 'xt10-ekkamai-review', 'xelf-sansiri-location', 'xelf-sansiri-review', 'check-bangkok-condo-real-price', 'thailand-property-budget-cash'],
    faq: [
      ['通羅和 Ekkamai 適合買房出租嗎？', '適合想鎖定日本和外派租客的投資人。這一區生活機能最成熟，租金比外圍區域高，出租也比較穩定；缺點是每平方米單價高。'],
      ['通羅／Ekkamai 有哪些推薦建案？', '小靖目前推薦 2 個：XT 10 Ekkamai（390 萬泰銖起，預售）和 Xelf by Sansiri（359 萬泰銖起，預售）。'],
      ['XT 10 Ekkamai 和 Xelf 離捷運站多遠？', 'XT 10 離 BTS Ekkamai 約 1.5 公里，Xelf 離 BTS Thong Lor 約 900 公尺，兩個建案都有接駁車。'],
      ['通羅／Ekkamai 的 1 房月租多少？', '以 2026 年 12 月小靖團隊的出租物件來看，1 房大約從 23,000 泰銖（Rhythm Sukhumvit 36-38，33 平方米）到 50,000 泰銖（Khun By Yoo，約 50 平方米），要看社區、坪數和離 BTS 的距離。'],
      ['預算不夠買通羅怎麼辦？', '可以往東看 Rama 4／Phra Khanong，離通羅只有幾站 BTS，單價和租金都比較低；或用預售價進場 XT 10 Ekkamai、Xelf 這類建案。'],
    ],
  },
  {
    slug: 'onnut-udomsuk', name: 'On Nut / Udomsuk / Bang Na', img: '/img/areas/onnut-udomsuk.jpg',
    title: '曼谷 On Nut 安努／Udomsuk／Bang Na 買房指南：建案與二手屋｜曼谷小靖',
    h1: 'On Nut／Udomsuk／Bang Na 買房指南：素坤逸東段入門價與推薦建案',
    desc: '素坤逸路從 On Nut 往東到 Punnawithi、Udomsuk、Bang Na 和 Bearing，有 True Digital Park、Cloud 11、BITEC 和 T77 國際學校社區。小靖整理這一區的交通、生活機能、租金行情、推薦建案和公司旗下物件。',
    lead: '素坤逸路從 On Nut 往東，經過 Bang Chak、Punnawithi、Udomsuk，一直到 Bang Na 和 Bearing，是 BTS 沿線總價比較入門的一段。這一帶有 True Digital Park、Cloud 11 這些新開發，也有 T77 這樣的國際學校社區。',
    card: '', // written from the data below
    quick: [
      '', // written from the data below
      '適合有小孩的家庭：Valles Haus 在 T77 社區裡，Bangkok Prep 國際學校約 100 公尺。',
      '重視捷運的人看 Life Udomsuk Station，離 BTS Udomsuk 只有約 100 公尺。',
    ],
    sections: [
      { h: 'On Nut／Udomsuk 在曼谷的哪裡？', p: ['這一段在素坤逸路的東邊，從 On Nut 安努往東，經過 Bang Chak 和 Punnawithi，到 Udomsuk 和 Bangna。', 'Valles Haus 在 On Nut 一帶、Sansiri 總部所在的 T77 社區裡；Good Day Sukhumvit 101 在 Sukhumvit 101 巷，屬於 Bang Chak 一帶；Life Udomsuk Station 在 Sukhumvit 103，就在 BTS Udomsuk 旁邊。'] },
      { h: '交通方便嗎？', pts: ['BTS 素坤逸線：On Nut、Punnawithi、Udomsuk 站，從 Udomsuk 到通羅、Asok 約 15 到 20 分鐘。', '走路到捷運：Life Udomsuk Station 約 100 公尺；Valles Haus 約 1.3 公里、Good Day 101 約 1.6 公里，都要靠接駁車。', 'BTS 再往東：Bang Na 站旁邊是 BITEC 展覽中心，過了 Bearing 到 Samrong 站，可以轉 MRT 黃線。', '開車：Valles Haus 離 Chalong Rat 高速公路約 1 公里。'] },
      { h: '生活機能和工作機會', pts: ['True Digital Park：True 集團的大型科技園區，離 Life Udomsuk Station 約 700 公尺。', 'Cloud 11：總投資額超過 200 億泰銖的創意產業園區，在 BTS Punnawithi 對面。', 'Bangkok Mall：離 Life Udomsuk Station 約 300 公尺。', 'T77 社區：Habito Mall 和 Bangkok Prep 國際學校走路就到。'] },
      { h: 'Bang Na／Bearing：要不要再往東？', p: ['BTS 過了 Udomsuk，下一站是 Bang Na，再來是 Bearing。BTS Bang Na 站旁邊就是 BITEC 曼谷國際貿易展覽中心，Bang Na-Trat 公路往東通往素萬那普機場一帶。', '以公司目前的物件來看，這一段每平方米的單價比 On Nut 低，但離市中心也更遠。公司在這一段的物件不多，例如 IDEO O2（Ananda，約 1,560 戶的大型社區，離 BTS Bang Na 約 750 公尺，有 BTS 接駁車），所以我把它放在這一頁一起介紹，不另外做一個區域。'] },
      { h: '誰會來租？租金行情多少？', p: ['租客以科技園區上班族、軟體工程師和家庭客為主，寵物友善的公寓在這一帶很搶手。', '泰國公開資料行情顯示（FazWaz 區域資料）：Bang Chak 一帶 1 房的一般行情約 15,100 泰銖，半數刊登落在 12,100 到 17,400 泰銖之間。同系列已完工的 Good Day 93，26 平方米實際成交約 9,000 到 12,000 泰銖。'] },
      { h: '這一區要注意什麼？', pts: ['不少建案離 BTS 要搭接駁車，看屋時要問清楚班次和營運時間。', '大型社區出租競爭：Life Udomsuk Station 全案約 1,004 戶，交屋時會一起出租。', '周邊已經有其他完工的社區在出租，租金不能只看樂觀情境。'] },
    ],
    projects: ['goodday-101', 'life-udomsuk-station', 'valles-haus', 'aspire-onnut-station', 'aspire-sukhumvit-103', 'goodday-sukhumvit-93', 'eiris-haus'],
    reads: ['goodday-101-location', 'goodday-101-review', 'valles-haus-location', 'goodday-101-rent-yield', 'valles-haus-rent-yield', 'thailand-property-budget-cash'],
    faq: [
      ['On Nut 和 Udomsuk 適合買房出租嗎？', '適合預算有限、鎖定科技園區上班族或家庭客的投資人。True Digital Park、Cloud 11 帶來工作人口，T77 社區有國際學校；要注意不少建案離 BTS 要搭接駁車。'],
      ['On Nut／Udomsuk 有哪些推薦建案？', '小靖目前推薦 3 個：Good Day Sukhumvit 101（199 萬泰銖起，預售）、Life Udomsuk Station（1 房約 399 萬泰銖起，預售）和 Valles Haus（440 萬泰銖起，已完工）。'],
      ['Bang Chak 一帶 1 房月租多少？', '泰國公開資料行情顯示（FazWaz 區域資料）：Bang Chak 一帶 1 房的一般行情約 15,100 泰銖，半數刊登落在 12,100 到 17,400 泰銖之間。'],
      ['Bang Na 和 Bearing 值得買嗎？', '適合預算更有限、或在 Bang Na 一帶工作的人。以公司目前的物件來看，每平方米單價比 On Nut 低，但離市中心更遠；如果每天要到 Asok 或 Silom 上班，On Nut 到 Udomsuk 這一段會比較平衡。'],
    ],
  },
  {
    slug: 'charoen-nakhon', name: 'Charoen Nakhon 河岸', img: '/img/areas/charoen-nakhon.jpg',
    title: '曼谷 Charoen Nakhon 河岸買房指南：河景建案與二手屋｜曼谷小靖',
    h1: 'Charoen Nakhon 河岸買房指南：ICONSIAM 生活圈與河景建案',
    desc: '昭披耶河西岸的 Charoen Nakhon 有 ICONSIAM 和多個河景住宅，對岸就是 Sathorn、Silom。小靖整理這一區的交通、生活機能、河景租金行情、推薦建案，以及誠境物業管理旗下的河岸二手屋與出租物件。',
    lead: '昭披耶河西岸的 Charoen Nakhon 路，沿著河岸有 ICONSIAM 和多個河景住宅，對岸就是 Sathorn 和 Silom。想要河景、又不想離市中心太遠的人，可以看看這一區。',
    card: '', // written from the data below
    quick: [
      '適合想要河景、或要養寵物的買家：LOVE Charoen Nakhon 正面俯瞰昭披耶河，有寵物戶型和寵物公園。',
      '交通：BTS Krung Thon Buri 站，可以轉金線到 ICONSIAM 旁的 Charoen Nakhon 站；LOVE 離 BTS 約 1.5 公里。',
      '河景和非河景的租金差很多，買之前要先確認座向和樓層。',
    ],
    sections: [
      { h: 'Charoen Nakhon 在曼谷的哪裡？', p: ['Charoen Nakhon 路在昭披耶河西岸，屬於 Khlong San 一帶，沿著河岸往南延伸。ICONSIAM 就在這條路上，過河就是 Sathorn 和 Silom 的商業區。', 'LOVE Charoen Nakhon 離 ICONSIAM 約 1.7 公里，是 Sansiri 新品牌 LOVE 的第一個建案，和日本三井不動產合作開發。'] },
      { h: '交通方便嗎？', pts: ['BTS Silom 線：Krung Thon Buri 站，往 Sathorn、Silom 只要幾站。', '金線（Gold Line）：從 BTS Krung Thon Buri 站轉乘，Charoen Nakhon 站就在 ICONSIAM 旁邊。', 'LOVE Charoen Nakhon 離 BTS Krung Thon Buri 約 1.5 公里，每天要搭捷運通勤的租客會比較在意。'] },
      { h: '生活機能怎麼樣？', pts: ['ICONSIAM：河岸最大的購物中心，離 LOVE 約 1.7 公里。', 'Asiatique：河岸夜市與商場，離 LOVE 約 2 公里。', '河景公設：LOVE 有 37 樓泳池、河景泳池和連接寵物屋頂花園的 45 樓 Sky Lounge。'] },
      { h: '已完工的河岸社區', pts: ['Life Charoennakhon-Sathorn：AP 開發，1 棟 28 層、582 戶，可望河景，離 BTS Krung Thon Buri 約 600 公尺。', 'The Residences at Mandarin Oriental Bangkok：MQDC 和 ICONSIAM 合作的文華東方品牌住宅，1 棟 52 層、146 戶，2019 年完工，有管家和酒店式服務，離金線 Charoen Nakhon 站約 400 公尺。', '想要馬上收租、不想等預售交屋的人，可以看下面公司旗下的河岸物件。'] },
      { h: '誰會來租？租金行情多少？', p: ['想要河景的上班族、外派人士和養寵物的租客，是這一區的主要客群。', '泰國公開資料行情顯示（Savills 刊登）：同在河岸的 Chapter Charoennakhorn-Riverside 34 平方米 1 房月租約 30,000 泰銖，河景高樓層也有 25,000 泰銖左右的刊登；FazWaz 的區域資料顯示，附近 Samre 一帶 1 房的一般行情約 14,100 泰銖。我估 LOVE 26 平方米的 1 房月租約 15,000 到 18,000 泰銖。', '以 2026 年 12 月小靖團隊的出租物件來看，同一個 Chapter Charoennakhorn-Riverside 的 25 平方米套房月租約 15,000 泰銖，只有上面 34 平方米 1 房刊登的一半，坪數、房型和景觀的差別很大。'] },
      { h: '這一區要注意什麼？', pts: ['離 BTS 比較遠：LOVE 到 BTS Krung Thon Buri 約 1.5 公里。', '河景才是賣點：非河景戶的租金會接近區域一般行情，不要用河景戶的租金去估。', '預售等待期：依平台資料，LOVE Charoen Nakhon 約 2029 年第二季完工。'] },
    ],
    projects: ['love-charoen-nakhon', 'life-charoennakhon-sathorn', 'rhythm-charoennakhon-iconic', 'flo-by-sansiri', 'supalai-tyme-charoen-nakhon'],
    reads: ['bangkok-condos-under-5m-compare', 'bangkok-rental-yield-real-cost', 'check-bangkok-condo-real-price', 'bangkok-resale-exit', 'thailand-property-budget-cash'],
    faq: [
      ['Charoen Nakhon 適合買房嗎？', '適合想要河景、又不想離市中心太遠的人。ICONSIAM 就在這條路上，過河就是 Sathorn 和 Silom；要注意離 BTS 比較遠，河景和非河景的租金差很多。'],
      ['Charoen Nakhon 有哪些推薦建案？', '小靖目前推薦 LOVE Charoen Nakhon：Sansiri 和三井不動產合作，城市景觀 1 房約 239 萬泰銖起，河景戶 339 萬泰銖起，預售。'],
      ['Charoen Nakhon 河景 1 房月租多少？', '泰國公開資料行情顯示（Savills 刊登）：Chapter Charoennakhorn-Riverside 34 平方米 1 房月租約 30,000 泰銖；Samre 一帶 1 房的一般行情約 14,100 泰銖。小靖團隊 2026 年 12 月在同社區的 25 平方米套房，月租約 15,000 泰銖。'],
      ['Charoen Nakhon 有已完工、可以馬上收租的物件嗎？', '有。除了預售的 LOVE Charoen Nakhon，公司旗下也有 Life Charoennakhon-Sathorn、The Residences at Mandarin Oriental 等已完工社區的出售與出租物件，最新物件列在這一頁下方，每小時更新。'],
    ],
  },
];

/* guides written in both languages in scripts/station-areas.mjs: the Chinese goes into the page, the English into js/i18n/src/areas-<slug>.json */
const STATION_EN = {};
const SHARED = []; // names, cards and headings that other pages show too, added to the shared dictionary below
for (const s of STATION_AREAS) {
  const en = STATION_EN[s.slug] = {};
  const key = t => { let i = -1; const open = []; return t.replace(/<a [^>]*>|<\/a>/g, m => m === '</a>' ? `⟦/${open.pop()}⟧` : (open.push(++i), `⟦${i}⟧`)); };
  const T = v => { if (typeof v === 'string') return v; if (/[\u3400-\u9fff]/.test(v[0])) en[key(v[0])] = key(v[1]); return v[0]; };
  SHARED.push(s.card, s.h1);
  AREAS.push({
    slug: s.slug, name: s.name, img: s.img, title: T(s.title) + '｜曼谷小靖', h1: T(s.h1), desc: T(s.desc), lead: T(s.lead), card: T(s.card), quick: s.quick.map(T), projects: [], reads: s.reads,
    updated: '2026-12-24', updatedZh: '2026 年 12 月 24 日', updatedEn: '24 December 2026', sources: s.sources.map(([u, t]) => [u, T(t)]), faq: s.faq.map(([q, x]) => [T(q), T(x)]),
    sections: s.sections.map(c => ({ h: T(c.h), p: (c.p || []).map(T), pts: c.pts && c.pts.map(T), table: c.table && { head: c.table.head.map(T), rows: c.table.rows.map(r => r.map(T)) } })),
  });
}

/* each project's areas (Xelf sits between Thong Lo and Rama 4) */
/* ---------- the new-project database (data/properties.json) ---------- */
const DB = loadProperties(), DBL = listed(DB), byId = Object.fromEntries(DBL.map(p => [p.property_id, p]));
const D = dict(), L = D.L;
L('未估算', 'Not estimated');
for (const [zh, en] of SHARED) L(zh, en);
/* the net yield shown on each project page */
const NET = { ...handYields(), ...Object.fromEntries(Object.entries({ ...C, ...X }).filter(([, c]) => c.rent && c.rent.price).map(([id, c]) => [id, yieldOf(c.rent)])) };
const netText = id => NET[id] ? L(`約 ${range(NET[id], 'n', '–')}`, `About ${range(NET[id], 'n', '–')}`) : '未估算';
/* price and sales status on the cards, tables and nearby links: the developer's published figure, or 價格待確認 */
for (const p of DBL) {
  if (!p.page) continue;
  const img = (p.images || []).find(i => i.src);
  P[p.property_id] = Object.assign(P[p.property_id] || { name: projectName(p), station: stationText(p), img: img ? img.src : '' },
    { net: netText(p.property_id), price: L(priceLabel(p, DB), priceLabel(p, DB, true)), source: hasPrice(p) ? L(priceBasisText(p), priceBasisText(p, true)) : '', status: L(LABELS.sales_status[p.sales_status][0], LABELS.sales_status[p.sales_status][1]) });
}
for (const s of Object.keys(P)) if (!byId[s]) console.warn(`${s}: not in data/properties.json, has no price, status or yield here`);
/* "which projects do you recommend here?" is answered from the data, so it follows every price change */
const enName = s => byId[s] ? byId[s].project_name_en : P[s].name;
const enPS = s => byId[s] ? `${priceLabel(byId[s], DB, true)}, ${LABELS.sales_status[byId[s].sales_status][1].toLowerCase()}` : '';
const andList = xs => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];
const dbOthers = a => DBL.filter(p => (p.primary_area === a.slug || (p.nearby_areas || []).includes(a.slug)) && !a.projects.includes(p.property_id));
for (const a of AREAS) {
  const i = a.faq.findIndex(([q]) => /有哪些推薦建案/.test(q));
  if (i < 0 || !a.projects.length) continue;
  const n = a.projects.length, m = dbOthers(a).length;
  const zh = `小靖目前在這一區寫了 ${n} 個建案介紹：${a.projects.map(s => `${P[s].name}（${P[s].price}，${P[s].status}）`).join('、')}。`
    + (m ? `這一頁下方的「其他新建案」還收錄了 ${m} 個建案，每張卡片都標明起價來源與確認日期。` : '');
  const en = `Sean has written up ${n} project${n > 1 ? 's' : ''} in this area: ${andList(a.projects.map(s => `${enName(s)} (${enPS(s)})`))}.`
    + (m ? ` Further down, "Other new projects" lists ${m} more; each card shows where the starting price comes from and when it was checked.` : '');
  a.faq[i] = [a.faq[i][0], L(zh, en)];
}

/* sentences that quote a price or a sales status, so they follow the data too */
{
  const wan = (...ids) => ids.map(id => priceText(byId[id]).replace(/ 萬泰銖起$/, ' 萬')).join('、'), en = id => priceText(byId[id], true).replace(/^From /, '');
  const area = s => AREAS.find(a => a.slug === s);
  const span = s => { const xs = area(s).projects.map(id => byId[id]).filter(p => p && p.starting_price).sort((p, q) => p.starting_price - q.starting_price); return [xs[0], xs[xs.length - 1]]; };
  const lo = s => span(s)[0];
  const [a, b] = span('rama9');
  area('rama9').quick[2] = L(`推薦建案的起價從 ${wan(a.property_id)}到 ${wan(b.property_id)}泰銖，有預售也有已完工；1 房月租我大多抓 15,000 到 17,000 泰銖。`,
    `Starting prices of the featured projects run from ${en(a.property_id)} to ${en(b.property_id).replace('THB ', '')}, both off-plan and completed. I usually estimate one-bedroom rents at THB 15,000 to 17,000 a month.`);
  area('rama4').card = L(`One Bangkok 商業走廊到 Phra Khanong，從 ${wan(lo('rama4').property_id)}泰銖的入門價到新 CBD 旁的成屋都有。`,
    `From the One Bangkok business corridor to Phra Khanong: entry prices from ${en(lo('rama4').property_id)} up to completed condos next to the new CBD.`);
  area('rama4').quick[1] = L(`價格選擇多：Phra Khanong 的 Aspire ${wan('aspire')}泰銖起，詩麗吉會議中心旁的 Life Rama4-Asoke ${wan('life-rama4-asoke')}泰銖起。`,
    `A wide price range: Aspire in Phra Khanong starts from ${en('aspire')}, and Life Rama4-Asoke next to the convention centre from ${en('life-rama4-asoke')}.`);
  area('thonglor-ekkamai').quick[1] = L(`Xelf 和 XT 10 Ekkamai 分別 ${wan('xelf')}和 ${wan('xt10-ekkamai')}泰銖起，都是預售，離 BTS 要靠接駁車；想走路到 BTS，可以看 VIA 61、VIA 34 這類靠近車站的建案。`,
    `Xelf and XT 10 Ekkamai start from ${en('xelf')} and ${en('xt10-ekkamai').replace('THB ', '')}. Both are off-plan and rely on shuttles to the BTS; if you want to walk to the station, look at projects close to it, such as VIA 61 and VIA 34.`);
  area('onnut-udomsuk').card = L(`素坤逸東段到 Bang Na，有 True Digital Park 和 T77 國際學校社區，總價 ${wan(lo('onnut-udomsuk').property_id)}泰銖起。`,
    `Outer Sukhumvit out to Bang Na, with True Digital Park and the T77 international-school community; prices from ${en(lo('onnut-udomsuk').property_id)}.`);
  area('onnut-udomsuk').quick[0] = L(`適合預算有限的投資人：Good Day Sukhumvit 93 和 101 總價 ${wan('goodday-sukhumvit-93', 'goodday-101')}泰銖起，是這一區最入門的新建案。`,
    `Suits investors on a tighter budget: Good Day Sukhumvit 93 and 101 start from ${en('goodday-sukhumvit-93')} and ${en('goodday-101').replace('THB ', '')}, the most affordable new projects in the area.`);
  area('charoen-nakhon').card = L(`昭披耶河西岸，ICONSIAM 生活圈，新建案 ${wan(lo('charoen-nakhon').property_id)}泰銖起。`,
    `The west bank of the Chao Phraya around ICONSIAM; new projects from ${en(lo('charoen-nakhon').property_id)}.`);
}

const areasOf = slug => AREAS.filter(a => a.projects.includes(slug));

/* ---------- page chrome from projects/index.html ---------- */
const tpl = read('projects/index.html');
const headTpl = tpl.slice(0, tpl.indexOf('<header class="hd">'));
const footTpl = tpl.slice(tpl.indexOf('</main>'));
const cards = {};
for (const m of tpl.matchAll(/<a class="pc" href="\/projects\/([\w-]+)\.html">[\s\S]*?<\/div><\/a>/g)) cards[m[1]] = m[0];
/* the site's own copy of each card picture, not a picture on another site */
for (const s of Object.keys(cards)) if (P[s]) cards[s] = cards[s].replace(/<img src="https?:\/\/[^"]*"/, `<img src="${P[s].img}"`);

const AREA_CSS = '<style>'
  + '.crumb{font-size:14px;color:#c4cbd8;margin:0 0 10px}.crumb a{color:var(--gold2);text-decoration:none}'
  + '.sqa{background:var(--card);border:1px solid var(--bd);border-left:4px solid var(--gold);border-radius:14px;padding:14px 18px;margin:0 0 24px}.sqa b{font-family:"Noto Serif TC",serif;font-size:19px}.sqa ul{margin:8px 0 0;padding-left:1.2em}.sqa li{margin:0 0 6px}'
  + '.tbl{overflow-x:auto;margin:0 0 16px}.tbl table{width:100%;min-width:560px;border-collapse:collapse;background:var(--card);border:1px solid var(--bd);font-size:15px;line-height:1.6}'
  + '.tbl th,.tbl td{padding:9px 12px;border-top:1px solid var(--bd);text-align:left;vertical-align:top}.tbl thead th{background:var(--soft);border-top:0}.tbl td a{color:#8a6420;font-weight:700}.tbl small{display:block;color:var(--mute);font-size:12.5px}'
  + '.plist{list-style:none;margin:0;padding:0}.plist li{display:flex;flex-wrap:wrap;gap:0 10px;align-items:baseline;padding:3px 0}'
  + '.tbl.st table{min-width:0}@media(max-width:640px){.tbl.st table{font-size:13px}.tbl.st th,.tbl.st td{padding:8px 6px}}'
  + '.pl{margin:0 0 16px}.faq details{background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:12px 16px;margin:0 0 10px}.faq summary{font-weight:700;cursor:pointer}.faq details p{margin:10px 0 0}'
  + '.ar{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}.ar a{display:block;background:var(--card);border:1px solid var(--bd);border-radius:14px;overflow:hidden;text-decoration:none;line-height:1.6}.ar a:hover{border-color:var(--gold)}'
  + '.ar img{width:100%;aspect-ratio:16/9;object-fit:cover}.ar b{display:block;padding:10px 14px 0;font-size:18px}.ar span{display:block;padding:2px 14px 14px;color:var(--mute);font-size:14.5px}'
  + '.qcta{margin:-10px 0 24px;font-size:15px;color:var(--mute)}.qcta a{color:#8a6420;font-weight:700}'
  + AREA_LISTINGS_CSS + DB_CSS
  + '</style>';

function head({ title, desc, urlPath, img, ld }) {
  const url = ORIGIN + urlPath;
  let h = headTpl
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`)
    .replace(/<link rel="alternate" hreflang="[^"]*" href="[^"]*">/g, '')
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(title)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(desc)}">`)
    .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`)
    .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${ORIGIN + img}">`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, ld.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join(''));
  return h.replace('</head>', AREA_CSS + '</head>');
}

const blogTitle = slug => { const m = read('blog/' + slug + '.html').match(/<h1>([^<]*)<\/h1>/); return m ? m[1] : slug; };
const crumbs = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ORIGIN + u })) });
const CTA = (b, p, msg) => `<div class="cta"><b>${b}</b><p>${p}</p><div class="row"><a class="btn b-line" href="https://line.me/R/oaMessage/@bkkhouse/?${encodeURIComponent(msg)}" target="_blank" rel="noopener" data-cta="area_end">LINE 告訴小靖你的需求</a><a class="btn b-gold" href="/?cta=areas#contact" data-cta="area_end">免費預約需求評估</a></div></div>`;

let LISTINGS = []; try { LISTINGS = JSON.parse(read('data/listing-pages.json')).items || []; } catch {}
/* the area's other projects in the database, as cards: on sale first, then by price (no public price last) */
const ORDER = { selling: 0, presale: 0, completed_available: 1, unknown: 2, suspended: 3, sold_out: 4 };
function dbSection(a) {
  const more = dbOthers(a).sort((p, q) => ORDER[p.sales_status] - ORDER[q.sales_status] || (p.starting_price || 1e12) - (q.starting_price || 1e12));
  const en = areaName(a.slug, true);
  const find = `<p class="dbfind"><a href="/search/?area=${a.slug}">${L(`用預算、房型和捷運篩選 ${a.name} 的建案與公司二手屋 →`, `Filter new projects and our own resale units in ${en} by budget, bedrooms and rail line →`)}</a></p>\n`;
  /* a guide without projects or units for sale has nothing to filter in the search */
  if (!more.length) return a.projects.length || LISTINGS.some(x => x.mode === 'sale' && areaOf(x) === a.slug) ? find : '';
  return `<h2>${L(`${a.name} 其他新建案`, `Other new projects in ${en}`)}</h2>`
    + `<p>${L('這一區其他正在銷售或已完工的新建案。每張卡片都標明起價來源（建商官網、銷售管道或小靖團隊確認）與確認日期，還沒確認的標示「價格待確認」。最新價目表與可售戶數請用 LINE 詢問。', 'Other new projects on sale or recently completed in this area. Each card shows where the starting price comes from (the developer\'s website, a sales channel or a check by Sean\'s team) and when it was checked; any not yet confirmed say "Price to be confirmed". Ask on LINE for the latest price list and available units.')}</p>`
    + `<div class="dbl">${more.map(p => dbCard(p, DB, L, [L(`${a.name} 區域指南`, `${en} area guide`), `${en} area guide`])).join('')}</div>\n` + find;
}

/* the starting price with where it comes from under it */
const priceCell = s => P[s].price + (P[s].source ? `<small>${P[s].source}</small>` : '');

/* ---------- one page per area ---------- */
for (const a of AREAS) {
  const urlPath = `/areas/${a.slug}.html`;
  const ld = [
    crumbs([['首頁', '/'], ['推薦建案', '/projects/'], ['區域指南', '/areas/'], [a.name, urlPath]]),
    { '@context': 'https://schema.org', '@type': 'Article', headline: a.h1, description: a.desc, image: ORIGIN + a.img, dateModified: a.updated || UPDATED, inLanguage: 'zh-Hant',
      author: { '@type': 'Person', '@id': ORIGIN + '/#sean', name: '曼谷小靖 Sean', url: ORIGIN + '/' }, publisher: { '@id': ORIGIN + '/#business' }, mainEntityOfPage: ORIGIN + urlPath },
    ...(a.projects.length ? [{ '@context': 'https://schema.org', '@type': 'ItemList', name: a.h1, itemListElement: a.projects.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: `${ORIGIN}/projects/${s}.html`, name: P[s].name })) }] : []),
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: a.faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })) },
  ];
  const grid = t => `<div class="tbl st"><table><thead><tr>${t.head.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const sec = a.sections.map(s => `<h2>${s.h}</h2>` + (s.table ? grid(s.table) : '') + (s.p || []).map(t => `<p>${t}</p>`).join('') + (s.pts ? `<ul class="pts">${s.pts.map(t => `<li>${t}</li>`).join('')}</ul>` : '')).join('\n');
  const table = `<div class="tbl"><table><thead><tr><th>建案</th><th>起價</th><th>狀態</th><th>離捷運</th><th>小靖估淨投報</th></tr></thead><tbody>`
    + a.projects.map(s => `<tr><td><a href="/projects/${s}.html">${P[s].name}</a></td><td>${priceCell(s)}</td><td>${P[s].status}</td><td>${P[s].station}</td><td>${P[s].net}</td></tr>`).join('')
    + `</tbody></table></div><p class="vcap">${L('淨投報是小靖在各建案頁的試算：（年租金 − 公共管理費 − 8% 房屋管理費）÷ 初始總投入成本（房價、過戶費、維修基金、家具及家電）。未計入空租期、招租佣金、維修與稅費，不是保證收益。', 'Net yields are Sean\'s estimates from each project page: (annual rent − common fee − 8% house management fee) ÷ total initial outlay (price, transfer fee, sinking fund, furniture and appliances). Vacancies, letting fees, repairs and taxes are not included, and returns are not guaranteed.')}</p>`;
  const others = AREAS.filter(o => o !== a);
  const html = head({ title: a.title, desc: a.desc, urlPath, img: a.img, ld })
    + `<header class="hd"><div class="w2"><p class="crumb"><a href="/projects/">推薦建案</a> › <a href="/areas/">區域指南</a></p><span class="cat">區域指南</span><h1>${a.h1}</h1><p style="margin:0;color:#c4cbd8">${a.lead}</p></div></header>\n`
    + `<main><article class="w2">\n<div class="sqa"><b>小靖快答</b><ul>${a.quick.map(t => `<li>${t}</li>`).join('')}</ul></div>\n`
    + `<p class="qcta">想直接問這一區的建案或二手屋？<a href="https://line.me/R/oaMessage/@bkkhouse/?${encodeURIComponent(`我想了解 ${a.name} 的建案和二手屋，預算和需求是：`)}" target="_blank" rel="noopener" data-cta="area_top">LINE 問小靖 →</a></p>\n`
    + (a.projects.length ? `<h2>${a.name} 的推薦建案</h2><div class="pl">${a.projects.map(s => cards[s]).join('')}</div>\n${table}\n` : '')
    + dbSection(a)
    /* a guide without projects starts with its own text, then the units */
    + (a.projects.length ? `<!--listings--><!--/listings-->\n${sec}\n` : `${sec}\n<!--listings--><!--/listings-->\n`)
    + `<h2>延伸閱讀</h2><ul class="pts">${[...COMPARES.filter(c => c.area === a.slug).map(c => c.slug), ...a.reads].map(s => `<li><a href="/blog/${s}.html">${blogTitle(s)}</a></li>`).join('')}</ul>\n`
    + `<section class="faq"><h2>常見問題</h2>${a.faq.map(([q, ans]) => `<details><summary>${q}</summary><p>${ans}</p></details>`).join('')}</section>\n`
    + (a.sources ? `<h2>${L('資料來源', 'Sources')}</h2><ul class="pts">${a.sources.map(([u, t]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul>\n` : '')
    + CTA(`想在 ${a.name} 買房？`, '告訴我你的預算、用途和偏好，我幫你比較這一區的建案和二手物件。', `我想了解 ${a.name} 的建案，預算和需求是：`)
    + `\n<h2>其他區域</h2><div class="ar">${others.map(o => `<a href="/areas/${o.slug}.html"><img src="${o.img}" alt="" loading="lazy"><b>${o.name}</b><span>${o.card}</span></a>`).join('')}</div>\n`
    + `<p class="note">${a.note || (a.sources ? L(`租金、社區與交通資料整理自上面列出的公開來源，小靖團隊的物件以本頁列表為準，資料更新：${a.updatedZh}。資料整理：曼谷小靖 Sean（誠境物業管理 CERTA）。`, `Rents, buildings and transport come from the public sources listed above; for our own units, the list on this page is current. Data updated: ${a.updatedEn}. Compiled by Sean · Bangkok Ching (CERTA).`) : '') || `價格、租金與距離整理自各建案頁、誠境物業管理旗下物件與小靖的實地影片，資料更新：${UPDATED_ZH}；實際以建商最新公告與租屋市場為準。資料整理：曼谷小靖 Sean（誠境物業管理 CERTA）。`}</p>\n</article>`
    + footTpl;
  write(`areas/${a.slug}.html`, html);
}

/* ---------- area index ---------- */
{
  const urlPath = '/areas/';
  const title = `曼谷買房區域指南：${AREAS.length} 個生活圈、熱門 BTS／MRT 站怎麼選｜曼谷小靖`;
  const desc = '曼谷買房先選區域。小靖整理 Rama 9／Ratchada、Rama 4／Phra Khanong、Asoke／Phrom Phong、通羅／Ekkamai、On Nut／Udomsuk／Bang Na、Charoen Nakhon 河岸，以及 Silom、Phloen Chit、Phaya Thai、Ari 和 Lat Phrao 的交通、租金行情、推薦建案與公司旗下物件。';
  const ld = [
    crumbs([['首頁', '/'], ['推薦建案', '/projects/'], ['區域指南', urlPath]]),
    { '@context': 'https://schema.org', '@type': 'ItemList', name: '曼谷買房區域指南', itemListElement: AREAS.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: `${ORIGIN}/areas/${a.slug}.html`, name: a.h1 })) },
  ];
  // one row per area, its projects listed in the same cell; where each price comes from is on the project page
  const rows = AREAS.filter(a => a.projects.length).map(a => `<tr><td><a href="/areas/${a.slug}.html">${a.name}</a></td><td><ul class="plist">${a.projects.map(s => `<li><a href="/projects/${s}.html">${P[s].name}</a> <small>${P[s].price}</small></li>`).join('')}</ul></td></tr>`).join('');
  const html = head({ title, desc, urlPath, img: '/img/projects/g/nue-2.jpg', ld })
    + `<header class="hd"><div class="w2"><p class="crumb"><a href="/projects/">推薦建案</a></p><span class="cat">區域指南</span><h1>曼谷買房區域指南</h1><p style="margin:0;color:#c4cbd8">在曼谷買房，區域決定了你的租客是誰、租金多少、將來好不好轉手。小靖把曼谷分成 ${AREAS.length} 個生活圈，整理每一區的交通、生活機能、租金行情和公司旗下物件，有推薦建案的區域也會列出比較。</p></div></header>\n`
    + `<main><article class="w2">\n<div class="ar">${AREAS.map(a => `<a href="/areas/${a.slug}.html"><img src="${a.img}" alt="" loading="lazy"><b>${a.name}</b><span>${a.card}</span></a>`).join('')}</div>\n`
    + `<h2>用捷運站找區域指南</h2><div class="tbl st"><table><thead><tr><th>區域指南</th><th>捷運站</th></tr></thead><tbody>${STATIONS.map(([slug, st]) => `<tr><td><a href="/areas/${slug}.html">${AREAS.find(a => a.slug === slug).name}</a></td><td>${st}</td></tr>`).join('')}</tbody></table></div>\n`
    + `<h2>各區域的推薦建案</h2><div class="tbl st"><table><thead><tr><th>區域</th><th>推薦建案</th></tr></thead><tbody>${rows}</tbody></table></div>\n`
    + `<h2>怎麼選區域？</h2><ul class="pts"><li>想要上班族租客、交通方便：看 Rama 9／Ratchada 或 Rama 4／Phra Khanong。</li><li>想要成屋、素坤逸市中心地段：看 Asoke／Phrom Phong。</li><li>想要日本和外派租客、生活機能最成熟：看通羅／Ekkamai。</li><li>預算有限、或要找有國際學校的家庭社區：看 On Nut／Udomsuk／Bang Na。</li><li>想要河景：看 Charoen Nakhon 河岸。</li><li>在金融區上班：看 Silom／Sathorn；預算高、想住使館區：看 Phloen Chit／Chit Lom。</li><li>常飛或在醫院工作：看 Phaya Thai／Ratchathewi。</li><li>喜歡咖啡街區：看 Ari／Saphan Khwai；想用較低租金住捷運旁：看 Lat Phrao／Chatuchak。</li></ul>\n`
    + CTA('不確定哪一區適合你？', '告訴我你的預算、用途和偏好，我幫你篩選適合的區域和建案。', '我想請小靖幫我選曼谷買房的區域，預算和需求是：')
    + `\n<p class="note">資料整理：曼谷小靖 Sean（誠境物業管理 CERTA）。價格與租金以各建案頁為準，實際以建商最新公告與租屋市場為準。</p>\n</article>`
    + footTpl;
  write('areas/index.html', html);
}

/* ---------- "nearby projects" on project pages and blog articles ---------- */
const pj = slugs => `<div class="pj">${slugs.map(s => `<a href="/projects/${s}.html"><img src="${P[s].img}" alt="" loading="lazy"><span>${P[s].name}<small>${P[s].price}</small></span></a>`).join('')}</div>`;
const areaLinks = as => as.map(a => `<p class="vcap"><a href="/areas/${a.slug}.html" style="color:var(--gold);font-weight:700">看 ${a.name} 區域指南與全部建案 →</a></p>`).join('');
/* the comparison articles (scripts/build-compare.mjs) a project is in */
const comparesOf = s => COMPARES.filter(c => c.ids.includes(s)).map(c => `<p class="vcap"><a href="/blog/${c.slug}.html" style="color:var(--gold);font-weight:700">${blogTitle(c.slug)} →</a></p>`).join('');
function block(as, exclude) {
  const mates = [...new Set(as.flatMap(a => a.projects))].filter(s => !exclude.includes(s));
  return `<!--area--><section class="rel"><h3>附近的建案</h3>${mates.length ? pj(mates) : ''}${exclude.length === 1 ? comparesOf(exclude[0]) : ''}${areaLinks(as)}</section><!--/area-->`;
}
const strip = s => s.replace(/<!--area-->[\s\S]*?<!--\/area-->/g, '');
let n = 0;
for (const s of Object.keys(P)) {
  const rel = `projects/${s}.html`, f = read(rel), base = strip(f);
  const at = base.indexOf('<section class="rel"><h3>其他推薦建案');
  if (at < 0) { console.warn('no insertion point in', rel); continue; }
  const out = base.slice(0, at) + block(areasOf(s), [s]) + base.slice(at);
  if (out !== f) { write(rel, out); n++; }
}
for (const file of fs.readdirSync(path.join(root, 'blog')).filter(f => f.endsWith('.html'))) {
  const slug = file.slice(0, -5), rel = 'blog/' + file;
  const own = (BLOG_PROJECT.find(([re]) => re.test(slug)) || [])[1];
  const as = own ? areasOf(own) : BLOG_AREA[slug] ? AREAS.filter(a => a.slug === BLOG_AREA[slug]) : null;
  const f = read(rel), base = strip(f);
  let out = base;
  if (as) {
    const at = base.lastIndexOf('<p class="note">');
    if (at < 0) { console.warn('no insertion point in', rel); continue; }
    out = base.slice(0, at) + block(as, own ? [own] : (COMPARES.find(c => c.slug === slug) || { ids: [] }).ids) + base.slice(at);
  } else if (slug === 'bangkok-condos-under-5m-compare') {
    const at = base.lastIndexOf('<p class="note">');
    out = base.slice(0, at) + `<!--area--><section class="rel"><h3>按區域看建案</h3>${areaLinks(AREAS)}</section><!--/area-->` + base.slice(at);
  }
  if (out !== f) { write(rel, out); n++; }
}
/* area links at the top of the project list */
{
  const rel = 'projects/index.html', f = read(rel), base = strip(f), at = base.indexOf('<div class="pl">');
  const chips = `<!--area--><p class="arch" style="margin:0 0 18px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:15px"><b>按區域找建案：</b>${AREAS.map(a => `<a href="/areas/${a.slug}.html" style="text-decoration:none;border:1px solid var(--gold);border-radius:999px;padding:2px 12px;color:#8a6420;font-weight:700">${a.name}</a>`).join('')}</p><!--/area-->`;
  const out = base.slice(0, at) + chips + base.slice(at);
  if (out !== f) { write(rel, out); n++; }
}
/* area links on the home page, above the project filters in #projects */
{
  const rel = 'index.html', f = read(rel), base = strip(f), at = base.indexOf('<div class="filters"');
  if (at < 0) console.warn('no insertion point in', rel);
  else {
    const chips = `<!--area--><p class="arch" style="margin:0 0 14px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:15px"><b>按區域找建案：</b>${AREAS.map(a => `<a href="areas/${a.slug}.html" style="text-decoration:none;border:1px solid var(--gold);border-radius:999px;padding:2px 12px;color:var(--goldt);font-weight:700">${a.name}</a>`).join('')}<a href="areas/" style="color:var(--goldt);font-weight:700">區域指南總覽 →</a></p><!--/area-->`;
    const out = base.slice(0, at) + chips + base.slice(at);
    if (out !== f) { write(rel, out); n++; }
  }
}
/* the company's own units on each area page */
{
  let items = []; try { items = JSON.parse(read('data/listing-pages.json')).items || []; } catch {}
  if (!items.length) console.warn('no listing summary in data/listing-pages.json: area pages show no listings until build-listings.mjs runs');
  injectAreaListings(root, items);
}
saveDict('areas-db', D);
const core = JSON.parse(read('js/i18n/src/core.json'));
for (const [slug, en] of Object.entries(STATION_EN)) {
  /* the "further reading" titles, from each article's own dictionary */
  for (const b of AREAS.find(a => a.slug === slug).reads) { const t = blogTitle(b), f = `js/i18n/src/blog-${b}.json`, d = JSON.parse(read(f)); if (d[t]) en[t] = d[t]; else if (!core[t]) console.warn(`${f}: no English for the title "${t}"`); }
  write(`js/i18n/src/areas-${slug}.json`, '{\n' + Object.entries(en).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n') + '\n}\n');
}
console.log(`areas: ${AREAS.length} area pages + index; nearby-project links updated in ${n} pages`);
