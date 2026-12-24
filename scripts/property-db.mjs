// The new-project database (data/properties.json): loading, checking and the words shown for its fields.
// One record per project. property_id never changes; for a project with its own page it is also the page's
// slug (/projects/<property_id>.html), and the same id is what the inquiry buttons and GA4 events send.
// Who uses it: scripts/build-areas.mjs (each area page's project list), scripts/build-search.mjs (the search
// centre on /projects/ and the home page) and scripts/check-properties.mjs (run it after every edit).
// Rules the data follows:
//  - a price always says where it comes from (price_source_type, shown on the site by PRICE_BASIS below) and is never
//    an estimate; null shows as 價格待確認. Only developer_official may be called the developer's price.
//  - sales_status is unknown when unsure.
//  - sales_access says whether we can really arrange a purchase. A project being listed is not an agency claim: a new
//    record starts as inquiry_required, and direct_sales / confirmed_partner need sales_access_confirmed_at, the day S
//    confirmed that channel.
//    This file is public (anyone can open /data/properties.json), so it holds only that date, and optionally
//    sales_access_next_review_at. What the confirmation rests on (contract, contact, message) stays in a private table
//    outside the repository, checked by scripts/check-partner-evidence.mjs; PRIVATE_FIELDS below are refused here.
//  - foreign_quota_status is what the developer's sales office said on foreign_quota_checked_at; the 49% legal limit
//    says nothing about what is left.
//  - each kind of data goes out of date at its own pace (staleFields below; the days are in stale_after in the file).
import fs from 'fs';
import path from 'path';

const root = path.resolve(new URL('..', import.meta.url).pathname);

export const AREA_IDS = ['rama9', 'rama4', 'thonglor-ekkamai', 'onnut-udomsuk', 'charoen-nakhon', 'asoke-phromphong',
  /* guides without a new project yet (scripts/station-areas.mjs) */ 'silom-sathorn', 'ploenchit-chidlom', 'ari-saphankhwai', 'phayathai-ratchathewi', 'ladprao-chatuchak'];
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
/* what a confirmed sales channel rests on, in the private table only */
export const EVIDENCE_TYPES = ['developer_confirmation', 'partner_sales_channel', 'written_agreement', 'internal_confirmation', 'public_information_only', 'pending_manual_confirmation'];
export const PRIVATE_FIELDS = ['sales_access_evidence_type', 'sales_access_evidence_url', 'sales_access_evidence_note', 'sales_access_verified_by'];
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
/* what a starting price is, Chinese and English; the only words the site uses for a price's source */
export const PRICE_BASIS = {
  developer: ['建商官網公開起價', "Developer's published starting price"],
  channel: ['小靖團隊向銷售管道確認', "Confirmed by Sean's team with the sales channel"],
  market: ['小靖團隊參考公開市場價格確認', "Confirmed by Sean's team against public market prices"],
  partner: ['合作銷售管道提供', 'Provided by a partner sales channel'],
  none: ['價格待確認', 'Price to be confirmed'],
};
export const hasPrice = p => !!(p.starting_price || p.price_per_sqm);
/* company_verified covers two cases, told apart by price_source: asked the sales channel, or compared public listings */
export const priceBasis = p => !hasPrice(p) ? 'none' : p.price_source_type === 'developer_official' ? 'developer'
  : p.price_source_type === 'partner' ? 'partner' : /銷售管道/.test(p.price_source) ? 'channel' : 'market';
export const priceBasisText = (p, en) => PRICE_BASIS[priceBasis(p)][en ? 1 : 0];

export function loadProperties() {
  const d = JSON.parse(fs.readFileSync(path.join(root, 'data/properties.json'), 'utf8'));
  return d;
}
/* projects shown on the site (listed: true), in file order */
export const listed = d => d.properties.filter(p => p.listed !== false);

export const daysSince = (date, now = new Date()) => date ? Math.floor((now - new Date(date + 'T00:00:00+07:00')) / 864e5) : Infinity;
/* days before each kind of data needs checking again: prices and sales status change with every promotion, the
   specifications hardly ever. Completion dates have no clock of their own: they need a new check once the date has
   passed while the project is still marked off-plan. Foreign quota is only as good as the day we asked. */
export const STALE_AFTER = { price: 30, sales_status: 30, foreign_quota: 14, specs: 180 };
/* the day the sales status was checked. It has its own date, required by checkProperties, so that checking the specifications
   (last_verified_at) never makes the sales status look freshly checked too */
export const statusDate = p => p.sales_status_verified_at;
/* last day of the month, quarter or year a completion_date names */
const completionEnd = c => { const [, y, q, m] = c.match(/^(\d{4})(?:-Q([1-4])|-(\d\d))?$/) || []; return y ? new Date(Date.UTC(+y, q ? q * 3 : m ? +m : 12, 0)).toISOString().slice(0, 10) : null; };
/* which kinds of data are out of date for a project: any of price, sales_status, foreign_quota, specs, completion */
export function staleFields(p, d, now) {
  const after = { ...STALE_AFTER, ...(d.stale_after || {}) }, old = (date, k) => daysSince(date, now) > after[k], out = [];
  if (hasPrice(p) && old(p.price_last_verified, 'price')) out.push('price');
  if (old(statusDate(p), 'sales_status')) out.push('sales_status');
  if (p.foreign_quota_status !== 'ask_developer' && old(p.foreign_quota_checked_at, 'foreign_quota')) out.push('foreign_quota');
  if (old(p.last_verified_at, 'specs')) out.push('specs');
  if (p.sales_status === 'presale' && p.completion_date && daysSince(completionEnd(p.completion_date), now) > 0) out.push('completion');
  return out;
}
export const priceStale = (p, d, now) => staleFields(p, d, now).includes('price');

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
/* the top of a project's price range, for matching a budget only. known = a price on file (price_range.max). Without one, the starting price per
   square metre times the largest unit gives a rough top: good enough to decide whether to show the project, never shown as a price */
export function priceTop(p) {
  if (!p.starting_price) return { top: null, known: false };
  if (p.price_range?.max) return { top: Math.max(p.price_range.max, p.starting_price), known: true };
  const u = p.unit_sizes;
  return { top: u?.min && u?.max ? Math.round(p.starting_price / u.min * u.max) : p.starting_price, known: false };
}
/* the price in lists and tables: an old price says so, wherever it stands without its source line */
export const priceLabel = (p, d, en, now) => priceText(p, en) + (priceStale(p, d, now) ? (en ? ' (needs updating)' : '（需要更新）') : '');
/* one line on where the starting price comes from; English in js/i18n/src/patterns.js */
export function priceSourceText(p, d) {
  if (!hasPrice(p)) return '';
  const day = p.price_last_verified;
  const own = p.developer_price ? `；${p.developer.split(' × ')[0]} 官網目前寫 ${(p.developer_price.amount / 1e4).toLocaleString('zh-TW', { maximumFractionDigits: 1 })} 萬泰銖起（${p.developer_price.checked} 查看）` : '';
  const old = d && priceStale(p, d) ? `價格需要更新，上次確認 ${day}。` : '', src = `起價來源：${priceBasisText(p)}`;
  return old + ({
    developer: `${src}（${day} 查看）`,
    partner: `${src}（新聯捷國際地產建案頁，${day} 查看），不是建商公告價`,
    channel: `${src}（${day}）${own}`,
    market: `${src}（${day}），不是建商公告價${own}`,
  })[priceBasis(p)];
}
export const priceSourceHtml = (p, d) => { const t = priceSourceText(p, d); return t ? `<!--psrc--><p style="margin:0 0 10px;font-size:14px">${t}</p><!--/psrc-->` : ''; };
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
  if ((m = c.match(/^(\d{4})-Q([1-4])$/))) return en ? `Q${m[2]} ${m[1]}` : `${m[1]} 年第${'一二三四'[m[2] - 1]}季`;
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
    for (const k of ['project_name_en', 'project_name_zh', 'developer', 'primary_area', 'source_url', 'last_verified_at', 'sales_status_verified_at']) if (!p[k]) errs.push(`${at}: ${k} is missing`);
    if (p.primary_area && !AREA_IDS.includes(p.primary_area)) errs.push(`${at}: primary_area ${p.primary_area} is not one of ${AREA_IDS.join(', ')}`);
    for (const a of p.nearby_areas || []) if (!AREA_IDS.includes(a) || a === p.primary_area) errs.push(`${at}: nearby area ${a} is not valid`);
    for (const [k, vals] of Object.entries(ENUMS)) if (!vals.includes(p[k])) errs.push(`${at}: ${k} "${p[k]}" is not one of ${vals.join(', ')}`);
    if (hasPrice(p) && !p.price_source) errs.push(`${at}: a price needs price_source`);
    if (hasPrice(p) && !p.price_last_verified) errs.push(`${at}: a price needs price_last_verified`);
    if (p.starting_price != null && !(Number.isInteger(p.starting_price) && p.starting_price > 1e5)) errs.push(`${at}: starting_price must be whole baht`);
    if (p.currency !== 'THB') errs.push(`${at}: currency must be THB`);
    if (p.completion_date && !/^\d{4}(-(0[1-9]|1[0-2])|-Q[1-4])?$/.test(p.completion_date)) errs.push(`${at}: completion_date must be YYYY, YYYY-MM or YYYY-Qn`);
    /* a developer price has to point at the developer's own page, and the other kinds must not */
    if (hasPrice(p) && p.price_source_type === 'developer_official' && !/^https:\/\//.test(p.price_source || '')) errs.push(`${at}: a developer_official price needs the developer's page as price_source`);
    if (hasPrice(p) && p.price_source_type === 'company_verified' && !/銷售管道|公開市場價格/.test(p.price_source || '')) errs.push(`${at}: price_source must say 銷售管道 or 公開市場價格`);
    if (SELLABLE.has(p.sales_access) && !p.sales_access_confirmed_at) errs.push(`${at}: sales_access ${p.sales_access} needs sales_access_confirmed_at (use inquiry_required until the channel is confirmed)`);
    for (const k of PRIVATE_FIELDS) if (k in p) errs.push(`${at}: ${k} does not belong in this public file, keep it in the private evidence table`);
    if (p.sales_access_next_review_at && !/^\d{4}-\d\d-\d\d$/.test(p.sales_access_next_review_at)) errs.push(`${at}: sales_access_next_review_at must be YYYY-MM-DD`);
    if (p.foreign_quota_status !== 'ask_developer' && !p.foreign_quota_checked_at) errs.push(`${at}: foreign_quota_status ${p.foreign_quota_status} needs foreign_quota_checked_at, the day we asked`);
    for (const k of ['last_verified_at', 'price_last_verified', 'sales_status_verified_at', 'sales_access_confirmed_at', 'foreign_quota_checked_at']) {
      if (p[k] && !/^\d{4}-\d\d-\d\d$/.test(p[k])) errs.push(`${at}: ${k} must be YYYY-MM-DD`);
      else if (p[k] && daysSince(p[k], now) < 0) errs.push(`${at}: ${k} ${p[k]} is in the future`);
    }
    if (p.page && !fs.existsSync(path.join(root, p.page.replace(/^\//, '')))) errs.push(`${at}: page ${p.page} does not exist`);
    if (p.page && p.page !== `/projects/${p.property_id}.html`) errs.push(`${at}: page must be /projects/${p.property_id}.html`);
    if (p.sales_status === 'sold_out' && p.listed !== false) warns.push(`${at}: sold out but still listed`);
    const old = staleFields(p, d, now);
    if (old.length) warns.push(`${at}: needs updating: ${old.join(', ')} (the site shows 需要更新)`);
    if (!hasPrice(p)) warns.push(`${at}: no public price (shows 價格待確認)`);
  }
  return { errs, warns };
}
