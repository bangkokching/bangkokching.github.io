// Writes the phone menu (the ☰ button and its links) into the top bar of every page except the home page, which has its own.
// Chinese pages get it from this file. The other English pages get it from build-en.mjs; the English listing pages
// (written by build-listings.mjs) copy the top bar of en/projects/index.html, so build-all.mjs runs this again after build-en.
// Change a menu link here, add its English to js/i18n/src/core.json ("nav:" keys), then run: node scripts/build-all.mjs
import fs from 'fs';
import path from 'path';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const LINKS = [['/', '首頁'], ['/projects/', '推薦建案'], ['/search/', '搜尋建案與二手屋'], ['/listings/', '中古屋・租屋'], ['/areas/', '區域指南'],
  ['/#calc', '收租試算'], ['/blog/', '小靖專欄'], ['/ebook/', '免費電子書'], ['/faq.html', '買房問答'], ['/#contact', '預約諮詢']];
const MENU = '<details class="mm"><summary aria-label="選單"><i></i><i></i><i></i></summary><div class="mmp">'
  + LINKS.map(([h, t]) => `<a href="${h}">${t}</a>`).join('') + '</div></details>';
const CSS = '/*mm*/.mm{display:none}@media(max-width:640px){.mm{display:block;flex:none}html nav .w{gap:10px}'
  + '.mm summary{list-style:none;box-sizing:border-box;width:44px;height:44px;border:1.5px solid rgba(201,155,70,.6);border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;cursor:pointer}'
  + '.mm summary::-webkit-details-marker{display:none}.mm i{display:block;width:20px;height:2px;border-radius:2px;background:var(--gold2)}'
  + '.mm[open] i:nth-child(1){transform:translateY(7px) rotate(45deg)}.mm[open] i:nth-child(2){opacity:0}.mm[open] i:nth-child(3){transform:translateY(-7px) rotate(-45deg)}'
  + '.mmp{position:absolute;left:0;right:0;top:100%;box-sizing:border-box;display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;padding:12px max(4vw,16px) 16px;background:#0c1a33;border-bottom:1px solid rgba(201,155,70,.35);max-height:calc(100vh - 60px);overflow-y:auto}'
  + '.mmp a{display:flex;align-items:center;min-height:46px;padding:4px 12px;border-radius:10px;text-decoration:none;color:#e6e9ef;font-size:16px;line-height:1.3;background:rgba(255,255,255,.06)}.mmp a:active{color:var(--gold2)}}'
  + '@media(max-width:380px){html nav .sp{gap:8px}html nav .btn{padding:0 11px}html nav .brand small{display:none}}/*mm-end*/';

const RULE = '@media(max-width:640px){nav .sp a:not(.btn){display:none}}';
const NAV = /<nav>[\s\S]*?<\/nav>/, OLD = /<details class="mm">[\s\S]*?<\/details>/, OLDCSS = /\/\*mm\*\/[\s\S]*?\/\*mm-end\*\//;
let n = 0, pages = 0;
const apply = (rel, nav) => {
  const f = path.join(root, rel), s = fs.readFileSync(f, 'utf8');
  if (!s.includes(RULE) || !NAV.test(s)) throw new Error(`${rel}: no top bar to put the menu in`);
  const t = s.replace(OLDCSS, '').replace(RULE, () => RULE + CSS).replace(NAV, nav);
  pages++;
  if (t !== s) { fs.writeFileSync(f, t); n++; }
};
const walk = (d, nav) => { for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) {
  const rel = path.join(d, e.name);
  if (e.isDirectory()) { if (!/^(node_modules|en|img|data|js|scripts|audio|video|\..*)$/.test(rel)) walk(rel, nav); }
  else if (rel.endsWith('.html') && rel !== 'index.html') apply(rel, nav);
} };
walk('', m => m.replace(OLD, '').replace(/<\/div><\/nav>$/, () => MENU + '</div></nav>'));
const en = fs.readFileSync(path.join(root, 'en/projects/index.html'), 'utf8').match(NAV)[0];
if (en.includes('class="mm"')) walk('en/listings', () => en);
console.log(`phone menu: ${pages} pages checked, ${n} updated`);
