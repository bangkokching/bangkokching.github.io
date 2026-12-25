// The thicker sections of the project pages first built in V4.1 (scripts/project-pages/rama4-thonglor.mjs and
// onnut-river-phromphong.mjs), so they meet the older pages' standard: developer 360° tours and videos, a rent and
// yield worksheet, the neighbourhood in depth, pros, cons and a verdict. Rents are Sean's estimates from public rental
// listings (FazWaz, DDproperty, Living Insider), compiled on 2026-12-22; common fees that the developer has not
// published are stated as assumptions. Each text is [Chinese, English]. Merged into the content by
// scripts/build-project-pages.mjs.
const AP_FEE = (n, brand) => [`AP 還沒有公告 ${n} 的管理費，小靖先以 ${brand} 系列常見的每月每平方米約 FEE 泰銖試算，實際以管委會公告為準。`, `AP has not yet published the common fee for ${n}; Sean uses about THB FEE per sq m a month, typical of the ${brand} brand, until the juristic person sets it.`];
const fee = (pair, v) => pair.map(t => t.replace('FEE', v));

export default {
  'life-sukhumvit-rama4': {
    rent: {
      size: 27.2, price: 3890000, rents: [16000, 17500, 19000], fee: 55,
      label: ['約 27 平方米的 1 房', 'a one-bedroom of about 27 sq m'],
      ref: ['BTS Phra Khanong 一帶已完工公寓的刊登租金', 'listed rents at completed condos around BTS Phra Khanong'],
      basis: [
        ['Life Sukhumvit-Rama 4 是預售案，還沒有自己的租金紀錄，我參考同在 BTS Phra Khanong 一帶、已經完工的公寓。小靖整理過的 Aspire Sukhumvit-Rama 4，27 平方米套房月租約 16,000 泰銖，31 到 36 平方米的 1 房約 17,000 到 21,000 泰銖；FazWaz 的區域資料顯示，Phra Khanong 一帶 1 房的一般行情約 20,400 到 22,200 泰銖。', 'Life Sukhumvit-Rama 4 is off-plan and has no rental record of its own yet, so Sean looks at completed condos around BTS Phra Khanong. At Aspire Sukhumvit-Rama 4, which Sean has covered, a 27 sq m studio lets for about THB 16,000 a month and a 31 to 36 sq m one-bedroom for about THB 17,000 to 21,000; FazWaz\'s area data puts a typical one-bedroom around Phra Khanong at about THB 20,400 to 22,200.'],
        ['Life 是 AP 比 Aspire 高一級的品牌，離 BTS 550 公尺，走路約 7 分鐘。27 平方米的 1 房我抓保守 16,000、中間 17,500、樂觀 19,000 泰銖。全案 1,054 戶，交屋時同社區出租的單位多，初期租金不能只看樂觀情境。', 'Life sits a level above Aspire in AP\'s range, and the BTS is 550 m away, about a 7-minute walk. For a 27 sq m one-bedroom Sean uses THB 16,000 (conservative), 17,500 (middle) and 19,000 (optimistic). With 1,054 units, many will come onto the rental market at handover, so early rents should not be judged on the optimistic case alone.'],
      ],
      feeShort: ['以每月每平方米約 55 泰銖試算（AP 尚未公告）', 'at about THB 55 per sq m a month (not yet published by AP)'],
      feeSrc: fee(AP_FEE('Life Sukhumvit-Rama 4', 'Life'), 55),
    },
    deep: [
      ['Life Sukhumvit-Rama 4 在曼谷的哪一區？', 'Where in Bangkok is Life Sukhumvit-Rama 4?', [
        ['建案在 Rama 4 路靠 Phra Khanong 這一段，屬於 Khlong Toei 區，往北走就是 BTS Phra Khanong 和素坤逸路。這一區是通羅、Ekkamai 往東延伸的生活圈，房價和租金比通羅低不少，但到通羅、Ekkamai 只要一兩站。', 'The project is on the Phra Khanong stretch of Rama 4 Road in Khlong Toei district, with BTS Phra Khanong and Sukhumvit Road just to the north. The area is the eastward extension of Thong Lo and Ekkamai: prices and rents are well below Thong Lo, yet Thong Lo and Ekkamai are only one or two stops away.'],
      ], [['BTS Phra Khanong', 'BTS Phra Khanong', '約 550 公尺', 'About 550 m'], ['BTS Ekkamai', 'BTS Ekkamai', '約 1.2 公里', 'About 1.2 km'], ['Summer Hill', 'Summer Hill', '約 550 公尺', 'About 550 m'], ['St. Andrews 國際學校', 'St. Andrews International School', '約 1.2 公里', 'About 1.2 km']]],
      ['附近有什麼工作機會？誰會來租房子？', 'What jobs are nearby, and who rents here?', [
        ['搭 BTS 往市中心，到 Asok 約 10 分鐘，在素坤逸線上班的上班族是主力租客。往西沿 Rama 4 路可以接到 Khlong Toei、One Bangkok 和 Silom 的方向，開車通勤也方便。附近的 St. Andrews 和 Bangkok Prep 國際學校，也帶來外國家庭的租屋需求。', 'Asok is about 10 minutes by BTS, so office workers on the Sukhumvit line are the main tenants. Heading west along Rama 4 Road leads to Khlong Toei, One Bangkok and Silom, which suits drivers too. The nearby St. Andrews and Bangkok Prep international schools add demand from foreign families.'],
      ]],
      ['這個地段有什麼缺點？', 'What are the drawbacks of the location?', [
        ['Rama 4 路車流量大，面向大馬路的戶別要注意噪音。BTS 走路約 7 分鐘，比 Aspire Onnut Station 那種 200 公尺的站旁建案遠一點。Phra Khanong 一帶新建案不少，出租時要和周邊的社區比價。', 'Rama 4 Road carries heavy traffic, so units facing it may be noisy. The BTS is about a 7-minute walk, further than a station-side project such as Aspire Onnut Station at 200 m. Phra Khanong has plenty of new projects, so landlords compete on price with the neighbours.'],
      ]],
    ],
    pros: [['BTS Phra Khanong 約 550 公尺，一兩站到 Ekkamai 和通羅。', 'About 550 m to BTS Phra Khanong, one or two stops from Ekkamai and Thong Lo.'], ['AP 的 Life 品牌，坪數實用，房型從 27 到 60 平方米。', 'AP\'s Life brand with practical layouts from 27 to 60 sq m.'], ['Rama 4 路開車往 Khlong Toei、Silom 方便。', 'Rama 4 Road gives drivers easy access to Khlong Toei and Silom.']],
    cons: [['完工時間官網還沒有公布，預售期的資金安排要先想好。', 'The developer has not published a completion date, so plan your cash flow for the pre-sale period.'], ['全案 1,054 戶，交屋時出租競爭多。', '1,054 units means plenty of rental competition at handover.'], ['面向 Rama 4 路的戶別要注意噪音。', 'Units facing Rama 4 Road may be noisy.']],
    verdict: [['Life Sukhumvit-Rama 4 的優勢是用低於通羅的總價，住在離 Ekkamai、通羅一兩站的位置。適合想搭 BTS 通勤、預算在 400 萬泰銖左右的買家。目前已經開放預售下訂，建議先拿價目表比較樓層和座向，並確認合約上的完工日期再決定。', 'Life Sukhumvit-Rama 4 offers a location one or two stops from Ekkamai and Thong Lo at a price well below Thong Lo. It suits buyers who commute by BTS with a budget of around THB 4M. Pre-sale bookings are now open: get the price list, compare floors and orientations, and check the completion date in the contract before deciding.']],
  },

  'noble-form-thonglor': {
    rent: {
      size: 33, rents: [30000, 35000],
      label: ['33 平方米左右的 1 房', 'a one-bedroom of about 33 sq m'],
      ref: ['FazWaz 上 Noble Form Thonglor 的刊登租金', 'listed rents for Noble Form Thonglor on FazWaz'],
      basis: [
        ['Noble Form Thonglor 已經完工，平台上有不少出租刊登。依 FazWaz 目前的資料，大樓共有 64 筆出租刊登，33 平方米左右的 1 房大多落在 31,000 到 34,000 泰銖，換算每平方米約 880 到 1,190 泰銖。', 'Noble Form Thonglor is complete, and there are plenty of rental listings. FazWaz currently shows 64 units for rent in the building; one-bedrooms of about 33 sq m mostly ask THB 31,000 to 34,000 a month, about THB 880 to 1,190 per sq m.'],
      ],
      table: [['1 房', '1-bed', '約 33 平方米：30,000–35,000 泰銖', 'About 33 sq m: THB 30,000–35,000'], ['大坪數 1 房', 'Large 1-bed', '最高約 55,000 泰銖', 'Up to about THB 55,000'], ['2 房', '2-bed', '約 73,000–75,000 泰銖', 'About THB 73,000–75,000']],
      tableNote: ['資料來源：泰國公開資料行情顯示（FazWaz 刊登租金），刊登價通常比成交價高一點。', 'Source: public market data in Thailand (FazWaz listings); asking rents are usually a little above agreed rents.'],
      noYield: ['530 萬泰銖起價對應的是哪一種房型、多少坪數，目前沒有公開資料，所以小靖先不硬算投報率。拿到你看中的戶別價格後，用 LINE 傳給小靖，可以幫你用實際總價試算毛投報和淨投報。', 'There is no public information on which unit type or size the THB 5.3M starting price buys, so Sean does not force a yield figure. Send the price of the unit you like on LINE and Sean will work out the gross and net yield on the actual price.'],
      feeSrc: ['Noble 官網沒有公開管理費，請以管委會公告為準，用 LINE 詢問時小靖會一起確認。', 'Noble does not publish the common fee; go by the juristic person\'s figure, which Sean will confirm when you ask on LINE.'],
    },
    deep: [
      ['通羅為什麼是曼谷最熱門的住宅區之一？', 'Why is Thong Lo one of Bangkok\'s most sought-after neighbourhoods?', [
        ['通羅（Sukhumvit 55）是曼谷日本人和外國高收入族群最集中的區域之一，巷子裡有大量日本料理、咖啡廳、酒吧和社區商場，生活機能很完整。這也讓通羅的租金是素坤逸線上最高的一段。', 'Thong Lo (Sukhumvit 55) is one of the areas where Bangkok\'s Japanese residents and high-earning expatriates cluster, with Japanese restaurants, cafes, bars and community malls along the soi. That is also why Thong Lo commands some of the highest rents on the Sukhumvit line.'],
        ['Noble Form Thonglor 的賣點是位置：建商型錄寫走路約 1 分鐘到 The Commons、約 100 公尺到 72 Courtyard，這兩個都是通羅最有名的社區商場。', 'Noble Form Thonglor\'s selling point is its position: the brochure puts The Commons about a minute\'s walk away and 72 Courtyard about 100 m away, two of Thong Lo\'s best-known community malls.'],
      ]],
      ['誰會來租通羅的房子？', 'Who rents in Thong Lo?', [
        ['主力是日本和歐美的外派人員、在素坤逸一帶工作的高收入上班族，以及喜歡通羅生活圈的年輕專業人士。通羅的租客對裝潢、管理和公設的要求比較高，屋況和家具會直接影響租金。', 'The main tenants are Japanese and Western expatriates, well-paid professionals working along Sukhumvit and young professionals drawn to the Thong Lo scene. They expect good finishes, management and facilities, so condition and furniture have a direct effect on rent.'],
      ]],
      ['這個地段有什麼缺點？', 'What are the drawbacks of the location?', [
        ['通羅路尖峰時間塞車很嚴重，建商沒有公布到 BTS Thong Lo 的實際距離，看屋時可以實際走一次。通羅的單價高，租金雖然也高，但換算投報率不一定比外圍的區域好。', 'Thong Lo Road jams badly at rush hour, and the developer has not published the actual distance to BTS Thong Lo, so walk it when you view. Prices per square metre are high, so even with high rents the yield is not necessarily better than in outer areas.'],
      ]],
    ],
    pros: [['走路約 1 分鐘到 The Commons，在通羅生活圈正中間。', 'About a minute\'s walk to The Commons, in the heart of Thong Lo.'], ['已完工，可以直接看現房和景觀。', 'Complete, so you can see the actual unit and view.'], ['有 Fullplex 挑高格局，選擇比一般單層多。', 'Fullplex double-height layouts add choice beyond standard units.']],
    cons: [['Noble 官網沒有公開價格，530 萬起是參考市場價格後確認的起價。', 'Noble does not publish prices; the THB 5.3M start was confirmed against market prices.'], ['通羅路尖峰時間塞車嚴重。', 'Thong Lo Road jams badly at rush hour.'], ['單價高，投報率要用實際總價仔細算。', 'High prices per sq m mean the yield needs careful working on the actual price.']],
    verdict: [['Noble Form Thonglor 適合想住在通羅核心、重視生活圈和品牌的買家，也適合鎖定外派租客的長期持有。已完工是它的優勢，可以實際看房再決定；建議先確認你看中戶別的實際價格，再算投報。', 'Noble Form Thonglor suits buyers who want to live in the heart of Thong Lo and value the neighbourhood and the brand, and long-term holders targeting expatriate tenants. Being complete is an advantage, since you can see before you buy; confirm the actual price of the unit you like before working out the yield.']],
  },

  'culture-thonglor': {
    rent: {
      size: 26, price: 7240000, rents: [22000, 23500, 25000], fee: 80,
      label: ['約 26 平方米的套房', 'a studio of about 26 sq m'],
      ref: ['DDproperty 上 Culture Thonglor 的刊登租金', 'listed rents for Culture Thonglor on DDproperty'],
      basis: [
        ['Culture Thonglor 已經完工，DDproperty 上有 20 筆左右的出租刊登。25 到 26 平方米的套房月租大多是 22,000 到 25,000 泰銖，32 到 34 平方米的 1 房約 30,000 到 32,000 泰銖，38 到 42 平方米約 35,000 到 39,000 泰銖。', 'Culture Thonglor is complete, and DDproperty shows about 20 rental listings. Studios of 25 to 26 sq m mostly ask THB 22,000 to 25,000 a month, one-bedrooms of 32 to 34 sq m about THB 30,000 to 32,000, and 38 to 42 sq m about THB 35,000 to 39,000.'],
        ['以官網最小的 26 平方米房型來算，我抓保守 22,000、中間 23,500、樂觀 25,000 泰銖。這裡假設 724 萬泰銖的起價買到的是 26 平方米的房型，實際以你看中戶別的價格為準。', 'For the smallest 26 sq m unit on the developer\'s site, Sean uses THB 22,000, 23,500 and 25,000. This assumes the THB 7.24M starting price buys a 26 sq m unit; the price of the unit you choose prevails.'],
      ],
      table: [['套房', 'Studio', '25–26 平方米：22,000–25,000 泰銖', '25–26 sq m: THB 22,000–25,000'], ['1 房', '1-bed', '32–34 平方米：30,000–32,000 泰銖', '32–34 sq m: THB 30,000–32,000'], ['大 1 房', 'Large 1-bed', '38–42 平方米：35,000–39,000 泰銖', '38–42 sq m: THB 35,000–39,000']],
      tableNote: ['資料來源：泰國公開資料行情顯示（DDproperty 刊登租金），刊登價通常比成交價高一點。', 'Source: public market data in Thailand (DDproperty listings); asking rents are usually a little above agreed rents.'],
      feeShort: ['以每月每平方米約 80 泰銖試算（Ananda 未公開）', 'at about THB 80 per sq m a month (not published by Ananda)'],
      feeSrc: ['Ananda 官網沒有公開管理費，小靖先以通羅新大樓常見的每月每平方米約 80 泰銖試算，實際以管委會公告為準。', 'Ananda does not publish the common fee; Sean uses about THB 80 per sq m a month, typical of new Thong Lo towers, until confirmed by the juristic person.'],
    },
    deep: [
      ['Culture Thonglor 在通羅的哪個位置？', 'Where in Thong Lo is Culture Thonglor?', [
        ['建案在 Sukhumvit 59 巷，離 BTS Thong Lo 約 250 公尺，是通羅一帶離捷運最近的新大樓之一。往西一站是 Phrom Phong 的 EM District 商圈，Benchasiri 和 Benchakitti 兩個大公園也都在附近。', 'The project is on Sukhumvit Soi 59, about 250 m from BTS Thong Lo, one of the closest new towers to the station. One stop west is the EM District around Phrom Phong, and Benchasiri and Benchakitti parks are both nearby.'],
      ], [['BTS Thong Lo', 'BTS Thong Lo', '約 250 公尺', 'About 250 m'], ['BTS Phrom Phong（EM District）', 'BTS Phrom Phong (EM District)', '一站', 'One stop']]],
      ['誰會來租 Culture Thonglor？', 'Who rents at Culture Thonglor?', [
        ['Culture 主打 24 小時共享工作空間和清潔、洗衣服務，很適合單身的外派人員、遠端工作者和在素坤逸上班的年輕專業人士。房型以 26 到 32 平方米為主，正好是這類租客最常找的大小。', 'Culture is built around a 24-hour co-working space and cleaning and laundry services, which suits single expatriates, remote workers and young professionals working on Sukhumvit. Most units are 26 to 32 sq m, exactly the size these tenants look for.'],
      ]],
      ['這個地段有什麼缺點？', 'What are the drawbacks of the location?', [
        ['通羅的單價高，小坪數總價就要 700 萬泰銖以上，換算投報率比外圍區域低。附近同樣小坪數的新大樓不少，出租時要靠屋況和家具拉開差距。', 'Thong Lo prices are high, so even a small unit costs over THB 7M and the yield is lower than in outer areas. There are many similar small units in new towers nearby, so condition and furniture make the difference when letting.'],
      ]],
    ],
    pros: [['BTS Thong Lo 約 250 公尺。', 'About 250 m to BTS Thong Lo.'], ['24 小時共享工作空間、清潔與洗衣服務。', '24-hour co-working space plus cleaning and laundry services.'], ['已完工，出租刊登多、租金行情透明。', 'Complete, with many rental listings and transparent rents.']],
    cons: [['Ananda 官網沒有公開售價和管理費。', 'Ananda does not publish prices or the common fee.'], ['總價高，預估淨投報約 2.9% 到 3.4%。', 'High prices put the estimated net yield at about 2.9% to 3.4%.'], ['小坪數為主，家庭客群比較少。', 'Mostly small units, with few family tenants.']],
    verdict: [['Culture Thonglor 適合想要捷運站旁、通羅地址、以小坪數出租給單身外派或上班族的買家。投報率不算高，優勢是離 BTS 近、又在通羅；建議和附近同樣小坪數的大樓比較每平方米價格後再決定。', 'Culture Thonglor suits buyers who want a Thong Lo address next to the BTS and plan to let a small unit to single expatriates or professionals. The yield is modest; its strengths are being close to the BTS and in Thong Lo. Compare the price per square metre with similar small units nearby before deciding.']],
  },

  'via-61': {
    rent: {
      size: 50, price: 15000000, rents: [55000, 60000, 65000], fee: 100,
      label: ['約 50 到 53 平方米的 1 房', 'a one-bedroom of about 50 to 53 sq m'],
      ref: ['DDproperty 上 VIA 61 的刊登租金', 'listed rents for VIA 61 on DDproperty'],
      basis: [
        ['VIA 61 已經有出租刊登。依 DDproperty 目前的資料，53 平方米的 1 房月租約 59,000 到 65,000 泰銖，99 到 101 平方米的 2 房約 100,000 到 135,000 泰銖。', 'VIA 61 already has rental listings. DDproperty currently shows one-bedrooms of 53 sq m at about THB 59,000 to 65,000 a month and two-bedrooms of 99 to 101 sq m at about THB 100,000 to 135,000.'],
        ['以 1,500 萬泰銖的起價、約 50 平方米的 1 房來算，我抓保守 55,000、中間 60,000、樂觀 65,000 泰銖。這裡假設起價買到的是最小的 1 房。', 'Taking the THB 15M starting price for a one-bedroom of about 50 sq m, Sean uses THB 55,000, 60,000 and 65,000. This assumes the starting price buys the smallest one-bedroom.'],
      ],
      table: [['1 房', '1-bed', '約 53 平方米：59,000–65,000 泰銖', 'About 53 sq m: THB 59,000–65,000'], ['2 房', '2-bed', '99–101 平方米：100,000–135,000 泰銖', '99–101 sq m: THB 100,000–135,000'], ['大 2 房', 'Large 2-bed', '約 126–135 平方米：95,000–135,000 泰銖', 'About 126–135 sq m: THB 95,000–135,000']],
      tableNote: ['資料來源：泰國公開資料行情顯示（DDproperty 刊登租金），刊登價通常比成交價高一點。', 'Source: public market data in Thailand (DDproperty listings); asking rents are usually a little above agreed rents.'],
      feeShort: ['以每月每平方米約 100 泰銖試算（尚未公開）', 'at about THB 100 per sq m a month (not yet published)'],
      feeSrc: ['Sansiri 官網沒有公開 VIA 61 的管理費，小靖先以曼谷低密度豪宅常見的每月每平方米約 100 泰銖試算，實際以管委會公告為準。', 'Sansiri does not publish VIA 61\'s common fee; Sean uses about THB 100 per sq m a month, typical of low-density luxury buildings in Bangkok, until confirmed by the juristic person.'],
    },
    deep: [
      ['VIA 61 在 Ekkamai 的哪個位置？', 'Where in Ekkamai is VIA 61?', [
        ['建案在 Sukhumvit 61 巷，夾在 Ekkamai 和通羅之間，離 BTS Ekkamai 約 370 公尺、BTS Thong Lo 約 750 公尺。巷子比主幹道安靜，但走出來就是素坤逸路的商圈。', 'The project is on Sukhumvit Soi 61, between Ekkamai and Thong Lo, about 370 m from BTS Ekkamai and 750 m from BTS Thong Lo. The soi is quieter than the main roads, yet Sukhumvit\'s shops are just around the corner.'],
      ], [['BTS Ekkamai', 'BTS Ekkamai', '約 370 公尺', 'About 370 m'], ['BTS Thong Lo', 'BTS Thong Lo', '約 750 公尺', 'About 750 m'], ['Sukhumvit 醫院', 'Sukhumvit Hospital', '約 750 公尺', 'About 750 m'], ['St. Andrews 國際學校', 'St. Andrews International School', '約 1.4 公里', 'About 1.4 km']]],
      ['誰會來租 VIA 61？', 'Who rents at VIA 61?', [
        ['大坪數的 1 房和 2 房，主力租客是外派主管、外國家庭和重視隱私的高收入族群。全案只有 57 戶，住戶少、公設不擁擠，是這類租客最在意的條件。', 'With large one- and two-bedrooms, the main tenants are expatriate executives, foreign families and high earners who value privacy. With only 57 units, there are few residents and the facilities are never crowded, which these tenants care about most.'],
      ]],
      ['這個地段有什麼缺點？', 'What are the drawbacks of the location?', [
        ['豪宅的總價高，租客群比較窄，空租期可能比小坪數長。Ekkamai 和通羅一帶的豪宅選擇多，出租時要和同等級的大樓比較裝潢和景觀。', 'Luxury prices mean a narrower pool of tenants, and vacancies can last longer than for small units. Ekkamai and Thong Lo have many luxury options, so you compete on finishes and views with buildings of the same level.'],
      ]],
    ],
    pros: [['全案只有 57 戶，隱私和管理品質好。', 'Only 57 units, for privacy and well-run management.'], ['BTS Ekkamai 約 370 公尺。', 'About 370 m to BTS Ekkamai.'], ['房型都是大坪數，有 Penthouse 可選。', 'All units are generously sized, with penthouses available.']],
    cons: [['總價 1,500 萬泰銖起，租客群比較窄。', 'From THB 15M, so the tenant pool is narrower.'], ['空租期可能比小坪數長。', 'Vacancies can be longer than for small units.'], ['管理費還沒公開。', 'The common fee has not been published.']],
    verdict: [['VIA 61 適合想要低密度、大坪數，在 Ekkamai 和通羅之間自住的買家，也適合鎖定外派主管的長期出租。它的價值在稀少的戶數和地段，不適合追求高投報的小資投資人。', 'VIA 61 suits buyers who want a low-density, spacious home between Ekkamai and Thong Lo, and long-term landlords targeting expatriate executives. Its value lies in its scarcity and location; it is not for small investors chasing a high yield.']],
  },

  'via-34': {
    rent: {
      size: 45, rents: [65000, 70000],
      label: ['約 45 平方米的 1 房', 'a one-bedroom of about 45 sq m'],
      ref: ['DDproperty 上 VIA 34 的刊登租金', 'listed rents for VIA 34 on DDproperty'],
      basis: [
        ['VIA 34 已經完工，DDproperty 上有不少出租刊登。依目前的資料，45 平方米的 1 房月租約 65,000 到 70,000 泰銖，87 到 94 平方米的 2 房約 125,000 到 135,000 泰銖，146 到 152 平方米的 3 房約 210,000 到 220,000 泰銖。', 'VIA 34 is complete and has many rental listings on DDproperty. One-bedrooms of 45 sq m currently ask about THB 65,000 to 70,000 a month, two-bedrooms of 87 to 94 sq m about THB 125,000 to 135,000, and three-bedrooms of 146 to 152 sq m about THB 210,000 to 220,000.'],
      ],
      table: [['1 房', '1-bed', '約 45 平方米：65,000–70,000 泰銖', 'About 45 sq m: THB 65,000–70,000'], ['2 房', '2-bed', '87–94 平方米：125,000–135,000 泰銖', '87–94 sq m: THB 125,000–135,000'], ['大 2 房', 'Large 2-bed', '103–125 平方米：150,000–180,000 泰銖', '103–125 sq m: THB 150,000–180,000'], ['3 房', '3-bed', '146–152 平方米：210,000–220,000 泰銖', '146–152 sq m: THB 210,000–220,000']],
      tableNote: ['資料來源：泰國公開資料行情顯示（DDproperty 刊登租金），刊登價通常比成交價高一點。', 'Source: public market data in Thailand (DDproperty listings); asking rents are usually a little above agreed rents.'],
      noYield: ['Sansiri 只公布 2,200 萬到 5,200 萬泰銖的價格區間，沒有公布每個房型對應的價格，所以小靖先不硬算投報率。拿到你看中的戶別價格後，用 LINE 傳給小靖，可以幫你用實際總價試算。', 'Sansiri publishes only a price range of THB 22M to 52M, not the price of each unit type, so Sean does not force a yield figure. Send the price of the unit you like on LINE and Sean will work it out on the actual price.'],
      feeSrc: ['Sansiri 官網沒有公開 VIA 34 的管理費，請以管委會公告為準，用 LINE 詢問時小靖會一起確認。', 'Sansiri does not publish VIA 34\'s common fee; go by the juristic person\'s figure, which Sean will confirm when you ask on LINE.'],
    },
    deep: [
      ['VIA 34 在哪一區？', 'Where is VIA 34?', [
        ['建案在 Sukhumvit 34 巷，離 BTS Thong Lo 約 350 公尺，在素坤逸路南側。往西約 1.1 公里是 EM District，附近有 Wells 國際學校和 Samitivej 醫院，是外國家庭很集中的生活圈。', 'The project is on Sukhumvit Soi 34, about 350 m from BTS Thong Lo, on the south side of Sukhumvit Road. The EM District is about 1.1 km west, and Wells International School and Samitivej Hospital are nearby, in an area popular with foreign families.'],
      ], [['BTS Thong Lo', 'BTS Thong Lo', '約 350 公尺', 'About 350 m'], ['EM District', 'EM District', '約 1.1 公里', 'About 1.1 km'], ['Wells 國際學校', 'Wells International School', '約 900 公尺', 'About 900 m'], ['Samitivej Sukhumvit', 'Samitivej Sukhumvit', '約 1.3 公里', 'About 1.3 km']]],
      ['誰會來租 VIA 34？', 'Who rents at VIA 34?', [
        ['大坪數、寵物友善，主力租客是帶小孩或養寵物的外國家庭和外派主管。曼谷能養寵物的豪宅不多，寵物友善是它出租時很實際的優勢。', 'Large and pet-friendly, it appeals mainly to foreign families with children or pets and to expatriate executives. Few luxury buildings in Bangkok allow pets, which gives it a real advantage when letting.'],
      ]],
      ['這個地段有什麼缺點？', 'What are the drawbacks of the location?', [
        ['總價 2,200 萬泰銖起，租客群窄，空租期可能比較長。Sukhumvit 34 巷車流不大，但出巷子到素坤逸路尖峰時間會塞。', 'From THB 22M, the tenant pool is narrow and vacancies can be longer. Soi 34 itself is quiet, but getting out onto Sukhumvit Road jams at rush hour.'],
      ]],
    ],
    pros: [['全案只有 45 戶，低層、隱私好。', 'Only 45 units in a low-rise building, with real privacy.'], ['寵物友善，在曼谷豪宅中少見。', 'Pet-friendly, rare among Bangkok luxury buildings.'], ['2025 年完工，可以直接看現房。', 'Completed in 2025, so you can see the actual units.']],
    cons: [['總價高，租客群窄。', 'High prices and a narrow tenant pool.'], ['建商沒有公布各房型價格和管理費。', 'The developer does not publish unit prices or the common fee.']],
    verdict: [['VIA 34 適合要養寵物、想要低層大坪數、在通羅自住的家庭，也適合鎖定外國家庭的長期出租。決定前，建議先確認你看中戶別的實際價格和管理費，再算持有成本。', 'VIA 34 suits families with pets who want a spacious low-rise home in Thong Lo, and long-term landlords targeting foreign families. Before deciding, confirm the actual price and common fee of the unit you like and work out the holding costs.']],
  },

  'aspire-onnut-station': {
    tours: { items: [['Aspire Onnut Station 360° 導覽（建商官方）', 'Aspire Onnut Station 360° tour (developer)', 'https://dp-studio.com/virtualtours/aspire-onnut-station/']] },
    videos: [['QT7_RnVwVro', 'AP Thailand 官方影片：Aspire Onnut Station', 'AP Thailand official video: Aspire Onnut Station']],
    rent: {
      size: 27, price: 3990000, rents: [15000, 16500, 18000], fee: 50,
      label: ['約 27 平方米的 1 房', 'a one-bedroom of about 27 sq m'],
      ref: ['FazWaz 上 Aspire Onnut Station 與 Phra Khanong 一帶的刊登租金', 'listed rents at Aspire Onnut Station and around Phra Khanong on FazWaz'],
      basis: [
        ['Aspire Onnut Station 平台上已經有出租刊登。依 FazWaz 目前的資料，大樓裡各單位的刊登租金換算每平方米約 594 到 914 泰銖，35 平方米的 1 房 Plus 有 29,000 泰銖的刊登；Phra Khanong 一帶 1 房的一般行情約 20,400 到 22,200 泰銖。', 'Aspire Onnut Station already has rental listings. FazWaz currently shows asking rents in the building of about THB 594 to 914 per sq m, including a 35 sq m one-bedroom Plus at THB 29,000; a typical one-bedroom around Phra Khanong is about THB 20,400 to 22,200.'],
        ['27 平方米的 1 房坪數比較小，我抓每平方米約 555 到 670 泰銖，也就是保守 15,000、中間 16,500、樂觀 18,000 泰銖。離 BTS 只有 200 公尺是它出租時最大的優勢。', 'A 27 sq m one-bedroom is small, so Sean uses about THB 555 to 670 per sq m: THB 15,000, 16,500 and 18,000. Being 200 m from the BTS is its biggest advantage when letting.'],
      ],
      feeShort: ['以每月每平方米約 50 泰銖試算（AP 尚未公告）', 'at about THB 50 per sq m a month (not yet published by AP)'],
      feeSrc: fee(AP_FEE('Aspire Onnut Station', 'Aspire'), 50),
    },
    deep: [
      ['On Nut 為什麼是租屋熱門的一站？', 'Why is On Nut such a popular rental stop?', [
        ['從 On Nut 搭 BTS 到 Asok 約 15 分鐘，房價和租金都比 Phra Khanong 以西低，Lotus\'s、Big C 和 Century 商場就在站旁，生活機能完整，很受上班族和外國年輕租客歡迎。', 'Asok is about 15 minutes from On Nut by BTS, prices and rents are below those west of Phra Khanong, and Lotus\'s, Big C and the Century mall are by the station, so it is popular with office workers and young foreign tenants.'],
      ], [['BTS On Nut', 'BTS On Nut', '約 200 公尺', 'About 200 m'], ['Lotus\'s Sukhumvit 50', 'Lotus\'s Sukhumvit 50', '約 200 公尺', 'About 200 m'], ['Si Rat 快速道路', 'Si Rat Expressway', '約 450 公尺', 'About 450 m'], ['Wells 國際學校 On Nut', 'Wells International School On Nut', '約 1.5 公里', 'About 1.5 km']]],
      ['這個地段有什麼缺點？', 'What are the drawbacks of the location?', [
        ['On Nut 站附近新舊建案非常多，出租競爭激烈，屋況、樓層和家具會影響租金。建案在素坤逸路上，面向大馬路和 BTS 軌道的戶別要注意噪音。', 'On Nut has a great many old and new projects, so competition for tenants is intense, and condition, floor and furniture affect the rent. The project is on Sukhumvit Road, so units facing the road and the BTS track may be noisy.'],
      ]],
    ],
    pros: [['BTS On Nut 約 200 公尺，是這一區離捷運最近的新建案之一。', 'About 200 m to BTS On Nut, one of the closest new projects to the station.'], ['樓下就是 Lotus\'s，Si Rat 快速道路約 450 公尺。', 'Lotus\'s is below and the Si Rat Expressway about 450 m away.'], ['有獨立停車樓，282 個車位。', 'A separate car park with 282 spaces.']],
    cons: [['On Nut 出租競爭激烈。', 'Rental competition at On Nut is intense.'], ['面向素坤逸路的戶別要注意噪音。', 'Units facing Sukhumvit Road may be noisy.']],
    verdict: [['Aspire Onnut Station 的優勢是捷運站旁的位置和入門總價，適合每天搭 BTS 通勤的自住買家，也適合鎖定上班族租客的投資人。投報率屬於中等，建議挑高樓層、避開大馬路面，出租時比較有競爭力。', 'Aspire Onnut Station\'s strengths are its station-side position and entry-level price. It suits owner-occupiers who commute by BTS and investors targeting office workers. The yield is middling; a higher floor away from the main road will let more competitively.']],
  },

  'aspire-sukhumvit-103': {
    rent: {
      size: 27, price: 2990000, rents: [11000, 12500, 14000], fee: 50,
      label: ['約 27 平方米的 1 房', 'a one-bedroom of about 27 sq m'],
      ref: ['FazWaz 上 Bang Chak 到 Udomsuk 一帶的租金行情', 'FazWaz rent data for Bang Chak to Udomsuk'],
      basis: [
        ['Aspire Sukhumvit 103 還沒完工，我參考 Sukhumvit 101 到 Udomsuk 一帶的租金。依 FazWaz 的區域資料，Bang Chak 一帶 1 房的一般行情約 15,100 泰銖，半數刊登落在 12,100 到 17,400 泰銖之間。', 'Aspire Sukhumvit 103 is not yet complete, so Sean looks at rents from Sukhumvit 101 to Udomsuk. FazWaz\'s area data puts a typical one-bedroom around Bang Chak at about THB 15,100, with half of listings between THB 12,100 and 17,400.'],
        ['它離 BTS Udom Suk 約 900 公尺，比站旁的建案遠，坪數也偏小，我抓保守 11,000、中間 12,500、樂觀 14,000 泰銖。寵物友善的 C、D 棟，出租時可以多一點議價空間。', 'At about 900 m from BTS Udom Suk, further than station-side projects, and with smallish units, Sean uses THB 11,000, 12,500 and 14,000. The pet-friendly Buildings C and D give a little more room on rent.'],
      ],
      feeShort: ['以每月每平方米約 50 泰銖試算（AP 尚未公告）', 'at about THB 50 per sq m a month (not yet published by AP)'],
      feeSrc: fee(AP_FEE('Aspire Sukhumvit 103', 'Aspire'), 50),
    },
    deep: [
      ['Udomsuk 一帶的生活機能怎麼樣？', 'What is daily life like around Udomsuk?', [
        ['Udomsuk（Sukhumvit 103）在 BTS 素坤逸線東段，往北是 Bangkok Mall 和 Cloud 11、True Digital Park 一帶的新商業區，往南接 Bang Na 和 BITEC 展覽中心。MRT 黃線的 Si Udom 站也在附近，可以往 Srinakarin 方向。', 'Udomsuk (Sukhumvit 103) is on the eastern section of the BTS Sukhumvit line, with Bangkok Mall and the new business district around Cloud 11 and True Digital Park to the north and Bang Na and the BITEC exhibition centre to the south. The MRT Yellow Line\'s Si Udom station is nearby, heading towards Srinakarin.'],
      ], [['BTS Udom Suk', 'BTS Udom Suk', '約 900 公尺', 'About 900 m'], ['Bangkok Mall', 'Bangkok Mall', '約 1.5 公里', 'About 1.5 km'], ['Cloud 11', 'Cloud 11', '約 1.7 公里', 'About 1.7 km'], ['Berkeley 國際學校', 'Berkeley International School', '約 1 公里', 'About 1 km']]],
      ['誰會來租這裡？', 'Who rents here?', [
        ['附近 Cloud 11 和 True Digital Park 的上班族、在 Bang Na 一帶工作的人，以及要養寵物的租客。曼谷可以養寵物的公寓很少，Aspire 103 的 C、D 棟有寵物美容、遊戲室和寵物花園，在這一區很少見。', 'Office workers at Cloud 11 and True Digital Park, people working around Bang Na, and tenants with pets. Few Bangkok condos allow pets, and Buildings C and D at Aspire 103 have pet grooming, a playroom and a pet garden, which is rare in the area.'],
      ]],
      ['這個地段有什麼缺點？', 'What are the drawbacks of the location?', [
        ['離 BTS 約 900 公尺，走路要 10 分鐘以上。Udomsuk 的租金比市中心低，以 299 萬泰銖來算投報率屬於中等。全案 1,126 戶，交屋時出租競爭多。', 'The BTS is about 900 m away, more than 10 minutes on foot. Rents in Udomsuk are below the centre, so the yield at THB 2.99M is middling. With 1,126 units, there will be plenty of competition at handover.'],
      ]],
    ],
    pros: [['寵物友善棟有寵物美容、遊戲室和寵物花園。', 'Pet-friendly buildings with grooming, a playroom and a pet garden.'], ['公設總面積超過 6,000 平方米。', 'Over 6,000 sq m of facilities.'], ['總價 299 萬泰銖起，門檻低。', 'From THB 2.99M, a low entry price.']],
    cons: [['離 BTS Udom Suk 約 900 公尺。', 'About 900 m from BTS Udom Suk.'], ['全案 1,126 戶，出租競爭多。', '1,126 units means plenty of rental competition.']],
    verdict: [['Aspire Sukhumvit 103 最適合要養寵物的自住買家，或想用 300 萬泰銖左右鎖定寵物租客的投資人。它不是捷運站旁的建案，買之前可以實際走一次到 BTS 的路線，再決定能不能接受。', 'Aspire Sukhumvit 103 suits owner-occupiers with pets, and investors who want to target pet owners for around THB 3M. It is not next to a station, so walk the route to the BTS before deciding whether it works for you.']],
  },

  'goodday-sukhumvit-93': {
    rent: {
      size: 26, price: 1750000, rents: [9000, 10500, 12000], fee: 56, furn: 0,
      label: ['26 平方米的 1 房', 'a 26 sq m one-bedroom'],
      let: true,
      ref: ['Good Day Sukhumvit 93 的實際出租成交', 'actual lettings at Good Day Sukhumvit 93'],
      basis: [
        ['Good Day Sukhumvit 93 已經完工、附家具交屋。小靖實際帶客戶出租過這裡，26 平方米 1 房的成交租金大約在 9,000 到 12,000 泰銖之間，依樓層、座向和屋況不同。', 'Good Day Sukhumvit 93 is complete and handed over furnished. Sean has let units here for clients, and 26 sq m one-bedrooms have let for about THB 9,000 to 12,000 a month depending on floor, orientation and condition.'],
        ['所以我抓保守 9,000、中間 10,500、樂觀 12,000 泰銖。總價低是它的投報率看起來比較高的原因，但租金本身不高，空租一兩個月的影響也比較大。', 'Sean therefore uses THB 9,000, 10,500 and 12,000. The low price is why the yield looks higher, but the rent itself is modest, so a month or two of vacancy weighs more heavily.'],
      ],
      feeShort: ['以每月每平方米約 56 泰銖試算', 'at about THB 56 per sq m a month'],
      feeSrc: ['Good Day Sukhumvit 93 的管理費請以管委會公告為準，小靖先以同系列 Good Day 101 在房產平台 Aster of Asia 刊登的每月每平方米約 56 泰銖試算。', 'Go by the juristic person\'s figure for Good Day Sukhumvit 93; Sean uses about THB 56 per sq m a month, the figure Aster of Asia lists for the sister project Good Day 101.'],
    },
    deep: [
      ['Good Day 93 在曼谷的哪一區？', 'Where in Bangkok is Good Day 93?', [
        ['建案在 Sukhumvit 93 巷內，屬於 Bang Chak 一帶，最近的捷運是 BTS Bang Chak，約 1.3 公里。這一區是 On Nut 往東延伸的住宅區，生活機能以在地市場、超市和小吃為主。', 'The project is inside Sukhumvit Soi 93 in the Bang Chak area; the nearest station is BTS Bang Chak, about 1.3 km away. The area is a residential extension east of On Nut, with local markets, supermarkets and street food.'],
      ], [['BTS Bang Chak', 'BTS Bang Chak', '約 1.3 公里', 'About 1.3 km'], ['BTS On Nut', 'BTS On Nut', '約 2.1 公里', 'About 2.1 km'], ['Big C On Nut', 'Big C On Nut', '約 2.8 公里', 'About 2.8 km']]],
      ['誰會來租這裡？', 'Who rents here?', [
        ['預算有限的上班族、學生，以及在 On Nut 到 Punnawithi 一帶工作的人。附家具交屋，房東不用再花錢買家具，可以很快開始出租。', 'Office workers and students on a budget, and people working between On Nut and Punnawithi. Units are handed over furnished, so landlords can start letting quickly without buying furniture.'],
      ]],
      ['這個地段有什麼缺點？', 'What are the drawbacks of the location?', [
        ['離 BTS 1.3 公里，不是走路就到捷運，每天要搭捷運通勤的租客會比較在意。租金本身不高，扣掉公共管理費和房屋管理費後，淨收入的金額不大。', 'At 1.3 km from the BTS it is not a walk-to-station project, which matters to daily rail commuters. Rents are modest, so after the common fee and house management fee the net income is small in absolute terms.'],
      ]],
    ],
    pros: [['總價 175 萬泰銖起，是小靖整理的建案裡最低的之一。', 'From THB 1.75M, one of the lowest prices Sean covers.'], ['已完工、附家具，可以馬上出租。', 'Complete and furnished, ready to let at once.'], ['小靖有實際出租經驗，租金行情清楚。', 'Sean has let units here, so rents are well understood.']],
    cons: [['離 BTS Bang Chak 約 1.3 公里。', 'About 1.3 km from BTS Bang Chak.'], ['租金金額不高，空租的影響比較大。', 'Modest rents make vacancies weigh more.']],
    verdict: [['Good Day Sukhumvit 93 適合想用 200 萬泰銖以下開始在曼谷收租的小資投資人，或預算有限的自住買家。它的優勢是總價低和附家具，要接受的是離捷運有一段距離。', 'Good Day Sukhumvit 93 suits small investors who want to start letting in Bangkok for under THB 2M, and owner-occupiers on a budget. Its strengths are the low price and furniture; the trade-off is the distance to the BTS.']],
  },

  'life-charoennakhon-sathorn': {
    videos: [['m40ZfKcW3b8', 'AP Thailand 官方影片：Life Charoennakhon-Sathorn', 'AP Thailand official video: Life Charoennakhon-Sathorn']],
    rent: {
      size: 29.5, price: 3690000, rents: [15000, 16500, 18000], fee: 55,
      label: ['約 29.5 平方米的 1 房', 'a one-bedroom of about 29.5 sq m'],
      ref: ['Charoen Nakhon 一帶已完工公寓的刊登租金', 'listed rents at completed condos around Charoen Nakhon'],
      basis: [
        ['Life Charoennakhon-Sathorn 已經完工，2026 年 8 月開始交屋。它剛交屋不久，我參考同在河西岸、2025 年完工的 FLO by Sansiri。依 DDproperty 目前的刊登，FLO 24 到 26 平方米的 1 房月租約 14,000 到 16,000 泰銖，32 平方米約 24,000 泰銖；FazWaz 的區域資料顯示，Samre 一帶 1 房的一般行情約 14,100 泰銖。', 'Life Charoennakhon-Sathorn is complete, with handovers from August 2026. As it is so new, Sean looks at FLO by Sansiri, completed in 2025 on the same west bank. DDproperty currently shows FLO one-bedrooms of 24 to 26 sq m at about THB 14,000 to 16,000 a month and 32 sq m at about THB 24,000; FazWaz\'s area data puts a typical one-bedroom around Samre at about THB 14,100.'],
        ['Life 的 1 房約 29.5 平方米，離 BTS Krung Thon Buri 約 600 公尺，一站就到 Saphan Taksin，我抓保守 15,000、中間 16,500、樂觀 18,000 泰銖。', 'Life\'s one-bedroom is about 29.5 sq m and BTS Krung Thon Buri is about 600 m away, one stop from Saphan Taksin, so Sean uses THB 15,000, 16,500 and 18,000.'],
      ],
      feeShort: ['以每月每平方米約 55 泰銖試算（AP 尚未公告）', 'at about THB 55 per sq m a month (not yet published by AP)'],
      feeSrc: fee(AP_FEE('Life Charoennakhon-Sathorn', 'Life'), 55),
    },
    deep: [
      ['Charoen Nakhon 河岸為什麼越來越熱門？', 'Why is the Charoen Nakhon riverside increasingly popular?', [
        ['Charoen Nakhon 在昭披耶河西岸，過去是比較安靜的老社區。ICONSIAM 在 2018 年開幕後，這一帶變成曼谷最受矚目的河岸生活圈，BTS Krung Thon Buri 站也接上了金線，往 Silom、Sathorn 的 CBD 都很方便。', 'Charoen Nakhon, on the west bank of the Chao Phraya, used to be a quiet old neighbourhood. Since ICONSIAM opened in 2018 it has become Bangkok\'s most talked-about riverside area, and BTS Krung Thon Buri now connects to the Gold Line, making the Silom and Sathorn CBD easy to reach.'],
      ], [['BTS Krung Thon Buri', 'BTS Krung Thon Buri', '約 600 公尺', 'About 600 m'], ['Gump\'s Cross', 'Gump\'s Cross', '約 50 公尺', 'About 50 m'], ['ICONSIAM', 'ICONSIAM', '約 1.2 公里', 'About 1.2 km'], ['Sathorn Square', 'Sathorn Square', '約 3.1 公里', 'About 3.1 km']]],
      ['誰會來租這裡？', 'Who rents here?', [
        ['在 Sathorn、Silom 上班、想要租金比對岸低的上班族，以及在 ICONSIAM 和河岸飯店工作的人。搭 BTS 一站就過河，比住在 Sathorn 本身便宜不少。', 'Office workers in Sathorn and Silom who want lower rents than across the river, and people working at ICONSIAM and the riverside hotels. One BTS stop crosses the river, and rents are well below Sathorn itself.'],
      ]],
      ['這個地段有什麼缺點？', 'What are the drawbacks of the location?', [
        ['河西岸的租金行情比 Sathorn 低，投報率要以這一岸的租金來算。附近河岸新建案不少，看不到河景的樓層出租時比較沒有優勢。', 'Rents on the west bank are below Sathorn, so the yield has to be judged on west-bank rents. There are many new riverside projects nearby, and floors without a river view have less of an edge when letting.'],
      ]],
    ],
    pros: [['BTS Krung Thon Buri 約 600 公尺，一站到 Saphan Taksin。', 'About 600 m to BTS Krung Thon Buri, one stop from Saphan Taksin.'], ['樓下就是 Gump\'s Cross 商場。', 'Gump\'s Cross mall is downstairs.'], ['AP 的 Life 品牌，總價 369 萬泰銖起。', 'AP\'s Life brand from THB 3.69M.']],
    cons: [['一棟 580 戶同一時期交屋，出租競爭多。', '580 units handed over at around the same time means plenty of rental competition.'], ['河西岸租金比 Sathorn 低。', 'West-bank rents are below Sathorn.']],
    verdict: [['Life Charoennakhon-Sathorn 適合在 Sathorn、Silom 上班、想用比較低的總價住在河岸生活圈的買家，也適合鎖定這類上班族的投資人。挑得到河景的高樓層，出租和轉售時都比較有優勢。', 'Life Charoennakhon-Sathorn suits buyers who work in Sathorn or Silom and want a riverside neighbourhood at a lower price, and investors targeting those workers. A high floor with a river view lets and resells better.']],
  },

  'rhythm-charoennakhon-iconic': {
    tours: { items: [['Rhythm Charoennakhon Iconic 360° 導覽（建商官方）', 'Rhythm Charoennakhon Iconic 360° tour (developer)', 'https://at-bangkok.com/virtualtours/RHYTHM-CHAROENNAKHON-ICONIC/']] },
    videos: [['Uv6oP3rIP94', 'AP Thailand 官方影片：Rhythm Charoennakhon Iconic', 'AP Thailand official video: Rhythm Charoennakhon Iconic']],
    rent: {
      size: 35, price: 7900000, rents: [26000, 28000, 30000], fee: 65, sinkRate: 550, sink: ['依 FazWaz 資料約每平方米 550 泰銖，35 平方米約 19,250 泰銖', 'about THB 550 per sq m according to FazWaz, or about THB 19,250 for 35 sq m'],
      label: ['35 平方米的 1 房', 'a 35 sq m one-bedroom'],
      ref: ['Rhythm Charoennakhon Iconic 的刊登租金', 'listed rents for Rhythm Charoennakhon Iconic'],
      basis: [
        ['Rhythm Charoennakhon Iconic 已經完工，平台上已經有出租刊登。Living Insider 上 37 平方米的 1 房刊登月租 32,000 泰銖，換算每平方米約 865 泰銖。它在 ICONSIAM 對面、BTS 金線站旁，刊登租金比河西岸一般 1 房的行情高。', 'Rhythm Charoennakhon Iconic is complete and already has rental listings: a 37 sq m one-bedroom is listed on Living Insider at THB 32,000 a month, about THB 865 per sq m. Opposite ICONSIAM and next to a Gold Line station, it asks more than a typical one-bedroom on the west bank.'],
        ['刊登價通常比成交價高一點，35 平方米的 1 房我抓保守 26,000、中間 28,000、樂觀 30,000 泰銖。正面河景的戶別租金會更高。', 'Asking rents are usually above agreed rents, so for a 35 sq m one-bedroom Sean uses THB 26,000, 28,000 and 30,000. Units with a full river view let for more.'],
      ],
      feeShort: ['依 FazWaz 資料，每月每平方米約 65 泰銖', 'of about THB 65 per sq m a month according to FazWaz'],
      feeSrc: ['Rhythm Charoennakhon Iconic 的管理費依 FazWaz 資料，約每月每平方米 65 泰銖，實際以管委會公告為準。', 'According to FazWaz, Rhythm Charoennakhon Iconic\'s common fee is about THB 65 per sq m a month; the juristic person\'s figure prevails.'],
    },
    deep: [
      ['Rhythm Charoennakhon Iconic 的位置有多好？', 'How good is the location of Rhythm Charoennakhon Iconic?', [
        ['建案就在 ICONSIAM 對面，BTS 金線 Charoen Nakhon 站約 100 公尺，Khlong San 碼頭約 400 公尺。金線接 BTS Krung Thon Buri，河船可以到 Sathorn 碼頭，往 Silom、Sathorn 的交通選擇很多。', 'The project is directly opposite ICONSIAM, about 100 m from the Gold Line\'s Charoen Nakhon station and 400 m from Khlong San pier. The Gold Line connects to BTS Krung Thon Buri and river boats run to Sathorn pier, so there are many ways to Silom and Sathorn.'],
      ], [['BTS 金線 Charoen Nakhon', 'Gold Line Charoen Nakhon', '約 100 公尺', 'About 100 m'], ['ICONSIAM', 'ICONSIAM', '約 130 公尺', 'About 130 m'], ['Khlong San 碼頭', 'Khlong San pier', '約 400 公尺', 'About 400 m'], ['Taksin 醫院', 'Taksin Hospital', '約 270 公尺', 'About 270 m']]],
      ['誰會來租這裡？', 'Who rents here?', [
        ['想要河景和商場樓下生活的外國專業人士、在 Sathorn 和 Silom 上班的高收入上班族，以及喜歡河岸生活的長住客。ICONSIAM 每年的跨年煙火，在這裡的高樓層看得最清楚。', 'Foreign professionals who want a river view with a mall on the doorstep, well-paid workers in Sathorn and Silom, and long-stay residents who enjoy riverside living. ICONSIAM\'s New Year fireworks are best seen from its upper floors.'],
      ]],
      ['這個地段有什麼缺點？', 'What are the drawbacks of the location?', [
        ['ICONSIAM 周邊週末和節日人潮多，Charoen Nakhon 路會塞車。總價 790 萬泰銖起，比河西岸其他建案高很多，預估淨投報約 3.2% 到 3.7%。', 'Crowds around ICONSIAM at weekends and holidays mean traffic on Charoen Nakhon Road. From THB 7.9M it costs far more than other west-bank projects, and the estimated net yield is about 3.2% to 3.7%.'],
      ]],
    ],
    pros: [['ICONSIAM 對面，BTS 金線站約 100 公尺。', 'Opposite ICONSIAM, about 100 m from a Gold Line station.'], ['頂樓河景泳池和 Iconic Lounge，景觀一流。', 'A river-view rooftop pool and the Iconic Lounge, with first-rate views.'], ['已完工，AP 和三菱地所合作。', 'Complete, built by AP with Mitsubishi Estate.']],
    cons: [['總價高，預估淨投報約 3.2% 到 3.7%。', 'High prices and an estimated net yield of about 3.2% to 3.7%.'], ['ICONSIAM 周邊假日人潮和車流多。', 'Crowds and traffic around ICONSIAM at weekends.']],
    verdict: [['Rhythm Charoennakhon Iconic 在 ICONSIAM 對面、BTS 金線站旁，適合想要河景和 ICONSIAM 生活圈的自住買家，也適合打算長期持有、不急著轉手的人。它不是高投報的建案，優勢在景觀和位置。', 'Rhythm Charoennakhon Iconic stands opposite ICONSIAM, next to a Gold Line station. It suits owner-occupiers who want a river view and the ICONSIAM lifestyle, and long-term holders in no hurry to resell. It is not a high-yield buy; its strengths are the view and the location.']],
  },

  'noble-emmerse-phromphong': {
    rent: {
      size: 31, price: 7850000, rents: [26000, 28500, 31000], fee: 80,
      label: ['約 31 平方米的 1 房', 'a one-bedroom of about 31 sq m'],
      ref: ['FazWaz 上 Phrom Phong 一帶的租金行情', 'FazWaz rent data around Phrom Phong'],
      basis: [
        ['Noble Emmerse 預計 2031 年才完工，我參考 Phrom Phong、通羅一帶的租金。依 FazWaz 的區域資料，Khlong Tan Nuea 一帶 35 平方米 1 房的一般行情約 27,500 泰銖；附近已完工的 Noble BE33，大樓刊登租金的中位數約每平方米 857 泰銖。', 'Noble Emmerse is not due until 2031, so Sean looks at rents around Phrom Phong and Thong Lo. FazWaz\'s area data puts a typical 35 sq m one-bedroom in Khlong Tan Nuea at about THB 27,500, and the median asking rent at the nearby, completed Noble BE33 is about THB 857 per sq m.'],
        ['新大樓、離 BTS Phrom Phong 約 350 公尺，31 平方米的 1 房我抓每平方米約 840 到 1,000 泰銖，也就是保守 26,000、中間 28,500、樂觀 31,000 泰銖。這是以現在的行情估算，2031 年交屋時的實際租金可能不同。', 'For a new tower about 350 m from BTS Phrom Phong, Sean uses about THB 840 to 1,000 per sq m for a 31 sq m one-bedroom: THB 26,000, 28,500 and 31,000. These are today\'s rents; the actual rent at handover in 2031 may differ.'],
      ],
      feeShort: ['以每月每平方米約 80 泰銖試算（尚未公告）', 'at about THB 80 per sq m a month (not yet published)'],
      feeSrc: ['Noble 還沒有公告 Noble Emmerse 的管理費，小靖先以 Phrom Phong 一帶新大樓常見的每月每平方米約 80 泰銖試算，實際以管委會公告為準。', 'Noble has not yet published Noble Emmerse\'s common fee; Sean uses about THB 80 per sq m a month, typical of new towers around Phrom Phong, until the juristic person sets it.'],
    },
    deep: [
      ['Phrom Phong 為什麼是曼谷的精華地段？', 'Why is Phrom Phong prime Bangkok?', [
        ['Phrom Phong 是曼谷日本人最集中的區域，BTS 站旁就是 Emporium、EmQuartier 和 EmSphere 組成的 EM District 商圈，Benchasiri 和 Benchakitti 公園也在附近。日系超市、餐廳、診所和國際學校都很齊全，是外派家庭最常選的生活圈之一。', 'Phrom Phong is the heart of Bangkok\'s Japanese community. Next to the BTS station is the EM District of Emporium, EmQuartier and EmSphere, with Benchasiri and Benchakitti parks nearby. Japanese supermarkets, restaurants, clinics and international schools make it one of the most popular areas for expatriate families.'],
      ], [['BTS Phrom Phong', 'BTS Phrom Phong', '約 350 公尺', 'About 350 m'], ['EM District', 'EM District', 'BTS Phrom Phong 站旁', 'Next to BTS Phrom Phong']]],
      ['這個建案有什麼要注意的？', 'What should buyers watch out for?', [
        ['預計 2031 年 8 月完工，是小靖整理的建案裡完工最晚的一個，預售期很長，資金會被綁比較久。建議簽約前確認合約上的完工日期。', 'Completion is expected in August 2031, the latest of all the projects Sean covers, so money is tied up for a long pre-sale period. Confirm the completion date in the contract before signing.'],
      ]],
    ],
    pros: [['BTS Phrom Phong 約 350 公尺，EM District 商圈旁。', 'About 350 m to BTS Phrom Phong, beside the EM District.'], ['Noble 的設計品牌，全案 358 戶。', 'A Noble design-led project of 358 units.']],
    cons: [['預計 2031 年才完工，預售期很長。', 'Not due until 2031, a long pre-sale period.'], ['官網還沒有公開價格和房型。', 'Prices and unit types are not yet published.'], ['總價高，預估淨投報約 3.2% 到 3.9%。', 'High prices and an estimated net yield of about 3.2% to 3.9%.']],
    verdict: [['Noble Emmerse 適合看好 Phrom Phong 長期發展、不急著收租、可以接受長預售期的買家。它的優勢是地段，風險是時間；建議先登記拿正式價目表，再和附近已完工的建案比較。', 'Noble Emmerse suits buyers who believe in Phrom Phong for the long term, are in no hurry for rental income and can accept a long pre-sale period. Its strength is the location and its risk is time; register for the official price list first and compare it with completed projects nearby.']],
  },
};
