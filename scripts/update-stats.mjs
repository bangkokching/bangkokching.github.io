// Refreshes data/stats.json with YouTube numbers for the site.
// With YT_API_KEY set, uses the YouTube Data API (exact subscriber count, all videos).
// Without it, falls back to the public RSS feed (views of the 15 latest videos)
// and the channel page (subscriber count). Any value that can't be read keeps its previous value.
import { readFile, writeFile } from 'node:fs/promises';
const CH = 'UC2jSee6zMRPU8jw12ecAe6A', FILE = new URL('../data/stats.json', import.meta.url);
const KEY = process.env.YT_API_KEY;
const prev = JSON.parse(await readFile(FILE, 'utf8').catch(() => '{}'));
const out = { ...prev, videos: { ...(prev.videos || {}) } };
const get = async (u, h = {}) => { const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0', ...h } }); if (!r.ok) throw new Error(r.status + ' ' + u); return r; };

try {
  if (KEY) {
    const api = (p) => get(`https://www.googleapis.com/youtube/v3/${p}&key=${KEY}`).then(r => r.json());
    const ch = await api(`channels?part=statistics,contentDetails&id=${CH}`);
    const st = ch.items[0].statistics;
    if (!st.hiddenSubscriberCount) out.subscribers = +st.subscriberCount;
    let page = '', ids = [];
    do {
      const pl = await api(`playlistItems?part=contentDetails&maxResults=50&playlistId=${ch.items[0].contentDetails.relatedPlaylists.uploads}${page ? '&pageToken=' + page : ''}`);
      ids.push(...pl.items.map(i => i.contentDetails.videoId)); page = pl.nextPageToken;
    } while (page);
    for (let i = 0; i < ids.length; i += 50) {
      const v = await api(`videos?part=statistics&id=${ids.slice(i, i + 50).join(',')}`);
      for (const it of v.items) out.videos[it.id] = +it.statistics.viewCount;
    }
    out.source = 'api';
  } else {
    const x = await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${CH}`).then(r => r.text());
    for (const m of x.matchAll(/<yt:videoId>([\w-]{11})<\/yt:videoId>[\s\S]*?views="(\d+)"/g)) out.videos[m[1]] = +m[2];
    try {
      const h = await get(`https://www.youtube.com/channel/${CH}?hl=zh-TW`, { 'Accept-Language': 'zh-TW' }).then(r => r.text());
      // YouTube has used "1160 位訂閱者" and, since December 2026, "1,180位訂閱者、24 部影片" in accessibilityLabel
      const m = h.match(/"(?:content|simpleText|accessibilityLabel)":"([\d.,]+)\s*(萬)?\s*位訂閱者(?:、[^"]*)?"/);
      // the ::warning:: line shows on the workflow run's page, so a new YouTube format doesn't go unnoticed
      console.log(m ? 'subscriber text: ' + m[0] : '::warning::YouTube subscriber count not found on the channel page, keeping ' + out.subscribers);
      if (m) out.subscribers = Math.round(parseFloat(m[1].replace(/,/g, '')) * (m[2] ? 1e4 : 1));
    } catch (e) { console.warn('subscribers:', e.message, e.cause && (e.cause.code || e.cause.message)); }
    out.source = 'rss';
  }
} catch (e) { console.warn('update failed, keeping previous values:', e.message); }

// Latest long-form uploads for the homepage "最新影片" section (RSS works with or without an API key; Shorts are skipped).
try {
  const x = await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${CH}`).then(r => r.text());
  const dec = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const latest = [];
  for (const e of x.split('<entry>').slice(1)) {
    const id = (e.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/) || [])[1];
    const link = (e.match(/<link rel="alternate" href="([^"]+)"/) || [])[1] || '';
    if (!id || link.includes('/shorts/')) continue;
    const views = (e.match(/views="(\d+)"/) || [])[1];
    if (views && !KEY) out.videos[id] = +views;
    latest.push({ id, t: dec((e.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || ''), d: ((e.match(/<published>([^<]+)<\/published>/) || [])[1] || '').slice(0, 10) });
  }
  if (latest.length >= 3) out.latest = latest.slice(0, 6);
  console.log('latest videos:', latest.length);
} catch (e) { console.warn('latest videos:', e.message); }

const views = Object.values(out.videos);
if (views.length) out.topViews = Math.max(...views, prev.topViews || 0);
const changed = JSON.stringify({ ...out, updated: 0 }) !== JSON.stringify({ ...prev, updated: 0 });
if (changed) { out.updated = new Date().toISOString(); await writeFile(FILE, JSON.stringify(out, null, 1) + '\n'); }
console.log(changed ? 'updated' : 'no change', out.subscribers, out.topViews);
