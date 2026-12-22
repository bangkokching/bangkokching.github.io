// What to check next in data/properties.json, most urgent first, and who can do it. Reads the file and changes nothing: it never visits a
// developer's website, and a price that changed there says nothing about whether we can sell the project.
//   who = system (the age of a date, a missing field: this script sees it), developer (ask the sales office), owner (S decides)
//   1 = out of date now, the site already shows 需要更新; 2 = due within 14 days, or completion is near; 3 = a gap in the data; 4 = ask when a buyer asks
// Run: node scripts/data-review.mjs [--date YYYY-MM-DD] [--all] [--csv <file>]   (--all also lists priorities 3 and 4 one by one)
import fs from 'fs';
import { loadProperties, listed, staleFields, daysSince, statusDate, hasPrice, STALE_AFTER } from './property-db.mjs';

const opt = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const day = opt('--date'); if (day && !/^\d{4}-\d\d-\d\d$/.test(day)) { console.log('--date must be YYYY-MM-DD'); process.exit(1); }
const now = day ? new Date(day + 'T12:00:00+07:00') : new Date(), SOON = 14;
const DB = loadProperties(), AFTER = { ...STALE_AFTER, ...(DB.stale_after || {}) }, out = [];
const plus = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const ASK = { price: ['起價', 'developer', '向建商或銷售窗口確認目前起價'], sales_status: ['銷售狀態', 'developer', '確認是否仍在銷售、剩餘戶數'], foreign_quota: ['外國人配額', 'developer', '重新確認剩餘外國人配額'],
  specs: ['建案規格', 'system', '對照建商官網的戶數、面積與設施'], completion: ['完工日期', 'developer', '預定完工日已過，確認實際進度與交屋時間'] };
const DATE = { price: p => hasPrice(p) && p.price_last_verified, sales_status: statusDate, foreign_quota: p => p.foreign_quota_status !== 'ask_developer' && p.foreign_quota_checked_at, specs: p => p.last_verified_at };

for (const p of listed(DB)) {
  const add = (priority, item, who, due, action) => out.push({ priority, property_id: p.property_id, project: p.project_name_en, item, who, due, action });
  const old = staleFields(p, DB, now);
  for (const [k, [item, who, action]] of Object.entries(ASK)) {
    const from = DATE[k]?.(p), due = from ? plus(from, AFTER[k] + 1) : '';
    if (old.includes(k)) add(1, item, who, due || p.completion_date, action);
    else if (due && daysSince(due, now) >= -SOON) add(2, item, who, due, action);
  }
  /* a completion date in the next 90 days, for a project still sold off-plan */
  const [, y, q, m] = (p.completion_date || '').match(/^(\d{4})(?:-Q([1-4])|-(\d\d))?$/) || [], end = y && new Date(Date.UTC(+y, q ? q * 3 : m ? +m : 12, 0)).toISOString().slice(0, 10);
  if (p.sales_status !== 'completed_available' && end && daysSince(end, now) <= 0 && daysSince(end, now) >= -90) add(2, '完工日期', 'developer', end, '即將完工，確認是否如期、能否改為現房');
  if (p.sales_access_next_review_at && daysSince(p.sales_access_next_review_at, now) >= -SOON) add(daysSince(p.sales_access_next_review_at, now) >= 0 ? 1 : 2, '合作銷售資格', 'owner', p.sales_access_next_review_at, '由小靖確認合作管道是否仍有效');
  if (!hasPrice(p)) add(3, '起價', 'developer', '', '沒有起價');
  if (!p.price_range?.max) add(3, '最高價格', 'developer', '', '索取各房型價目表，預算搜尋目前用面積推估');
  if (!p.unit_types?.length || p.unit_sizes?.min == null) add(3, '房型與面積', 'developer', '', '補房型與面積範圍，房型搜尋才會準');
  if (!p.completion_date && p.sales_status !== 'completed_available') add(3, '完工日期', 'developer', '', '還沒完工，但沒有完工日期');
  if (p.foreign_quota_status === 'ask_developer') add(4, '外國人配額', 'developer', '', '有客戶詢問時再確認當天的剩餘配額');
}
out.sort((a, b) => a.priority - b.priority || (a.due || '9').localeCompare(b.due || '9') || a.property_id.localeCompare(b.property_id));
const csv = opt('--csv'), COL = ['priority', 'property_id', 'project', 'item', 'who', 'due', 'action'];
if (csv) fs.writeFileSync(csv, '\ufeff' + [COL, ...out.map(r => COL.map(c => r[c]))].map(r => r.map(v => /[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v).join(',')).join('\r\n') + '\r\n');
for (const r of out.filter(r => r.priority < 3 || process.argv.includes('--all'))) console.log(`${r.priority}  ${r.due || '-'.padEnd(10)}  ${r.property_id}: ${r.item} (${r.who}) ${r.action}`);
const n = k => out.filter(r => r.priority === k).length;
console.log(`${day || 'today'}: ${n(1)} out of date, ${n(2)} due within ${SOON} days or completing soon, ${n(3)} gaps in the data, ${n(4)} to ask when a buyer asks`);
