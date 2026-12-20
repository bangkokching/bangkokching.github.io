// Tells Bing (and the other IndexNow search engines: Yandex, Naver, Seznam…) which pages changed, so they recrawl them
// within hours instead of weeks. ChatGPT search and Copilot answer from Bing's index, so this also helps AI search.
// The key file at the site root (<key>.txt, containing the key) proves the site is ours.
// Run: node scripts/indexnow.mjs --all            every URL in sitemap.xml
//      node scripts/indexnow.mjs <from> [<to>]    pages whose .html changed between two git commits (default to: HEAD)
import fs from 'fs';
import { execFileSync } from 'child_process';

const HOST = 'bangkokching.com', ORIGIN = 'https://' + HOST;
const root = new URL('..', import.meta.url).pathname;
const key = fs.readdirSync(root).map(f => f.match(/^([0-9a-f]{32})\.txt$/)).find(Boolean)?.[1];
if (!key) { console.log('no IndexNow key file at the site root'); process.exit(0); }

const inSitemap = new Set([...fs.readFileSync(root + 'sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]));
let urls;
if (process.argv[2] === '--all') urls = [...inSitemap];
else {
  const [from, to = 'HEAD'] = process.argv.slice(2);
  if (!from) { console.log('usage: node scripts/indexnow.mjs --all | <from> [<to>]'); process.exit(1); }
  let files = [];
  try { files = execFileSync('git', ['diff', '--name-only', '--diff-filter=AM', from, to, '--', '*.html'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean); }
  catch (e) { console.log('git diff failed:', e.message); process.exit(0); }
  urls = files.map(f => ORIGIN + '/' + f.replace(/(^|\/)index\.html$/, '$1')).filter(u => inSitemap.has(u));
}
if (!urls.length) { console.log('IndexNow: nothing to submit'); process.exit(0); }

for (let i = 0; i < urls.length; i += 10000) {
  const urlList = urls.slice(i, i + 10000);
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key, keyLocation: `${ORIGIN}/${key}.txt`, urlList }),
  });
  console.log(`IndexNow: submitted ${urlList.length} URL(s), HTTP ${r.status}`, r.ok ? '' : await r.text());
}
