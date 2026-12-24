// Area guides around BTS/MRT stations where the site has no new-project page yet (added 2026-12-24): text only, both languages.
// scripts/build-areas.mjs turns each entry into areas/<slug>.html and writes its English to js/i18n/src/areas-<slug>.json,
// so edit both languages here, not in that JSON file. [Chinese, English] everywhere; links must be in the same order in both.
// Rents: PropertyScout's averages of the condos listed near each station (asking rents of all sizes and ages, not contracts).
// Update them, and `updated`, together. Every outside fact has its page in `sources`.
// Pictures: views from the company's own units (img/areas/) or the developer's official photo already on the site.
const RENT_NOTE = ['泰國公開資料行情顯示（PropertyScout 刊登）：上表是各站附近公寓的刊登平均月租（2026 年 10 到 12 月查閱，取整數）。這是開價，不是實際成交，也混合了不同坪數、屋齡和裝潢，適合比較各站高低，不適合直接當成某一戶的租金。',
  'Public market data in Thailand (PropertyScout listings): the table shows average asking rents for condos near each station (read October to December 2026, rounded). They are asking rents, not agreed rents, and mix sizes, ages and fit-outs, so use them to compare stations rather than to price one unit.'];
const TH = [['車站', 'Station'], ['路線', 'Line'], ['1 房刊登平均月租', 'Average asking rent, 1-bed'], ['特色', 'What it is like']];
const ps = (kind, st, name) => [`https://propertyscout.co.th/en/bangkok/${kind}/${st}/rentals/condo`, [`PropertyScout：${name} 站附近公寓租金`, `PropertyScout: condo rents near ${name}`]];

export default [
  {
    slug: 'silom-sathorn', name: 'Silom / Sathorn', img: '/img/projects/official/ashton-silom/2.webp',
    title: ['曼谷 Silom 是隆／Sathorn 沙吞買房租屋指南：BTS Chong Nonsi、Sala Daeng 房價與租金', 'Silom / Sathorn Condo Guide: Prices and Rents near BTS Chong Nonsi and Sala Daeng'],
    h1: ['Silom／Sathorn 買房租屋指南：金融區各站的房價與租金', 'Silom / Sathorn Area Guide: Prices and Rents in Bangkok\'s Financial District'],
    desc: ['Silom 是隆和 Sathorn 沙吞是曼谷傳統金融區。小靖比較 BTS Sala Daeng、Chong Nonsi、Saint Louis 與 MRT Lumphini 的租金行情、通勤、代表社區，並說明河對岸的「Sathorn」建案差在哪。', 'Silom and Sathorn form Bangkok\'s traditional financial district. Sean compares rents, commutes and well-known condos around BTS Sala Daeng, Chong Nonsi, Saint Louis and MRT Lumphini, and explains the "Sathorn" projects across the river.'],
    lead: ['Silom 和 Sathorn 是曼谷的傳統金融區，銀行、外商和大使館集中，BTS Silom 線和 MRT 藍線都經過。這一頁比較各站的租金、通勤和代表社區，也提醒你：有些名字有「Sathorn」的建案，其實在河的對岸。', 'Silom and Sathorn are Bangkok\'s traditional financial district, home to banks, multinationals and embassies, on both the BTS Silom Line and the MRT Blue Line. This page compares rents, commutes and well-known buildings station by station, and flags the projects named "Sathorn" that are actually across the river.'],
    card: ['傳統金融區，BTS Silom 線與 MRT 藍線交會，Dusit Central Park 和 One Bangkok 都在附近。', 'The traditional financial district, where the BTS Silom Line meets the MRT Blue Line, near Dusit Central Park and One Bangkok.'],
    quick: [
      ['適合在金融區上班、想走路或搭一兩站通勤的人，以及想買來收租、鎖定外商主管租客的買家。', 'Suits people who work in the financial district and want a short commute, and buyers who plan to rent to corporate tenants.'],
      ['租金：泰國公開資料行情顯示（PropertyScout 刊登），Chong Nonsi、Sala Daeng、Saint Louis 三站附近 1 房刊登平均月租約 31,700 到 33,000 泰銖。', 'Rents: public market data in Thailand (PropertyScout listings) puts the average asking rent for a one-bedroom near Chong Nonsi, Sala Daeng and Saint Louis at about THB 31,700 to 33,000 a month.'],
      ['預算較低可以看河對岸 BTS Talat Phlu 的 Life Sathorn Sierra：搭 Silom 線可以直達 Chong Nonsi，不用轉車。', 'On a lower budget, look across the river at Life Sathorn Sierra by BTS Talat Phlu: the Silom Line runs straight to Chong Nonsi with no change.'],
    ],
    sections: [
      { h: ['Silom 和 Sathorn 各站怎麼選？', 'Which station in Silom and Sathorn?'], table: { head: TH, rows: [
        ['Sala Daeng', 'BTS Silom / MRT Si Lom', '33,000', ['BTS 與 MRT 交會，對面是 Dusit Central Park 和 Lumphini 公園', 'BTS and MRT meet here, opposite Dusit Central Park and Lumphini Park']],
        ['Chong Nonsi', 'BTS Silom', '31,700', ['商辦最密集，King Power Mahanakhon 就在站旁', 'The densest office cluster, with King Power Mahanakhon by the station']],
        ['Saint Louis', 'BTS Silom', '33,000', ['Sathorn 路中段，比 Sala Daeng 安靜', 'Midway along Sathorn Road, quieter than Sala Daeng']],
      ] }, p: [RENT_NOTE] },
      { h: ['Silom 和 Sathorn 差在哪？', 'How do Silom and Sathorn differ?'], p: [
        ['兩條路平行，走路就能往返，但生活感不同。Silom 路商店、餐廳、夜市密集，晚上熱鬧，靠近 Patpong 的巷子會吵；Sathorn 路是大馬路配辦公大樓和高級住宅，巷子裡比較安靜。', 'The two roads run in parallel, within walking distance of each other, but feel different. Silom is packed with shops, restaurants and night-time trade, and the lanes near Patpong are noisy; Sathorn is a wide road of office towers and upscale residences with quieter lanes behind it.'],
        ['想要下樓就有東西吃，看 Silom；想要住得安靜、坪數大一點，看 Sathorn 的 Suan Phlu、Yen Akat 一帶。', 'For food right downstairs, look at Silom. For quiet and more space, look at the Suan Phlu and Yen Akat side of Sathorn.'] ] },
      { h: ['名字有「Sathorn」，但在河對岸的建案', 'Projects named "Sathorn" that are across the river'], p: [
        ['Life Sathorn Sierra 離 BTS Talat Phlu 約 150 公尺，在昭披耶河西岸的 Thon Buri；它和 Chong Nonsi 在同一條 Silom 線上，所以通勤方便，但生活圈不是 Silom。', 'Life Sathorn Sierra is about 150 m from BTS Talat Phlu, in Thon Buri on the west bank of the Chao Phraya. It is on the same Silom Line as Chong Nonsi, so the commute is easy, but daily life there is not Silom.'],
        ['兩邊價差很明顯。以 2026 年 12 月小靖團隊刊登的出租物件為例，Ashton Silom 50 平方米 1 房月租 40,000 泰銖，每平方米約 800 泰銖；Life Sathorn Sierra 32 平方米 1 房月租 18,000 泰銖，每平方米約 560 泰銖。想看河岸生活圈，可以接著看 <a href="/areas/charoen-nakhon.html">Charoen Nakhon 河岸區域指南</a>。', 'The gap is clear. Among our team\'s rentals listed in December 2026, a 50 sq m one-bedroom at Ashton Silom asks THB 40,000 a month, about THB 800 per sq m, while a 32 sq m one-bedroom at Life Sathorn Sierra asks THB 18,000, about THB 560 per sq m. For the riverside itself, see the <a href="/areas/charoen-nakhon.html">Charoen Nakhon riverside area guide</a>.'] ] },
      { h: ['代表社區', 'Well-known buildings'], pts: [
        ['Ashton Silom：Ananda，48 層、428 戶，2018 年完工，離 BTS Chong Nonsi 約 400 公尺。', 'Ashton Silom: Ananda, 48 storeys, 428 units, completed 2018, about 400 m from BTS Chong Nonsi.'],
        ['Supalai Icon Sathorn：Supalai，56 層、720 戶，到 MRT Lumphini 直線距離約 830 公尺。', 'Supalai Icon Sathorn: Supalai, 56 storeys, 720 units, about 830 m from MRT Lumphini in a straight line.'],
        ['The Reserve Sathorn：Pruksa，30 層、僅 134 戶，2021 年完工，走路到 BTS Sala Daeng 約 1 公里。', 'The Reserve Sathorn: Pruksa, 30 storeys, only 134 units, completed 2021, about a 1 km walk to BTS Sala Daeng.'],
        ['Life Sathorn Sierra：AP，40 層、1,971 戶，2022 年完工，離 BTS Talat Phlu 約 150 公尺（河對岸）。', 'Life Sathorn Sierra: AP, 40 storeys, 1,971 units, completed 2022, about 150 m from BTS Talat Phlu (across the river).'] ] },
      { h: ['這一區正在改變什麼？', 'What is changing here?'], pts: [
        ['Dusit Central Park：原 Dusit Thani 飯店基地的複合開發，商場 Central Park 在 2025 年 9 月開幕，頂樓有約 7 萊的公園。到 MRT 的地下通道還沒開通，開發商說延到 2027 年上半年。', 'Dusit Central Park: the mixed-use project on the old Dusit Thani hotel site. Its Central Park mall opened in September 2025 with a roof park of about 7 rai. The underground link to the MRT is not open yet; the developer has moved it to the first half of 2027.'],
        ['One Bangkok：Rama 4 路和 Wireless 路口的大型開發，有地下通道連到 MRT Lumphini，從 2024 年起分期啟用。', 'One Bangkok: the large development at Rama 4 and Wireless Road, linked to MRT Lumphini by tunnel and opening in phases since 2024.'] ] },
      { h: ['買之前要注意什麼？', 'What should you check before buying?'], pts: [
        ['市中心新案單價高：Knight Frank 統計，2026 年第一季曼谷 CBD 新建公寓平均開價約每平方米 236,800 泰銖，市區外圍約 123,500 泰銖。', 'Central prices are high: Knight Frank puts the average asking price of new Bangkok condos in Q1 2026 at about THB 236,800 per sq m in the CBD and THB 123,500 in the city fringe.'],
        ['大社區要看競爭：Life Sathorn Sierra 有 1,971 戶，想買來收租，下訂前先看同社區目前有多少戶在租。', 'Check the competition in large buildings: Life Sathorn Sierra has 1,971 units. If you are buying for rent, see how many are on the rental market before you commit.'],
        ['「Sathorn」是行銷常用的名字，看地圖上離哪一個車站，比看案名準。', '"Sathorn" is a popular marketing name. The nearest station on the map tells you more than the project name does.'] ] },
    ],
    reads: ['bangkok-rental-yield-real-cost', 'check-bangkok-condo-real-price', 'thailand-condo-buying-process-costs', 'bangkok-rail-fare-cap-45-baht-2027'],
    faq: [
      [['Silom 和 Sathorn 的 1 房月租多少？', 'How much is a one-bedroom in Silom or Sathorn?'], ['泰國公開資料行情顯示（PropertyScout 刊登平均）：BTS Chong Nonsi 附近 1 房約 31,700 泰銖，Sala Daeng 和 Saint Louis 約 33,000 泰銖。這是開價，不是實際成交；坪數小、屋齡高的單位會更低。', 'Public market data in Thailand (PropertyScout asking averages): about THB 31,700 near BTS Chong Nonsi and THB 33,000 near Sala Daeng and Saint Louis. These are asking rents, not agreed rents; smaller or older units cost less.']],
      [['Life Sathorn Sierra 在 Sathorn 嗎？', 'Is Life Sathorn Sierra in Sathorn?'], ['不在。它離 BTS Talat Phlu 約 150 公尺，在昭披耶河西岸的 Thon Buri。搭 BTS Silom 線可以直達 Chong Nonsi 和 Sala Daeng，不用轉車。', 'No. It is about 150 m from BTS Talat Phlu, in Thon Buri on the west bank of the Chao Phraya. The BTS Silom Line runs straight to Chong Nonsi and Sala Daeng.']],
      [['在 Silom 上班，住哪一站比較省？', 'If I work in Silom, where is it cheaper to live?'], ['沿 BTS Silom 線過河，看 Krung Thon Buri 到 Talat Phlu；或沿 MRT 藍線往北看 Rama 9 和 Huai Khwang，都可以不轉車到 Silom。', 'Cross the river on the BTS Silom Line and look from Krung Thon Buri to Talat Phlu, or go north on the MRT Blue Line to Rama 9 and Huai Khwang. Both reach Silom without a change.']],
    ],
    sources: [ps('bts', 'chong-nonsi', 'BTS Chong Nonsi'),
      ['https://content.knightfrank.com/research/2265/documents/en/bangkok-condominium-market-q1-2026-12909.pdf', ['Knight Frank：曼谷公寓市場 2026 年第一季', 'Knight Frank: Bangkok condominium market, Q1 2026']],
      ['https://www.nationthailand.com/business/corporate/40070652', ['The Nation：Central Park 開幕一週年（2026 年 9 月）', 'The Nation: Central Park\'s first year (September 2026)']],
      ['https://www.apthai.com/en/condominium/life/life-sathorn-sierra', ['AP 官網：Life Sathorn Sierra', 'AP: Life Sathorn Sierra']],
      ['https://www.fazwaz.com/projects/thailand/bangkok/bang-rak/suriyawong/ashton-silom', ['FazWaz: Ashton Silom', 'FazWaz: Ashton Silom']],
      ['https://propertyhub.in.th/en/projects/supalai-icon-sathorn', ['PropertyHub: Supalai Icon Sathorn', 'PropertyHub: Supalai Icon Sathorn']],
      ['https://fazwaz.co.th/en/projects/thailand/bangkok/sathon/thung-mahamek/the-reserve-sathorn', ['FazWaz: The Reserve Sathorn', 'FazWaz: The Reserve Sathorn']]],
  },
  {
    slug: 'ploenchit-chidlom', name: 'Phloen Chit / Chit Lom', img: '/img/projects/official/life-one-wireless/1.webp',
    title: ['曼谷 Phloen Chit／Chit Lom 奇隆買房租屋指南：使館區公寓、租金與產權', 'Phloen Chit / Chit Lom Condo Guide: Embassy District Rents, Prices and Tenure'],
    h1: ['Phloen Chit／Chit Lom 買房租屋指南：使館區的租金與產權', 'Phloen Chit / Chit Lom Area Guide: Rents and Tenure in the Embassy District'],
    desc: ['Phloen Chit 和 Chit Lom 奇隆是曼谷使館區與精品百貨區，1 房刊登平均月租約 4 萬泰銖。小靖整理兩站差別、Life One Wireless 與 98 Wireless 等社區，以及 Lang Suan 一帶租賃產權要注意什麼。', 'Phloen Chit and Chit Lom are Bangkok\'s embassy and luxury-retail district, where one-bedrooms ask about THB 40,000 a month on average. Sean covers how the two stations differ, buildings such as Life One Wireless and 98 Wireless, and the leasehold condos around Lang Suan.'],
    lead: ['Phloen Chit 和 Chit Lom 是相鄰的兩站 BTS，周邊是使館、五星飯店和精品百貨，也是曼谷租金最高的地段之一。這一區買房最容易忽略的不是價格，而是產權：Lang Suan 一帶有不少公寓是租賃產權，不是永久產權。', 'Phloen Chit and Chit Lom are neighbouring BTS stations surrounded by embassies, five-star hotels and luxury malls, with some of the highest rents in Bangkok. What buyers here most often miss is not the price but the tenure: a number of condos around Lang Suan are leasehold, not freehold.'],
    card: ['使館區與精品百貨區，租金全市前段，買房要先分清永久產權和租賃產權。', 'The embassy and luxury-retail district, with rents near the top of the city; check freehold versus leasehold before buying.'],
    quick: [
      ['適合預算高、想住市中心，或想買來收租、鎖定外派主管租客的買家。', 'Suits people with a larger budget who want to live in the centre, and buyers who plan to rent to senior expats.'],
      ['租金：泰國公開資料行情顯示（PropertyScout 刊登），兩站附近 1 房刊登平均月租都約 40,000 泰銖，2 房約 81,000 到 86,000 泰銖。', 'Rents: public market data in Thailand (PropertyScout listings) puts average asking rents near both stations at about THB 40,000 for a one-bedroom and THB 81,000 to 86,000 for a two-bedroom.'],
      ['小坪數不一定那麼貴：2026 年 12 月小靖團隊刊登的 Life One Wireless，28 平方米套房月租 19,000 泰銖、35 平方米 1 房 23,000 泰銖。', 'Small units need not cost that much: in December 2026 our team listed Life One Wireless at THB 19,000 a month for a 28 sq m studio and THB 23,000 for a 35 sq m one-bedroom.'],
    ],
    sections: [
      { h: ['Phloen Chit 和 Chit Lom 怎麼選？', 'Phloen Chit or Chit Lom?'], table: { head: TH, rows: [
        ['Chit Lom', 'BTS Sukhumvit', '40,000', ['Central Chidlom、四面佛和 Ratchaprasong 百貨商圈，往南是 Lang Suan', 'Central Chidlom, the Erawan Shrine and the Ratchaprasong malls, with Lang Suan to the south']],
        ['Phloen Chit', 'BTS Sukhumvit', '40,000', ['Central Embassy、Wireless 路使館區，離 Bumrungrad 醫院約 1 公里', 'Central Embassy and the Wireless Road embassies, about 1 km from Bumrungrad hospital']],
        ['Siam', 'BTS Sukhumvit / Silom', '27,200', ['兩條 BTS 線的轉乘站，列出來當作比較', 'The interchange of both BTS lines; shown for comparison']],
      ] }, p: [RENT_NOTE] },
      { h: ['為什麼平均 4 萬，也有 2 萬出頭的 1 房？', 'Why does the average say THB 40,000 when some one-bedrooms ask just over 20,000?'], p: [
        ['因為這一區的豪宅和大坪數單位多，會把平均拉高。同樣在 Wireless 路附近，98 Wireless 145 平方米 2 房月租 250,000 泰銖，每平方米約 1,720 泰銖；Life One Wireless 35 平方米 1 房 23,000 泰銖，每平方米約 660 泰銖。兩者都是 2026 年 12 月小靖團隊刊登的物件。', 'Luxury and large units pull the average up. Both near Wireless Road, a 145 sq m two-bedroom at 98 Wireless asks THB 250,000 a month, about THB 1,720 per sq m, and a 35 sq m one-bedroom at Life One Wireless asks THB 23,000, about THB 660 per sq m. Both were listed by our team in December 2026.'],
        ['所以在這一區估租金，要拿同社區、同坪數的物件比，不要用整區平均去算投報。', 'So compare with the same building and size here, and do not base a yield on the area average.'] ] },
      { h: ['永久產權還是租賃產權？', 'Freehold or leasehold?'], p: [
        ['Lang Suan 和 Ton Son 一帶有租賃產權的公寓，例如 Sindhorn Residence、Baan Sindhorn 和 Urbana Langsuan，刊登頁都標明 Leasehold。買的是一段年限的使用權，年限到了怎麼處理要看合約。', 'Around Lang Suan and Ton Son there are leasehold condos, such as Sindhorn Residence, Baan Sindhorn and Urbana Langsuan, all marked "Leasehold" on listing sites. You buy the right to use the unit for a term, and what happens when it ends depends on the contract.'],
        ['Life One Wireless 則是永久產權。外國人想以自己名義持有永久產權，還要確認社區的 49% 外國人配額還有沒有空間。看到單價明顯低於附近的物件，先問產權和剩餘年限。', 'Life One Wireless, by contrast, is freehold. To hold freehold in your own name as a foreigner, also check that the building\'s 49% foreign quota has room. If a unit is priced well below its neighbours, ask about tenure and years remaining first.'] ] },
      { h: ['代表社區', 'Well-known buildings'], pts: [
        ['Life One Wireless：AP，43 層，2020 年完工，永久產權，離 BTS Phloen Chit 約 600 公尺。', 'Life One Wireless: AP, 43 storeys, completed 2020, freehold, about 600 m from BTS Phloen Chit.'],
        ['98 Wireless：Sansiri，25 層、僅 77 戶，2017 年完工，離 BTS Phloen Chit 約 250 公尺。', '98 Wireless: Sansiri, 25 storeys, only 77 units, completed 2017, about 250 m from BTS Phloen Chit.'],
        ['Noble Ploenchit：離 BTS Phloen Chit 約 120 公尺，是這一站刊登量最多的社區之一。', 'Noble Ploenchit: about 120 m from BTS Phloen Chit, and one of the most-listed buildings at this station.'] ] },
      { h: ['生活和通勤', 'Daily life and getting around'], pts: [
        ['購物：Central Embassy 離 BTS Phloen Chit 約 350 公尺，Central Chidlom 在 Chit Lom 站旁。', 'Shopping: Central Embassy is about 350 m from BTS Phloen Chit, and Central Chidlom is by Chit Lom station.'],
        ['工作：Wireless 路有美國大使館和 All Seasons Place 商辦，往南到 Rama 4 路口是 One Bangkok。', 'Work: Wireless Road has the US Embassy and the All Seasons Place offices, and runs south to One Bangkok at Rama 4.'],
        ['通勤：BTS 往東兩站到 Asok 轉 MRT（從 Phloen Chit 算），往西到 Siam 轉 Silom 線。', 'Commuting: from Phloen Chit, two BTS stops east to Asok for the MRT, or west to Siam for the Silom Line.'] ] },
      { h: ['買之前要注意什麼？', 'What should you check before buying?'], pts: [
        ['總價高、買家少：高總價物件轉手通常需要更久，買之前先想好打算持有幾年。', 'High prices mean fewer buyers: expensive units usually take longer to resell, so decide how long you plan to hold.'],
        ['新案很少：Knight Frank 統計，2026 年第一季 CBD 沒有新公寓開賣，這一區主要看二手屋。', 'Few new launches: Knight Frank counted no new condo launches in the CBD in Q1 2026, so this is mainly a resale market.'],
        ['同一條街產權可能不同，簽約前要看產權文件，不要只看廣告。', 'Tenure can differ along the same street. Check the title documents before signing, not just the advertisement.'] ] },
    ],
    reads: ['check-bangkok-condo-real-price', 'bangkok-resale-exit', 'thailand-condo-buying-process-costs', 'buy-thailand-property-5-things'],
    faq: [
      [['Phloen Chit 和 Chit Lom 的 1 房月租多少？', 'How much is a one-bedroom near Phloen Chit or Chit Lom?'], ['泰國公開資料行情顯示（PropertyScout 刊登平均）：兩站附近 1 房都約 40,000 泰銖。小坪數會低很多，2026 年 12 月小靖團隊刊登的 Life One Wireless 35 平方米 1 房是 23,000 泰銖。', 'Public market data in Thailand (PropertyScout asking averages): about THB 40,000 near both stations. Small units ask much less: in December 2026 our team listed a 35 sq m one-bedroom at Life One Wireless for THB 23,000.']],
      [['Lang Suan 的公寓都是租賃產權嗎？', 'Are all Lang Suan condos leasehold?'], ['不是，兩種都有。Sindhorn Residence、Baan Sindhorn 和 Urbana Langsuan 是租賃產權；買之前要逐棟確認產權和剩餘年限。', 'No, both kinds exist. Sindhorn Residence, Baan Sindhorn and Urbana Langsuan are leasehold; check the tenure and years remaining building by building.']],
      [['想買來收租，Phloen Chit 和 Asoke 選哪一區？', 'Buying to rent out: Phloen Chit or Asoke?'], ['看預算。Phloen Chit 靠近使館和高級飯店，租金上限高，但總價也高；Asoke 有 BTS 和 MRT 交會，社區和物件的選擇比較多。可以對照 Asoke／Phrom Phong 區域指南再決定。', 'It depends on budget. Phloen Chit is close to embassies and luxury hotels, with a higher rent ceiling and higher prices; Asoke has the BTS and MRT interchange and a wider choice of buildings. Compare it with the Asoke / Phrom Phong area guide.']],
    ],
    sources: [ps('bts', 'phloen-chit', 'BTS Phloen Chit'),
      ['https://propertyscout.co.th/en/bangkok/bts/chit-lom/rentals/condo/pet-friendly/', ['PropertyScout：BTS Chit Lom 站附近公寓租金', 'PropertyScout: condo rents near BTS Chit Lom']],
      ['https://propertyscout.co.th/en/bangkok/bts/phloen-chit', ['PropertyScout：BTS Phloen Chit 站周邊距離', 'PropertyScout: distances around BTS Phloen Chit']],
      ['https://www.ddproperty.com/en/project/5735-life-one-wireless', ['DDproperty: Life One Wireless', 'DDproperty: Life One Wireless']],
      ['https://www.fazwaz.com/projects/thailand/bangkok/pathum-wan/lumphini/sindhorn-residence', ['FazWaz: Sindhorn Residence (Leasehold)', 'FazWaz: Sindhorn Residence (leasehold)']],
      ['https://www.fazwaz.com/projects/thailand/bangkok/pathum-wan/lumphini/urbana-langsuan', ['FazWaz: Urbana Langsuan (Leasehold)', 'FazWaz: Urbana Langsuan (leasehold)']],
      ['https://content.knightfrank.com/research/2265/documents/en/bangkok-condominium-market-q1-2026-12909.pdf', ['Knight Frank：曼谷公寓市場 2026 年第一季', 'Knight Frank: Bangkok condominium market, Q1 2026']]],
  },
  {
    slug: 'ari-saphankhwai', name: 'Ari / Saphan Khwai', img: '/img/areas/ari-saphankhwai.jpg',
    title: ['曼谷 BTS Ari／Saphan Khwai 買房租屋指南：咖啡街區租金、房價與社區', 'BTS Ari / Saphan Khwai Condo Guide: Rents, Prices and Buildings'],
    h1: ['Ari／Saphan Khwai 買房租屋指南：差一站，月租差多少？', 'Ari / Saphan Khwai Area Guide: How Much Rent Does One Stop Save?'],
    desc: ['BTS Ari 是曼谷有名的咖啡街區，下一站 Saphan Khwai 的 1 房刊登平均月租低約四分之一。小靖比較 Sanam Pao、Ari、Saphan Khwai 的租金、生活機能、代表社區和買房要注意的事。', 'BTS Ari is one of Bangkok\'s best-known café neighbourhoods, and one-bedrooms at the next stop, Saphan Khwai, ask about a quarter less on average. Sean compares rents, amenities and buildings at Sanam Pao, Ari and Saphan Khwai.'],
    lead: ['Ari 是 BTS 素坤逸線北段的咖啡街區，巷子裡是餐廳、老屋和小店，附近又有財政部等政府機關。往北一站的 Saphan Khwai 生活更在地，租金也低一截。這一頁幫你比較兩站的差別。', 'Ari is a café neighbourhood on the northern part of the BTS Sukhumvit Line, its lanes full of restaurants, old houses and small shops, with the Ministry of Finance and other government offices nearby. One stop north, Saphan Khwai is more local and noticeably cheaper. This page compares the two.'],
    card: ['BTS 北段的咖啡街區，政府機關和商辦多；往北一站 Saphan Khwai，租金低約四分之一。', 'A café neighbourhood on the northern BTS with government and private offices; rents drop by about a quarter one stop north.'],
    quick: [
      ['適合喜歡街區生活、不想住在 Sukhumvit 觀光區的人；直達 Siam，不用轉車。', 'Suits people who like neighbourhood life away from tourist Sukhumvit, with a direct train to Siam.'],
      ['租金：泰國公開資料行情顯示（PropertyScout 刊登），1 房刊登平均月租 Ari 約 25,200 泰銖、Saphan Khwai 約 18,900 泰銖，差一站低約 25%。', 'Rents: public market data in Thailand (PropertyScout listings) puts the average one-bedroom at about THB 25,200 in Ari and THB 18,900 in Saphan Khwai, about 25% less for one stop.'],
      ['想買小坪數成屋：2026 年 12 月小靖團隊刊登的 The Line Phahon-Pradipat 26.91 平方米 1 房，售價 370 萬泰銖。', 'For a small completed unit: in December 2026 our team listed a 26.91 sq m one-bedroom at The Line Phahon-Pradipat for THB 3.7M.'],
    ],
    sections: [
      { h: ['Sanam Pao、Ari、Saphan Khwai 怎麼選？', 'Sanam Pao, Ari or Saphan Khwai?'], table: { head: TH, rows: [
        ['Sanam Pao', 'BTS Sukhumvit', '24,300', ['Ari 和勝利紀念碑之間，靠近 Phyathai 2 醫院', 'Between Ari and Victory Monument, near Phyathai 2 Hospital']],
        ['Ari', 'BTS Sukhumvit', '25,200', ['咖啡廳、餐廳最集中，La Villa 商場就在站旁', 'The densest cafés and restaurants, with the La Villa mall by the station']],
        ['Saphan Khwai', 'BTS Sukhumvit', '18,900', ['在地市場和街邊小吃多，往北一站就是洽圖洽市集', 'Local markets and street food, one stop from Chatuchak market']],
      ] }, p: [RENT_NOTE] },
      { h: ['為什麼 Ari 有名？', 'What makes Ari popular?'], p: [
        ['Ari 的特色在巷子裡：Phahon Yothin 7 巷（Soi Ari）往西延伸，咖啡廳、餐廳和獨立小店走路就能逛。財政部、自然資源與環境部和公共關係廳都在車站西邊，靠近 Rama 6 路，站前也有 Pearl Bangkok、EXIM 等辦公大樓。', 'Ari\'s character is in its lanes: Phahon Yothin Soi 7 (Soi Ari) runs west past cafés, restaurants and independent shops, all walkable. The Ministry of Finance, the Ministry of Natural Resources and Environment and the Public Relations Department are west of the station near Rama 6 Road, and office towers such as Pearl Bangkok and EXIM stand along the main road.'],
        ['所以這裡的租客不只有外國人，也有在附近上班的泰國白領。', 'So tenants here include Thai professionals working nearby as well as foreigners.'] ] },
      { h: ['Saphan Khwai：低一點的入門價', 'Saphan Khwai: a lower way in'], p: [
        ['The Line Phahon-Pradipat 是 Sansiri 開發的 46 層社區，共 981 戶，2019 年完工，離 BTS Saphan Khwai 約 500 公尺。', 'The Line Phahon-Pradipat is a 46-storey Sansiri building with 981 units, completed in 2019, about 500 m from BTS Saphan Khwai.'],
        ['小靖團隊 2026 年 12 月同時刊登同一戶的售價和租金：26.91 平方米 1 房，售價 370 萬泰銖，每平方米約 137,500 泰銖；月租開價 17,500 泰銖。這是開價，還沒扣公共管理費、空租期、佣金、維修和稅費，算投報時要把這些都放進去。', 'In December 2026 our team listed the same unit both for sale and for rent: a 26.91 sq m one-bedroom at THB 3.7M, about THB 137,500 per sq m, with an asking rent of THB 17,500 a month. Those are asking figures, before common fees, vacancy, commission, repairs and tax, all of which belong in any yield calculation.'] ] },
      { h: ['生活和通勤', 'Daily life and getting around'], pts: [
        ['往市中心：從 Ari 搭 BTS 直達 Siam，中間經過 Sanam Pao、勝利紀念碑、Phaya Thai 和 Ratchathewi。', 'To the centre: the BTS runs from Ari straight to Siam via Sanam Pao, Victory Monument, Phaya Thai and Ratchathewi.'],
        ['往機場：搭 BTS 到 Phaya Thai 轉機場線。', 'To the airport: take the BTS to Phaya Thai and change to the Airport Rail Link.'],
        ['週末：Mo Chit 站有洽圖洽市集和洽圖洽公園，從 Saphan Khwai 只要一站。', 'Weekends: Chatuchak market and Chatuchak Park are at Mo Chit, one stop from Saphan Khwai.'] ] },
      { h: ['買之前要注意什麼？', 'What should you check before buying?'], pts: [
        ['Ari 沒有 MRT：到 Asok 可以搭 BTS 直達，到 Rama 9 就要在 Mo Chit 或 Asok 轉 MRT 藍線，買之前先實際搭一次。', 'Ari has no MRT: Asok is a direct BTS ride, but Rama 9 means changing to the MRT Blue Line at Mo Chit or Asok, so try the commute before you buy.'],
        ['巷子深的社區離 BTS 可能超過 1 公里，看屋時實際走一次，不要只看「近 BTS Ari」。', 'Buildings deep in the lanes can be more than 1 km from the BTS. Walk it yourself rather than trusting "near BTS Ari".'],
        ['同名系列很多：Noble Around Ari、Via Ari、Centric Ari Station 都在這一帶，比價時要看清楚是哪一棟。', 'Many similar names: Noble Around Ari, Via Ari and Centric Ari Station are all here, so check which building a price refers to.'] ] },
    ],
    reads: ['bangkok-rental-yield-real-cost', 'check-bangkok-condo-real-price', 'bangkok-cost-of-living-40k', 'bangkok-condos-under-5m-compare'],
    faq: [
      [['BTS Ari 的 1 房月租多少？', 'How much is a one-bedroom near BTS Ari?'], ['泰國公開資料行情顯示（PropertyScout 刊登平均）：約 25,200 泰銖；往北一站 Saphan Khwai 約 18,900 泰銖。這是開價，不是實際成交。', 'Public market data in Thailand (PropertyScout asking averages): about THB 25,200, or about THB 18,900 one stop north at Saphan Khwai. These are asking rents, not agreed rents.']],
      [['Ari 適合外國人住嗎？', 'Is Ari a good place for foreigners to live?'], ['適合喜歡咖啡廳和在地街區的人。生活比 Sukhumvit 更泰式，走路就有餐廳和 La Villa 商場；如果需要日系超市或國際學校就在旁邊，Phrom Phong 或通羅會更方便。', 'Yes, if you like cafés and a local neighbourhood. It feels more Thai than Sukhumvit, with restaurants and the La Villa mall within walking distance. If you need a Japanese supermarket or an international school next door, Phrom Phong or Thong Lo is easier.']],
      [['Ari 和 Saphan Khwai 買哪一站好？', 'Should I buy in Ari or Saphan Khwai?'], ['重視街區氣氛選 Ari，重視總價選 Saphan Khwai。兩站只差一站，建議用同坪數、同屋齡的物件比每平方米單價，再看走路到 BTS 的實際距離。', 'Choose Ari for atmosphere and Saphan Khwai for price. They are one stop apart, so compare price per sq m at the same size and age, then the real walking distance to the BTS.']],
    ],
    sources: [ps('bts', 'ari', 'BTS Ari'), ps('bts', 'saphan-khwai', 'BTS Saphan Khwai'),
      ['https://propertyscout.co.th/en/location-guides/ari-bangkok-condos/', ['PropertyScout：Ari 公寓租金與房價（2026 年 12 月）', 'PropertyScout: Ari condo rents and prices (December 2026)']],
      ['https://en.wikipedia.org/wiki/Ari_Station', ['Wikipedia：BTS Ari 站', 'Wikipedia: Ari BTS station']],
      ['https://www.ddproperty.com/en/project/5417-the-line-phahon-pradipat', ['DDproperty: The Line Phahon-Pradipat', 'DDproperty: The Line Phahon-Pradipat']]],
  },
  {
    slug: 'phayathai-ratchathewi', name: 'Phaya Thai / Ratchathewi', img: '/img/areas/phayathai-ratchathewi.jpg',
    title: ['曼谷 Phaya Thai 帕亞泰／Ratchathewi 買房租屋指南：機場線、醫院與租金', 'Phaya Thai / Ratchathewi Condo Guide: Airport Link, Hospitals and Rents'],
    h1: ['Phaya Thai／Ratchathewi 買房租屋指南：機場線起點、離 Siam 兩站內', 'Phaya Thai / Ratchathewi Area Guide: The Airport Link, Two Stops from Siam'],
    desc: ['Phaya Thai 站可以從 BTS 轉機場線，約 27 分鐘到素萬那普機場。小靖比較 Ratchathewi、Phaya Thai、勝利紀念碑三站的租金、醫院與學區租客、代表社區，以及未來 MRT 橘線的影響。', 'At Phaya Thai you change from the BTS to the Airport Rail Link, about 27 minutes from Suvarnabhumi. Sean compares rents, tenants and buildings at Ratchathewi, Phaya Thai and Victory Monument, and what the future MRT Orange Line will add.'],
    lead: ['Ratchathewi、Phaya Thai 和勝利紀念碑是 Siam 往北的三站 BTS。Phaya Thai 是機場線的市區端點，周圍又有好幾間大型醫院，租客和 Sukhumvit 很不一樣。', 'Ratchathewi, Phaya Thai and Victory Monument are the three BTS stops north of Siam. Phaya Thai is the city end of the Airport Rail Link, and several large hospitals are nearby, so the tenants differ from those in Sukhumvit.'],
    card: ['機場線的市區端點，離 Siam 兩站內，醫院多；未來 MRT 橘線會經過 Ratchathewi。', 'The city end of the Airport Rail Link, within two stops of Siam and close to major hospitals; the future MRT Orange Line will stop at Ratchathewi.'],
    quick: [
      ['適合常飛的人、在醫院或 Siam 一帶工作的人，以及想住市中心但不想付 Phloen Chit 租金的人。', 'Suits frequent flyers, people working at the hospitals or around Siam, and anyone who wants to be central without Phloen Chit rents.'],
      ['機場：機場線從 Phaya Thai 到素萬那普機場約 27 分鐘，票價 15 到 45 泰銖。', 'Airport: the Airport Rail Link takes about 27 minutes from Phaya Thai to Suvarnabhumi and costs THB 15 to 45.'],
      ['租金：泰國公開資料行情顯示（PropertyScout 刊登），三站附近 1 房刊登平均月租約 23,800 到 25,200 泰銖，差距不大。', 'Rents: public market data in Thailand (PropertyScout listings) puts average one-bedroom asking rents near the three stations at about THB 23,800 to 25,200, with little between them.'],
    ],
    sections: [
      { h: ['Ratchathewi、Phaya Thai、勝利紀念碑怎麼選？', 'Ratchathewi, Phaya Thai or Victory Monument?'], table: { head: TH, rows: [
        ['Ratchathewi', 'BTS Sukhumvit', '25,000', ['到 Siam 只要一站，未來 MRT 橘線轉乘站', 'One stop from Siam and a future MRT Orange Line interchange']],
        ['Phaya Thai', ['BTS Sukhumvit ／機場線', 'BTS Sukhumvit / Airport Rail Link'], '25,200', ['直接轉機場線，離 Phyathai 1 醫院約 600 公尺', 'Direct change to the airport train, about 600 m from Phyathai 1 Hospital']],
        [['勝利紀念碑 Victory Monument', 'Victory Monument'], 'BTS Sukhumvit', '23,800', ['公車和小巴轉運點，靠近 Rajavithi 醫院', 'A bus and van hub near Rajavithi Hospital']],
      ] }, p: [RENT_NOTE] },
      { h: ['誰會來租？', 'Who rents here?'], p: [
        ['這一區的特色是醫療。Phyathai 1、Ramathibodi、Rajavithi 和 Phramongkutklao 醫院都在附近，醫護人員、進修醫師和陪病家屬會在這裡找房。加上 Siam 一帶的上班族和學生，租客以泰國人為主。', 'Healthcare sets this area apart. Phyathai 1, Ramathibodi, Rajavithi and Phramongkutklao hospitals are all nearby, so staff, visiting doctors and patients\' families look for homes here. With office workers and students from the Siam side, tenants are mostly Thai.'],
        ['如果你想鎖定日本或歐美外派家庭，這裡不是首選，可以看 <a href="/areas/asoke-phromphong.html">Asoke／Phrom Phong 區域指南</a>。', 'If you want Japanese or Western expat families, this is not the first choice; see the <a href="/areas/asoke-phromphong.html">Asoke / Phrom Phong area guide</a>.'] ] },
      { h: ['機場線：看起來近，要看你走到哪一站', 'The airport train: check which station you would walk to'], p: [
        ['機場線尖峰約 10 到 11 分鐘一班，離峰約 12 到 13 分鐘。不是每個掛「Phaya Thai」名字的社區都在站旁：XT Phayathai 離 BTS Phaya Thai 約 700 公尺，離機場線 Ratchaprarop 站反而只有約 500 公尺。', 'Trains run every 10 to 11 minutes at peak times and every 12 to 13 minutes otherwise. Not every condo with "Phaya Thai" in its name is by the station: XT Phayathai is about 700 m from BTS Phaya Thai but only about 500 m from Ratchaprarop on the airport line.'],
        ['每天搭 BTS 上班，就用到 BTS 的距離來比；一個月飛好幾次，才需要為機場線多付租金。', 'If you ride the BTS every day, compare the distance to the BTS. Paying extra for the airport train only makes sense if you fly several times a month.'] ] },
      { h: ['MRT 橘線會帶來什麼？', 'What will the MRT Orange Line add?'], p: [
        ['橘線西段規劃在 Ratchathewi 設站，和 BTS 轉乘；Ratchaprarop 站會和機場線轉乘。往東可以到 Pratunam、泰國文化中心，往西到 Siriraj 和舊城區。', 'The western section of the Orange Line is planned to stop at Ratchathewi, connecting with the BTS, and at Ratchaprarop, connecting with the airport line. It will run east to Pratunam and Thailand Cultural Centre and west to the old town and Siriraj.'],
        ['西段目前報導的時程是 2030 年前後，可能再變動。不要為了還沒通車的捷運多付錢，也要把這幾年的施工和塞車算進去。', 'Reports currently put the western section at around 2030, and that may move. Do not pay a premium for a line that is not running, and allow for construction and traffic until then.'] ] },
      { h: ['代表社區', 'Well-known buildings'], pts: [
        ['XT Phayathai：Sansiri，2 棟、1,435 戶，離 BTS Phaya Thai 約 700 公尺。2026 年 12 月小靖團隊刊登的 42 平方米 1 房月租 25,000 泰銖。', 'XT Phayathai: Sansiri, 2 towers, 1,435 units, about 700 m from BTS Phaya Thai. In December 2026 our team listed a 42 sq m one-bedroom at THB 25,000 a month.'],
        ['The Line Ratchathewi：Sansiri，38 層、231 戶，2017 年底完工，離 BTS Ratchathewi 約 200 到 400 公尺。同期刊登的 35 平方米 1 房月租 24,000 泰銖。', 'The Line Ratchathewi: Sansiri, 38 storeys, 231 units, completed in late 2017, about 200 to 400 m from BTS Ratchathewi. A 35 sq m one-bedroom was listed at THB 24,000 a month in the same period.'],
        ['IDEO Q Phayathai 和 Noble Revent：都離 BTS Phaya Thai 200 公尺以內。', 'IDEO Q Phayathai and Noble Revent: both within 200 m of BTS Phaya Thai.'] ] },
      { h: ['買之前要注意什麼？', 'What should you check before buying?'], pts: [
        ['主幹道車流大：Phaya Thai 路和 Phetchaburi 路旁的低樓層會吵，看屋時挑尖峰時間去。', 'Heavy traffic: low floors along Phaya Thai and Phetchaburi roads are noisy, so view at rush hour.'],
        ['大社區競爭：XT Phayathai 有 1,435 戶，想買來收租，下訂前先看同社區同房型的租金開價。', 'Competition in large buildings: XT Phayathai has 1,435 units. If you are buying for rent, check asking rents for the same layout before you commit.'] ] },
    ],
    reads: ['bangkok-rail-fare-cap-45-baht-2027', 'bangkok-rental-yield-real-cost', 'check-bangkok-condo-real-price', 'thailand-relocation-5-pitfalls'],
    faq: [
      [['從 Phaya Thai 到素萬那普機場要多久？', 'How long from Phaya Thai to Suvarnabhumi Airport?'], ['機場線約 27 分鐘，票價 15 到 45 泰銖，每天 05:30 到 24:00 行駛。', 'About 27 minutes on the Airport Rail Link, for THB 15 to 45, running daily from 05:30 to 24:00.']],
      [['Phaya Thai 的 1 房月租多少？', 'How much is a one-bedroom in Phaya Thai?'], ['泰國公開資料行情顯示（PropertyScout 刊登平均）：Phaya Thai 站附近約 25,200 泰銖，Ratchathewi 約 25,000 泰銖，勝利紀念碑約 23,800 泰銖。這是開價，不是實際成交。', 'Public market data in Thailand (PropertyScout asking averages): about THB 25,200 near Phaya Thai, THB 25,000 near Ratchathewi and THB 23,800 near Victory Monument. These are asking rents, not agreed rents.']],
      [['Phaya Thai 站和 Phaya Thai 區是同一個地方嗎？', 'Are Phaya Thai station and Phaya Thai district the same place?'], ['不是。BTS Phaya Thai 站在 Ratchathewi 區；行政上的 Phaya Thai 區在更北邊，BTS Ari 和 Saphan Khwai 一帶。看平台的區域行情時要分清楚。', 'No. BTS Phaya Thai station is in Ratchathewi district; the administrative Phaya Thai district is further north, around BTS Ari and Saphan Khwai. Keep that in mind when reading district averages.']],
    ],
    sources: [ps('bts', 'phaya-thai', 'BTS Phaya Thai'), ps('bts', 'ratchathewi', 'BTS Ratchathewi'),
      ['https://en.wikipedia.org/wiki/AERA1_City', ['Wikipedia：機場線 Airport Rail Link', 'Wikipedia: Airport Rail Link']],
      ['https://en.wikipedia.org/wiki/MRT_Orange_Line', ['Wikipedia：MRT 橘線', 'Wikipedia: MRT Orange Line']],
      ['https://www.nationthailand.com/news/general/40072481', ['The Nation：橘線與紫線延伸段時程', 'The Nation: Orange and Purple Line schedule']],
      ['https://www.fazwaz.com/projects/thailand/bangkok/ratchathewi/thanon-phaya-thai/xt-phayathai', ['FazWaz: XT Phayathai', 'FazWaz: XT Phayathai']],
      ['https://www.fazwaz.com/projects/thailand/bangkok/ratchathewi/thanon-phet-buri/the-line-ratchathewi', ['FazWaz: The Line Ratchathewi', 'FazWaz: The Line Ratchathewi']],
      ['https://www.thailandstarterkit.com/moving/living-in-phaya-thai/', ['Thailand Starter Kit：Phaya Thai 與 Ratchathewi 生活', 'Thailand Starter Kit: living in Phaya Thai and Ratchathewi']]],
  },
  {
    slug: 'ladprao-chatuchak', name: 'Lat Phrao / Chatuchak', img: '/img/areas/ladprao-chatuchak.jpg',
    title: ['曼谷 Lat Phrao 拉抛／Chatuchak 洽圖洽買房租屋指南：Ha Yaek Lat Phrao 房價與租金', 'Lat Phrao / Chatuchak Condo Guide: Rents near Ha Yaek Lat Phrao and Mo Chit'],
    h1: ['Lat Phrao／Chatuchak 買房租屋指南：三條捷運線的北曼谷', 'Lat Phrao / Chatuchak Area Guide: North Bangkok on Three Rail Lines'],
    desc: ['Ha Yaek Lat Phrao、MRT Lat Phrao 和 Mo Chit 名字像、位置不同。小靖比較 BTS、MRT 藍線與黃線各站的租金、Central Ladprao 商圈、代表社區，以及新開發 The Central Phaholyothin。', 'Ha Yaek Lat Phrao, MRT Lat Phrao and Mo Chit sound alike but are different places. Sean compares rents along the BTS and the MRT Blue and Yellow Lines, the Central Ladprao area, key buildings and the coming The Central Phaholyothin.'],
    lead: ['Lat Phrao 和 Chatuchak 是北曼谷的交通節點，BTS 素坤逸線、MRT 藍線和黃線都在這裡。最容易搞混的是車站：BTS Ha Yaek Lat Phrao 和 MRT Lat Phrao 不是同一站，租金也差了一截。', 'Lat Phrao and Chatuchak are north Bangkok\'s transport hub, served by the BTS Sukhumvit Line and the MRT Blue and Yellow Lines. The stations are easy to mix up: BTS Ha Yaek Lat Phrao and MRT Lat Phrao are not the same place, and rents differ.'],
    card: ['北曼谷交通節點，BTS、MRT 藍線與黃線都到，Central Ladprao 商圈，租金比市中心低。', 'North Bangkok\'s transport hub on the BTS and the MRT Blue and Yellow Lines, by Central Ladprao, with lower rents than the centre.'],
    quick: [
      ['適合想用較低租金住在捷運旁、可以接受到市中心多坐幾站的人。', 'Suits people who want to live by a station for less and can accept a few more stops into the centre.'],
      ['租金：泰國公開資料行情顯示（PropertyScout 刊登），1 房刊登平均月租 MRT Lat Phrao 約 16,100 泰銖、Mo Chit 約 17,700 泰銖、BTS Ha Yaek Lat Phrao 約 20,700 泰銖。', 'Rents: public market data in Thailand (PropertyScout listings) puts average one-bedroom asking rents at about THB 16,100 near MRT Lat Phrao, THB 17,700 near Mo Chit and THB 20,700 near BTS Ha Yaek Lat Phrao.'],
      ['轉乘：BTS Ha Yaek Lat Phrao 有天橋連到 MRT Phahon Yothin；MRT Lat Phrao 可以轉黃線，但要出站。', 'Interchanges: a skywalk links BTS Ha Yaek Lat Phrao with MRT Phahon Yothin; at MRT Lat Phrao you can change to the Yellow Line, but outside the gates.'],
    ],
    sections: [
      { h: ['各站怎麼選？', 'Which station?'], table: { head: TH, rows: [
        ['Mo Chit / Chatuchak Park', ['BTS Sukhumvit ／ MRT 藍線', 'BTS Sukhumvit / MRT Blue Line'], '17,700', ['洽圖洽市集和公園，BTS 與 MRT 在路面層轉乘', 'Chatuchak market and park; BTS and MRT connect at street level']],
        ['Ha Yaek Lat Phrao / Phahon Yothin', ['BTS Sukhumvit ／ MRT 藍線', 'BTS Sukhumvit / MRT Blue Line'], '20,700', ['Central Ladprao 和 Union Mall，兩線有天橋相連', 'Central Ladprao and Union Mall, with a skywalk between the lines']],
        ['Lat Phrao', ['MRT 藍線／黃線', 'MRT Blue / Yellow Lines'], '16,100', ['Lat Phrao 路起點，黃線沿路往東', 'The start of Lat Phrao Road, with the Yellow Line running east']],
        ['Ratchadaphisek', ['MRT 藍線', 'MRT Blue Line'], '17,800', ['往 Huai Khwang 和 Rama 9 方向，不用轉車', 'Direct trains towards Huai Khwang and Rama 9']],
      ] }, p: [RENT_NOTE] },
      { h: ['BTS Ha Yaek Lat Phrao 和 MRT Lat Phrao 差在哪？', 'How do BTS Ha Yaek Lat Phrao and MRT Lat Phrao differ?'], p: [
        ['Ha Yaek Lat Phrao 是「Lat Phrao 五叉路口」，在 Phahon Yothin 路上，旁邊就是 Central Ladprao，MRT 對應的站名是 Phahon Yothin。MRT Lat Phrao 在東邊的 Ratchadaphisek 路口，是藍線和黃線的轉乘點。', 'Ha Yaek Lat Phrao means the five-way Lat Phrao junction. It is on Phahon Yothin Road beside Central Ladprao, and its MRT station is called Phahon Yothin. MRT Lat Phrao is further east at the Ratchadaphisek junction, where the Blue and Yellow Lines meet.'],
        ['看到物件寫「近 Lat Phrao 站」，先問是哪一站。五叉路口可以直接搭 BTS 到 Siam；MRT Lat Phrao 則是搭藍線往 Rama 9、Sukhumvit 和 Silom 比較順。', 'When a listing says "near Lat Phrao station", ask which one. From the junction the BTS goes straight to Siam; from MRT Lat Phrao, the Blue Line is the easier ride to Rama 9, Sukhumvit and Silom.'] ] },
      { h: ['The Central Phaholyothin：會影響這一區的新開發', 'The Central Phaholyothin: the development to watch'], p: [
        ['Central Pattana 正在 Phahon Yothin 路和 Vibhavadi 路之間開發 The Central Phaholyothin，規劃商場、飯店、辦公室和住宅，總樓地板面積約 45.7 萬平方米。', 'Central Pattana is building The Central Phaholyothin between Phahon Yothin and Vibhavadi roads, planned as a mall, hotel, offices and homes with about 457,000 sq m of floor area.'],
        ['開發商官網寫 2026 年第四季開幕，也有資料寫 2027 年。我們在 2026 年 12 月查閱時，官網仍列為開發中，實際日期請以官方公告為準。', 'The developer\'s website says Q4 2026, while other sources say 2027. When we checked in December 2026 it was still listed as under development, so follow the official announcement.'] ] },
      { h: ['代表社區', 'Well-known buildings'], pts: [
        ['Life Ladprao Valley：AP，44 層、1,140 戶，2021 年完工，離 BTS Ha Yaek Lat Phrao 約 110 到 130 公尺。2026 年 12 月小靖團隊刊登的 35 平方米 1 房月租 20,500 泰銖。', 'Life Ladprao Valley: AP, 44 storeys, 1,140 units, completed 2021, about 110 to 130 m from BTS Ha Yaek Lat Phrao. In December 2026 our team listed a 35 sq m one-bedroom at THB 20,500 a month.'],
        ['Life Phahon-Ladprao：AP 與三菱合資，40 層、598 戶，2024 年完工，永久產權，離 BTS Ha Yaek Lat Phrao 約 200 到 310 公尺。', 'Life Phahon-Ladprao: a joint venture of AP and Mitsubishi, 40 storeys, 598 units, completed 2024, freehold, about 200 to 310 m from BTS Ha Yaek Lat Phrao.'],
        ['The Line Phahonyothin Park：Sansiri，32 層、880 戶，2022 年完工，就在 Lotus\'s Lat Phrao 旁邊。到 MRT Phahon Yothin 的距離各平台寫法不同，從約 540 公尺到 1.5 公里都有，看屋時請實際走一次。', 'The Line Phahonyothin Park: Sansiri, 32 storeys, 880 units, completed 2022, right by Lotus\'s Lat Phrao. Listing sites put MRT Phahon Yothin anywhere from about 540 m to 1.5 km away, so walk it yourself when you view.'],
        ['Nue Noble Ratchada-Lat Phrao：Noble，34 層、565 戶，2023 年完工，離 MRT Ratchadaphisek 約 300 公尺、MRT Lat Phrao 約 600 公尺。同期刊登的 30 平方米 1 房月租 17,000 泰銖。', 'Nue Noble Ratchada-Lat Phrao: Noble, 34 storeys, 565 units, completed 2023, about 300 m from MRT Ratchadaphisek and 600 m from MRT Lat Phrao. A 30 sq m one-bedroom was listed at THB 17,000 a month in the same period.'] ] },
      { h: ['生活和通勤', 'Daily life and getting around'], pts: [
        ['購物：Central Ladprao、Union Mall 和 Lotus\'s 都在五叉路口周圍。', 'Shopping: Central Ladprao, Union Mall and Lotus\'s are all around the junction.'],
        ['公園：洽圖洽公園和 Rot Fai 公園在 Mo Chit 一帶，跑步和騎車都方便。', 'Parks: Chatuchak Park and Rot Fai Park are around Mo Chit, good for running and cycling.'],
        ['搭火車：Krung Thep Aphiwat 中央車站可以從 MRT Bang Sue 站到達。', 'Trains: Krung Thep Aphiwat Central Terminal is reached from MRT Bang Sue.'] ] },
      { h: ['買之前要注意什麼？', 'What should you check before buying?'], pts: [
        ['Lat Phrao 路很長：從 Chatuchak 一路到 Bang Kapi，越往東越靠黃線，到市中心要多轉一次車。', 'Lat Phrao Road is long, running from Chatuchak to Bang Kapi. The further east you go, the more you depend on the Yellow Line and an extra change into the centre.'],
        ['大社區競爭：Life Ladprao Valley 有 1,140 戶，想買來收租，下訂前先看同社區的租金開價。', 'Competition in large buildings: Life Ladprao Valley has 1,140 units. If you are buying for rent, check asking rents in the building before you commit.'],
        ['The Central Phaholyothin 還沒開幕，不要把它當成已經有的生活機能來估價。', 'The Central Phaholyothin has not opened, so do not price it in as an existing amenity.'] ] },
    ],
    reads: ['bangkok-rental-yield-real-cost', 'bangkok-condos-under-5m-compare', 'bangkok-rail-fare-cap-45-baht-2027', 'check-bangkok-condo-real-price'],
    faq: [
      [['Lat Phrao 的 1 房月租多少？', 'How much is a one-bedroom in Lat Phrao?'], ['泰國公開資料行情顯示（PropertyScout 刊登平均）：MRT Lat Phrao 站附近約 16,100 泰銖，BTS Ha Yaek Lat Phrao 站附近約 20,700 泰銖。這是開價，不是實際成交。', 'Public market data in Thailand (PropertyScout asking averages): about THB 16,100 near MRT Lat Phrao and THB 20,700 near BTS Ha Yaek Lat Phrao. These are asking rents, not agreed rents.']],
      [['BTS Ha Yaek Lat Phrao 可以轉 MRT 嗎？', 'Can you change to the MRT at BTS Ha Yaek Lat Phrao?'], ['可以。走天橋到 MRT Phahon Yothin 站，搭的是藍線；兩邊站名不同，看地圖時不要漏掉。', 'Yes. A skywalk leads to MRT Phahon Yothin on the Blue Line. The two stations have different names, so do not miss it on the map.']],
      [['Lat Phrao 和 Rama 9 怎麼選？', 'Lat Phrao or Rama 9?'], ['在 Rama 9 或 Asok 上班、想住近一點，選 Rama 9；想要低一點的租金、又常去北邊或搭 BTS 到 Siam，選 Lat Phrao。兩區都在 MRT 藍線上，可以對照 Rama 9／Ratchada 區域指南。', 'Choose Rama 9 to live closer to work in Rama 9 or Asok; choose Lat Phrao for lower rents and easy access to the north or, by BTS, to Siam. Both are on the MRT Blue Line, so compare with the Rama 9 / Ratchada area guide.']],
    ],
    sources: [ps('bts', 'ha-yaek-lat-phrao', 'BTS Ha Yaek Lat Phrao'), ps('mrt', 'lat-phrao', 'MRT Lat Phrao'),
      ['https://en.wikipedia.org/wiki/Phahon_Yothin_MRT_station', ['Wikipedia：MRT Phahon Yothin 站', 'Wikipedia: Phahon Yothin MRT station']],
      ['https://en.wikipedia.org/wiki/Lat_Phrao_MRT_station', ['Wikipedia：MRT Lat Phrao 站', 'Wikipedia: Lat Phrao MRT station']],
      ['https://www.centralpattana.co.th/en/our-business/shopping-center/1351/the-central', ['Central Pattana: The Central Phaholyothin', 'Central Pattana: The Central Phaholyothin']],
      ['https://propertyscout.co.th/en/bangkok/condo/life-ladprao-valley/', ['PropertyScout: Life Ladprao Valley', 'PropertyScout: Life Ladprao Valley']],
      ['https://www.ddproperty.com/en/project/life-phahon-ladprao-10855', ['DDproperty: Life Phahon-Ladprao', 'DDproperty: Life Phahon-Ladprao']],
      ['https://propertyscout.co.th/en/bangkok/condo/life-phahon-ladprao/', ['PropertyScout: Life Phahon-Ladprao', 'PropertyScout: Life Phahon-Ladprao']],
      ['https://www.ddproperty.com/en/project/7511-the-line-phahonyothin-park', ['DDproperty: The Line Phahonyothin Park', 'DDproperty: The Line Phahonyothin Park']],
      ['https://propertyscout.co.th/en/bangkok/condo/the-line-phahonyothin-park/', ['PropertyScout: The Line Phahonyothin Park', 'PropertyScout: The Line Phahonyothin Park']],
      ['https://www.fazwaz.com/projects/thailand/bangkok/chatuchak/chomphon/the-line-phahonyothin-park', ['FazWaz: The Line Phahonyothin Park', 'FazWaz: The Line Phahonyothin Park']],
      ['https://www.fazwaz.com/projects/thailand/bangkok/chatuchak/chantharakasem/nue-noble-ratchada-lat-phrao', ['FazWaz: Nue Noble Ratchada-Lat Phrao', 'FazWaz: Nue Noble Ratchada-Lat Phrao']]],
  },
];

/* "which guide covers my station?" on the area index: every station named in a guide */
export const STATIONS = [
  ['silom-sathorn', 'BTS Sala Daeng, Chong Nonsi, Saint Louis, Surasak, Saphan Taksin, Talat Phlu / MRT Si Lom, Lumphini'],
  ['ploenchit-chidlom', 'BTS Chit Lom, Phloen Chit'],
  ['phayathai-ratchathewi', 'BTS Ratchathewi, Phaya Thai, Victory Monument / Airport Rail Link Phaya Thai, Ratchaprarop'],
  ['ari-saphankhwai', 'BTS Sanam Pao, Ari, Saphan Khwai'],
  ['ladprao-chatuchak', 'BTS Mo Chit, Ha Yaek Lat Phrao / MRT Chatuchak Park, Phahon Yothin, Lat Phrao, Ratchadaphisek'],
  ['asoke-phromphong', 'BTS Asok, Phrom Phong / MRT Sukhumvit'],
  ['thonglor-ekkamai', 'BTS Thong Lo, Ekkamai'],
  ['rama4', 'BTS Phra Khanong / MRT Queen Sirikit National Convention Centre'],
  ['onnut-udomsuk', 'BTS On Nut, Bang Chak, Punnawithi, Udom Suk, Bang Na, Bearing'],
  ['rama9', 'MRT Phetchaburi, Phra Ram 9, Thailand Cultural Centre, Huai Khwang'],
  ['charoen-nakhon', 'BTS Krung Thon Buri, Charoen Nakhon, Khlong San'],
];
