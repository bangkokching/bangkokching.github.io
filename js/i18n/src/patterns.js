/* English for text the pages build from data (prices, counts, listing details). Hand-written; copied into en-core.js by scripts/i18n-build.mjs. */
(function (P, T) {
  var num = function (s) { return +String(s).replace(/,/g, ''); };
  /* n 萬 (×10,000) THB → "THB 3.59M" / "THB 128,000" */
  var thb = function (n) { var v = n * 1e4; return 'THB ' + (v >= 1e6 ? (+(v / 1e6).toFixed(2)).toString() + 'M' : v.toLocaleString('en-US')); };
  var views = function (n) { return n >= 1e3 ? (+(n / 1e3).toFixed(1)).toString() + 'K' : String(n); };
  var part = function (s) { var v = T(s); return v != null ? v : /[\u3400-\u9fff]/.test(s) ? s : s.replace(/／/g, ' / '); };

  /* share button label on each listing: 分享 <name> 的連結 */
  P(/^分享 (.+) 的連結$/, function (_, n) { return 'Share the link to ' + part(n); });
  P(/^(約\s*)?(\d[\d,]*(?:\.\d+)?)\s*(多)?\s*萬\s*泰銖(起)?$/, function (_, approx, n, more, from) {
    return (from ? 'From ' : '') + (approx ? 'approx. ' : '') + thb(num(n)) + (more ? '+' : '');
  });
  P(/^(\d[\d,]*(?:\.\d+)?)\s*萬$/, function (_, n) { return views(num(n) * 1e4); });
  P(/^(\d[\d,]*(?:\.\d+)?)\s*萬\s*次觀看$/, function (_, n) { return views(num(n) * 1e4) + ' views'; });
  P(/^(\d[\d,]*)\s*次觀看$/, function (_, n) { return n + ' views'; });
  P(/^฿([\d,]+)／月$/, function (_, n) { return '฿' + n + '/mo'; });
  P(/^(.+) 圖 (\d+)$/, function (_, n, i) { return part(n) + ' – image ' + i; });
  P(/^(.+) 照片 (\d+)$/, function (_, n, i) { return part(n) + ' – photo ' + i; });
  P(/^(.+) 影片封面$/, function (_, n) { return part(n) + ' – video cover'; });
  P(/^播放 (.+) 看房影片$/, function (_, n) { return 'Play the ' + part(n) + ' video tour'; });
  P(/^(影片|照片) (\d+)$/, function (_, k, i) { return (k === '影片' ? 'Video ' : 'Photo ') + i; });
  P(/^共 (\d+) 間(出售|出租)物件$/, function (_, n, k) { return n + (+n === 1 ? ' property' : ' properties') + (k === '出售' ? ' for sale' : ' for rent'); });
  P(/^(?:(.*?)・)?(\d+) 張照片(?:・(\d+) 段影片)?$/, function (_, name, p, v) {
    return (name ? part(name) + ' · ' : '') + p + (+p === 1 ? ' photo' : ' photos') + (v ? ' · ' + v + (+v === 1 ? ' video' : ' videos') : '');
  });
  P(/^(\d) 房 (\d) 衛(（合併戶）)?$/, function (_, b, w, c) { return b + ' bed · ' + w + ' bath' + (c ? ' (combined unit)' : ''); });
  P(/^([\d.]+) ㎡(?:・約 [\d.]+ 坪|（約 [\d.]+ 坪）)$/, function (_, n) { return n + ' m²'; });
  P(/^(\S+) 樓$/, function (_, f) { return 'Floor ' + f; });
  P(/^(\S+) 後可(交屋|入住)$/, function (_, d, k) { return (k === '交屋' ? 'Handover from ' : 'Move-in from ') + d; });
  P(/^(\S+) 後$/, function (_, d) { return 'From ' + d; });
  P(/^物件編號 (\S+)$/, function (_, c) { return 'Listing ID ' + c; });
  P(/^想詢問這間：(.+)（物件編號 (.+)）$/, function (_, n, c) { return "Hi Sean, I'd like to know more about this listing: " + n + ' (Listing ID ' + c + ')'; });
  P(/^加小靖 LINE，傳物件編號 (\S+)，幫你安排看屋、問最新價格。$/, function (_, c) { return 'Add Sean on LINE and send listing ID ' + c + ". He'll arrange a viewing and confirm the latest price."; });
  P(/^索取建案資料：(.+)$/, function (_, n) { return 'Hi Sean, please send me the project details for ' + part(n) + '.'; });
  P(/^還有 (\d+) 個必填(欄位|題目)沒有填寫喔。$/, function (_, n, k) { return +n === 1 ? 'One required ' + (k === '欄位' ? 'field' : 'question') + ' still needs an answer.' : n + ' required ' + (k === '欄位' ? 'fields' : 'questions') + ' still need an answer.'; });
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  P(/^((?:⟦\d+\/⟧)?)曼谷小靖 Sean・(\d{4}) 年 (\d{1,2}) 月 (\d{1,2}) 日$/, function (_, a, y, m, d) { return a + 'Sean · ' + d + ' ' + MON[m - 1] + ' ' + y; });
  P(/^((?:⟦\d+\/⟧)?)曼谷小靖 Sean・發布 (\d{4}) 年 (\d{1,2}) 月 (\d{1,2}) 日・資料更新 (\d{4}) 年 (\d{1,2}) 月 (\d{1,2}) 日$/, function (_, a, y, m, d, y2, m2, d2) { return a + 'Sean · Published ' + d + ' ' + MON[m - 1] + ' ' + y + ' · Data updated ' + d2 + ' ' + MON[m2 - 1] + ' ' + y2; });
  P(/^資料更新：(\d{4}) 年 (\d{1,2}) 月 (\d{1,2}) 日$/, function (_, y, m, d) { return 'Data updated: ' + d + ' ' + MON[m - 1] + ' ' + y; });
  P(/^(\d{4}) 年 (\d{1,2}) 月 (\d{1,2}) 日$/, function (_, y, m, d) { return d + ' ' + MON[m - 1] + ' ' + y; });
  /* where a project's starting price comes from (scripts/property-db.mjs) */
  var day = function (s) { var d = s.split('-'); return +d[2] + ' ' + MON[d[1] - 1] + ' ' + d[0]; };
  var basis = { '建商官網公開起價': "the developer's published starting price", '小靖團隊向銷售管道確認': "confirmed by Sean's team with the sales channel", '小靖團隊參考公開市場價格確認': "confirmed by Sean's team against public market prices", '合作銷售管道提供': "provided by a partner sales channel (New Vision Thailand's project page)" };
  P(/^(?:價格需要更新，上次確認 ([\d-]+)。)?起價來源：([^（]+)（(?:新聯捷國際地產建案頁，)?([\d-]+)(?: 查看)?）(，不是建商公告價)?(?:；(\S+) 官網目前寫 ([\d.,]+) 萬泰銖起（([\d-]+) 查看）)?$/, function (_, old, b, d, own, dev, n, d2) {
    if (!basis[b]) return null;
    return (old ? 'This price needs updating; last checked ' + day(old) + '. ' : '') + 'Starting price: ' + basis[b] + ', ' + (/確認$/.test(b) ? '' : 'checked ') + day(d) + (own ? '; not a developer-published price' : '')
      + (dev ? '. ' + dev + "'s website currently shows from " + thb(num(n)) + ' (checked ' + day(d2) + ')' : '');
  });
  /* a price in a list or table once it is too old */
  P(/^(.+)（需要更新）$/, function (_, s) { var v = T(s); return v == null ? null : v + ' (needs updating)'; });
  P(/^對 (.+) 有興趣？$/, function (_, n) { return 'Interested in ' + part(n) + '?'; });
  P(/^想知道 (.+) 適不適合投資？$/, function (_, n) { return 'Is ' + part(n) + ' a good investment for you?'; });
  P(/^約 ([\d.]+%(?:–[\d.]+%)?)$/, function (_, n) { return 'About ' + n; });
  P(/^([\d,]+) 泰銖$/, function (_, n) { return 'THB ' + n; });
  P(/^฿([\d,]+)⟦0⟧／月⟦\/0⟧$/, function (_, n) { return '฿' + n + '⟦0⟧/mo⟦/0⟧'; });
  P(/^⟦0⟧物件編號 ⟦\/0⟧(.+)$/, function (_, c) { return '⟦0⟧Listing ID\u00a0⟦/0⟧' + c; });
  P(/^開啟 (.+) 完整介紹頁 →$/, function (_, n) { return 'View the full ' + part(n) + ' page →'; });
  /* breadcrumb above a project's name (scripts/build-project-cta.mjs) */
  P(/^⟦0⟧首頁⟦\/0⟧ › ⟦1⟧推薦建案⟦\/1⟧ › (.+)$/, function (_, n) { return '⟦0⟧' + T('首頁') + '⟦/0⟧ › ⟦1⟧' + T('推薦建案') + '⟦/1⟧ › ' + part(n); });
  /* inquiry buttons on project and listing pages (scripts/build-project-cta.mjs, scripts/build-listings.mjs) */
  P(/^我想詢問建案：(.+)$/, function (_, n) { return "Hi Sean, I'd like to ask about " + part(n) + '.'; });
  P(/^想了解這個建案的最新價格：(.+)$/, function (_, n) { return 'Hi Sean, could you send me the latest prices and available units for ' + part(n) + '?'; });
  P(/^想了解這個建案最新的銷售單位、價格和剩餘外國人配額：(.+)$/, function (_, n) { return 'Hi Sean, could you send me the latest available units, prices and remaining foreign quota for ' + part(n) + '?'; });
  P(/^想了解這間的最新價格：(.+)（物件編號 (.+)）$/, function (_, n, c) { return "Hi Sean, I'd like the latest price for " + n + ' (listing ' + c + ').'; });
  /* the property on the contact form: "name（listing no.）" */
  P(/^([^（⟦]+)（([A-Za-z0-9.-]*\d[A-Za-z0-9.-]*)）$/, function (_, n, c) { return part(n.trim()) + ' (' + c + ')'; });
  P(/^索取物件照片：(.+)$/, function (_, c) { return 'Hi Sean, could you send me photos of listing ' + c + '?'; });
  P(/^(.+) 開箱影片$/, function (_, n) { return part(n) + ' video tour'; });
  P(/^(.+) 地圖$/, function (_, n) { return part(n) + ' map'; });
  /* area guides (scripts/build-areas.mjs) */
  P(/^看 (.+) 區域指南與全部建案 →$/, function (_, n) { return 'See the ' + part(n) + ' area guide and all its projects →'; });
  P(/^想在 (.+) 買房？$/, function (_, n) { return 'Thinking of buying in ' + part(n) + '?'; });
  P(/^(.+) 的推薦建案$/, function (_, n) { var v = part(n); return /[\u3400-\u9fff]/.test(v) ? null : 'Featured projects in ' + v; });
  P(/^我想了解 (.+) 的建案，預算和需求是：$/, function (_, n) { return "Hi Sean, I'd like to know more about projects in " + part(n) + '. My budget and needs are: '; });
  /* a project card: name with its price under it */
  P(/^([^⟦]+)⟦0⟧([^⟦]+)⟦\/0⟧$/, function (_, a, b) { var x = T(a.trim()), y = T(b.trim()); x = x != null ? x : /[\u3400-\u9fff]/.test(a) ? null : a; return x == null || y == null ? null : x + '⟦0⟧' + y + '⟦/0⟧'; });
  /* one translated element between text with no Chinese in it, such as "Rama 9 · ⟦0⟧1 房 1 衛⟦/0⟧ · 30 ㎡" on a listing card */
  P(/^([^⟦]*)⟦0⟧([^⟦]+)⟦\/0⟧([^⟦]*)$/, function (_, a, b, c) { if (/[\u3400-\u9fff]/.test(a + c)) return null; var v = T(b.trim()); return v == null ? null : a + '⟦0⟧' + v + '⟦/0⟧' + c; });
  P(/^樓中樓 (\d) 房 (\d) 衛$/, function (_, b, w) { return 'Duplex, ' + b + ' bed · ' + w + ' bath'; });
  /* the company's units on an area guide (scripts/area-listings.mjs) */
  P(/^小靖手上的 (.+) 物件$/, function (_, n) { return "Sean's listings in " + part(n); });
  P(/^目前有 (\d+) 間出售、(\d+) 間出租物件，都是誠境物業管理旗下物件，每小時與物件表同步。$/, function (_, s, r) { return 'We currently have ' + s + (+s === 1 ? ' unit' : ' units') + ' for sale and ' + r + ' for rent here, all CERTA\'s own listings, synced with our listing sheet every hour.'; });
  P(/^出售物件每平方米單價中位數約 ฿([\d,]+)。$/, function (_, n) { return 'Median asking price of the units for sale: about ฿' + n + ' per sq m.'; });
  P(/^出租物件每平方米月租中位數約 ฿([\d,]+)。$/, function (_, n) { return 'Median asking rent of the units for rent: about ฿' + n + ' per sq m a month.'; });
  P(/^看這一區全部 (\d+) 間(出售|出租)物件 →$/, function (_, n, k) { return 'See all ' + n + ' units ' + (k === '出售' ? 'for sale' : 'for rent') + ' →'; });
  P(/^我想了解 (.+) 的建案和二手屋，預算和需求是：$/, function (_, n) { return "Hi Sean, I'd like to know more about new projects and resale units in " + part(n) + '. My budget and needs are: '; });
  /* a translated core with untouched (non-Chinese) elements before or after it */
  P(/^((?:⟦\d+\/⟧)+)([^⟦]+)$/, function (_, a, s) { var v = T(s); return v == null ? null : a + v; });
  P(/^([^⟦]+?)((?:⟦\d+\/⟧)+)$/, function (_, s, a) { var v = T(s); return v == null ? null : v + a; });
  P(/^([1-5]) ([^\d｜・]+)$/, function (_, n, s) { var v = T(s); return v == null ? null : n + ' ' + v; });
  P(/^(.+)｜(.+)$/, function (s) { var a = s.split('｜'); return a.map(function (x) { return part(x.trim()); }).join(' | '); });
  P(/^(.+)・(.+)$/, function (s) { var a = s.split('・'), t = a.map(function (x) { return T(x.trim()); }); if (t.every(function (x, i) { return x != null || !/[㐀-鿿]/.test(a[i]); })) return a.map(function (x, i) { return t[i] == null ? x.trim() : t[i]; }).join(' · '); return null; });
})(I18N.pattern, I18N.t);
