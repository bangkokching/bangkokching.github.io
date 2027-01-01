// Builds the English site under /en/ from the Chinese pages, so search engines get real English pages at their own URLs.
// Each page is translated with the same dictionaries and code the language switch uses in the browser (js/i18n.js,
// js/i18n/en-*.js), so a fix in js/i18n/src/*.json shows up here on the next build. Also adds hreflang links to both versions.
// Listing pages (listings/) are written in both languages by scripts/build-listings.mjs and are skipped here.
// Needs jsdom: npm install --no-save jsdom. Run: node scripts/build-en.mjs (after node scripts/i18n-build.mjs)
import fs from 'fs';
import path from 'path';
import { JSDOM } from 'jsdom';
import { usdArticle } from './usd.mjs';

const ORIGIN = 'https://bangkokching.com';
const root = path.resolve(new URL('..', import.meta.url).pathname);
const SKIP_DIRS = /^(\.|node_modules$|en$|listings$|js$|img$|data$|audio$|scripts$|build$)/;
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? (SKIP_DIRS.test(e.name) ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);

const urlPath = rel => '/' + rel.replace(/(^|\/)index\.html$/, '$1');
const i18nSrc = fs.readFileSync(path.join(root, 'js/i18n.js'), 'utf8');
const dictFor = p => {
  p = p.replace(/\/index\.html$/, '/');
  if (p === '/') return 'home';
  if (p === '/faq.html') return 'faq';
  if (p === '/blog/') return 'blog-index';
  if (p === '/projects/') return 'projects-index';
  if (p === '/ebook/') return 'ebook-index';
  if (p === '/areas/') return 'areas-index';
  const m = p.match(/^\/(blog|projects|ebook|areas|services)\/([\w-]+)\.html$/);
  return m ? m[1] + '-' + m[2] : '';
};

/* WhatsApp, on the English pages only: many buyers outside Asia do not have LINE. Every button that hands out an e-book on LINE gets one beside it
   that asks for the same book, and the e-book pages get one to ask Sean a question. The number is in data/contact.json; without it nothing is added */
const WHATSAPP = JSON.parse(fs.readFileSync(path.join(root, 'data/contact.json'), 'utf8')).whatsapp.replace(/\D/g, '');
const BOOKS = { 123: ['bangkok-property-guide-2027', 'Bangkok Property Field Guide 2027'], 666: ['thailand-property-tax-legal-guide', 'Thailand Property Tax and Legal Compliance Handbook'], 588: ['bangkok-transit-rental-map-2027', 'Bangkok Rail-Line Pitfalls Map 2027'] };
const WA_CSS = '.b-wa{background:#0f7a6e;color:#fff}.wa-pair{display:flex;gap:10px;flex-wrap:wrap}@media(max-width:640px){.magnet .gift{grid-template-columns:1fr}.gift .wa-pair .btn{flex:1}}';
function whatsapp(D, zhPath) {
  if (!WHATSAPP) return;
  const button = (label, text, cta) => { const a = D.createElement('a'); a.className = 'btn b-wa'; a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`; a.target = '_blank'; a.rel = 'noopener'; if (cta) a.dataset.cta = cta; a.textContent = label; return a; };
  let n = 0;
  const book = Object.values(BOOKS).find(([slug]) => zhPath === `/ebook/${slug}.html`);
  if (book) {
    const ask = cta => button('Ask Sean on WhatsApp', `Hi Sean, I have been reading your ${book[1]} and have a question about buying in Bangkok.`, cta);
    const top = D.querySelector('.ebget button'), end = D.querySelector('.endbox .row');
    if (!top || !end) throw new Error(`${zhPath}: no place for the WhatsApp buttons`);
    top.after(ask('ebook_top')); end.append(ask('ebook_end')); n = 2;
  } else for (const a of [...D.querySelectorAll('a.btn[href*="oaMessage/@bkkhouse/?"]')]) {
    const b = BOOKS[a.getAttribute('href').split('?')[1]]; if (!b || a.closest('.mbar')) continue; // the bar at the bottom of a phone has room for two buttons
    const wa = button(a.closest('.gift') ? 'WhatsApp' : 'Get it on WhatsApp', `Hi Sean, I would like the free e-book: ${b[1]}.`, (a.dataset.cta || '').replace(/_line$/, '_whatsapp'));
    if (a.closest('.after-video') || a.parentNode.matches('.row')) a.after(wa);
    else { const pair = D.createElement('div'); pair.className = 'wa-pair'; a.replaceWith(pair); pair.append(a, wa); }
    n++;
  }
  if (n) { const st = D.createElement('style'); st.id = 'en-whatsapp'; st.textContent = WA_CSS; D.head.appendChild(st); }
}

/* <link rel=alternate hreflang> for both language versions, replacing any old ones */
export function hreflang(html, zhURL, enURL) {
  html = html.replace(/<link rel="alternate" hreflang="[^"]*" href="[^"]*">/g, '');
  const tags = `<link rel="alternate" hreflang="zh-Hant" href="${zhURL}"><link rel="alternate" hreflang="en" href="${enURL}"><link rel="alternate" hreflang="x-default" href="${zhURL}">`;
  return html.replace(/(<link rel="canonical" href="[^"]*">)/, '$1' + tags);
}

/* every Chinese page names the site the same way, so Google shows "曼谷小靖" as the site name instead of guessing one */
export const SITE_NAME = '曼谷小靖', SITE_NAME_EN = 'Bangkok Ching';
export function siteName(html) {
  const tag = `<meta property="og:site_name" content="${SITE_NAME}">`;
  if (/<meta property="og:site_name"[^>]*>/.test(html)) return html.replace(/<meta property="og:site_name"[^>]*>/, tag);
  if (/<meta property="og:title"[^>]*>/.test(html)) return html.replace(/(<meta property="og:title"[^>]*>)/, '$1' + tag);
  return html.replace(/(<title>[^<]*<\/title>)/, '$1' + tag);
}

/* phone layout fixes for the English pages only (the Chinese pages are unchanged) */
const EN_MOBILE_CSS = '@media(max-width:640px){'
  + '.btn:not(nav .btn,.mbar .btn){white-space:normal;text-align:center;line-height:1.3;padding:10px 18px;font-size:15.5px;max-width:100%}'
  + '.endbox b,.cta b{font-size:19px;line-height:1.35}'
  + '.endbox,.cta,.endbox>*,.cta>*{min-width:0;overflow-wrap:break-word}}'
  + '@media(max-width:820px){html .mbar .btn{font-size:14px;padding:0 8px;white-space:normal;text-align:center;line-height:1.2}}';

const isPage = u => !/^\/(img|js|data|audio|scripts)\//.test(u.pathname) && /(\/|\.html)$/.test(u.pathname);

/* the English version of one Chinese page: html is the page (Chinese, or a page whose own text is already English but
   whose shared parts such as the menu and footer are Chinese), zhPath its URL path */
export function translatePage(withAlt, zhPath) {
  const zhURL = ORIGIN + zhPath, enURL = ORIGIN + '/en' + zhPath;
  const dom = new JSDOM(withAlt, { url: enURL, runScripts: 'outside-only', pretendToBeVisual: false });
  const W = dom.window, D = W.document;
  W.I18N_BUILD = true;
  W.eval(i18nSrc);
  const I = W.I18N;
  const page = dictFor(zhPath);
  for (const f of ['core', page].filter(Boolean)) {
    const p = path.join(root, 'js/i18n/en-' + f + '.js');
    if (fs.existsSync(p)) W.eval(fs.readFileSync(p, 'utf8'));
  }
  I.missing.clear();
  I.head();
  I.walk(D.body);
  const missing = I.missing.size;
  // I18N_MISSING=1 node scripts/build-en.mjs lists the texts that have no English yet
  if (process.env.I18N_MISSING && missing) console.log([...I.missing].map(k => '  ' + zhPath + ' | ' + k).join('\n'));

  // remove what the runtime adds by itself (it adds working switchers on load)
  D.querySelectorAll('.langsw, .langsw-foot').forEach(e => e.remove());
  D.documentElement.classList.remove('i18n-wait');
  if (!D.documentElement.className) D.documentElement.removeAttribute('class');
  D.documentElement.removeAttribute('style');
  D.documentElement.lang = 'en';

  // English labels run much longer than the Chinese ones, so on phones let buttons wrap and use slightly smaller type
  const fit = D.createElement('style');
  fit.id = 'en-mobile-fit';
  fit.textContent = EN_MOBILE_CSS;
  D.head.appendChild(fit);

  // URLs: files by absolute path, pages of this site by their /en/ twin
  const base = new W.URL(zhURL);
  for (const el of D.querySelectorAll('[href],[src],[srcset],[poster],[data-src]')) {
    for (const a of ['href', 'src', 'poster', 'data-src']) {
      const v = el.getAttribute(a);
      if (!v || /^(#|mailto:|tel:|javascript:|data:|https?:\/\/(?!bangkokching\.github\.io))/i.test(v) || v.includes('${')) continue;
      if (el.tagName === 'LINK' && /canonical|alternate/.test(el.rel)) continue;
      let u; try { u = new W.URL(v, base); } catch { continue; }
      if (u.origin !== ORIGIN) continue;
      const out = (a === 'href' && el.tagName === 'A' && isPage(u) && !u.pathname.startsWith('/en/'))
        ? '/en' + u.pathname + u.search + u.hash : u.pathname + u.search + u.hash;
      el.setAttribute(a, out);
    }
    const ss = el.getAttribute('srcset');
    if (ss) el.setAttribute('srcset', ss.split(',').map(s => { const [u, d] = s.trim().split(/\s+/); try { return new W.URL(u, base).pathname + (d ? ' ' + d : ''); } catch { return s; } }).join(', '));
  }

  // head: canonical, og, locale
  const set = (sel, attr, val) => { const e = D.querySelector(sel); if (e) e.setAttribute(attr, val); };
  set('link[rel=canonical]', 'href', enURL);
  /* only the Chinese e-books stay out of search engines (owner's choice, 2027-01-01) */
  D.querySelector('meta[name="robots"][content="noindex"]')?.remove();
  set('meta[property="og:url"]', 'content', enURL);
  set('meta[property="og:locale"]', 'content', 'en_US');
  set('meta[property="og:site_name"]', 'content', SITE_NAME_EN);

  // structured data: English text where the dictionary has it, English page URLs
  for (const s of D.querySelectorAll('script[type="application/ld+json"]')) {
    let j; try { j = JSON.parse(s.textContent); } catch { continue; }
    const fix = (o, k) => {
      if (Array.isArray(o)) return o.map(x => fix(x, k));
      if (o && typeof o === 'object') { for (const key in o) o[key] = fix(o[key], key); return o; }
      if (typeof o !== 'string') return o;
      if (k === 'inLanguage') return 'en';
      if ((k === 'url' || k === 'item' || k === '@id') && o.startsWith(ORIGIN + '/') && !o.includes('#')) {
        const u = new W.URL(o); if (isPage(u) && !u.pathname.startsWith('/en/')) return ORIGIN + '/en' + u.pathname;
        return o;
      }
      if (/[㐀-鿿]/.test(o)) { const t = I.t(o.replace(/\s+/g, ' ').trim()); if (t != null) return t; }
      return o;
    };
    fix(j);
    /* the site's name in English, with the Chinese name kept as another name of the same site */
    for (const n of [].concat(j['@graph'] || j)) if (n && n['@type'] === 'WebSite') { n.name = SITE_NAME_EN; n.alternateName = [SITE_NAME, 'Sean · Bangkok Ching']; }
    s.textContent = JSON.stringify(j);
  }

  usdArticle(D, zhPath);
  whatsapp(D, zhPath);

  /* an e-book cover with Chinese on it has an English one next to it: <name>-cover-en.jpg (the photo-only cover has none) */
  const html = ('<!DOCTYPE html>' + D.documentElement.outerHTML).replace(/\/img\/ebook\/([\w-]+-cover)\.jpg/g, (m, n) => fs.existsSync(path.join(root, `img/ebook/${n}-en.jpg`)) ? `/img/ebook/${n}-en.jpg` : m);
  W.close();
  return { html, missing };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
let total = 0, missingAll = 0;
for (const file of walk(root)) {
  const rel = path.relative(root, file).split(path.sep).join('/');
  if (rel === '404.html') continue; // one page for both languages: js/i18n.js translates it when the address starts with /en/
  const zhPath = urlPath(rel), zhURL = ORIGIN + zhPath, enURL = ORIGIN + '/en' + zhPath;

  // hreflang on the Chinese page itself
  const zhHtml = fs.readFileSync(file, 'utf8'), withAlt = siteName(hreflang(zhHtml, zhURL, enURL));
  if (withAlt !== zhHtml) fs.writeFileSync(file, withAlt);

  const { html, missing } = translatePage(withAlt, zhPath);
  missingAll += missing;
  const out = path.join(root, 'en', rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  if (!fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== html) fs.writeFileSync(out, html);
  total++;
  if (missing) console.log(`${rel}: ${missing} text(s) without English`);
}
console.log(`built ${total} English pages under /en/ (${missingAll} texts without English in all)`);
}
