// Picks a good-looking cover photo for every listing album in data/listing-photos.json
// and writes data/listing-covers.json: { covers: { "<album link>": { photo, label, score } } }.
// A small image model (CLIP, run on the Actions machine) scores each photo against
// "room" labels (bedroom, living room…) and "avoid" labels (floor plan, toilet,
// door number, remote control, building outside…). The best room photo wins.
// Albums that already have a cover that is still in the album are skipped,
// so after the first run only new or changed albums are scored.
import { readFile, writeFile } from 'node:fs/promises';
import { pipeline, env } from '@huggingface/transformers';
env.cacheDir = process.env.HF_CACHE || '.hf-cache';

const PH = new URL('../data/listing-photos.json', import.meta.url);
const FILE = new URL('../data/listing-covers.json', import.meta.url);
const SCAN = 24;                 // photos scored per album
const BUDGET = 20 * 60 * 1000;   // stop after 20 minutes; the rest waits for the next run
const GOOD = ['a cozy bedroom with a bed', 'a modern living room with a sofa', 'a furnished studio apartment room', 'a bright condo room interior with furniture'];
const BAD = ['a floor plan', 'a map', 'a toilet', 'a bathroom with a shower', 'a door with a room number', 'a remote control', 'an air conditioner', 'a building exterior', 'a garden or trees outside', 'a swimming pool', 'a document or a sign', 'an electric meter or switch', 'a close-up of an appliance', 'a hallway corridor', 'a parking lot', 'a dark blurry photo'];
const LABELS = [...GOOD, ...BAD];

const albums = JSON.parse(await readFile(PH, 'utf8')).albums || {};
let covers = {};
try { covers = JSON.parse(await readFile(FILE, 'utf8')).covers || {}; } catch { }
for (const k of Object.keys(covers)) if (!albums[k]) delete covers[k];

const todo = Object.entries(albums).filter(([u, ph]) => !(covers[u] && ph.includes(covers[u].photo)));
console.log(`albums: ${Object.keys(albums).length}, need a cover: ${todo.length}`);
if (todo.length) {
  const clf = await pipeline('zero-shot-image-classification', 'Xenova/clip-vit-base-patch32');
  const t0 = Date.now(); let done = 0;
  for (const [url, ph] of todo) {
    if (Date.now() - t0 > BUDGET) break;
    const photos = ph.filter(x => typeof x === 'string').slice(0, SCAN);
    let best = null;
    for (const p of photos) {
      try {
        const out = await clf(p + '=w336-h336-c', LABELS);
        const s = Object.fromEntries(out.map(o => [o.label, o.score]));
        const score = GOOD.reduce((a, l) => a + s[l], 0);
        const top = out[0].label;
        if (!best || score > best.score) best = { photo: p, label: top, score: +score.toFixed(3) };
      } catch (e) { console.log('skip photo', e.message); }
    }
    if (best) { covers[url] = best; done++; console.log(`${best.score.toFixed(2)}  ${best.label.padEnd(44)} ${url}`); }
  }
  console.log(`picked ${done} covers in ${Math.round((Date.now() - t0) / 1000)} s`);
}
await writeFile(FILE, JSON.stringify({ covers }, null, 1) + '\n');
