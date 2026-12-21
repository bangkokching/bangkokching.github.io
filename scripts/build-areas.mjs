// Builds the area guides (areas/*.html): one page per Bangkok area with its featured projects, and adds
// "nearby projects" links to every project page and to the blog articles about those projects.
// Page chrome (head, menu, footer) is copied from projects/index.html, and the project cards are the same cards
// that page shows, so a change there carries over here on the next build.
// Area pictures: img/areas/ (Charoen Nakhon: Sansiri's official LOVE Charoen Nakhon gallery render).
// English: js/i18n/src/areas-<slug>.json (each area page), core.json (text shared with the project and blog pages).
// Run: node scripts/build-areas.mjs, then node scripts/i18n-build.mjs, node scripts/build-en.mjs, node scripts/build-sitemap.mjs
import fs from 'fs';
import path from 'path';

const ORIGIN = 'https://bangkokching.com';
const root = path.resolve(new URL('..', import.meta.url).pathname);
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const write = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== s) fs.writeFileSync(f, s); };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* the figures below are the ones on each project page (資料更新 2026-12-20) */
const P = {
  'nue-rama9': { name: '諾博尚璽 Nue Epic Asok-Rama 9', price: '299 萬泰銖起', status: '預售', station: 'MRT Rama 9 約 450 公尺', net: '約 4.3%–5.0%', img: '/img/projects/nue-rama9.jpg' },
  'klos-ratchada7': { name: 'KLOS Ratchada 7 近悅', price: '319 萬泰銖起', status: '已完工', station: 'MRT 泰國文化中心站約 500 公尺', net: '約 3.9%–4.5%', img: '/img/projects/klos-ratchada7.jpg' },
  'life-ratchada-rama9': { name: 'Life Ratchada-Rama 9', price: '356 萬泰銖起', status: '預售', station: 'MRT Phra Ram 9／泰國文化中心站約 750 公尺', net: '約 3.7%–4.2%', img: '/img/projects/g/lrr9-1.jpg' },
  'life-rama4-asoke': { name: 'Life Rama4-Asoke', price: '459 萬泰銖起', status: '已完工', station: 'MRT 詩麗吉國際會議中心站約 450 公尺', net: '約 3.5%–3.9%', img: '/img/projects/life-card.jpg' },
  'aspire': { name: 'Aspire Sukhumvit-Rama 4', price: '200 多萬泰銖起', status: '已完工', station: 'BTS Phra Khanong 約 600 公尺', net: '約 4.5%–5.3%', img: '/img/projects/g/aspire-1.jpg' },
  'xelf': { name: 'Xelf by Sansiri', price: '359 萬泰銖起', status: '預售', station: 'BTS Thong Lor 約 900 公尺（有接駁車）', net: '約 3.7%–4.3%', img: '/img/projects/xelf-card.jpg' },
  'xt10-ekkamai': { name: 'XT 10 Ekkamai', price: '390 萬泰銖起', status: '預售', station: 'BTS Ekkamai 約 1.5 公里（有接駁車）', net: '約 4.2%', img: '/img/projects/xt10-ekkamai.jpg' },
  'valles-haus': { name: 'Valles Haus', price: '440 萬泰銖起', status: '已完工', station: 'BTS On Nut 約 1.3 公里（有接駁車）', net: '約 4.0%', img: '/img/projects/valles-haus.jpg' },
  'goodday-101': { name: 'Good Day Sukhumvit 101', price: '199 萬泰銖起', status: '預售', station: 'BTS Punnawithi 約 1.6 公里（有接駁車）', net: '約 3.6%–5.3%', img: '/img/projects/goodday-101.jpg' },
  'life-udomsuk-station': { name: 'Life Udomsuk Station', price: '1 房約 399 萬泰銖起', status: '預售', station: 'BTS Udomsuk 約 100 公尺', net: '約 3.3%–3.8%', img: '/img/projects/g/ud-3.jpg' },
  'love-charoen-nakhon': { name: 'LOVE Charoen Nakhon', price: '339 萬泰銖起（河景戶）', status: '預售', station: 'BTS Krung Thon Buri 約 1.5 公里', net: '約 3.9%–4.8%', img: '/img/projects/g/love-1.jpg' },
};

/* blog articles about one project, by file-name prefix */
const BLOG_PROJECT = [
  [/^aspire-(rama4|sukhumvit-rama4)-/, 'aspire'], [/^goodday-101-/, 'goodday-101'], [/^klos-ratchada7-/, 'klos-ratchada7'],
  [/^nue-epic-rama9-/, 'nue-rama9'], [/^valles-haus-/, 'valles-haus'], [/^xelf-sansiri-/, 'xelf'], [/^xt10-ekkamai-/, 'xt10-ekkamai'],
];
/* blog articles about an area rather than one project */
const BLOG_AREA = { 'central-grand-rama9': 'rama9' };

const AREAS = [
  {
    slug: 'rama9', name: 'Rama 9 / Ratchada', img: '/img/projects/g/nue-2.jpg',
    title: '曼谷 Rama 9／Ratchada 買房指南：新 CBD 生活圈、捷運與推薦建案｜曼谷小靖',
    h1: 'Rama 9／Ratchada 買房指南：新 CBD 生活圈與推薦建案',
    desc: 'Rama 9 拉瑪九是曼谷的新 CBD，約 19 棟 A 級商辦、MRT 藍線與未來橘線交會。小靖整理 Rama 9／Ratchada 的交通、生活機能、租金行情，以及 3 個推薦建案的價格與投報比較。',
    lead: 'Rama 9 是曼谷的新 CBD，泰國證券交易所、G Tower 和大約 19 棟 A 級商辦都在這裡；往北的 Ratchada 則是熱鬧、好出租的生活圈。這一頁整理這一區的交通、生活機能和租金行情，還有我推薦的 3 個建案。',
    card: '新 CBD，約 19 棟 A 級商辦，MRT 藍線與未來橘線交會，上班族租客多。',
    quick: [
      '適合鎖定上班族租客的投資人：Rama 9 一帶約有 19 棟 A 級商辦，很多企業總部和好幾個國家的大使館都在這裡。',
      '交通：MRT 藍線 Rama 9 站和泰國文化中心站，未來橘線會在泰國文化中心站交會，往下一站 Phetchaburi 可以轉機場線。',
      '推薦建案 299 萬到 356 萬泰銖起，有預售也有已完工；1 房月租我大多抓 15,000 到 17,000 泰銖。',
    ],
    sections: [
      { h: 'Rama 9／Ratchada 在曼谷的哪裡？', p: ['Rama 9 位在 Asok 北邊，屬於 Huai Khwang 和 Din Daeng 一帶。Rama 9 路和 Ratchadaphisek 路交會的十字路口是商業中心，周圍有 Central Rama 9、G Tower、Fortune Town 和 CP Tower 商辦。', '沿著 Ratchadaphisek 路往北，經過泰國文化中心站，就是 Ratchada 和 Huai Khwang 的生活圈。Rama 9 偏商辦，Ratchada 偏生活和夜市，兩邊搭 MRT 都只差一站。'] },
      { h: '交通方便嗎？', pts: ['MRT 藍線：Rama 9 站和泰國文化中心站，到 Sukhumvit、Silom 都不用轉車。', '機場：從 MRT Rama 9 搭一站到 Phetchaburi，轉乘 Makkasan 站的機場線，就能直達素萬那普機場。', '未來 MRT 橘線：會在泰國文化中心站和藍線交會，往東到 Min Buri 一帶，往西連到市中心。'] },
      { h: '生活機能怎麼樣？', pts: ['Central Rama 9：地下室有 TOPS 超市，也直接連到 MRT 站，吃飯、辦電話、跑銀行都在這裡。', 'Fortune Town、Esplanade 和 Big C Place Ratchadaphisek：日常採買和電腦用品都買得到。', 'The Street Ratchada：24 小時營業的商場，加班晚回家也有地方吃飯。', 'Grand Rama 9：Central 集團的第二期開發，佔地 24 萬平方公尺，預計 2028 年第二季完工。'] },
      { h: '誰會來租？租金行情多少？', p: ['Rama 9 和 Ratchada 的租客以上班族為主，很多中國企業也把總部設在這裡，附近的中國租客和學生不少，小坪數單位的需求一直都在。', '依 FazWaz 的刊登，MRT Rama 9 站附近已完工的 Life Asoke Rama 9，32 平方米 1 房月租約 23,000 泰銖；Din Daeng 區 1 房的一般行情約 15,200 泰銖。我試算這一區 26 到 28 平方米的 1 房，大多抓月租 15,000 到 17,000 泰銖。'] },
      { h: '這一區要注意什麼？', pts: ['大型社區多：Nue Epic Asok-Rama 9 全案 3,107 戶，交屋後同社區會有很多單位同時出租和轉售。', '高樓林立：想住安靜的住宅區，或需要國際學校就在附近的人，可以再比較其他區域。', '預售案要等：推薦建案裡有兩個是預售，要考慮施工進度和交屋時的市場狀況。'] },
    ],
    projects: ['nue-rama9', 'klos-ratchada7', 'life-ratchada-rama9'],
    reads: ['central-grand-rama9', 'nue-epic-rama9-location', 'klos-ratchada7-location', 'nue-epic-rama9-rent-yield', 'klos-ratchada7-rent-yield'],
    faq: [
      ['Rama 9 適合買房出租嗎？', '適合想鎖定上班族租客的投資人。Rama 9 一帶約有 19 棟 A 級商辦，泰國證券交易所和許多企業總部都在這裡，還能轉乘機場線，租屋需求穩定。要注意的是大型社區多，同社區的出租競爭也多。'],
      ['Rama 9 到素萬那普機場方便嗎？', '方便。從 MRT Rama 9 搭一站到 Phetchaburi，轉乘 Makkasan 站的機場線，就能直達素萬那普機場。'],
      ['Rama 9／Ratchada 有哪些推薦建案？', '小靖目前推薦 3 個：諾博尚璽 Nue Epic Asok-Rama 9（299 萬泰銖起，預售）、KLOS Ratchada 7（319 萬泰銖起，已完工）和 Life Ratchada-Rama 9（356 萬泰銖起，預售）。'],
      ['Rama 9 的 1 房月租大概多少？', '依 FazWaz 的刊登，Din Daeng 區 1 房的一般行情約 15,200 泰銖；小靖試算這一區 26 到 28 平方米的 1 房，大多抓 15,000 到 17,000 泰銖。'],
    ],
  },
  {
    slug: 'rama4', name: 'Rama 4', img: '/img/projects/g/life-1.jpg',
    title: '曼谷 Rama 4 拉瑪四買房指南：One Bangkok 商業走廊與推薦建案｜曼谷小靖',
    h1: 'Rama 4 買房指南：One Bangkok 商業走廊與推薦建案',
    desc: 'Rama 4 拉瑪四路沿線有 One Bangkok、Dusit Central Park 和詩麗吉國家會議中心，往東到 Phra Khanong 房價低不少。小靖整理 Rama 4 的交通、生活機能、租金行情，以及 3 個推薦建案的價格與投報比較。',
    lead: 'Rama 4 拉瑪四路是曼谷市中心往東的主要幹道，沿線有 One Bangkok、Dusit Central Park 和詩麗吉國家會議中心，是這幾年變化最大的商業走廊之一。往東走到 Phra Khanong，房價和租金都比通羅低不少。',
    card: 'One Bangkok 商業走廊，從 200 多萬泰銖的入門價到新 CBD 旁的成屋都有。',
    quick: [
      '適合鎖定新商業區上班族租客的投資人：One Bangkok、Dusit Central Park 和詩麗吉國家會議中心都在這條路上。',
      '價格選擇多：Phra Khanong 的 Aspire 200 多萬泰銖起，詩麗吉會議中心旁的 Life Rama4-Asoke 459 萬泰銖起。',
      '3 個推薦建案裡有 2 個已完工，交屋後就能出租。',
    ],
    sections: [
      { h: 'Rama 4 在曼谷的哪裡？', p: ['Rama 4 路從 Silom、Lumphini 一路往東，經過 Khlong Toei 和詩麗吉國家會議中心，接到 Sukhumvit 的通羅和 Phra Khanong 一帶。', '我推薦的 3 個建案，分別在詩麗吉會議中心附近（Life Rama4-Asoke）、通羅南邊的 Sukhumvit 36 巷口（Xelf）和 Phra Khanong（Aspire）。'] },
      { h: '交通方便嗎？', pts: ['MRT 藍線：詩麗吉國際會議中心站，Life Rama4-Asoke 走路約 450 公尺。', 'BTS：Thong Lor、Phra Khanong 站在北邊的 Sukhumvit 路上，Xelf 和 Aspire 都有接駁車往返。', '開車：Rama 4 是曼谷重要的交通幹道，上高速公路方便；從 Aspire 開車約 10 分鐘到 One Bangkok。'] },
      { h: '生活機能怎麼樣？', pts: ['新商業區：One Bangkok、Dusit Central Park 都在 Rama 4 路上。', '購物：K Village、Emsphere、Emporium 離 Life Rama4-Asoke 約 1 到 1.7 公里；Phra Khanong 有 Summer Hill、W District 和 Gateway Ekamai。', '醫療：MedPark 醫院離 Life Rama4-Asoke 約 2 公里，Kluaynamthai 醫院離 Aspire 約 130 公尺。'] },
      { h: '誰會來租？租金行情多少？', p: ['租客以在新商業區和市中心上班的人為主，歐美上班族也不少。', '依 FazWaz 的刊登，Life Rama4-Asoke 26 平方米套房月租約 20,000 泰銖，Khlong Toei 區 1 房的一般行情約 18,700 泰銖。往東到 Phra Khanong，我的 Aspire 27 平方米套房實際出租約 14,000 泰銖。通羅的 1 房月租可能要 4 萬泰銖左右，所以 Rama 4 東段對租客很划算。'] },
      { h: '這一區要注意什麼？', pts: ['大社區出租競爭：Life Rama4-Asoke 全案 1,237 戶、Aspire 1,323 戶，出租時要靠裝潢、樓層和景觀做出差異。', '視野會變：Aspire 前方基地還有 AP 的新案，部分座向的視野會受影響。', '坪數小：Xelf 最小戶型只有 23.75 平方米，每平方米單價也不算低。'] },
    ],
    projects: ['life-rama4-asoke', 'aspire', 'xelf'],
    reads: ['aspire-rama4-location', 'aspire-sukhumvit-rama4-review', 'aspire-rama4-rent-yield', 'xelf-sansiri-location'],
    faq: [
      ['Rama 4 適合買房出租嗎？', '適合想鎖定新商業區上班族的投資人。One Bangkok、Dusit Central Park 和詩麗吉國家會議中心都在這條路上，租屋需求穩定。要注意大社區的出租競爭。'],
      ['Rama 4 有哪些推薦建案？', '小靖目前推薦 3 個：Life Rama4-Asoke（459 萬泰銖起，已完工）、Aspire Sukhumvit-Rama 4（200 多萬泰銖起，已完工）和 Xelf by Sansiri（359 萬泰銖起，預售）。'],
      ['Rama 4 的套房月租大概多少？', '依 FazWaz 的刊登，Life Rama4-Asoke 26 平方米套房約 20,000 泰銖；往東到 Phra Khanong，Aspire 27 平方米套房小靖實際出租約 14,000 泰銖。'],
    ],
  },
  {
    slug: 'thonglor-ekkamai', name: '通羅／Ekkamai', img: '/img/projects/g/xt10-1.jpg',
    title: '曼谷通羅／Ekkamai 買房指南：日本區生活圈與推薦建案｜曼谷小靖',
    h1: '通羅／Ekkamai 買房指南：日本區生活圈與推薦建案',
    desc: '通羅和 Ekkamai 是曼谷日本人和外派人士最集中的生活圈，租金高、出租穩定。小靖整理通羅／Ekkamai 的交通、生活機能、租金行情，以及推薦建案的價格與投報比較。',
    lead: '通羅和 Ekkamai 是曼谷日本人和外派人士最集中的生活圈，日系超市、餐廳、咖啡廳、國際學校和醫院都在附近，租金比外圍區域高，出租也比較穩定。',
    card: '日本人與外派人士最集中的生活圈，租金高、出租穩定。',
    quick: [
      '適合鎖定日本和外派租客的投資人：這一區的租客生活需求在附近都能滿足，租金比外圍區域高。',
      '推薦建案 359 萬和 390 萬泰銖起，都是預售，離 BTS 要靠接駁車。',
      '通羅的 1 房月租可能要 4 萬泰銖左右，用預售價進場是這一區比較入門的方式。',
    ],
    sections: [
      { h: '通羅／Ekkamai 在曼谷的哪裡？', p: ['通羅是 Sukhumvit 55 巷，Ekkamai 是 Sukhumvit 63 巷，大多屬於 Watthana 區，往南一直延伸到 Rama 4 路。', 'XT 10 Ekkamai 在 Ekkamai 10 巷和 12 巷之間；Xelf 在 Rama 4 路靠近 Sukhumvit 36 巷，屬於 Khlong Toei 區，往北就是通羅的餐廳和夜生活。'] },
      { h: '交通方便嗎？', pts: ['BTS：Thong Lor 站和 Ekkamai 站，搭到 Asok、Siam 都很直接。', '接駁車：Xelf 離 BTS Thong Lor 約 900 公尺，接駁車約每 30 分鐘一班；XT 10 離 BTS Ekkamai 約 1.5 公里，也有接駁車。', '每天一定要走路搭捷運的人，要把接駁的時間算進去。'] },
      { h: '生活機能怎麼樣？', pts: ['Donki Mall：離 XT 10 約 150 公尺，有日系超市和餐廳。', '通羅和 Ekkamai 是曼谷餐廳、咖啡廳和酒吧最集中的區域之一。', '學校和醫院：Ekkamai 國際學校離 XT 10 約 600 公尺，Samitivej Sukhumvit 醫院約 1.6 公里。'] },
      { h: '誰會來租？租金行情多少？', p: ['租客以日本人、外派人士和在附近上班的人為主。通羅的 1 房月租可能要 4 萬泰銖左右，比外圍區域高出不少。', '我估 XT 10 Ekkamai 的租金每平方米每月約 750 泰銖，25 平方米約 18,750 泰銖；Xelf 23.75 平方米的 1 房約 15,000 到 17,000 泰銖。'] },
      { h: '這一區要注意什麼？', pts: ['每平方米單價高：用小坪數換地段，要先確認空間夠不夠用。', '預售等待期：依平台資料 Xelf 預計 2028 年 7 月完工，XT 10 預計 2029 年 5 月完工。', '離捷運不是走路幾分鐘：兩個建案都要靠接駁車、計程車或摩托計程車。'] },
    ],
    projects: ['xt10-ekkamai', 'xelf'],
    reads: ['xt10-ekkamai-location', 'xt10-ekkamai-review', 'xelf-sansiri-location', 'xelf-sansiri-review'],
    faq: [
      ['通羅和 Ekkamai 適合買房出租嗎？', '適合想鎖定日本和外派租客的投資人。這一區生活機能最成熟，租金比外圍區域高，出租也比較穩定；缺點是每平方米單價高。'],
      ['通羅／Ekkamai 有哪些推薦建案？', '小靖目前推薦 2 個：XT 10 Ekkamai（390 萬泰銖起，預售）和 Xelf by Sansiri（359 萬泰銖起，預售）。'],
      ['XT 10 Ekkamai 和 Xelf 離捷運站多遠？', 'XT 10 離 BTS Ekkamai 約 1.5 公里，Xelf 離 BTS Thong Lor 約 900 公尺，兩個建案都有接駁車。'],
    ],
  },
  {
    slug: 'onnut-udomsuk', name: 'On Nut / Udomsuk', img: '/img/areas/onnut-udomsuk.jpg',
    title: '曼谷 On Nut／Udomsuk 買房指南：素坤逸東段入門價與推薦建案｜曼谷小靖',
    h1: 'On Nut／Udomsuk 買房指南：素坤逸東段入門價與推薦建案',
    desc: '素坤逸路從 On Nut 往東到 Punnawithi、Udomsuk，有 True Digital Park、Cloud 11 和 T77 國際學校社區。小靖整理這一區的交通、生活機能、租金行情，以及 3 個推薦建案的價格與投報比較。',
    lead: '素坤逸路從 On Nut 往東，經過 Bang Chak、Punnawithi 到 Udomsuk，是 BTS 沿線總價比較入門的一段。這一帶有 True Digital Park、Cloud 11 這些新開發，也有 T77 這樣的國際學校社區。',
    card: '素坤逸東段，有 True Digital Park 和 T77 國際學校社區，總價 199 萬泰銖起。',
    quick: [
      '適合預算有限的投資人：Good Day Sukhumvit 101 總價 199 萬泰銖起，是我推薦建案裡最入門的。',
      '適合有小孩的家庭：Valles Haus 在 T77 社區裡，Bangkok Prep 國際學校約 100 公尺。',
      '重視捷運的人看 Life Udomsuk Station，離 BTS Udomsuk 只有約 100 公尺。',
    ],
    sections: [
      { h: 'On Nut／Udomsuk 在曼谷的哪裡？', p: ['這一段在素坤逸路的東邊，從 On Nut 安努往東，經過 Bang Chak 和 Punnawithi，到 Udomsuk 和 Bangna。', 'Valles Haus 在 On Nut 一帶、Sansiri 總部所在的 T77 社區裡；Good Day Sukhumvit 101 在 Sukhumvit 101 巷，屬於 Bang Chak 一帶；Life Udomsuk Station 在 Sukhumvit 103，就在 BTS Udomsuk 旁邊。'] },
      { h: '交通方便嗎？', pts: ['BTS 素坤逸線：On Nut、Punnawithi、Udomsuk 站，從 Udomsuk 到通羅、Asok 約 15 到 20 分鐘。', '走路到捷運：Life Udomsuk Station 約 100 公尺；Valles Haus 約 1.3 公里、Good Day 101 約 1.6 公里，都要靠接駁車。', '開車：Valles Haus 離 Chalong Rat 高速公路約 1 公里。'] },
      { h: '生活機能和工作機會', pts: ['True Digital Park：True 集團的大型科技園區，離 Life Udomsuk Station 約 700 公尺。', 'Cloud 11：總投資額超過 200 億泰銖的創意產業園區，在 BTS Punnawithi 對面。', 'Bangkok Mall：離 Life Udomsuk Station 約 300 公尺。', 'T77 社區：Habito Mall 和 Bangkok Prep 國際學校走路就到。'] },
      { h: '誰會來租？租金行情多少？', p: ['租客以科技園區上班族、軟體工程師和家庭客為主，寵物友善的公寓在這一帶很搶手。', '依 FazWaz 的區域資料，Bang Chak 一帶 1 房的一般行情約 15,100 泰銖，半數刊登落在 12,100 到 17,400 泰銖之間。同系列已完工的 Good Day 93，26 平方米實際成交約 9,000 到 12,000 泰銖。'] },
      { h: '這一區要注意什麼？', pts: ['不少建案離 BTS 要搭接駁車，看屋時要問清楚班次和營運時間。', '大型社區出租競爭：Life Udomsuk Station 全案約 1,004 戶，交屋時會一起出租。', '周邊已經有其他完工的社區在出租，租金不能只看樂觀情境。'] },
    ],
    projects: ['goodday-101', 'life-udomsuk-station', 'valles-haus'],
    reads: ['goodday-101-location', 'goodday-101-review', 'valles-haus-location', 'goodday-101-rent-yield', 'valles-haus-rent-yield'],
    faq: [
      ['On Nut 和 Udomsuk 適合買房出租嗎？', '適合預算有限、鎖定科技園區上班族或家庭客的投資人。True Digital Park、Cloud 11 帶來工作人口，T77 社區有國際學校；要注意不少建案離 BTS 要搭接駁車。'],
      ['On Nut／Udomsuk 有哪些推薦建案？', '小靖目前推薦 3 個：Good Day Sukhumvit 101（199 萬泰銖起，預售）、Life Udomsuk Station（1 房約 399 萬泰銖起，預售）和 Valles Haus（440 萬泰銖起，已完工）。'],
      ['Bang Chak 一帶 1 房月租多少？', '依 FazWaz 的區域資料，Bang Chak 一帶 1 房的一般行情約 15,100 泰銖，半數刊登落在 12,100 到 17,400 泰銖之間。'],
    ],
  },
  {
    slug: 'charoen-nakhon', name: 'Charoen Nakhon 河岸', img: '/img/areas/charoen-nakhon.jpg',
    title: '曼谷 Charoen Nakhon 河岸買房指南：ICONSIAM 生活圈與河景建案｜曼谷小靖',
    h1: 'Charoen Nakhon 河岸買房指南：ICONSIAM 生活圈與河景建案',
    desc: '昭披耶河西岸的 Charoen Nakhon 有 ICONSIAM 和多個河景住宅，對岸就是 Sathorn、Silom。小靖整理這一區的交通、生活機能、河景租金行情，以及推薦建案的價格與投報。',
    lead: '昭披耶河西岸的 Charoen Nakhon 路，沿著河岸有 ICONSIAM 和多個河景住宅，對岸就是 Sathorn 和 Silom。想要河景、又不想離市中心太遠的人，可以看看這一區。',
    card: '昭披耶河西岸，ICONSIAM 生活圈，河景戶 339 萬泰銖起。',
    quick: [
      '適合想要河景、或要養寵物的買家：LOVE Charoen Nakhon 正面俯瞰昭披耶河，有寵物戶型和寵物公園。',
      '交通：BTS Krung Thon Buri 站，可以轉金線到 ICONSIAM；LOVE 離 BTS 約 1.5 公里。',
      '河景和非河景的租金差很多，買之前要先確認座向和樓層。',
    ],
    sections: [
      { h: 'Charoen Nakhon 在曼谷的哪裡？', p: ['Charoen Nakhon 路在昭披耶河西岸，屬於 Khlong San 一帶，沿著河岸往南延伸。ICONSIAM 就在這條路上，過河就是 Sathorn 和 Silom 的商業區。', 'LOVE Charoen Nakhon 離 ICONSIAM 約 1.7 公里，是 Sansiri 新品牌 LOVE 的第一個建案，和日本三井不動產合作開發。'] },
      { h: '交通方便嗎？', pts: ['BTS Silom 線：Krung Thon Buri 站，往 Sathorn、Silom 只要幾站。', '金線（Gold Line）：從 BTS Krung Thon Buri 站轉乘，連到 ICONSIAM 一帶。', 'LOVE Charoen Nakhon 離 BTS Krung Thon Buri 約 1.5 公里，每天要搭捷運通勤的租客會比較在意。'] },
      { h: '生活機能怎麼樣？', pts: ['ICONSIAM：河岸最大的購物中心，離 LOVE 約 1.7 公里。', 'Asiatique：河岸夜市與商場，離 LOVE 約 2 公里。', '河景公設：LOVE 有 37 樓泳池、河景泳池和連接寵物屋頂花園的 45 樓 Sky Lounge。'] },
      { h: '誰會來租？租金行情多少？', p: ['想要河景的上班族、外派人士和養寵物的租客，是這一區的主要客群。', '依 Savills 的刊登，同在河岸的 Chapter Charoennakhorn-Riverside 34 平方米 1 房月租約 30,000 泰銖，河景高樓層也有 25,000 泰銖左右的刊登；FazWaz 的區域資料顯示，附近 Samre 一帶 1 房的一般行情約 14,100 泰銖。我估 LOVE 26 平方米的 1 房月租約 15,000 到 18,000 泰銖。'] },
      { h: '這一區要注意什麼？', pts: ['離 BTS 比較遠：LOVE 到 BTS Krung Thon Buri 約 1.5 公里。', '河景才是賣點：非河景戶的租金會接近區域一般行情，不要用河景戶的租金去估。', '預售等待期：依平台資料，LOVE Charoen Nakhon 約 2029 年第二季完工。'] },
    ],
    projects: ['love-charoen-nakhon'],
    reads: ['bangkok-condos-under-5m-compare', 'bangkok-rental-yield-real-cost'],
    faq: [
      ['Charoen Nakhon 適合買房嗎？', '適合想要河景、又不想離市中心太遠的人。ICONSIAM 就在這條路上，過河就是 Sathorn 和 Silom；要注意離 BTS 比較遠，河景和非河景的租金差很多。'],
      ['Charoen Nakhon 有哪些推薦建案？', '小靖目前推薦 LOVE Charoen Nakhon：Sansiri 和三井不動產合作，城市景觀 1 房約 239 萬泰銖起，河景戶 339 萬泰銖起，預售。'],
      ['Charoen Nakhon 河景 1 房月租多少？', '依 Savills 的刊登，Chapter Charoennakhorn-Riverside 34 平方米 1 房月租約 30,000 泰銖；Samre 一帶 1 房的一般行情約 14,100 泰銖。'],
    ],
  },
];

/* each project's areas (Xelf sits between Thong Lo and Rama 4) */
const areasOf = slug => AREAS.filter(a => a.projects.includes(slug));

/* ---------- page chrome from projects/index.html ---------- */
const tpl = read('projects/index.html');
const headTpl = tpl.slice(0, tpl.indexOf('<header class="hd">'));
const footTpl = tpl.slice(tpl.indexOf('</main>'));
const cards = {};
for (const m of tpl.matchAll(/<a class="pc" href="\/projects\/([\w-]+)\.html">[\s\S]*?<\/div><\/a>/g)) cards[m[1]] = m[0];

const AREA_CSS = '<style>'
  + '.crumb{font-size:14px;color:#c4cbd8;margin:0 0 10px}.crumb a{color:var(--gold2);text-decoration:none}'
  + '.sqa{background:var(--card);border:1px solid var(--bd);border-left:4px solid var(--gold);border-radius:14px;padding:14px 18px;margin:0 0 24px}.sqa b{font-family:"Noto Serif TC",serif;font-size:19px}.sqa ul{margin:8px 0 0;padding-left:1.2em}.sqa li{margin:0 0 6px}'
  + '.tbl{overflow-x:auto;margin:0 0 16px}.tbl table{width:100%;min-width:560px;border-collapse:collapse;background:var(--card);border:1px solid var(--bd);font-size:15px;line-height:1.6}'
  + '.tbl th,.tbl td{padding:9px 12px;border-top:1px solid var(--bd);text-align:left;vertical-align:top}.tbl thead th{background:var(--soft);border-top:0}.tbl td a{color:#8a6420;font-weight:700}'
  + '.pl{margin:0 0 16px}.faq details{background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:12px 16px;margin:0 0 10px}.faq summary{font-weight:700;cursor:pointer}.faq details p{margin:10px 0 0}'
  + '.ar{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}.ar a{display:block;background:var(--card);border:1px solid var(--bd);border-radius:14px;overflow:hidden;text-decoration:none;line-height:1.6}.ar a:hover{border-color:var(--gold)}'
  + '.ar img{width:100%;aspect-ratio:16/9;object-fit:cover}.ar b{display:block;padding:10px 14px 0;font-size:18px}.ar span{display:block;padding:2px 14px 14px;color:var(--mute);font-size:14.5px}'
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
const CTA = (b, p, msg) => `<div class="cta"><b>${b}</b><p>${p}</p><div class="row"><a class="btn b-line" href="https://line.me/R/oaMessage/@bkkhouse/?${encodeURIComponent(msg)}" target="_blank" rel="noopener">LINE 告訴小靖你的需求</a><a class="btn b-gold" href="/?cta=areas#contact">免費預約需求評估</a></div></div>`;

/* ---------- one page per area ---------- */
for (const a of AREAS) {
  const urlPath = `/areas/${a.slug}.html`;
  const ld = [
    crumbs([['首頁', '/'], ['推薦建案', '/projects/'], ['區域指南', '/areas/'], [a.name, urlPath]]),
    { '@context': 'https://schema.org', '@type': 'ItemList', name: a.h1, itemListElement: a.projects.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: `${ORIGIN}/projects/${s}.html`, name: P[s].name })) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: a.faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })) },
  ];
  const sec = a.sections.map(s => `<h2>${s.h}</h2>` + (s.p || []).map(t => `<p>${t}</p>`).join('') + (s.pts ? `<ul class="pts">${s.pts.map(t => `<li>${t}</li>`).join('')}</ul>` : '')).join('\n');
  const table = `<div class="tbl"><table><thead><tr><th>建案</th><th>起價</th><th>狀態</th><th>離捷運</th><th>小靖估淨投報</th></tr></thead><tbody>`
    + a.projects.map(s => `<tr><td><a href="/projects/${s}.html">${P[s].name}</a></td><td>${P[s].price}</td><td>${P[s].status}</td><td>${P[s].station}</td><td>${P[s].net}</td></tr>`).join('')
    + `</tbody></table></div><p class="vcap">淨投報是小靖在各建案頁的試算，已扣招租佣金、代管費和管理費，未含空租期、家具與稅費。</p>`;
  const others = AREAS.filter(o => o !== a);
  const html = head({ title: a.title, desc: a.desc, urlPath, img: a.img, ld })
    + `<header class="hd"><div class="w2"><p class="crumb"><a href="/projects/">推薦建案</a> › <a href="/areas/">區域指南</a></p><span class="cat">區域指南</span><h1>${a.h1}</h1><p style="margin:0;color:#c4cbd8">${a.lead}</p></div></header>\n`
    + `<main><article class="w2">\n<div class="sqa"><b>小靖快答</b><ul>${a.quick.map(t => `<li>${t}</li>`).join('')}</ul></div>\n`
    + `<h2>${a.name} 的推薦建案</h2><div class="pl">${a.projects.map(s => cards[s]).join('')}</div>\n${table}\n${sec}\n`
    + `<h2>延伸閱讀</h2><ul class="pts">${a.reads.map(s => `<li><a href="/blog/${s}.html">${blogTitle(s)}</a></li>`).join('')}</ul>\n`
    + `<section class="faq"><h2>常見問題</h2>${a.faq.map(([q, ans]) => `<details><summary>${q}</summary><p>${ans}</p></details>`).join('')}</section>\n`
    + CTA(`想在 ${a.name} 買房？`, '告訴我你的預算、用途和偏好，我幫你比較這一區的建案和二手物件。', `我想了解 ${a.name} 的建案，預算和需求是：`)
    + `\n<h2>其他區域</h2><div class="ar">${others.map(o => `<a href="/areas/${o.slug}.html"><img src="${o.img}" alt="" loading="lazy"><b>${o.name}</b><span>${o.card}</span></a>`).join('')}</div>\n`
    + `<p class="note">價格、租金與距離整理自各建案頁與小靖的實地影片，資料更新：2026 年 12 月 20 日；實際以建商最新公告與租屋市場為準。資料整理：曼谷小靖 Sean（新享物業 SIChomes）。</p>\n</article>`
    + footTpl;
  write(`areas/${a.slug}.html`, html);
}

/* ---------- area index ---------- */
{
  const urlPath = '/areas/';
  const title = '曼谷買房區域指南：Rama 9、Rama 4、通羅、On Nut、河岸怎麼選｜曼谷小靖';
  const desc = '曼谷買房先選區域。小靖整理 Rama 9／Ratchada、Rama 4、通羅／Ekkamai、On Nut／Udomsuk 和 Charoen Nakhon 河岸的生活圈、交通、租金行情與推薦建案。';
  const ld = [
    crumbs([['首頁', '/'], ['推薦建案', '/projects/'], ['區域指南', urlPath]]),
    { '@context': 'https://schema.org', '@type': 'ItemList', name: '曼谷買房區域指南', itemListElement: AREAS.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: `${ORIGIN}/areas/${a.slug}.html`, name: a.h1 })) },
  ];
  const rows = AREAS.flatMap(a => a.projects.map(s => `<tr><td><a href="/areas/${a.slug}.html">${a.name}</a></td><td><a href="/projects/${s}.html">${P[s].name}</a></td><td>${P[s].price}</td><td>${P[s].status}</td></tr>`)).join('');
  const html = head({ title, desc, urlPath, img: '/img/projects/g/nue-2.jpg', ld })
    + `<header class="hd"><div class="w2"><p class="crumb"><a href="/projects/">推薦建案</a></p><span class="cat">區域指南</span><h1>曼谷買房區域指南</h1><p style="margin:0;color:#c4cbd8">在曼谷買房，區域決定了你的租客是誰、租金多少、將來好不好轉手。小靖把推薦建案分成 5 個生活圈，每一區整理交通、生活機能、租金行情和建案比較。</p></div></header>\n`
    + `<main><article class="w2">\n<div class="ar">${AREAS.map(a => `<a href="/areas/${a.slug}.html"><img src="${a.img}" alt="" loading="lazy"><b>${a.name}</b><span>${a.card}</span></a>`).join('')}</div>\n`
    + `<h2>各區域的推薦建案</h2><div class="tbl"><table><thead><tr><th>區域</th><th>推薦建案</th><th>起價</th><th>狀態</th></tr></thead><tbody>${rows}</tbody></table></div>\n`
    + `<h2>怎麼選區域？</h2><ul class="pts"><li>想要上班族租客、交通方便：看 Rama 9／Ratchada 或 Rama 4。</li><li>想要日本和外派租客、生活機能最成熟：看通羅／Ekkamai。</li><li>預算有限、或要找有國際學校的家庭社區：看 On Nut／Udomsuk。</li><li>想要河景：看 Charoen Nakhon 河岸。</li></ul>\n`
    + CTA('不確定哪一區適合你？', '告訴我你的預算、用途和偏好，我幫你篩選適合的區域和建案。', '我想請小靖幫我選曼谷買房的區域，預算和需求是：')
    + `\n<p class="note">資料整理：曼谷小靖 Sean（新享物業 SIChomes）。價格與租金以各建案頁為準，實際以建商最新公告與租屋市場為準。</p>\n</article>`
    + footTpl;
  write('areas/index.html', html);
}

/* ---------- "nearby projects" on project pages and blog articles ---------- */
const pj = slugs => `<div class="pj">${slugs.map(s => `<a href="/projects/${s}.html"><img src="${P[s].img}" alt="" loading="lazy"><span>${P[s].name}<small>${P[s].price}</small></span></a>`).join('')}</div>`;
const areaLinks = as => as.map(a => `<p class="vcap"><a href="/areas/${a.slug}.html" style="color:var(--gold);font-weight:700">看 ${a.name} 區域指南與全部建案 →</a></p>`).join('');
function block(as, exclude) {
  const mates = [...new Set(as.flatMap(a => a.projects))].filter(s => !exclude.includes(s));
  return `<!--area--><section class="rel"><h3>附近的建案</h3>${mates.length ? pj(mates) : ''}${areaLinks(as)}</section><!--/area-->`;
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
    out = base.slice(0, at) + block(as, own ? [own] : []) + base.slice(at);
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
console.log(`areas: ${AREAS.length} area pages + index; nearby-project links updated in ${n} pages`);
