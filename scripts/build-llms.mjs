// Rewrites the project, area and article sections of llms.txt (the summary for AI assistants) from the same sources as the pages:
// data/properties.json for projects, and the built area and blog pages for their titles and descriptions.
// The other sections (contact, main pages, Q&A summary, notes) are written by hand in llms.txt and stay as they are.
// Run after build-areas.mjs: node scripts/build-llms.mjs
import fs from 'fs';
import path from 'path';
import { loadProperties, listed, AREA_IDS, priceLabel, priceBasisText, hasPrice, statusDate, staleFields } from './property-db.mjs';
import { areaName, projectName, unitsText, statusText, completionLine } from './db-render.mjs';

const root = path.resolve(new URL('..', import.meta.url).pathname), O = 'https://bangkokching.com';
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const meta = s => unesc((s.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
const h1 = s => unesc((s.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '').replace(/<[^>]+>/g, '').trim();

const DB = loadProperties(), PS = listed(DB);
const station = p => [p.nearest_bts, p.nearest_mrt].filter(Boolean).map(s => s.station + (s.distance_m ? ` 約 ${s.distance_m} 公尺` : '')).join('、');
const project = p => {
  const price = hasPrice(p) ? `${priceLabel(p, DB)}（${priceBasisText(p)}，${p.price_last_verified}）` : '價格待確認';
  const st = statusText(p) + (staleFields(p, DB).includes('sales_status') ? '（需要更新）' : '') + `（${statusDate(p)}）`;
  const facts = [p.developer, price, st, completionLine(p), unitsText(p), station(p)].filter(Boolean).join('；');
  return `- [${projectName(p)}](${O}${p.page || `/areas/${p.primary_area}.html`})：${facts}。${p.price_note ? p.price_note.replace(/。$/, '') + '。' : ''}`;
};
const projects = ['價格是起價，以泰銖計，括號內是來源與確認日期；標示「需要更新」代表超過確認週期，引用前請先詢問。收錄建案不代表建商代理權；可售戶別、外國人配額與最新價格以建商當時回覆為準。英文版網址在路徑前加 /en。', '',
  ...AREA_IDS.flatMap(a => { const xs = PS.filter(p => p.primary_area === a); return xs.length ? [`### ${areaName(a)}`, ...xs.map(project), ''] : []; })].join('\n').trimEnd();

const areas = [`- [曼谷買房區域指南](${O}/areas/)：${meta(read('areas/index.html'))}英文版：${O}/en/areas/`,
  ...AREA_IDS.map(a => `- [${areaName(a)}](${O}/areas/${a}.html)：${meta(read(`areas/${a}.html`))}${PS.some(p => p.primary_area === a) ? `收錄建案：${PS.filter(p => p.primary_area === a).map(p => projectName(p)).join('、')}。` : ''}`)].join('\n');

/* an article keeps the starting price of the day it was written: say so when that project's price has moved since */
const order = [...new Set([...read('blog/index.html').matchAll(/href="(?:\/blog\/)?([\w-]+\.html)"/g)].map(m => m[1]))].filter(f => f !== 'index.html');
const now = new Set(PS.filter(p => p.starting_price).map(p => String(p.starting_price / 1e4)));
const blog = order.map(f => {
  const s = read('blog/' + f), d = meta(s), old = [...d.matchAll(/([\d.]+) ?萬泰銖起/g)].some(m => !now.has(m[1]));
  return `- [${h1(s)}](${O}/blog/${f})：${d}${old ? '（文中是撰文當時的價格，目前起價以上面的建案介紹為準。）' : ''}`;
}).join('\n');

let t = read('llms.txt');
for (const [title, body] of [['建案介紹', projects], ['區域指南', areas], ['專欄文章', blog]]) {
  const re = new RegExp(`(## ${title}\\n)[\\s\\S]*?(?=\\n## |$)`);
  if (!re.test(t)) throw new Error('llms.txt has no section: ' + title);
  t = t.replace(re, (_, h) => h + body + '\n');
}
fs.writeFileSync(path.join(root, 'llms.txt'), t);
console.log(`llms.txt: ${PS.length} projects, ${AREA_IDS.length} areas, ${order.length} articles`);
