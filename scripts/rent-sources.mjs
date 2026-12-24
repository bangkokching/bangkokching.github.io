// Where the rents on a project page come from, shown right under "租金行情和投報率多少？" and in the article on its rent.
// 'let' = agreed rents from units Sean's team let; anything else = asking rents on a public platform.
// Used by build-project-cta.mjs (projects/*.html) and build-articles.mjs (blog/*-rent-yield.html).
// Every project page needs a line here: add one when a project is added (the build stops without it).
import { dict, saveDict } from './db-render.mjs';

const D = dict(), L = D.L;
const listed = (zh, en = zh) => L(`租金來源：泰國公開資料行情顯示（${zh} 刊登價），不是實際成交價。`, `Rent source: public market data in Thailand (${en} asking rents), not agreed rents.`);
const DD = listed('DDproperty'), FW = listed('FazWaz'), PLATFORM = listed('租屋平台', 'rental platform');

const SOURCES = {
  'aspire': L('租金來源：約 14,000 泰銖是實際成交（小靖團隊代管）；其他是泰國公開資料行情顯示（租屋平台刊登價），不是實際成交價。', "Rent source: the figure of about THB 14,000 is an actual letting (managed by Sean's team); the others are public market data in Thailand (rental platform asking rents), not agreed rents."),
  'aspire-huai-khwang': listed('DDproperty、FazWaz', 'DDproperty and FazWaz'),
  'aspire-onnut-station': FW,
  'aspire-sukhumvit-103': FW,
  'cobe-ratchada-rama9': DD,
  'culture-thonglor': DD,
  'eiris-haus': PLATFORM,
  'flo-by-sansiri': DD,
  'goodday-101': L('租金來源：同系列 Good Day 93 的實際成交（小靖團隊的出租紀錄），再依此估算 Good Day 101。', "Rent source: actual lettings at the sister project Good Day 93 (records of Sean's team), used to estimate Good Day 101."),
  'goodday-sukhumvit-93': L('租金來源：實際成交（小靖團隊在這個社區的出租紀錄）。', "Rent source: actual lettings (records of Sean's team in this development)."),
  'klos-ratchada7': FW,
  'life-charoennakhon-sathorn': listed('DDproperty、FazWaz', 'DDproperty and FazWaz'),
  'life-rama4-asoke': FW,
  'life-ratchada-rama9': FW,
  'life-sukhumvit-rama4': listed('租屋平台、FazWaz', 'rental platform and FazWaz'),
  'life-udomsuk-station': FW,
  'love-charoen-nakhon': listed('Savills、FazWaz', 'Savills and FazWaz'),
  'noble-around-sukhumvit-33': DD,
  'noble-be33': FW,
  'noble-emmerse-phromphong': FW,
  'noble-form-thonglor': FW,
  'nue-rama9': FW,
  'quintara-mhyzen-phromphong': DD,
  'rhythm-charoennakhon-iconic': listed('Living Insider'),
  'rhythm-ekkamai-estate': FW,
  'supalai-tyme-charoen-nakhon': FW,
  'thebase-urban-rama9': FW,
  'valles-haus': PLATFORM,
  'via-34': DD,
  'via-61': DD,
  'xelf': DD,
  'xt10-ekkamai': FW,
};
saveDict('rent-sources', D);

/* puts the line after the first heading that matches; safe to run again */
export function withRentSource(html, id, heading) {
  if (!SOURCES[id]) throw new Error(`${id}: no rent source set, add it to scripts/rent-sources.mjs`);
  const s = html.replace(/<!--rent-src-->[\s\S]*?<!--\/rent-src-->/g, '');
  const h = [...s.matchAll(/<h2[^>]*>([^<]*)<\/h2>/g)].find(m => heading.test(m[1]));
  if (!h) throw new Error(`${id}: no rent heading on the page`);
  const at = h.index + h[0].length;
  return s.slice(0, at) + `<!--rent-src--><p class="rent-src" style="margin:0 0 12px;padding:8px 12px;border-left:3px solid var(--gold);background:var(--soft);font-size:14.5px">${SOURCES[id]}</p><!--/rent-src-->` + s.slice(at);
}
