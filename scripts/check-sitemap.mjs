// Checks sitemap.xml and llms.txt: well-formed, complete, no page twice, sensible dates, no dead links,
// and one address per page (canonical and og:url match the sitemap, no ?listing= links). Changes nothing.
// (scripts/check-consistency.mjs compares the prices, dates and statuses in llms.txt with the database.)
// Run after the builders: node scripts/check-sitemap.mjs (needs jsdom)
import fs from 'fs';
import path from 'path';
import { JSDOM } from 'jsdom';
import { loadProperties, listed } from './property-db.mjs';

const root = path.resolve(new URL('..', import.meta.url).pathname), O = 'https://bangkokching.com', errors = [];
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const file = url => { let p = decodeURIComponent(new URL(url).pathname).slice(1); if (p === '' || p.endsWith('/')) p += 'index.html'; return p; };

let urls = [];
try {
  const doc = new JSDOM(read('sitemap.xml'), { contentType: 'text/xml' }).window.document;
  /* a page can be built just after midnight UTC on another machine: allow a day */
  const latest = new Date(Date.now() + 864e5).toISOString().slice(0, 10), seen = new Set();
  for (const u of doc.querySelectorAll('url')) {
    const loc = u.querySelector('loc')?.textContent || '', mod = u.querySelector('lastmod')?.textContent || '';
    urls.push(loc);
    if (!loc.startsWith(O + '/')) { errors.push(`sitemap.xml: address outside the site: ${loc}`); continue; }
    if (seen.has(loc)) errors.push(`sitemap.xml: ${loc} is there twice`); seen.add(loc);
    if (!fs.existsSync(path.join(root, file(loc)))) errors.push(`sitemap.xml: no page for ${loc}`);
    if (!/^\d{4}-\d\d-\d\d$/.test(mod) || mod > latest) errors.push(`sitemap.xml: ${loc} has the date "${mod}"`);
    const alt = [...u.children].filter(e => e.localName === 'link').map(e => e.getAttribute('hreflang')).sort().join();
    if (alt !== 'en,x-default,zh-Hant') errors.push(`sitemap.xml: ${loc} lists the languages ${alt || 'none'}`);
  }
  if (!urls.length) errors.push('sitemap.xml: no addresses');
  /* one address per page: no parameters in the sitemap, and each page names the address the sitemap gives as its own */
  for (const loc of urls) {
    if (/[?#]/.test(loc)) { errors.push(`sitemap.xml: ${loc} has a parameter`); continue; }
    if (!loc.startsWith(O + '/') || !fs.existsSync(path.join(root, file(loc)))) continue;
    const h = read(file(loc)), at = re => (h.match(re) || [])[1];
    const canonical = at(/<link rel="canonical" href="([^"]*)"/), og = at(/<meta property="og:url" content="([^"]*)"/);
    if (canonical !== loc) errors.push(`${file(loc)}: canonical is ${canonical || 'missing'}, the sitemap has ${loc}`);
    if (og && og !== loc) errors.push(`${file(loc)}: og:url is ${og}, the sitemap has ${loc}`);
    if (/<meta name="robots" content="[^"]*noindex/.test(h)) errors.push(`${file(loc)}: noindex, but in the sitemap`);
    /* /?listing=<code> is an old address of a listing: link to its own page, or to /#listing-<code> for the tour. Listing pages are rebuilt hourly
       from the sheet, so one added while a pull request is open is only a warning */
    if (/href="[^"]*[?&](amp;)?listing=/.test(h)) /\/listings\//.test(loc) ? console.log(`warning  ${file(loc)}: links to ?listing=, rebuilt by the next hourly run`) : errors.push(`${file(loc)}: links to ?listing=`);
  }
} catch (e) { errors.push('sitemap.xml does not parse: ' + e.message.split('\n')[0]); }

const llms = read('llms.txt');
for (const h of ['建案介紹', '區域指南', '專欄文章']) if (!llms.includes(`\n## ${h}\n`)) errors.push(`llms.txt: section ${h} is missing`);
const links = [...llms.matchAll(/https:\/\/bangkokching\.com[^\s)）、，。；]*/g)].map(m => m[0]);
for (const l of new Set(links)) if (!fs.existsSync(path.join(root, file(l)))) errors.push(`llms.txt: dead link ${l}`);
const n = llms.split('## 建案介紹')[1]?.split('\n## ')[0].match(/^- \[/gm)?.length || 0, want = listed(loadProperties()).length;
if (n !== want) errors.push(`llms.txt: ${n} projects, the database lists ${want}`);
if (/undefined|\bNaN\b|\[object/.test(llms)) errors.push('llms.txt: a value is missing (undefined or NaN)');

errors.forEach(e => console.log('ERROR    ' + e));
console.log(`sitemap.xml ${urls.length} addresses, llms.txt ${n} projects and ${new Set(links).size} links: ${errors.length ? errors.length + ' problems' : 'no problems'}`);
process.exit(errors.length ? 1 : 0);
