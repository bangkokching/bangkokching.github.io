// Checks one listing page: the button to the photo tour, the listing number, the photo viewer and the share button.
// Used in two places, so the rules are the same: build-listings.mjs runs it on every page of every hourly build before anything
// is written (a problem stops the write and the pages online stay as they are), and check-consistency.mjs on each pull request.
// html: the finished page, en: English page, code: listing number, zhPath: /listings/sale|rent/<slug>.html,
// media: the listing has photos or videos (left out: judged from the page). Returns the problems, none when the page is right.
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`)); return m ? m[1].replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') : null; };
const plain = s => { try { return decodeURIComponent(s); } catch { return s; } };

export function checkListingPage({ html, en, code, zhPath, media }) {
  const bad = [], body = html.replace(/<style[\s\S]*?<\/style>/g, ''), home = en ? '/en/' : '/';
  const item = (body.match(/window\.BC_ITEM=(\{.*?\});/) || [])[1];
  let id = null; try { id = JSON.parse(item).id; } catch { }
  if (id !== code) bad.push(`the page is about listing ${id}, expected ${code}`);

  /* the photo tour opens on the home page of the same language: /#listing-<code>, /en/#listing-<code> */
  const tours = [...body.matchAll(/<a\b[^>]*>/g)].map(m => attr(m[0], 'href')).filter(h => h && h.includes('#listing-'));
  for (const h of tours) {
    const [before, after] = h.split('#listing-');
    if (before !== home) bad.push(`the photo tour button goes to ${h}, expected ${home}#listing-${encodeURIComponent(code)}`);
    else if (plain(after) !== code) bad.push(`the photo tour button opens listing ${plain(after)}, expected ${code}`);
  }
  const photos = (body.match(/<button\b[^>]*class="ph"/g) || []).length;
  if ((media ?? photos > 0) && !tours.length) bad.push('no button to the photo tour');

  /* the photos open in a viewer with previous, next and close */
  if (photos && !(body.includes('id="lgal"') && body.includes('id="lbx"') && ['pv', 'nx', 'x'].every(c => body.includes(`class="${c}"`)))) bad.push('the photo viewer is not complete');

  /* the page's own share button gives this page's address (the script on the page puts /en in front on English pages) */
  const share = [...body.matchAll(/<button\b[^>]*class="shr"[^>]*>/g)].map(m => m[0]).find(t => /\sdata-page\b/.test(t));
  if (!share) bad.push('no share button for this listing');
  else if (attr(share, 'data-u') !== zhPath || attr(share, 'data-c') !== code) bad.push(`the share button gives ${attr(share, 'data-u')} (${attr(share, 'data-c')}), expected ${zhPath} (${code})`);
  return bad;
}
