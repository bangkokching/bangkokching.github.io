// HTML for the new-project database (data/properties.json) shown on the area guides and the search centre,
// with the English for every Chinese text it writes. Each builder collects that English with dict() and saves it
// with saveDict() as js/i18n/src/generated/<name>.json; scripts/i18n-build.mjs adds those files to en-core.js, so
// the language switch and scripts/build-en.mjs translate these cards like any hand-written text.
// Every text sits alone in its own element (no Chinese mixed with child elements) so its dictionary key is the text.
// What a card may say: the starting price with where it comes from, or 價格待確認 (never an estimate), the sales status,
// the days the price and the status were checked (需要更新 once either is too old, see staleFields) and the sales channel.
import fs from 'fs';
import path from 'path';
import { LABELS, priceText, sizeText, stationText, completionText, priceBasisText, staleFields, statusDate, hasPrice } from './property-db.mjs';
import { AREA_LISTINGS } from './area-listings.mjs';

const root = path.resolve(new URL('..', import.meta.url).pathname);
export const ORIGIN = 'https://bangkokching.com';
export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const CJK = /[\u3400-\u9fff]/;
const norm = s => String(s).replace(/\s+/g, ' ').trim();

/* zh → en pairs for one generated dictionary */
export function dict() {
  const m = new Map();
  const L = (zh, en) => { zh = norm(zh); if (CJK.test(zh) && en != null) m.set(zh, norm(en)); return zh; };
  return { m, L };
}
export function saveDict(name, { m }) {
  const f = path.join(root, 'js/i18n/src/generated', name + '.json');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const rows = [...m].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v));
  const s = '{\n' + rows.join(',\n') + '\n}\n';
  if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== s) fs.writeFileSync(f, s);
}

export const areaName = (slug, en) => AREA_LISTINGS[slug] ? (en ? AREA_LISTINGS[slug].en : AREA_LISTINGS[slug].name) : slug;
export const projectName = (p, en) => en ? p.project_name_en : (p.project_name_zh || p.project_name_en);

/* 1 房 → 1-bed; 套房 → Studio */
export function unitTypeEn(t) {
  if (t === '套房') return 'Studio';
  let m = t.match(/^(\d) 房( Plus)?$/);
  if (m) return m[1] + '-bed' + (m[2] || '');
  if ((m = t.match(/^(\d) 房複層$/))) return m[1] + '-bed duplex';
  return t;
}
export const unitsText = (p, en) => [...(p.unit_types || []).map(t => en ? unitTypeEn(t) : t), sizeText(p, en)].filter(Boolean).join(en ? ' · ' : '・')
  + (p.unit_note ? (en ? ' (from property portals)' : '（房產平台資料）') : '');
export const statusText = (p, en) => LABELS.sales_status[p.sales_status][en ? 1 : 0];
/* 預計 2029 年 3 月完工 / 2026 年 6 月完工; empty when the date is not known */
export function completionLine(p, en) {
  const c = completionText(p, en);
  if (!c) return '';
  if (p.sales_status === 'completed_available') return en ? `Completed ${c}` : `${c}完工`;
  return en ? `Completion expected ${c}` : `預計 ${c}完工`;
}
export const accessText = (p, en) => LABELS.sales_access[p.sales_access][en ? 1 : 0];
/* when the price and the sales status were last checked, or which of them needs checking again */
const CHECKED = { price: ['價格', 'price'], sales_status: ['銷售狀態', 'sales status'], completion: ['完工時間', 'completion date'] };
export const cardStale = (p, d) => staleFields(p, d).filter(k => CHECKED[k]);
export function verifiedText(p, d, en) {
  const i = en ? 1 : 0, old = cardStale(p, d), sd = statusDate(p), pd = hasPrice(p) ? p.price_last_verified : null;
  if (old.length) {
    const last = old[0] === 'price' ? pd : sd, names = old.map(k => CHECKED[k][i]).join(en ? ', ' : '、');
    return en ? `Needs updating: ${names} (last checked ${last})` : `需要更新：${names}（上次確認 ${last}）`;
  }
  if (!pd) return en ? `Sales status checked ${sd}` : `銷售狀態確認：${sd}`;
  if (pd === sd) return en ? `Price and sales status checked ${pd}` : `價格與銷售狀態確認：${pd}`;
  return en ? `Price checked ${pd} · sales status ${sd}` : `價格確認：${pd}・銷售狀態確認：${sd}`;
}
/* the page a visitor lands on for this project: its own page, else its area guide */
export const pagePath = p => p.page || `/areas/${p.primary_area}.html`;
/* the project's official photo; a project with an older hand-written page falls back to that page's card photo,
   already shown on the site, with no credit line */
let cardImgs;
const pageCardImg = page => {
  if (!cardImgs) {
    cardImgs = {};
    const s = fs.readFileSync(path.join(root, 'projects/index.html'), 'utf8');
    for (const m of s.matchAll(/<a class="pc" href="([^"]+)"[^>]*>\s*<img src="([^"]+)"/g)) cardImgs[m[1]] = m[2];
  }
  return cardImgs[page] || null;
};
export const photo = p => (p.images || []).find(i => i.src)
  || (p.page && pageCardImg(p.page) && fs.existsSync(path.join(root, pageCardImg(p.page))) ? { src: pageCardImg(p.page) } : null);

export function lineMsg(p, from, en) {
  const url = ORIGIN + (en ? '/en' : '') + pagePath(p);
  return en
    ? `Hi Sean, I'd like to know more about ${p.project_name_en} (Property ID ${p.property_id}) and get the latest prices and floor plans. Page: ${url} (from: ${from[1]})`
    : `我想了解 ${projectName(p)}（建案編號 ${p.property_id}），想索取最新價格與格局資料。頁面：${url}（來自：${from[0]}）`;
}
export const lineHref = msg => 'https://line.me/R/oaMessage/@bkkhouse/?' + encodeURIComponent(msg);

export const DB_CSS = '.dbfind{margin:6px 0 18px;font-weight:700}.dbfind a{color:#8a6420}.dbl{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));margin:8px 0 12px}'
  + '.dbc{display:flex;flex-direction:column;background:var(--card);border:1px solid var(--bd);border-radius:16px;overflow:hidden;line-height:1.55}.dbc:hover{border-color:var(--gold)}'
  + '.dbc .dbi{display:block;position:relative}.dbc .dbi img,.dbc .dbi .noimg{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;background:var(--soft)}.dbc .dbi img.fit{object-fit:contain;background:#14213a}'
  + '.dbc .noimg{display:grid;place-items:center;padding:12px;text-align:center;color:var(--mute);font-family:"Noto Serif TC",serif;font-size:18px}'
  + '.dbc .dbcr{position:absolute;right:6px;bottom:6px;background:rgba(0,0,0,.55);color:#fff;font-size:11px;padding:1px 6px;border-radius:6px}'
  + '.dbc .dbb{display:flex;flex-direction:column;gap:2px;padding:10px 14px 14px;flex:1}.dbc .dbn{font-size:17px;color:inherit;text-decoration:none}.dbc a.dbn:hover{color:#8a6420}'
  + '.dbc .dbd{color:var(--mute);font-size:13.5px}.dbc .dbp{color:#8a5a00;font-weight:700;font-size:16px}.dbc .dbo{font-size:12.5px;color:var(--mute)}'
  + '.dbc .dbk{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 2px}.dbc .kind{display:inline-block;font-size:12px;font-weight:700;border-radius:999px;padding:0 8px;background:#f3e7cf;color:#7a5410}.dbc .kind.r{background:#e3efe6;color:#235a2f}.dbc .kind.s-presale{background:#e4eaf6;color:#26467f}.dbc .kind.s-completed_available{background:#e3efe6;color:#235a2f}.dbc .kind.s-selling{background:#fbe6da;color:#8a3d10}.dbc .kind.s-unknown,.dbc .kind.s-suspended,.dbc .kind.s-sold_out{background:#ececec;color:#4c4c4c}'
  + '.dbc ul{list-style:none;margin:2px 0 4px;padding:0;font-size:14px}.dbc li{margin:0}'
  + '.dbc .dbs{font-size:13px;color:#2e6b3a;font-weight:700}.dbc .dbv{font-size:12.5px;color:var(--mute)}.dbc .dbv.stale{color:#a33}'
  + '.dbc .dbx{display:flex;flex-wrap:wrap;gap:6px;margin-top:auto;padding-top:8px}.dbc .dbx a{flex:1;text-align:center;font-size:14px;font-weight:700;border-radius:999px;padding:6px 10px;text-decoration:none;white-space:nowrap}'
  + '.dbc .dbx .go{border:1px solid var(--gold);color:#8a6420}.dbc .dbx .ln{background:#06c755;color:#fff}';

/* card photos about twice as wide as they are high: shown whole instead of cropped to the 16:10 frame */
const WIDE = new Set(['klos-ratchada7', 'nue-rama9', 'xt10-ekkamai', 'valles-haus', 'noble-be33', 'noble-around-sukhumvit-33']);

/* one project card; from = [zh, en] name of the page it sits on, sent with the LINE message */
export function card(p, d, L, from, { cta = 'area_db', kind = '' } = {}) {
  const name = projectName(p), img = photo(p), page = pagePath(p);
  L(name, p.project_name_en);
  const pic = img
    ? `<img${WIDE.has(p.property_id) ? ' class="fit"' : ''} src="${esc(img.src)}" alt="${esc(L(`${name} 外觀`, `${p.project_name_en} exterior`))}" loading="lazy" width="640" height="400">${img.credit ? `<span class="dbcr">${esc(L(`圖片來源：${img.credit_zh || img.credit}`, `Image: ${img.credit}`))}</span>` : ''}`
    : `<span class="noimg">${esc(name)}</span>`;
  const facts = [stationText(p), L(unitsText(p), unitsText(p, true)), L(completionLine(p), completionLine(p, true))].filter(Boolean);
  const stale = cardStale(p, d).length > 0;
  const msg = L(lineMsg(p, from), lineMsg(p, from, true));
  L(priceText(p), priceText(p, true)); L(priceBasisText(p), priceBasisText(p, true)); L(statusText(p), statusText(p, true)); L(accessText(p), accessText(p, true)); L(verifiedText(p, d), verifiedText(p, d, true));
  L('看建案介紹', 'Project details'); L('看區域指南', 'Area guide'); L('LINE 詢問', 'Ask on LINE');
  const go = p.page ? `<a class="go" href="${page}">看建案介紹</a>` : '';
  return `<div class="dbc" data-pid="${esc(p.property_id)}" data-ptype="new_project" data-pname="${esc(p.project_name_en)}" data-parea="${esc(p.primary_area)}">`
    + (p.page ? `<a class="dbi" href="${page}">${pic}</a>` : `<span class="dbi">${pic}</span>`)
    + `<div class="dbb"><div class="dbk">${kind ? `<span class="kind">${esc(kind)}</span>` : ''}<span class="kind s-${p.sales_status}">${esc(statusText(p))}</span></div>`
    + (p.page ? `<a class="dbn" href="${page}"><b>${esc(name)}</b></a>` : `<b class="dbn">${esc(name)}</b>`)
    + `<span class="dbd">${esc(p.developer)}</span>`
    + `<span class="dbp">${esc(priceText(p))}</span>`
    + (hasPrice(p) ? `<small class="dbo">${esc(priceBasisText(p))}</small>` : '')
    + `<ul>${facts.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`
    + `<span class="dbs">${esc(accessText(p))}</span>`
    + `<small class="dbv${stale ? ' stale' : ''}">${esc(verifiedText(p, d))}</small>`
    + `<div class="dbx">${go}<a class="ln" href="${lineHref(msg)}" target="_blank" rel="noopener" data-inq="line" data-cta="${cta}">LINE 詢問</a></div>`
    + `</div></div>`;
}
