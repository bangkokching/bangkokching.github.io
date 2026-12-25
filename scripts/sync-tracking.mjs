// Copies the shared GA4 scripts into every Chinese page and the English listing pages (build-listings.mjs writes both): scripts/ga4-setup.js (the head of every page), scripts/click-events.js (clicks, on every page), scripts/line-links.js (what a LINE link opens) and scripts/property-events.js
// (property events, on the home page, project pages and listing pages). The other English pages get them from build-en.mjs.
// Pages built from another page's head and footer inherit the copy; this pass keeps all of them the same.
// Run: node scripts/sync-tracking.mjs, then node scripts/build-en.mjs.
import fs from 'fs';
import path from 'path';
import { loadProperties } from './property-db.mjs';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const src = f => fs.readFileSync(path.join(root, 'scripts', f), 'utf8').replace(/^\/\/.*\n/gm, '').trim();
const CLICK = src('click-events.js'), PEV = src('property-events.js'), SETUP = src('ga4-setup.js'), LINE = src('line-links.js');
/* the set-up lines in the head, whatever version a page has */
const SETUP_RE = /gtag\('js', new Date\(\)\);[\s\S]*?gtag\('config', 'G-R05R8MS127'[^\n]*\);/;
/* from the click listener to the end of its script element or, on the home page, to the next comment block */
const CLICK_RE = /document\.addEventListener\('click',function\(e\)\{var a=e\.target\.closest&&e\.target\.closest\('a,button'\);[\s\S]*?\n\},true\);(?:\nfunction rentalEntry\([^\n]*)?(?:\nfunction where\(a,h,o\)\{[\s\S]*?\n return o\})?(?:\nfunction lineType\([^\n]*\n[^\n]*\n[^\n]*\})?/;
const PEV_RE = /\/\* property events for GA4[\s\S]*?\},true\)\}\)\(\);/;

/* what happens after a click on a LINE link, whatever version a page has */
const LINE_RE = /document\.addEventListener\('click',function\(e\)\{var a=e\.target\.closest&&e\.target\.closest\('a\[href\^="https:\/\/line\.me\/R\/"\]'\);[\s\S]*?\n\}(?:,true)?\);/;
/* the view a project page counts when it opens, with its area */
const PV_RE = /track\('project_view',\{project_id:'([\w-]+)',view_type:'project_page'[^}]*\}\)/;
const AREA = Object.fromEntries(loadProperties().properties.map(p => [p.property_id, p.primary_area]));

let n = 0, pages = 0;
const walk = d => { for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) {
  const rel = path.join(d, e.name);
  if (e.isDirectory()) { if (!/^(node_modules|en|img|data|js|scripts|\..*)$/.test(rel)) walk(rel); continue; }
  if (!e.name.endsWith('.html')) continue;
  const f = path.join(root, rel), s = fs.readFileSync(f, 'utf8');
  if (!CLICK_RE.test(s)) { if (/G-R05R8MS127/.test(s)) throw new Error(`${rel}: no click events script`); continue; }
  pages++;
  if (!SETUP_RE.test(s)) throw new Error(`${rel}: no GA4 set-up in the head`);
  if (!LINE_RE.test(s)) throw new Error(`${rel}: no LINE link script`);
  const t = s.replace(SETUP_RE, () => SETUP).replace(CLICK_RE, () => CLICK).replace(PEV_RE, () => PEV)
    .replace(LINE_RE, () => LINE)
    .replace(PV_RE, (m, id) => AREA[id] ? `track('project_view',{project_id:'${id}',view_type:'project_page',page_type:'project',area_id:'${AREA[id]}'})` : m);
  if (t !== s) { fs.writeFileSync(f, t); n++; }
} };
walk('');
if (fs.existsSync(path.join(root, 'en/listings'))) walk('en/listings');
console.log(`tracking: ${pages} pages checked, ${n} updated`);
