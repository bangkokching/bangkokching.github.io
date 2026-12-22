// Checks the syntax of every script on the site without running it: scripts/, js/ and the inline scripts of every page. Changes nothing.
// Run: node scripts/check-js.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import crypto from 'crypto';
import { spawnSync } from 'child_process';

const root = path.resolve(new URL('..', import.meta.url).pathname), errors = [];
const walk = (d, ext) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => { const r = path.join(d, e.name);
  return e.isDirectory() ? (/(^|\/)(node_modules|\.[^/]*)$/.test(r) ? [] : walk(r, ext)) : ext.test(e.name) ? [r] : []; });
const compile = (code, where) => { try { new vm.Script(code, { filename: where }); } catch (e) { errors.push(`${where}: ${e.message}`); } };

/* modules need node's own parser; plain browser scripts are compiled here */
const modules = walk('scripts', /\.mjs$/);
for (const f of modules) { const r = spawnSync(process.execPath, ['--check', path.join(root, f)], { encoding: 'utf8' }); if (r.status) errors.push(`${f}: ${(r.stderr.match(/^\w*Error: .*$/m) || [r.stderr.trim()])[0]}`); }
const plain = [...walk('scripts', /\.js$/), ...walk('js', /\.js$/).filter(f => f !== path.join('js', 'i18n', 'src', 'patterns.js'))];
for (const f of plain) compile(fs.readFileSync(path.join(root, f), 'utf8'), f);

/* inline scripts; most pages share the same ones, so each different script is compiled once */
const seen = new Set(), pages = walk('', /\.html$/);
for (const f of pages) for (const m of fs.readFileSync(path.join(root, f), 'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
  if (/\bsrc=/.test(m[1]) || /type="(?!text\/javascript|module)/.test(m[1]) || !m[2].trim()) continue;
  const h = crypto.createHash('sha1').update(m[2]).digest('hex'); if (seen.has(h)) continue; seen.add(h);
  compile(m[2], f + ' (inline script)');
}
errors.forEach(e => console.log('ERROR    ' + e));
console.log(`${modules.length + plain.length} script files, ${seen.size} different inline scripts in ${pages.length} pages: ${errors.length ? errors.length + ' with errors' : 'no syntax errors'}`);
process.exit(errors.length ? 1 : 0);
