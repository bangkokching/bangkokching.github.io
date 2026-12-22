// The new-project database (data/properties.json): loading, checking and the words shown for its fields.
// One record per project. property_id never changes; for a project with its own page it is also the page's
// slug (/projects/<property_id>.html), and the same id is what the inquiry buttons and GA4 events send.
// Who uses it: scripts/build-areas.mjs (each area page's project list), scripts/build-search.mjs (the search
// centre on /projects/ and the home page) and scripts/check-properties.mjs (run it after every edit).
// Rules the data follows: a price is the developer's public starting price with its source, never an estimate
// (null shows as 待確認); sales_status unknown when unsure; sales_access says whether we can really arrange a
// purchase, and a project being listed here is not an agency claim.
import fs from 'fs';
import path from 'path';

const root = path.resolve(new URL('..', import.meta.url).pathname);

export const AREA_IDS = ['rama9', 'rama4', 'thonglor-ekkamai', 'onnut-udomsuk', 'charoen-nakhon', 'asoke-phromphong'];
export const ENUMS = {
  source_type: ['developer_official', 'real_estate_company', 'partner', 'company_research'],
  sales_access: ['direct_sales', 'confirmed_partner', 'inquiry_required', 'information_only'],
  sales_status: ['selling', 'presale', 'completed_available', 'sold_out', 'suspended', 'unknown'],
  property_type: ['condominium'],
  /* where starting_price comes from: the developer's website, a partner agency's page, or a price our team confirmed */
  price_source_type: ['developer_official', 'partner', 'company_verified'],
  /* ask_developer until the developer confirms how much foreign quota is left */
  foreign_quota_status: ['ask_developer', 'available', 'sold_out'],
};
/* shown on the site, Chinese and English */
export const LABELS = {
  sales_status: {
    selling: ['銷售中', 'On sale'], presale: ['預售', 'Off-plan'], completed_available: ['已完工・現房', 'Completed, units available'],
    sold_out: ['已售完', 'Sold out'], suspended: ['暫停銷售', 'Sales suspended'], unknown: ['銷售狀態待確認', 'Sales status to be confirmed'],
  },
  sales_access: {
    direct_sales: ['小靖可直接協助購買', 'We can arrange your purchase'],
    confirmed_partner: ['已確認合作銷售管道', 'Confirmed sales channel'],
    inquiry_required: ['銷售管道確認中・可諮詢', 'Sales channel being confirmed – ask us'],
    information_only: ['僅供市場資訊參考', 'Market information only'],
  },
  source_type: {
    developer_official: ['建商官網', 'Developer website'], real_estate_company: ['房地產公司公開資料', 'Published by a real estate company'],
    partner: ['合作夥伴', 'Partner'], company_research: ['小靖團隊整理', 'Our own research'],
  },
};
export const SELLABLE = new Set(['direct_sales', 'confirmed_partner']);

export function loadProperties() {
  const d = JSON.parse(fs.readFileSync(path.join(root, 'data/properties.json'), 'utf8'));
  return d;
}
/* projects shown on the site (listed: true), in file order */
export const listed = d => d.properties.filter(p => p.listed !== false);

export const daysSince = (date, now = new Date()) => date ? Math.floor((now - new Date(date + 'T00:00:00+07:00')) / 864e5) : Infinity;
export const isStale = (p, d, now) => daysSince(p.last_verified_at, now) > (d.stale_after_days || 60);

/* 389 萬泰銖起 / From THB 3.89M; null → 待確認 */
export function priceText(p, en) {
  const n = p.starting_price;
  if (n) {
    if (en) return 'From THB ' + (n >= 1e6 ? +(n / 1e6).toFixed(2) + 'M' : n.toLocaleString('en-US'));
    return (n / 1e4).toLocaleString('zh-TW', { maximumFractionDigits: 1 }) + ' 萬泰銖起';
  }
  if (p.price_per_sqm) return en ? `From THB ${p.price_per_sqm.toLocaleString('en-US')} per sq m` : `每平方米 ${(p.price_per_sqm / 1e4).toLocaleString('zh-TW')} 萬泰銖起`;
  return en ? 'Price to be confirmed' : '價格待確認';
}
/* one line on where the starting price comes from; English in js/i18n/src/patterns.js */
export function priceSourceText(p) {
  if (!p.starting_price && !p.price_per_sqm) return '';
  const day = p.price_last_verified;
  const own = p.developer_price ? `；${p.developer.split(' × ')[0]} 官網目前寫 ${(p.developer_price.amount / 1e4).toLocaleString('zh-TW', { maximumFractionDigits: 1 })} 萬泰銖起（${p.developer_price.checked} 查看）` : '';
  if (p.price_source_type === 'developer_official') return `起價來源：建商官網公告（${day} 查看）`;
  if (p.price_source_type === 'partner') return `起價來源：合作代理新聯捷國際地產公開的建案頁（${day} 查看）`;
  return (/銷售管道/.test(p.price_source) ? `起價來源：小靖團隊向銷售管道確認（${day}）` : `起價來源：小靖團隊參考公開市場價格後確認（${day}），不是建商公告價`) + own;
}
export const priceSourceHtml = p => { const t = priceSourceText(p); return t ? `<!--psrc--><p style="margin:0 0 10px;font-size:14px">${t}</p><!--/psrc-->` : ''; };
export function sizeText(p, en) {
  const s = p.unit_sizes;
  if (!s || s.min == null) return '';
  return s.max != null && s.max !== s.min ? `${s.min}–${s.max} ${en ? 'sq m' : '平方米'}` : `${s.min} ${en ? 'sq m' : '平方米'}`;
}
/* "BTS Phra Khanong 550 m" (station names stay in English in both languages) */
export function stationText(p) {
  const st = [p.nearest_bts, p.nearest_mrt].filter(Boolean)
    .sort((a, b) => (a.distance_m ?? 1e9) - (b.distance_m ?? 1e9))[0];
  if (!st) return '';
  return st.station + (st.distance_m != null ? (st.distance_m >= 1000 ? ` ${+(st.distance_m / 1000).toFixed(1)} km` : ` ${st.distance_m} m`) : '');
}
export const lines = p => [p.nearest_bts && 'BTS', p.nearest_mrt && 'MRT'].filter(Boolean);
export function completionText(p, en) {
  const c = p.completion_date;
  if (!c) return '';
  let m;
  if ((m = c.match(/^(\d{4})-Q([1-4])$/))) return en ? `Q${m[2]} ${m[1]}` : `${m[1]} 年第 ${'一二三四'[m[2] - 1]}季`;
  if ((m = c.match(/^(\d{4})-(\d\d)$/))) return en ? `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m[2] - 1]} ${m[1]}` : `${m[1]} 年 ${+m[2]} 月`;
  return en ? c : `${c} 年`;
}

/* the company's own resale units that belong to a project: by alias, then by the project's English name */
const norm = s => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export function projectOfListing(d, listingName) {
  const n = norm(listingName);
  for (const p of d.properties) {
    if ((p.listing_names || []).some(a => norm(a) === n)) return p;
    if (norm(p.project_name_en) === n) return p;
  }
  return null;
}

/* every problem in the file, as text; empty when the file is fine */
export function checkProperties(d, now = new Date()) {
  const errs = [], warns = [], ids = new Set(), names = new Map();
  if (!Array.isArray(d.properties)) return { errs: ['properties is not a list'], warns };
  for (const [i, p] of d.properties.entries()) {
    const at = p.property_id || `#${i}`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.property_id || '')) errs.push(`${at}: property_id must be lower-case words joined by -`);
    if (ids.has(p.property_id)) errs.push(`${at}: property_id used twice`);
    ids.add(p.property_id);
    const nk = norm(p.project_name_en);
    if (names.has(nk)) errs.push(`${at}: same project name as ${names.get(nk)} (merge the two records)`);
    names.set(nk, at);
    for (const k of ['project_name_en', 'project_name_zh', 'developer', 'primary_area', 'source_url', 'last_verified_at']) if (!p[k]) errs.push(`${at}: ${k} is missing`);
    if (p.primary_area && !AREA_IDS.includes(p.primary_area)) errs.push(`${at}: primary_area ${p.primary_area} is not one of ${AREA_IDS.join(', ')}`);
    for (const a of p.nearby_areas || []) if (!AREA_IDS.includes(a) || a === p.primary_area) errs.push(`${at}: nearby area ${a} is not valid`);
    for (const [k, vals] of Object.entries(ENUMS)) if (!vals.includes(p[k])) errs.push(`${at}: ${k} "${p[k]}" is not one of ${vals.join(', ')}`);
    if ((p.starting_price || p.price_per_sqm) && !p.price_source) errs.push(`${at}: a price needs price_source`);
    if ((p.starting_price || p.price_per_sqm) && !p.price_last_verified) errs.push(`${at}: a price needs price_last_verified`);
    if (p.starting_price != null && !(Number.isInteger(p.starting_price) && p.starting_price > 1e5)) errs.push(`${at}: starting_price must be whole baht`);
    if (p.currency !== 'THB') errs.push(`${at}: currency must be THB`);
    if (p.completion_date && !/^\d{4}(-(0[1-9]|1[0-2])|-Q[1-4])?$/.test(p.completion_date)) errs.push(`${at}: completion_date must be YYYY, YYYY-MM or YYYY-Qn`);
    for (const k of ['last_verified_at', 'price_last_verified']) if (p[k] && !/^\d{4}-\d\d-\d\d$/.test(p[k])) errs.push(`${at}: ${k} must be YYYY-MM-DD`);
    if (p.page && !fs.existsSync(path.join(root, p.page.replace(/^\//, '')))) errs.push(`${at}: page ${p.page} does not exist`);
    if (p.page && p.page !== `/projects/${p.property_id}.html`) errs.push(`${at}: page must be /projects/${p.property_id}.html`);
    if (p.sales_status === 'sold_out' && p.listed !== false) warns.push(`${at}: sold out but still listed`);
    if (isStale(p, d, now)) warns.push(`${at}: last verified ${p.last_verified_at}, older than ${d.stale_after_days || 60} days (shows 待更新)`);
    if (!p.starting_price && !p.price_per_sqm) warns.push(`${at}: no public price (shows 價格待確認)`);
  }
  return { errs, warns };
}
