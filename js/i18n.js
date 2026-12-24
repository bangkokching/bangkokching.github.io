/* 中文／English language switch.
   The pages are written in Chinese. When English is chosen, this script loads the English dictionary
   (js/i18n/en-*.js) and swaps the text in place, including text the page's own scripts render later.
   A dictionary key is an element's text with its inline children written as ⟦n⟧…⟦/n⟧ (or ⟦n/⟧ when the
   child has no Chinese in it), whitespace collapsed; its value is the English, using the same markers.
   Text with no entry stays in Chinese. To add or fix English, edit js/i18n/src/*.json and run
   node scripts/i18n-build.mjs. To find text that has no English yet, open a page with ?lang=en and
   run [...I18N.missing] in the browser console: each line is a key to add. */
(function () {
  var D = document, H = D.documentElement, LS = 'bc-lang';
  /* English pages live under /en/ (built by scripts/build-en.mjs). The URL decides the language; a visitor who chose
     English before, or an old ?lang=en link, is sent to the /en/ twin of the page. */
  var path = location.pathname, isEn = /^\/en(\/|$)/.test(path), zhPath = isEn ? path.replace(/^\/en/, '') || '/' : path;
  var enURL = function () { return '/en' + zhPath + location.search.replace(/[?&]lang=\w+/, '').replace(/^&/, '?') + location.hash; };
  var qp = (location.search.match(/[?&]lang=(en|zh)\b/) || [])[1], lang = isEn ? 'en' : 'zh', stored = null;
  try { if (qp) localStorage.setItem(LS, qp); else if (isEn) localStorage.setItem(LS, 'en'); stored = localStorage.getItem(LS); } catch (e) { stored = qp; }
  if (!isEn && stored === 'en' && qp !== 'zh' && !window.I18N_BUILD) { H.style.visibility = 'hidden'; location.replace(enURL()); return; }

  var CJK = /[㐀-鿿豈-﫿]/;
  var scope = '', quiet = 0, dict = Object.create(null), outs = new Set(), pats = [], missing = new Set();
  var I = window.I18N = {
    lang: lang, missing: missing,
    add: function (o) { for (var k in o) { dict[k] = o[k]; outs.add(o[k]); } },
    pattern: function (re, fn) { pats.push([re, fn]); },
    t: function (s) { quiet++; try { return tr(s); } finally { quiet--; } },
    set: function (l) {
      try { localStorage.setItem(LS, l); } catch (e) {}
      if (l === lang) return;
      location.href = l === 'en' ? enURL() : zhPath + location.search.replace(/[?&]lang=\w+/, '').replace(/^&/, '?') + location.hash;
    }
  };

  /* switcher: injected into the top bar and the footer of every page */
  var css = '.langsw{display:inline-flex;align-items:center;gap:2px;border:1px solid rgba(201,155,70,.55);border-radius:999px;padding:2px;font-size:13px;line-height:1;flex:none;white-space:nowrap}' +
    '.langsw button{border:0;background:none;color:inherit;font:inherit;font-weight:700;padding:6px 10px;border-radius:999px;cursor:pointer;opacity:.75}' +
    '.langsw button[aria-pressed=true]{background:#c99b46;color:#1a1206;opacity:1}.langsw button:hover{opacity:1}' +
    '@media(max-width:520px){.langsw-top{padding:0;border:0}.langsw-top button[aria-pressed=true]{display:none}.langsw-top button{opacity:1;border:1px solid rgba(201,155,70,.7);padding:7px 9px}}@media(min-width:0px){nav .wrap>.langsw-top{padding:0;border:0}nav .wrap>.langsw-top button[aria-pressed=true]{display:none}nav .wrap>.langsw-top button{opacity:1;border:1px solid rgba(201,155,70,.7);padding:7px 9px}}' +
    '@media(min-width:821px){nav .links{gap:13px}nav .wrap{gap:14px}}@media(min-width:821px) and (max-width:1180px){nav .links{gap:10px;font-size:14px}nav .wrap{gap:10px}}' +
    '@media(max-width:420px){nav .wrap{gap:8px}nav .wrap>.btn{padding:0 10px}nav .langsw-top button{padding:6px 6px}nav .brand{gap:7px}nav .brand img{height:28px}nav .brand b{font-size:16px;white-space:nowrap}nav .brand small{letter-spacing:.04em;white-space:nowrap}}' +
    'footer .wrap>.langsw-foot{grid-column:1/-1;justify-content:flex-start;margin:0}.langsw-foot{display:flex;justify-content:center;align-items:center;gap:10px;margin:18px auto 0;font-size:13px;color:#9aa4b5}' +
    'html.i18n-wait body{opacity:0}body{transition:opacity .15s}';
  if (!window.I18N_BUILD) D.write('<style>' + css + '</style>');
  if (lang === 'en') {
    H.lang = 'en'; H.classList.add('i18n-wait');
    var p = zhPath.replace(/\/index\.html$/, '/'), page;
    if (p === '/') page = 'home';
    else if (/^\/faq(\.html)?$/.test(p)) page = 'faq';
    else if (/^\/privacy(\.html)?$/.test(p)) page = 'privacy';
    else if (/^\/blog\/$/.test(p)) page = 'blog-index';
    else if (/^\/projects\/$/.test(p)) page = 'projects-index';
    else if (/^\/ebook\/$/.test(p)) page = 'ebook-index';
    else if (/^\/areas\/$/.test(p)) page = 'areas-index';
    else { var m = p.match(/^\/(blog|projects|ebook|areas)\/([\w-]+)(\.html)?$/); page = m ? m[1] + '-' + m[2] : ''; }
    var v = '?v=' + ((D.currentScript && D.currentScript.src.split('?v=')[1]) || '1');
    if (!window.I18N_BUILD) D.write('<script src="/js/i18n/en-core.js' + v + '"><\/script>' + (page ? '<script src="/js/i18n/en-' + page + '.js' + v + '" onerror="0"><\/script>' : ''));
    setTimeout(function () { H.classList.remove('i18n-wait'); }, 2500);
  }

  function switcher(cls) {
    var d = D.createElement('div');
    d.className = 'langsw ' + (cls || ''); d.setAttribute('translate', 'no');
    d.setAttribute('role', 'group'); d.setAttribute('aria-label', lang === 'en' ? 'Language' : '語言');
    d.innerHTML = '<button type="button" data-lang="zh" lang="zh-Hant" aria-pressed="' + (lang === 'zh') + '">中文</button>' +
      '<button type="button" data-lang="en" lang="en" aria-pressed="' + (lang === 'en') + '">EN</button>';
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lang]');
      if (b && b.dataset.lang !== lang) { try { window.track && track('language_switch', { language: b.dataset.lang }); } catch (x) {} I.set(b.dataset.lang); }
    });
    return d;
  }
  function placeSwitchers() {
    var nav = D.querySelector('nav');
    if (nav && !nav.querySelector('.langsw')) {
      var sw = switcher('langsw-top'), btn = nav.querySelector('.wrap > .btn, .sp > .btn');
      if (btn) btn.parentNode.insertBefore(sw, btn.nextSibling);
      else (nav.querySelector('.sp') || nav.firstElementChild || nav).appendChild(sw);
    }
    var ft = D.querySelector('footer');
    if (ft && !ft.querySelector('.langsw')) {
      var row = D.createElement('div'); row.className = 'langsw-foot'; row.setAttribute('translate', 'no');
      row.innerHTML = '<span>' + (lang === 'en' ? 'Language' : '語言 Language') + '</span>';
      row.appendChild(switcher());
      (ft.querySelector('.wrap') || ft).appendChild(row);
    }
  }

  /* ---------- translation ---------- */
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, svg: 1, SVG: 1, IFRAME: 1, VIDEO: 1, AUDIO: 1, CANVAS: 1 };
  var INLINE = { A: 1, ABBR: 1, B: 1, BR: 1, CITE: 1, CODE: 1, EM: 1, I: 1, IMG: 1, KBD: 1, MARK: 1, Q: 1, S: 1, SMALL: 1, SPAN: 1, STRONG: 1, SUB: 1, SUP: 1, TIME: 1, U: 1, WBR: 1, svg: 1, SVG: 1, DEL: 1, INS: 1 };
  var ATTRS = ['alt', 'title', 'aria-label', 'placeholder', 'data-alt-text'];
  var norm = function (s) { return s.replace(/\s+/g, ' ').trim(); };
  var hasCJK = function (s) { return CJK.test(s); };

  function tr(key) {
    if (!hasCJK(key)) return null;
    var v = (scope && dict[scope + key]) || dict[key];
    if (v != null) return v;
    if (outs.has(key)) return null;
    for (var i = 0; i < pats.length; i++) {
      var m = key.match(pats[i][0]);
      if (m) { var r = pats[i][1].apply(null, m); if (r != null) return r; }
    }
    if (!quiet) missing.add(key);
    return null;
  }
  function allInline(el) {
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
      if (!INLINE[c.tagName] || c.hasAttribute('translate') || (c.tagName !== 'svg' && c.tagName !== 'SVG' && !allInline(c))) return false;
    }
    return true;
  }
  function directText(el) {
    for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.data.trim()) return true;
    return false;
  }
  function tpl(el) {
    var s = '', n = 0;
    for (var c = el.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) s += c.data;
      else if (c.nodeType === 1) {
        var i = n++;
        s += (c.tagName !== 'svg' && hasCJK(c.textContent)) ? '⟦' + i + '⟧' + tpl(c) + '⟦/' + i + '⟧' : '⟦' + i + '/⟧';
      }
    }
    return s;
  }
  /* build nodes from an English template, reusing (moving) the original child elements */
  function build(el, en) {
    var kids = [], c;
    for (c = el.firstElementChild; c; c = c.nextElementSibling) kids.push(c);
    var frag = D.createDocumentFragment(), re = /⟦(\d+)\/⟧|⟦(\d+)⟧/g, last = 0, m;
    while ((m = re.exec(en))) {
      if (m.index > last) frag.appendChild(D.createTextNode(en.slice(last, m.index)));
      if (m[1] != null) { if (kids[+m[1]]) frag.appendChild(kids[+m[1]]); last = re.lastIndex; continue; }
      var i = +m[2], close = '⟦/' + i + '⟧', depth = 1, j = re.lastIndex, k;
      /* find the matching close marker */
      var open = '⟦' + i + '⟧';
      while (depth) {
        var a = en.indexOf(open, j), b = en.indexOf(close, j);
        if (b < 0) { b = en.length; depth = 0; break; }
        if (a > -1 && a < b) { depth++; j = a + open.length; } else { depth--; k = b; j = b + close.length; }
      }
      var inner = en.slice(re.lastIndex, k), kid = kids[i];
      if (kid) { var sub = build(kid, inner); while (kid.firstChild) kid.removeChild(kid.firstChild); kid.appendChild(sub); frag.appendChild(kid); }
      else frag.appendChild(D.createTextNode(inner.replace(/⟦\/?\d+\/?⟧/g, '')));
      last = re.lastIndex = j;
    }
    if (last < en.length) frag.appendChild(D.createTextNode(en.slice(last)));
    return frag;
  }
  function doText(n) {
    var raw = n.data; if (!hasCJK(raw)) return;
    var v = tr(norm(raw)); if (v == null) return;
    var lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
    n.data = (lead ? ' ' : '') + v + (trail ? ' ' : '');
  }
  function doAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = el.getAttribute(ATTRS[i]);
      if (a && hasCJK(a)) { var v = tr(norm(a)); if (v != null) el.setAttribute(ATTRS[i], v); }
    }
    if (el.tagName === 'A') {
      var h = el.getAttribute('href');
      if (lang === 'en' && h) { var e = enHref(h); if (e !== h) { el.setAttribute('href', e); h = e; } }
      if (h && h.indexOf('oaMessage/') > -1) {
        var q = h.split('/?'), msg; try { msg = decodeURIComponent(q[1] || ''); } catch (e) { msg = ''; }
        if (hasCJK(msg)) { var t = tr(norm(msg)); if (t != null) el.setAttribute('href', q[0] + '/?' + encodeURIComponent(t)); }
      }
    }
    if (el.tagName === 'OPTION' && !el.hasAttribute('value') && hasCJK(el.textContent)) el.setAttribute('value', el.textContent);
    if (el.tagName === 'INPUT' && /^(button|submit|reset)$/.test(el.type) && hasCJK(el.value)) { var w = tr(norm(el.value)); if (w != null) el.value = w; }
  }
  /* a link to a page of this site (not a file) → its English twin under /en/ */
  function enHref(h) {
    var u; try { u = new URL(h, location.href); } catch (e) { return h; }
    if (u.origin !== location.origin || /^\/en(\/|$)/.test(u.pathname) || /^\/(img|js|data|audio|scripts)\//.test(u.pathname) ||
        !/(\/|\.html)$/.test(u.pathname)) return h;
    if (u.pathname === location.pathname && u.hash && h.charAt(0) === '#') return h;
    return '/en' + u.pathname + u.search.replace(/[?&]lang=\w+/, '').replace(/^&/, '?') + u.hash;
  }
  I.enHref = enHref;
  I.head = function () { head(); };

  /* text in the top bar can have a shorter English version, stored under "nav:" + key */
  function walk(el) {
    var prev = scope, p = el.nodeType === 1 ? el : el.parentNode;
    scope = p && p.closest && p.closest('nav') ? 'nav:' : '';
    try { walk1(el); } finally { scope = prev; }
  }
  function walk1(el) {
    if (el.nodeType === 3) { doText(el); return; }
    if (el.nodeType !== 1 || el.getAttribute('translate') === 'no') return;
    if (SKIP[el.tagName]) { if (el.tagName === 'IFRAME' || el.tagName === 'VIDEO') doAttrs(el); return; }
    if (el.tagName === 'NAV' && !scope) { scope = 'nav:'; try { walk1(el); } finally { scope = ''; } return; }
    doAttrs(el);
    var imgs = el.querySelectorAll ? el.querySelectorAll('[alt],[title],[aria-label],[placeholder],a[href*="oaMessage"],option,input') : [];
    var txt = el.textContent;
    if (hasCJK(txt) && el.firstElementChild && allInline(el) && directText(el)) {
      for (var i = 0; i < imgs.length; i++) doAttrs(imgs[i]);
      var key = norm(tpl(el)), v = tr(key);
      if (v != null) { var f = build(el, v); while (el.firstChild) el.removeChild(el.firstChild); el.appendChild(f); return; }
      if (outs.has(key)) return;
      quiet++; for (var q = el.firstChild; q; q = q.nextSibling) walk1(q); quiet--; return;
    } else if (hasCJK(txt) && !el.firstElementChild) {
      for (var t = el.firstChild; t; t = t.nextSibling) if (t.nodeType === 3) doText(t);
      return;
    }
    for (var c = el.firstChild; c; c = c.nextSibling) walk1(c);
  }
  I.walk = walk;

  function head() {
    var t = tr(norm(D.title)); if (t != null) D.title = t;
    var ms = D.querySelectorAll('meta[name=description],meta[property="og:site_name"],meta[property="og:title"],meta[property="og:description"],meta[name="twitter:title"],meta[name="twitter:description"]');
    for (var i = 0; i < ms.length; i++) { var c = ms[i].getAttribute('content'); var v = c && tr(norm(c)); if (v != null) ms[i].setAttribute('content', v); }
  }

  var mo = null;
  function observe() {
    mo = new MutationObserver(function (recs) {
      mo.disconnect();
      var seen = new Set();
      recs.forEach(function (r) {
        if (r.type === 'childList') {
          var t = r.target;
          /* new content inside a sentence-sized element: translate the element as a whole */
          if (t.nodeType === 1 && t !== D.body && allInline(t) && hasCJK(t.textContent)) { if (!seen.has(t)) { seen.add(t); walk(t); } }
          else r.addedNodes.forEach(function (n) { if (!seen.has(n)) { seen.add(n); walk(n.nodeType === 3 && n.parentNode && n.parentNode.nodeType === 1 ? n.parentNode : n); } });
        }
        else if (r.type === 'characterData') { var p = r.target.parentNode; if (p && !seen.has(p)) { seen.add(p); walk(p); } }
        else if (r.type === 'attributes') doAttrs(r.target);
      });
      if (D.title && hasCJK(D.title)) head();
      start();
    });
    start();
  }
  function start() { mo.observe(D.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['alt', 'title', 'aria-label', 'placeholder', 'href'] }); }

  function ready() {
    placeSwitchers();
    if (lang === 'en') { head(); walk(D.body); observe(); }
    H.classList.remove('i18n-wait');
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', ready); else ready();
})();
