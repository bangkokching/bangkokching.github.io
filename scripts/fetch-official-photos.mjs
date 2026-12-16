// Takes the building and facility photos each developer publishes on its own project page (data/condo-official.json)
// and saves up to 6 per project in img/projects/official/<project>/ as WebP, listed in data/condo-official-photos.json.
// Only the developer's own page is used, never photographers' or listing portals' pictures.
// A small image model (CLIP, the same one pick-listing-covers.mjs uses) keeps building, pool, gym, lobby, garden and
// lounge shots and drops floor plans, maps, logos, text banners and room interiors.
// A project already done from the same page (and by this version of the rules, V) is skipped, so after the first run
// only new or changed pages are read.
// Guards against another project's pictures: a page that redirects elsewhere (often the brand page) is not used, the
// same picture in different sizes is kept once, and a picture that turns up for two or more projects (a carousel of
// sister projects) is dropped from all of them, because it can't be told whose it is.
// Needs sharp and @huggingface/transformers. Run: node scripts/fetch-official-photos.mjs
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { pipeline, env } from '@huggingface/transformers';
env.cacheDir = process.env.HF_CACHE || '.hf-cache';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const SRC = path.join(root, 'data/condo-official.json'), OUT = path.join(root, 'data/condo-official-photos.json');
const DIR = 'img/projects/official', KEEP = 6, SCAN = 30, BUDGET = 15 * 60 * 1000;
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', 'Accept-Language': 'en,th;q=0.8' };
const GOOD = { 'a condominium tower exterior': 'building', 'a swimming pool': 'pool', 'a gym with exercise machines': 'gym', 'a hotel-like lobby': 'lobby', 'a landscaped garden': 'garden', 'a lounge or clubhouse with sofas': 'lounge' };
const V = 2;
const BAD = ['a floor plan', 'a map', 'a logo', 'text or an advertisement banner', 'a poster with large words', 'a living room with a sofa and a TV', 'a dining table in an apartment', 'a bedroom', 'a bathroom', 'a kitchen', 'people portrait', 'an icon'];
const LABELS = [...Object.keys(GOOD), ...BAD];
const slug = k => k.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const json = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };

const conf = json(SRC, {}), pages = conf.projects || {};
// pictures checked by eye and kept off the site, by picture hash (see "hide" in data/condo-official.json)
const HIDE = Object.keys(conf.hide || {}).filter(h => /^[0-9a-f]{16}$/.test(h)).map(h => BigInt('0x' + h));
const done = json(OUT, {}).projects || {};
for (const k of Object.keys(done)) if (!pages[k]) { fs.rmSync(path.join(root, DIR, slug(k)), { recursive: true, force: true }); delete done[k]; }

const get = async (u, asText) => {
  const r = await fetch(u, { headers: UA, redirect: 'follow', signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const trim = x => new URL(x).pathname.replace(/\/+$/, '').toLowerCase();
  if (asText && trim(r.url) !== trim(u)) throw new Error('redirected to ' + r.url);
  return asText ? { text: await r.text(), url: r.url } : Buffer.from(await r.arrayBuffer());
};
// every picture the page names: og:image, <img src / data-src / srcset>, CSS url(); same site or its own CDN only
function imagesOf(html, base) {
  const host = new URL(base).hostname.split('.').slice(-2).join('.'), out = new Set();
  const add = s => { try { const u = new URL(s.trim().replace(/&amp;/g, '&'), base); if (/^https?:$/.test(u.protocol) && u.hostname.endsWith(host) && /\.(jpe?g|png|webp)(\?|$)/i.test(u.pathname + u.search) && !/logo|icon|floor.?plan|unit.?plan|map|qr|avatar|favicon|sprite|facebook_/i.test(u.href)) out.add(u.href); } catch { } };
  for (const m of html.matchAll(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)/gi)) add(m[1]);
  for (const m of html.matchAll(/(?:src|data-src|data-lazy|data-original|data-bg)=["']([^"']+)["']/gi)) add(m[1]);
  for (const m of html.matchAll(/srcset=["']([^"']+)["']/gi)) m[1].split(',').forEach(s => add(s.trim().split(/\s+/)[0]));
  for (const m of html.matchAll(/url\(["']?([^"')]+)["']?\)/gi)) add(m[1]);
  return [...out];
}

// difference hash: 64 bits from a 9x8 grey thumbnail; the same picture at any size gives (almost) the same bits
async function dhash(input) {
  const px = await sharp(input).grayscale().resize(9, 8, { fit: 'fill' }).raw().toBuffer();
  let h = 0n;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) h = (h << 1n) | (px[y * 9 + x] > px[y * 9 + x + 1] ? 1n : 0n);
  return h;
}
const same = (a, b) => { let d = a ^ b, n = 0; while (d) { n += Number(d & 1n); d >>= 1n; } return n <= 6; };

const t0 = Date.now(); let clf = null, changed = 0;
for (const [k, urls] of Object.entries(pages)) {
  if (Date.now() - t0 > BUDGET) { console.log('time is up: the rest waits for the next run'); break; }
  if (done[k] && done[k].v === V && urls.includes(done[k].source)) continue;
  let page = null;
  for (const u of urls) { try { page = await get(u, true); page.src = u; break; } catch (e) { console.log(k, u, e.message); } }
  if (!page) {
    // a page that is gone or now redirects: its old pictures can't be trusted any more
    if (done[k] && done[k].photos.length) { fs.rmSync(path.join(root, DIR, slug(k)), { recursive: true, force: true }); done[k].photos = []; changed++; }
    continue;
  }
  const cands = imagesOf(page.text, page.url).slice(0, 80);
  clf ||= await pipeline('zero-shot-image-classification', 'Xenova/clip-vit-base-patch32');
  const picked = [], seen = [];
  for (const u of cands) {
    if (picked.length >= SCAN) break;
    try {
      const buf = await get(u), meta = await sharp(buf).metadata();
      if (!meta.width || meta.width < 800 || meta.width / meta.height < 1.2 || meta.width / meta.height > 2.6) continue;
      const small = await sharp(buf).resize(336, 336, { fit: 'cover' }).jpeg().toBuffer();
      const hash = await dhash(small); if (seen.some(h => same(h, hash))) continue; seen.push(hash);
      const tmp = path.join(root, '.official-tmp.jpg'); fs.writeFileSync(tmp, small);
      const res = await clf(tmp, LABELS); fs.unlinkSync(tmp);
      const top = res[0]; if (!GOOD[top.label] || top.score < 0.35) continue;
      picked.push({ buf, label: GOOD[top.label], score: top.score, from: u });
    } catch { }
  }
  // the best shot of each kind first (building, then facilities), then more of the same kinds
  picked.sort((a, b) => b.score - a.score);
  const kinds = new Set(), order = [];
  for (const p of picked) if (!kinds.has(p.label)) { kinds.add(p.label); order.push(p); }
  for (const p of picked) if (!order.includes(p)) order.push(p);
  order.sort((a, b) => (b.label === 'building') - (a.label === 'building'));
  const dir = path.join(root, DIR, slug(k)); fs.rmSync(dir, { recursive: true, force: true });
  const photos = [];
  if (order.length) fs.mkdirSync(dir, { recursive: true });
  for (const [i, p] of order.slice(0, KEEP).entries()) {
    const f = `${DIR}/${slug(k)}/${i + 1}.webp`;
    await sharp(p.buf).resize(1280, 800, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 76 }).toFile(path.join(root, f));
    const m = await sharp(path.join(root, f)).metadata();
    photos.push({ src: '/' + f, label: p.label, w: m.width, h: m.height });
  }
  done[k] = { v: V, source: page.src, photos }; changed++;
  console.log(`${k}: ${cands.length} pictures on the page, kept ${photos.length} (${photos.map(p => p.label).join(', ')})`);
}
// pictures shared between projects, or hidden by hand: drop them everywhere
const all = [];
for (const [k, d] of Object.entries(done)) for (const p of d.photos) {
  try { all.push({ k, p, h: await dhash(path.join(root, p.src.slice(1))) }); } catch { }
}
for (const a of all) if (HIDE.some(h => same(h, a.h)) || all.some(b => b.k !== a.k && same(a.h, b.h))) {
  done[a.k].photos = done[a.k].photos.filter(p => p !== a.p);
  fs.rmSync(path.join(root, a.p.src.slice(1)), { force: true });
  console.log(`${a.k}: dropped ${a.p.src}, ${HIDE.some(h => same(h, a.h)) ? 'on the hide list' : "the same picture is on another project's page"}`);
}
fs.writeFileSync(OUT, JSON.stringify({ projects: done }, null, 1) + '\n');
console.log(`official photos: ${changed} projects read, ${Object.values(done).filter(d => d.photos.length).length} with photos`);
