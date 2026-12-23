// Checks every GA4 event the pages send against the tracking plan, scripts/ga4-events.json. Changes nothing.
//  - every event and parameter on the pages is in the plan, and every event in the plan is sent somewhere
//  - no event carries the text of a LINE message, and every page has the current shared scripts
//  - no event reads a field of a form that holds a name, phone number, email, chat id or message
//  - GA4 is set up once per page; the Chinese and English version of a page send the same events
//  - GA4's own limits: 40 characters for an event name, 25 parameters per event, 50 event-scoped custom dimensions
// It reads the code only; scripts/test-tracking.mjs runs it. Whether GA4 really receives an event has to be seen in DebugView.
// Run: node scripts/check-tracking.mjs (--list prints the plan)
import fs from 'fs';
import path from 'path';

const root = path.resolve(new URL('..', import.meta.url).pathname), errors = [];
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const PLAN = JSON.parse(read('scripts/ga4-events.json')), EV = PLAN.events;
const err = (where, what) => errors.push(`${where}: ${what}`);
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => { const r = path.join(d, e.name);
  return e.isDirectory() ? (/^(node_modules|\..*|js|img|data|scripts)$/.test(r) ? [] : walk(r)) : e.name.endsWith('.html') ? [r] : []; });

if (process.argv.includes('--list')) { for (const [n, e] of Object.entries(EV)) console.log(`${n}  [${e.stage}]  ${e.when}\n    ${params(e).join(', ') || '-'}`); process.exit(0); }

function params(e) { return [...new Set([...(e.groups || []).flatMap(g => PLAN.groups[g]), ...(e.params || [])])]; }
/* the text of a call's arguments, from just after its opening bracket */
function args(s, i) { let d = 1, q = ''; const from = i; for (; i < s.length && d; i++) { const c = s[i]; if (q) { if (c === '\\') i++; else if (c === q) q = ''; } else if (/['"`]/.test(c)) q = c; else if (/[([{]/.test(c)) d++; else if (/[)\]}]/.test(c)) d--; } return s.slice(from, i - 1); }
/* the first argument, the event's name (or names: x?'a':'b') */
function first(a) { let d = 0, q = ''; for (let i = 0; i < a.length; i++) { const c = a[i]; if (q) { if (c === q) q = ''; } else if (/['"`]/.test(c)) q = c; else if (/[([{]/.test(c)) d++; else if (/[)\]}]/.test(c)) d--; else if (c === ',' && !d) return a.slice(0, i); } return a; }
/* the names written in the call's own object: {a:1,b,c:f(x)} gives a, b, c */
function keys(a) { const out = []; let d = 0, q = '', cur = ''; const end = () => { const m = cur.trim().match(/^([\w$]+)\s*(:|$)/); if (m) out.push(m[1]); cur = ''; };
  const at = a.indexOf('{'); if (at < 0) return out;
  for (let i = at + 1; i < a.length; i++) { const c = a[i]; if (q) { if (c === '\\') { cur += c + a[++i]; continue; } if (c === q) q = ''; } else if (/['"`]/.test(c)) q = c; else if (/[([{]/.test(c)) d++; else if (/[)\]}]/.test(c)) { if (!d) break; d--; } else if (c === ',' && !d) { end(); continue; } cur += c; }
  end(); return out; }
const SHARED = ['ga4-setup.js', 'click-events.js', 'line-links.js'].map(f => [f, read('scripts/' + f).replace(/^\/\/.*\n/gm, '').trim()]);
const PERSONAL = /\b(?:val|v|one)\(\s*'(?:f-)?(?:name|phone|email|line|note|notes)'\s*\)|payload\.(?:name|phone|email|line|notes|contactApp|attribution)\b/;

const sent = new Map(), perPage = new Map(), checked = new Set();
const files = walk('');
for (const f of [...files, 'js/i18n.js']) {
  const s = read(f), code = f.endsWith('.js') ? s : [...s.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n'), mine = new Set();
  for (const m of code.matchAll(/(?<![\w.$])track\(/g)) {
    const all = args(code, m.index + m[0].length), cut = first(all), a = all.slice(cut.length), names = [...cut.matchAll(/'([^']+)'/g)].map(x => x[1]);
    if (!names.length) { err(f, `an event without a fixed name: track(${cut.slice(0, 60)}`); continue; }
    for (const n of names) {
      mine.add(n); sent.set(n, (sent.get(n) || 0) + 1);
      if (checked.has(n + a)) continue; checked.add(n + a);
      if (!EV[n]) { err(f, `event ${n} is not in scripts/ga4-events.json`); continue; }
      const ok = params(EV[n]); for (const k of keys(a)) if (!ok.includes(k)) err(f, `${n} sends ${k}, which is not in the plan`);
      if (/oaMessage|decodeURIComponent|line_message\b/.test(a)) err(f, `${n} sends the text of a LINE message: ${a.slice(0, 80)}`);
      if (PERSONAL.test(a)) err(f, `${n} reads a personal field: ${a.slice(0, 80)}`);
    }
  }
  /* the only way to send an event is track(), so nothing goes past this check */
  for (const m of code.matchAll(/gtag\('(event|set)'\s*,\s*([^,)]+)/g)) if (!(m[1] === 'event' && m[2] === 'n')) err(f, `sends to GA4 without track(): ${m[0]}`);
  if (f.endsWith('.js')) continue;
  perPage.set(f, mine);
  const c = [...code.matchAll(/gtag\('config',\s*'([^']+)'/g)].map(m => m[1]);
  if (c.length !== 1 || c[0] !== PLAN.measurement_id) err(f, `GA4 is set up ${c.length} times (${c.join(', ')}), expected ${PLAN.measurement_id} once`);
  if (/\bline_message\b/.test(code)) err(f, 'still has line_message, the text of a LINE message');
  /* the shared scripts are the current ones, character for character, on every page */
  for (const [file, text] of SHARED) if (!code.includes(text)) err(f, `does not have the current ${file}: run sync-tracking.mjs, then build-en.mjs`);
}
for (const [f, a] of perPage) if (!f.startsWith('en/') && perPage.has('en/' + f)) { const b = perPage.get('en/' + f), d = [...a].filter(x => !b.has(x)).concat([...b].filter(x => !a.has(x))); if (d.length) err(f, `Chinese and English send different events: ${d.join(', ')}`); }
for (const [n, e] of Object.entries(EV)) {
  if (!e.automatic && !sent.has(n)) err('scripts/ga4-events.json', `${n} is not sent by any page`);
  if (n.length > 40) err('scripts/ga4-events.json', `${n}: event names have at most 40 characters`);
  if (params(e).length > 25) err('scripts/ga4-events.json', `${n}: more than 25 parameters`);
  for (const o of e.same_action || []) if (!EV[o]) err('scripts/ga4-events.json', `${n}: same_action names unknown event ${o}`);
}
const all = new Set(Object.values(EV).flatMap(params));
for (const d of PLAN.custom_dimensions) if (!all.has(d.parameter)) err('scripts/ga4-events.json', `custom dimension ${d.parameter} is not a parameter of any event`);
if (PLAN.custom_dimensions.length > 50) err('scripts/ga4-events.json', 'more than 50 custom dimensions');

errors.forEach(e => console.log('ERROR    ' + e));
console.log(`${files.length} pages, ${sent.size} different events, ${PLAN.custom_dimensions.length} custom dimensions: ${errors.length ? errors.length + ' problems' : 'no problems'}`);
process.exit(errors.length ? 1 : 0);
