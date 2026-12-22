// Checks the private table of what each project's sales channel rests on, against data/properties.json. Changes nothing, on the site or in the table.
// The table is a CSV kept outside this public repository (the script refuses one inside it). One row per project, with these columns:
//   property_id, sales_access_evidence_type, sales_access_evidence_url, sales_access_evidence_note, sales_access_verified_by, sales_access_confirmed_at, sales_access_next_review_at
// Other columns are ignored. Evidence types are in property-db.mjs (EVIDENCE_TYPES). A channel confirmed by phone or LINE is fine without a link: write who and when in the note.
// Errors: a missing, double or unknown project, an unknown type, a wrong date, a confirmation without who and what. "to look at" is for a person to decide: a sales status is never changed from here.
// Run: node scripts/check-partner-evidence.mjs <table.csv>
import fs from 'fs';
import path from 'path';
import { loadProperties, listed, SELLABLE, EVIDENCE_TYPES, daysSince } from './property-db.mjs';

const root = fs.realpathSync(new URL('..', import.meta.url).pathname), arg = process.argv[2];
if (!arg || !fs.existsSync(arg)) { console.log('give the table: node scripts/check-partner-evidence.mjs <table.csv>'); process.exit(1); }
if (!path.relative(root, fs.realpathSync(arg)).startsWith('..')) { console.log('ERROR    the table is inside the public repository; move it out'); process.exit(1); }

/* CSV with quoted cells, commas and line breaks inside them */
const rows = []; { const s = fs.readFileSync(arg, 'utf8').replace(/^\ufeff/, ''); let row = [], c = '', q = false;
  const cell = () => { row.push(c.trim()); c = ''; }, line = () => { cell(); if (row.some(Boolean)) rows.push(row); row = []; };
  for (let i = 0; i < s.length; i++) { const x = s[i]; if (q) { if (x === '"' && s[i + 1] === '"') { c += '"'; i++; } else if (x === '"') q = false; else c += x; } else if (x === '"') q = true; else if (x === ',') cell(); else if (x === '\n') line(); else if (x !== '\r') c += x; }
  if (c || row.length) line(); }
const head = rows.shift() || [], T = rows.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] || ''])));

const PS = listed(loadProperties()), errs = [], look = [], F = k => 'sales_access_' + k, date = s => /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(new Date(s)), count = {};
for (const k of ['property_id', F('evidence_type'), F('verified_by'), F('confirmed_at')]) if (!head.includes(k)) errs.push(`column ${k} is missing`);
if (!errs.length) {
  for (const p of PS) { const n = T.filter(t => t.property_id === p.property_id).length; if (n !== 1) errs.push(`${p.property_id}: ${n} rows, expected 1`); }
  for (const t of T) {
    const id = t.property_id, p = PS.find(p => p.property_id === id), type = t[F('evidence_type')], conf = t[F('confirmed_at')], next = t[F('next_review_at')];
    if (!p) { errs.push(`${id}: not a listed project`); continue; }
    count[type] = (count[type] || 0) + 1;
    if (!EVIDENCE_TYPES.includes(type)) { errs.push(`${id}: evidence type "${type}" is not one of ${EVIDENCE_TYPES.join(', ')}`); continue; }
    for (const [k, v] of [['confirmed_at', conf], ['next_review_at', next]]) if (v && !date(v)) errs.push(`${id}: ${F(k)} must be YYYY-MM-DD`);
    if (t[F('evidence_url')] && !/^https:\/\//.test(t[F('evidence_url')])) errs.push(`${id}: the evidence link must start with https://`);
    const open = ['public_information_only', 'pending_manual_confirmation'].includes(type);
    if (!open && !(conf && t[F('verified_by')] && (t[F('evidence_note')] || t[F('evidence_url')]))) errs.push(`${id}: ${type} needs the date, who confirmed it, and a note or link`);
    if (open && SELLABLE.has(p.sales_access)) look.push(`${id}: the site says ${p.sales_access}, the table has ${type}`);
    if (!open && conf && p.sales_access_confirmed_at && conf !== p.sales_access_confirmed_at) look.push(`${id}: confirmed ${conf} in the table, ${p.sales_access_confirmed_at} on the site`);
    if (date(next) && daysSince(next) >= 0) look.push(`${id}: due for review since ${next}`);
  }
}
look.forEach(l => console.log('to look at  ' + l));
errs.forEach(e => console.log('ERROR    ' + e));
console.log(`${T.length} rows for ${PS.length} projects`, count, errs.length ? `${errs.length} problems` : 'no problems');
process.exit(errs.length ? 1 : 0);
