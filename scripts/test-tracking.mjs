// Runs the tracking scripts of real pages in jsdom and looks at what they would send to GA4. Nothing leaves this computer: GA4 is only the page's own
// dataLayer here, and the CRM is a stand-in that answers what each case needs. So this is not a test of the real CRM or of the GA4 account.
//  - LINE buttons: one line_click each, a line_message_type from the plan, never the message; the link itself still opens with its message
//  - GA4's own outbound click measurement never gets to see a LINE message, also when its listener was there before the page's
//  - project and area pages: every LINE and form button in the page itself names its place, and on a project page the project
//  - rental units: one rental_listing_entry_click on the way in, one property_view, and LINE clicks with the unit's number
//  - the enquiry form and both e-book forms: sent, refused, pressed twice, answered twice, already in the CRM, no answer, reloaded, sent again
//  - where a visitor came from: UTM and first page reach the CRM from any later page, the CRM only; an old /?listing= link counts one visit, with its source
//  - ?bc_team=1 marks this browser only, on later pages too, until ?bc_team=0
// Run: node scripts/test-tracking.mjs (needs jsdom)
import fs from 'fs';
import path from 'path';
import { JSDOM, VirtualConsole } from 'jsdom';

const root = path.resolve(new URL('..', import.meta.url).pathname), O = 'https://bangkokching.com';
const PLAN = JSON.parse(fs.readFileSync(path.join(root, 'scripts/ga4-events.json'), 'utf8')), TYPES = PLAN.events.line_click.values.line_message_type;
let fails = 0, n = 0;
const ok = (name, good, got) => { n++; if (!good) { fails++; console.log(`ERROR    ${name}: ${JSON.stringify(got)}`); } else if (process.argv.includes('--list')) console.log('ok       ' + name); };
const wait = ms => new Promise(r => setTimeout(r, ms));

/* a page with its own scripts running; seen = the links GA4's outbound measurement would have sent, store and session = localStorage and sessionStorage of an earlier page,
   files = what the page can fetch */
function open(url, { store = {}, session = {}, referrer = '', files = {} } = {}) {
  const u = new URL(url, O), file = path.join(root, u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname), posts = [], seen = [], timers = [];
  const dom = new JSDOM(fs.readFileSync(file, 'utf8'), { url: u.href, ...(referrer && { referrer }), runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: new VirtualConsole().on('jsdomError', e => { if (e.type !== 'not-implemented' && !/Not implemented|parse CSS/i.test(e.message)) ok('script error on ' + url, false, e.message); }), beforeParse(w) {
    for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
    for (const [k, v] of Object.entries(session)) w.sessionStorage.setItem(k, v);
    w.document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (a && a.host !== w.location.host && !e.defaultPrevented) seen.push(a.href); });
    w.HTMLFormElement.prototype.submit = function () { posts.push(JSON.parse(this.querySelector('[name=payload]').value)); };
    w.HTMLDialogElement.prototype.showModal = function () { this.open = true; }; w.HTMLDialogElement.prototype.close = function () { this.open = false; };
    w.HTMLElement.prototype.scrollIntoView = w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {} });
    const real = w.setTimeout; w.setTimeout = (f, ms, ...a) => ms === 30000 ? (timers.push(f), 0) : real.call(w, f, ms, ...a);   /* the form's 30 seconds, run by hand */
    w.fetch = f => files[f] ? Promise.resolve({ ok: true, json: async () => files[f] }) : new Promise(() => {}); w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  } });
  const w = dom.window, ev = name => w.dataLayer.filter(a => a[0] === 'event' && (!name || a[1] === name)).map(a => ({ name: a[1], ...a[2] }));
  return { w, d: w.document, posts, seen, ev, count: k => ev(k).length, timeout: () => timers.pop()(),
    answer: (o, i = posts.length - 1) => w.dispatchEvent(new w.MessageEvent('message', { data: { source: 'bkk-crm', requestId: posts[i].requestId, ...o } })), close: () => w.close() };
}
const click = (p, a, o = {}) => a.dispatchEvent(new p.w.MouseEvent('click', { bubbles: true, cancelable: true, ...o }));

/* ---- LINE ---- */
const WANT = [['/', '#calc', 'calculator', p => { for (const [i, v] of [['c-price', '3,456,789'], ['c-size', '31'], ['c-rent', '17,654']]) p.d.getElementById(i).value = v; p.d.getElementById('cf').dispatchEvent(new p.w.Event('submit', { cancelable: true })); return p.d.getElementById('c-line'); }],
  ['/', 'project card', 'project_inquiry', p => p.d.querySelector('a[data-inq=line][data-ptype=new_project]')],
  ['/projects/aspire.html', 'project page', 'project_inquiry'], ['/areas/rama4.html', 'area page', 'general_inquiry', p => p.d.querySelector('.cta a[href*=oaMessage]')],
  ['/search/?area=rama4&budget=0-3000000', 'no results', 'search_result', p => p.d.getElementById('swish')],
  ['/listings/' + fs.readdirSync(path.join(root, 'listings/sale')).filter(f => f.endsWith('.html')).map(f => 'sale/' + f)[0], 'unit page', 'listing_inquiry'],
  ['/faq.html', 'add friend', 'add_friend', p => p.d.querySelector('a[href*="/ti/p/"]')], ['/faq.html', 'e-book code', 'keyword', p => p.d.querySelector('a[href$="?123"]')]];
/* WhatsApp, English pages only: one whatsapp_click without the message, and none on the Chinese page */
for (const url of ['/', '/ebook/', '/ebook/bangkok-property-guide-2027.html', '/blog/buy-thailand-property-5-things.html']) {
  const z = open(url); ok(`WhatsApp ${url}: not on the Chinese page`, !z.d.querySelector('a[href*="wa.me"]')); z.close();
  const p = open('/en' + url), a = p.d.querySelector('a[href*="wa.me"]'); if (!a) { ok(`WhatsApp /en${url}`, false, 'button not found'); p.close(); continue; }
  const before = p.ev().length; click(p, a); const e = p.ev().slice(before);
  ok(`WhatsApp /en${url}: one whatsapp_click, nothing of the message`, e.length === 1 && e[0].name === 'whatsapp_click' && !/wa\.me|Hi Sean/.test(JSON.stringify(e)), e); p.close();
}
for (const L of ['', '/en']) for (const [url, what, type, find] of WANT) {
  const p = open(L + url), a = (find || (p => p.d.querySelector('a[href*=oaMessage]')))(p), name = `LINE ${L}${url} ${what}`;
  if (!a) { ok(name, false, 'button not found'); p.close(); continue; }
  const href = a.href, text = decodeURIComponent(href.split('oaMessage/@bkkhouse/?')[1] || ''), before = p.ev().length;
  click(p, a); const e = p.ev('line_click'), all = JSON.stringify(p.ev().slice(before)), box = p.d.getElementById('lineqr');
  ok(`${name}: one line_click, ${type}`, e.length === 1 && e[0].line_message_type === type, e);
  ok(`${name}: nothing of the message`, !/oaMessage|"line_message"/.test(all) && !(text.length > 5 && all.includes(text.slice(0, 100))) && !/3,456,789|17,654/.test(all), all);
  ok(`${name}: GA4's outbound clicks get nothing`, !p.seen.length, p.seen);
  ok(`${name}: still opens LINE with its message`, a.href === href && box && box.open && box.querySelector('[data-m]').textContent === text && box.querySelector('[data-app]').href === 'line://' + href.split('/R/')[1], box && box.innerHTML.slice(0, 100));
  if (box) { click(p, box.querySelector('[data-app]')); ok(`${name}: LINE for computers, not counted again`, p.count('line_click') === 1 && !p.seen.some(h => /oaMessage/.test(h)), p.seen); }
  let opened = ''; p.w.open = u => { opened = u; }; click(p, a, { ctrlKey: true }); ok(`${name}: Ctrl and click`, opened === href && !p.seen.some(h => /oaMessage/.test(h)), [opened, p.seen]);
  p.close();
}
/* every LINE button of every page gets a type from the plan */
{ const src = fs.readFileSync(path.join(root, 'scripts/click-events.js'), 'utf8'), line = src.slice(src.indexOf('function lineType')), used = [...line.matchAll(/'([a-z_]+)'/g)].map(m => m[1]).filter(x => !['new_project', 'search'].includes(x) && /_|calculator|keyword|other/.test(x));
  ok('line_message_type: code and plan have the same values', [...new Set(used)].sort().join() === [...TYPES].sort().join(), used); }

/* ---- project and area pages: the buttons in the page itself (not the site's own menu, footer and phone bar) ---- */
for (const L of ['', '/en']) for (const dir of ['projects', 'areas']) for (const f of fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith('.html') && f !== 'index.html')) {
  const p = open(`${L}/${dir}/${f}`), id = f.slice(0, -5), bad = [], list = [...p.d.querySelectorAll('a[href*="line.me"],a[href$="#contact"]')].filter(a => !a.closest('nav,footer,.mbar,#lineqr'));
  for (const a of list) { const n = p.ev().length; a.addEventListener('click', e => e.preventDefault()); click(p, a); const e = p.ev().slice(n), c = e.filter(x => /^(line|consult)_click$/.test(x.name)), q = e.filter(x => /^(property_inquiry|appointment_click)$/.test(x.name));
    if (c.length !== 1 || c[0].cta_location === 'body' || (dir === 'projects' && !(e.length === 2 && q.length === 1 && q[0].property_id === id && q[0].property_type === 'new_project' && q[0].cta === c[0].cta_location && c[0].project_id === id && q[0].method === (c[0].name === 'line_click' ? 'line' : 'form')))) bad.push([a.textContent.trim().slice(0, 30), e]); }
  ok(`buttons ${L}/${dir}/${f}`, list.length > 1 && !bad.length, bad); p.close();
}

/* ---- rental units: the way in, the unit, LINE ---- */
{ const units = Object.entries(JSON.parse(fs.readFileSync(path.join(root, 'data/listing-pages.json'), 'utf8')).pages).filter(([, u]) => u.startsWith('/listings/rent/')), [code, page] = units[0], NAME = 'rental_listing_entry_click';
  for (const [c, u] of units) if (u.match(/([^/]+)\.html$/)[1].toUpperCase() !== c) console.log(`warning  ${u}: ${NAME} will call this unit by its file name, not ${c}`);
  for (const L of ['', '/en']) {
    const go = (from, find, want) => { const p = open(L + from), a = find(p), at = `rental ${L}${from} ${JSON.stringify(want)}`; if (!a) { ok(at, false, 'link not found'); p.close(); return; }
      a.addEventListener('click', e => e.preventDefault()); const n = p.ev().length; click(p, a); const e = p.ev().slice(n);
      ok(at, e.length === (want ? 1 : 0) && (!want || e[0].name === NAME && e[0].property_type === 'rental' && e[0].page_path === L + from && Object.entries(want).every(([k, v]) => e[0][k] === v)), e); p.close(); };
    const list = { property_id: '(none)', destination: '/listings/' }, link = p => [...p.d.querySelectorAll('a.lc')].find(a => a.pathname.replace(/^\/en/, '').startsWith('/listings/rent/')), to = u => { const p = open(L + u), a = link(p), d = a && a.pathname.replace(/^\/en/, ''); p.close(); return { destination: d, property_id: (units.find(x => x[1] === d) || [])[0] }; };
    go(page, p => p.d.querySelector('a[href$="listings/#rent"]'), { page_type: 'listing', ...list });
    go('/', p => p.d.querySelector('#ls-mode [data-m=rent]'), { page_type: 'home', cta_location: 'section_listings', property_id: '(none)' });
    go('/', p => p.d.querySelector('#ls-mode [data-m=sale]'), null);
    go('/', p => p.d.querySelector('header a[href$="listings/#sale"]'), null);
    go('/listings/', p => p.d.querySelector(`a.lc[href$="${page}"]`), { page_type: 'listings', destination: page, property_id: code });
    go('/listings/', p => p.d.querySelector('a.lc[href*="/listings/sale/"]'), null);
    go('/areas/rama4.html', link, { page_type: 'area', area_id: 'rama4', ...to('/areas/rama4.html') });
    go(page, link, { page_type: 'listing', ...to(page) });
    const p = open(L + page), v = p.ev('property_view'); ok(`rental ${L} unit: one view, its own number`, v.length === 1 && v[0].property_id === code && v[0].property_type === 'rental' && !p.count(NAME), v);
    const b = [...p.d.querySelectorAll('a[data-inq=line]')]; ok(`rental ${L} unit: has LINE buttons`, b.length > 0, b.length);
    for (const a of b) { const n = p.ev().length; click(p, a); const e = p.ev().slice(n), one = e.find(x => /^(property_inquiry|appointment_click)$/.test(x.name)) || {}, l = e.find(x => x.name === 'line_click') || {};
      ok(`rental ${L} unit: ${a.dataset.cta} is one line_click and one enquiry about the unit`, e.length === 2 && l.line_message_type === 'listing_inquiry' && l.page_path === L + page && one.property_id === code && one.property_type === 'rental' && one.method === 'line' && !/oaMessage/.test(JSON.stringify(e)), e); }
    p.close();
  } }

/* ---- forms ---- */
const consult = p => { const f = p.d.getElementById('lead'); f.dispatchEvent(new p.w.Event('focusin', { bubbles: true })); for (const k of ['service', 'budget', 'timeline', 'app']) f.querySelector(`input[name=${k}]`).click(); for (const [i, v] of [['f-name', 'SECRETNAME'], ['f-line', 'SECRETLINE'], ['f-phone', '0812345678'], ['f-email', 'secret@example.com'], ['f-note', 'SECRETNOTE']]) p.d.getElementById(i).value = v; };
const ebook = p => { const f = p.d.getElementById('ebf'), s = (k, v) => { f.elements[k].value = v; }; f.querySelector('input[name=service]').click(); f.querySelector('input[name=app]').click(); s('name', 'SECRETNAME'); s('line', 'SECRETLINE'); s('phone', '0812345678'); s('email', 'secret@example.com'); s('notes', 'SECRETNOTE'); const b = f.elements.budget; if (b.tagName === 'SELECT') b.selectedIndex = 1; else b[0].checked = true; };
const FORMS = [['/', consult, p => p.d.getElementById('skip').click()], ...['bangkok-property-guide-2027', 'thailand-property-tax-legal-guide', 'bangkok-transit-rental-map-2027'].map(s => [`/ebook/${s}.html`, ebook, p => p.d.getElementById('ebf').dispatchEvent(new p.w.Event('submit', { cancelable: true }))])];
const is = (name, p, want) => { const got = Object.fromEntries(Object.keys(want).map(k => [k, k === 'posts' ? p.posts.length : p.count(k)])); ok(name, JSON.stringify(got) === JSON.stringify(want), got);
  const all = JSON.stringify(p.ev()); ok(name + ', nothing personal', !/SECRET|0812345678|secret@/i.test(all), all); };
for (const L of ['', '/en']) for (const [url, fill, send] of FORMS) {
  const at = `form ${L}${url}`, start = () => { const p = open(L + url); fill(p); return p; };
  let p = open(L + url); send(p); is(`${at} empty`, p, { posts: 0, form_submit: 0, generate_lead: 0 }); p.close();
  p = start(); send(p); is(`${at} waiting for the CRM`, p, { posts: 1, form_submit: 1, generate_lead: 0, qualified_lead: 0 });
  send(p); is(`${at} pressed twice`, p, { posts: 1, form_submit: 1, generate_lead: 0 });
  p.answer({ ok: true }); p.answer({ ok: true }); is(`${at} stored, answered twice`, p, { posts: 1, form_submit: 1, generate_lead: 1, qualified_lead: 0, form_error: 0 }); p.close();
  p = open(L + url); is(`${at} reloaded`, p, { posts: 0, form_submit: 0, generate_lead: 0 });
  fill(p); send(p); p.answer({ ok: true, duplicate: true, qualified: true }); is(`${at} sent again after going back, CRM already had it`, p, { posts: 1, form_submit: 1, generate_lead: 0, qualified_lead: 0 }); p.close();
  p = start(); send(p); p.answer({ ok: false }); is(`${at} refused`, p, { posts: 1, form_submit: 1, generate_lead: 0, form_error: 1 });
  send(p); p.answer({ ok: true }); is(`${at} refused, then stored`, p, { posts: 2, form_submit: 2, generate_lead: 1, form_error: 1 }); p.close();
  p = start(); send(p); p.timeout(); is(`${at} no answer`, p, { posts: 1, form_submit: 1, generate_lead: 0, form_error: 1 });
  send(p); p.answer({ ok: true }, 0); is(`${at} late answer to the first try`, p, { posts: 2, generate_lead: 0 });
  p.answer({ ok: true, duplicate: true }); is(`${at} no answer, then already stored`, p, { posts: 2, form_submit: 2, generate_lead: 1 }); p.close();
}
{ const p = open('/'); consult(p); p.d.getElementById('next').click(); p.d.getElementById('back').click(); p.d.getElementById('next').click(); is('form / steps', p, { form_start: 1, form_step1: 1, form_step2: 1, form_submit: 0 });
  p.d.getElementById('lead').dispatchEvent(new p.w.Event('submit', { cancelable: true })); p.answer({ ok: true, qualified: true }); is('form / the CRM says qualified', p, { form_submit: 1, generate_lead: 1, qualified_lead: 1 }); p.close(); }

/* the purchase time is asked in step 1: a buyer has to answer it and it reaches the CRM, somebody with a home to rent out is never asked */
for (const L of ['', '/en']) {
  const at = `form ${L}/ purchase time`, box = p => p.d.querySelector('#st1 fieldset[data-k=timeline]'), send = p => p.d.getElementById('skip').click();
  let p = open(L + '/'); consult(p); box(p).querySelector(':checked').checked = false; send(p);
  is(`${at} missing`, p, { posts: 0, form_submit: 0, form_error: 1 }); ok(`${at} missing, marked and explained`, box(p).classList.contains('bad') && !!p.d.getElementById('err1').textContent, p.d.getElementById('err1').textContent);
  box(p).querySelector('input').click(); send(p); ok(`${at} sent after skipping step 2`, p.posts.length === 1 && p.posts[0].timeline === '1 個月內', p.posts); p.close();
  p = open(L + '/'); consult(p); p.d.querySelector('input[name=service][value="出租代管"]').click(); box(p).querySelector(':checked').checked = false; send(p);
  ok(`${at} not asked for rental management`, box(p).style.display === 'none' && p.posts.length === 1 && p.posts[0].timeline === '', p.posts); p.close();
}

const cfg = p => p.w.dataLayer.filter(a => a[0] === 'config' || a[0] === 'set').map(a => JSON.stringify(a[a.length - 1])).join(), OFF = 'ga-disable-G-R05R8MS127', gone = p => p.w.localStorage.getItem('bc-team');
/* Enter in a field of step 1 sends the form without the Next button */
for (const L of ['', '/en']) { const p = open(L + '/'); consult(p); p.d.getElementById('lead').dispatchEvent(new p.w.Event('submit', { cancelable: true })); p.answer({ ok: true });
  is(`form ${L}/ sent with Enter`, p, { posts: 1, form_start: 1, form_step1: 1, form_step2: 0, form_submit: 1, generate_lead: 1 }); p.close(); }

/* ---- where the visitor came from ---- */
const session = p => Object.fromEntries(Object.entries(p.w.sessionStorage)), calls = p => p.w.dataLayer.filter(a => a[0] === 'config' || a[0] === 'set').map(a => a[a.length - 1]);
const lead = p => { consult(p); p.d.getElementById('skip').click(); return p.posts[0].attribution.split('\n'); };
for (const L of ['', '/en']) {
  for (const src of ['youtube', 'line', 'facebook', 'instagram', 'threads', 'google']) {
    let p = open(`${L}/projects/aspire.html?utm_source=${src}&utm_medium=social&utm_campaign=c1&utm_content=c2&utm_term=c3`); const s = session(p); ok(`source ${L} ${src}: GA4 reads the address itself`, JSON.stringify(calls(p)) === '[{}]', calls(p)); p.close();
    p = open(L + '/', { session: s, referrer: `${O}${L}/projects/aspire.html` }); const a = lead(p);
    ok(`source ${L} ${src}: UTM and first page reach the CRM`, ['來源：' + src, '媒介：social', '活動：c1', '內容：c2', '關鍵字：c3', `進站頁面：${O}${L}/projects/aspire.html`].every(x => a.includes(x)), a);
    ok(`source ${L} ${src}: no source written into the events`, !/utm|c1|來源/.test(JSON.stringify(p.ev())), p.ev()); p.close();
  }
  let p = open(L + '/faq.html', { referrer: 'https://www.google.com/' }); const s = session(p); p.close(); p = open(L + '/', { session: s, referrer: `${O}${L}/faq.html` }); let a = lead(p);
  ok(`source ${L} Google without UTM: kept as a site, not given a UTM`, a.includes('進站來源：https://www.google.com') && !a.some(x => /^(來源|媒介)：/.test(x)), a); p.close();
  p = open(L + '/'); a = lead(p); ok(`source ${L} unknown: nothing is made up`, !a.some(x => /^(來源|媒介|前一頁|進站來源)：/.test(x)), a); p.close();

  /* an old link /?listing=<code>, which the home page sends on to the listing's own page */
  const pages = JSON.parse(fs.readFileSync(path.join(root, 'data/listing-pages.json'), 'utf8')).pages, code = Object.keys(pages)[0], files = { '/data/listing-pages.json': { pages } }, GA = { 'G-R05R8MS127': {} };
  p = open(`${L}/?listing=${code}&utm_source=line`, { referrer: 'https://www.facebook.com/', files }); p.w.google_tag_manager = GA; await wait(700);
  const on = session(p); ok(`old link ${L}: the home page counts nothing`, p.w[OFF] === true && !p.ev().length && on['bc-ref'] === 'https://www.facebook.com/' && JSON.parse(on['bc-land']).l === L + pages[code], [p.ev(), on]); p.close();
  p = open(L + pages[code] + '?utm_source=line', { session: on, referrer: `${O}${L}/?listing=${code}` }); p.w.google_tag_manager = GA; await wait(600);
  ok(`old link ${L}: one page_view and property_view, from where the visitor came`, p.count('page_view') === 1 && p.count('property_view') === 1 && p.w[OFF] === false && calls(p).some(x => x.page_referrer === 'https://www.facebook.com/') && !/internal/.test(cfg(p)) && !('bc-ref' in session(p)), [p.ev(), calls(p)]); p.close();
  p = open(`${L}/?listing=no-such-unit`, { files }); p.w.google_tag_manager = GA; await wait(700); ok(`old link ${L}: a unit without a page stays on the home page and is counted there`, p.count('page_view') === 1 && p.w[OFF] === false && !('bc-ref' in session(p)), [p.ev(), session(p)]); p.close();
}

/* a Chinese page goes on to its English twin for somebody who chose English before, or by ?lang=en (js/i18n.js does the going on) */
{ const google = 'https://www.google.com/', GA = { 'G-R05R8MS127': {} }, on = async (name, url, o, ref) => { const p = open(url, o); p.w.google_tag_manager = GA; await wait(600); const s = session(p); ok(`language ${name}: the page that sends on counts nothing`, p.w[OFF] === true && !p.ev().length && s['bc-ref'] === ref, [p.ev(), s]); p.close(); return s; };
  const arrive = async (name, url, o, ref) => { const p = open(url, o); p.w.google_tag_manager = GA; await wait(600); const c = calls(p); ok(`language ${name}: one page_view, from where the visitor came`, p.count('page_view') === 1 && c.some(x => x.page_referrer === ref) && !('bc-ref' in session(p)), [p.ev(), c]); p.close(); };
  const EN = { 'bc-lang': 'en' };
  let s = await on('chosen before', '/projects/aspire.html', { store: EN, referrer: google }, google); await arrive('chosen before', '/en/projects/aspire.html', { store: EN, session: s, referrer: O + '/projects/aspire.html' }, google);
  await on('?lang=en', '/faq.html?lang=en', { referrer: google }, google);
  const pages = JSON.parse(fs.readFileSync(path.join(root, 'data/listing-pages.json'), 'utf8')).pages, code = Object.keys(pages)[0];
  s = await on('old listing link, first step', `/?listing=${code}`, { store: EN, referrer: google }, google);
  s = await on('old listing link, second step', `/en/?listing=${code}`, { store: EN, session: s, referrer: `${O}/?listing=${code}`, files: { '/data/listing-pages.json': { pages } } }, google); ok('language: old listing link, first page is the listing', JSON.parse(s['bc-land']).l === '/en' + pages[code], s);
  await arrive('old listing link', '/en' + pages[code], { store: EN, session: s, referrer: `${O}/en/?listing=${code}` }, google);
  for (const [name, url, o] of [['Chinese chosen', '/faq.html', { store: { 'bc-lang': 'zh' } }], ['?lang=zh', '/faq.html?lang=zh', { store: EN }], ['English page', '/en/faq.html', { store: EN }], ['left-over source', '/en/faq.html', { store: EN, session: { 'bc-ref': google }, referrer: 'https://www.facebook.com/' }]]) {
    const p = open(url, o); ok(`language ${name}: the plain set-up`, JSON.stringify(calls(p)) === '[{}]' && !p.w[OFF] && !('bc-ref' in session(p)), [calls(p), session(p)]); p.close(); } }

/* ---- team devices ---- */
for (const L of ['', '/en']) {
  let p = open(L + '/faq.html'); ok(`team ${L}: a visitor is not marked`, cfg(p) === '{}' && !p.w[OFF] && !gone(p), cfg(p)); p.close();
  p = open(L + '/projects/aspire.html?utm_source=x&bc_team=1#a'); const held = p.ev().length === 0 && p.w[OFF] === true;
  p.w.google_tag_manager = { 'G-R05R8MS127': {} }; await wait(600);
  const names = p.ev().map(e => e.name);
  ok(`team ${L}: marked before anything is sent, nothing lost`, held && /internal/.test(cfg(p)) && p.w[OFF] === false && names[0] === 'page_view' && names.filter(x => x === 'page_view').length === 1 && names.includes('project_view'), [held, cfg(p), names]);
  ok(`team ${L}: address cleaned`, p.w.location.search === '?utm_source=x' && p.w.location.hash === '#a' && gone(p) === '1', p.w.location.href); p.close();
  p = open(L + '/faq.html', { store: { 'bc-team': '1' } }); ok(`team ${L}: remembered on the next page`, /internal/.test(cfg(p)), cfg(p)); p.close();
  p = open(L + '/faq.html?bc_team=0', { store: { 'bc-team': '1' } }); ok(`team ${L}: switched off`, cfg(p) === '{}' && !gone(p), cfg(p)); p.close();
}
{ const p = open('https://raw.githack.com/faq.html?bc_team=1'); p.w.google_tag_manager = { 'G-R05R8MS127': {} }; await wait(600); ok('test address: stays off, also on a team device', p.w[OFF] === true, p.w[OFF]); p.close(); }
{ const p = open('https://bangkokching.github.io/faq.html'); ok('github.io is still counted', !p.w[OFF], p.w[OFF]); p.close(); }

console.log(`${n} checks, ${fails ? fails + ' failed' : 'no problems'}`);
process.exit(fails ? 1 : 0);
