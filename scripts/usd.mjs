// US dollar equivalents in the English articles (/en/blog/): "THB 2.69M" becomes "THB 2.69M (about US$79,000)", and the end of
// the article says which rate was used. scripts/build-en.mjs runs it; the Chinese pages and the baht figures do not change.
// To update the rate, change RATE and its date here, then run: node scripts/build-all.mjs. Also check the articles that write
// US dollars by hand in js/i18n/src/ (search for "US$"): blog-thailand-property-budget-cash, blog-thailand-property-pros-cons.
export const RATE = 34.079, SOURCE = 'Bank of Thailand reference rate', DATE = '28 December 2026';
/* articles whose text already has its own dollar figures, at the rate of the day they are about */
const OWN = { '/blog/thai-baht-20-month-low-2026.html': 'US dollar figures in this article are approximate and use the rate of 18 December 2026, THB 34.159 per US dollar.' };

const MIN = 1000;          // smaller amounts (the entry fee, a train fare, a coffee) stay in baht only, as Sean asked
const MIN_UNIT = 10000;    // the same for prices per square metre, and for table cells
const MAX = 3;             // per paragraph, so that the text stays readable

const UNIT = { ' million': 1e6, M: 1e6, ' billion': 1e9 };
const usd = v => {
  const d = v / RATE, r = d < 100 ? Math.round(d) : d < 1e4 ? Math.round(d / 10) * 10 : d < 1e6 ? Math.round(d / 1000) * 1000 : 0;
  return r ? r.toLocaleString('en-US') : d >= 1e9 ? +(d / 1e9).toFixed(2) + ' billion' : +(d / 1e6).toFixed(d >= 1e8 ? 0 : d >= 1e7 ? 1 : 2) + ' million';
};
const N = String.raw`\d+(?:,\d{3})*(?:\.\d+)?`, U = String.raw`(?: million| billion|M\b)?`;
const AMOUNT = new RegExp(String.raw`(?:THB (${N})(${U})(?:(–| to )(?:THB )?(${N})(${U})(?![\d%]|\.\d))?|(?<![\d,.–])(${N})(${U}) baht\b)`, 'g');
const val = (n, u) => +n.replace(/,/g, '') * (UNIT[u] || 1);

/* s = one piece of text; st = { seen: amounts already converted, left: how many more this paragraph may have } */
export function addUsd(s, st, min = MIN) {
  return s.replace(AMOUNT, (m, a, ua, sep, b, ub, c, uc, at) => {
    const before = s.slice(0, at), after = s.slice(at + m.length);
    if (/[×÷=+−]\s*$/.test(before) || /^\s*[×÷=+−*]/.test(after)) return m; // inside a calculation
    const lo = c ? val(c, uc) : val(a, ua || (b && +a.replace(/,/g, '') < 1000 ? ub : '')), hi = b ? val(b, ub) : 0;
    if (hi && hi <= lo) return m;
    const perUnit = /^\s*(\(.*?\)\s*)?(per|a|\/)\s*(sq m|m²|square met|unit)/i.test(after);
    if (lo < (perUnit ? Math.max(min, MIN_UNIT) : min)) return m;
    const key = lo + '-' + hi;
    if (st.left <= 0 || st.seen.has(key)) return m;
    st.seen.add(key); st.left--;
    const x = usd(lo), y = hi && usd(hi);
    const v = `about US$${x}${y && y !== x ? (sep === '–' && !/[a-z]/.test(x + y) ? '–' : ' to US$') + y : ''}`;
    return before.lastIndexOf('(') > before.lastIndexOf(')') ? `${m}, ${v}` : `${m} (${v})`; // no brackets inside brackets
  });
}

/* the visible text of one article, and the same answers in its FAQ structured data */
export function usdArticle(D, zhPath) {
  if (!/^\/blog\/[\w-]+\.html$/.test(zhPath) || zhPath === '/blog/index.html') return;
  const art = D.querySelector('main article'); if (!art) return;
  const own = OWN[zhPath], page = new Set(); let n = 0;
  if (!own) {
    const texts = (el, st, min) => {
      if (/US\$/.test(el.textContent)) return;
      const w = D.createTreeWalker(el, 4);
      for (let t; (t = w.nextNode());) if (!t.parentElement.closest('a,script,style')) { const v = addUsd(t.data, st, min); if (v !== t.data) { t.data = v; n++; } }
    };
    for (const el of art.querySelectorAll('p,li,td')) {
      if (el.closest('.rel,.src,.author,.note,.small,.faq,thead') || el.querySelector('p,li')) continue;
      if (el.tagName === 'TD' || el.classList.contains('pr')) texts(el, { seen: new Set(), left: 1 }, MIN_UNIT);
      else texts(el, { seen: page, left: MAX });
    }
    for (const d of art.querySelectorAll('.faq details')) { const st = { seen: new Set(), left: MAX }; for (const p of d.querySelectorAll('p,li')) texts(p, st); }
    for (const s of D.querySelectorAll('script[type="application/ld+json"]')) {
      let j; try { j = JSON.parse(s.textContent); } catch { continue; }
      let hit = false;
      for (const g of [].concat(j['@graph'] || j)) if (g && g['@type'] === 'FAQPage') for (const q of [].concat(g.mainEntity || [])) {
        const a = q.acceptedAnswer; if (!a || /US\$/.test(a.text)) continue;
        const v = addUsd(a.text, { seen: new Set(), left: MAX }); if (v !== a.text) { a.text = v; hit = true; }
      }
      if (hit) s.textContent = JSON.stringify(j);
    }
  }
  if (!n && !own && !/US\$/.test(art.textContent)) return;
  const p = D.createElement('p'), notes = art.querySelectorAll('p.note'), last = notes[notes.length - 1];
  p.className = 'note usd-note';
  if (!last) p.setAttribute('style', 'font-size:13px;color:var(--mute)');
  p.textContent = own || `US dollar figures are approximate and for comparison only, converted at THB ${RATE.toFixed(2)} per US dollar (${SOURCE}, ${DATE}). Prices, fees and legal limits are set in baht.`;
  if (last) last.after(p); else art.append(p);
}
