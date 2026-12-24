// Rebuilds everything that comes from data/properties.json, in the right order, then checks the result.
// Edit a price, status or date once in data/properties.json, then run: node scripts/build-all.mjs
// (needs jsdom: npm install --no-save --no-package-lock jsdom@26)
import { spawnSync } from 'child_process';
import path from 'path';

const dir = path.dirname(new URL(import.meta.url).pathname);
const STEPS = ['check-properties', 'sync-prices', 'build-project-pages', 'build-project-cta', 'build-compare', 'build-areas', 'build-articles', 'sync-videos', 'build-search', 'sync-nav', 'sync-tracking', 'build-llms', 'i18n-build', 'build-en', 'sync-nav', 'build-sitemap', 'check-consistency'];
/* --no-check: build only (scripts/ci.mjs runs the checks as steps of their own) */
for (const s of STEPS.filter(s => !(process.argv.includes('--no-check') && s.startsWith('check-')))) {
  console.log('\n> ' + s);
  const r = spawnSync(process.execPath, [path.join(dir, s + '.mjs')], { stdio: 'inherit', cwd: path.join(dir, '..') });
  if (r.status) { console.error(`\n${s} failed; the steps after it did not run`); process.exit(1); }
}
