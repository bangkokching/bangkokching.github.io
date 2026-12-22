// Checks data/properties.json (the new-project database) and prints what is wrong. Run after every edit:
//   node scripts/check-properties.mjs
// Errors (exit code 1): a missing or duplicate property_id, a value outside the allowed list, a price without its
// source or date, a page that does not exist. Warnings: data older than its stale_after days, no public price, a sold-out
// project still listed.
import { loadProperties, checkProperties, listed } from './property-db.mjs';
const d = loadProperties(), { errs, warns } = checkProperties(d);
for (const w of warns) console.log('warning:', w);
for (const e of errs) console.log('ERROR:', e);
const L = listed(d), by = k => L.reduce((o, p) => (o[p[k]] = (o[p[k]] || 0) + 1, o), {});
console.log(`${d.properties.length} projects, ${L.length} listed; by area`, by('primary_area'), 'by sales access', by('sales_access'));
process.exit(errs.length ? 1 : 0);
