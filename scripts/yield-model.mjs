// The one yield formula used on every project page, area guide and rent article (S, 2026-12-22):
//   gross yield = annual rent / purchase price
//   estimated net yield = (annual rent - annual common fee - annual house management fee) / total initial outlay
//   total initial outlay = purchase price + transfer fee + sinking fund + furniture and appliances
// Vacancy, letting fees, repairs, taxes and other holding costs are not in the figure, and the pages say so.
// The defaults match the calculator on the home page. Each is an assumption, shown as one next to the result.
import { loadProperties } from './property-db.mjs';

export const DEFAULTS = { transferRate: 0.01, sinkPerSqm: 500, furniture: 150000, manageRate: 0.08 };

/* size: sq m, fee: common fee (THB per sq m a month), rents: monthly scenarios, sinkRate: sinking fund (THB per sq m),
   furn: furniture and appliances (0 for a completed project that is handed over furnished) */
export function yieldOf({ price, size, fee, rents, sinkRate = DEFAULTS.sinkPerSqm, furn = DEFAULTS.furniture }) {
  const transfer = price * DEFAULTS.transferRate, sink = sinkRate * size, invest = price + transfer + sink + furn, fee12 = fee * size * 12;
  const rows = rents.map(m => {
    const y = m * 12, manage = y * DEFAULTS.manageRate, net = y - fee12 - manage;
    return { m, y, manage, net, g: y / price, n: net / invest };
  });
  return { price, size, fee, sinkRate, transfer, sink, furn, invest, fee12, rows };
}

export const num = n => Math.round(n).toLocaleString('en-US');
export const pct = x => (Math.round(x * 1000) / 10).toFixed(1) + '%';
/* "4.1% 到 4.7%", or one figure when there is a single scenario; sep is the text between the two */
export const range = (R, k, sep) => { const a = pct(R.rows[0][k]), b = pct(R.rows[R.rows.length - 1][k]); return a === b ? a : a + sep + b; };

/* the cost note under every net yield table, Chinese and English */
export function costNote(R) {
  const wan = n => `${(n / 10000).toLocaleString('en-US', { maximumFractionDigits: 1 })} 萬泰銖`;
  return [
    `試算方式：預估淨投報 =（年租金 − 年度公共管理費 − 年度房屋管理費）÷ 初始總投入成本。初始總投入成本 ${num(R.invest)} 泰銖 = 房屋購買價格 ${num(R.price)} + 過戶費 ${num(R.transfer)}（以房價 1% 計）+ 維修基金（Sinking Fund）${num(R.sink)}（每平方米 ${num(R.sinkRate)} 泰銖）+ 家具及家電費用 ${R.furn ? num(R.furn) : '0（本案為附家具的現房）'}。`,
    `Method: estimated net yield = (annual rent − annual common fee − annual house management fee) ÷ total initial outlay. Total initial outlay of THB ${num(R.invest)} = purchase price ${num(R.price)} + transfer fee ${num(R.transfer)} (1% of the price) + sinking fund ${num(R.sink)} (THB ${num(R.sinkRate)} per sq m) + furniture and appliances ${R.furn ? num(R.furn) : '0 (a completed project handed over furnished)'}.`,
  ];
}
export const ASSUME = [
  '過戶費 1%、房屋管理費 8% 和家具及家電費用都是試算假設，維修基金與公共管理費以建商或管委會公告為準。試算未計入空租期、招租佣金、維修與更換設備、相關稅費和其他持有成本，實際收益會比較低，也不是保證收益。',
  'The 1% transfer fee, the 8% house management fee and the furniture budget are assumptions; the sinking fund and common fee are as set by the developer or juristic person. Vacancies, letting fees, repairs and replacements, taxes and other holding costs are not included, so actual returns will be lower, and none of this is guaranteed.',
];

/* rent figures behind the 11 hand-written project pages (the generated pages keep theirs in scripts/project-pages/) */
export const HAND = {
  'nue-rama9': { size: 26, fee: 55, rents: [15000, 17000], sinkRate: 500 },
  'klos-ratchada7': { size: 26, fee: 70, rents: [15000, 17000] },
  'life-ratchada-rama9': { size: 28, fee: 49, rents: [15000, 17000], sinkRate: 550 },
  'life-rama4-asoke': { size: 26.5, fee: 50, rents: [18000, 20000], sinkRate: 500 },
  'aspire': { size: 27, fee: 45, rents: [14000, 16000], sinkRate: 450 },
  'xelf': { size: 23.75, fee: 49, rents: [15000, 17000], sinkRate: 500 },
  'xt10-ekkamai': { size: 25, fee: 72, rents: [18750], sinkRate: 600 },
  'goodday-101': { size: 26, fee: 56, rents: [9000, 10000, 12500], sinkRate: 550 },
  'life-udomsuk-station': { size: 28, fee: 65, rents: [15800, 17800], sinkRate: 600 },
  'valles-haus': { size: 34, fee: 59, rents: [20400] },
  'love-charoen-nakhon': { size: 26, fee: 45, rents: [15000, 18000], sinkRate: 500 },
};
/* yields of the hand-written pages at the starting price now in data/properties.json */
export function handYields() {
  const by = Object.fromEntries(loadProperties().properties.map(p => [p.property_id, p]));
  return Object.fromEntries(Object.entries(HAND).map(([id, r]) => [id, yieldOf({ ...r, price: by[id].starting_price })]));
}
