/**
 * Bangkok Ching — Google Forms → Sheets lead CRM
 *
 * Install this script in the designated CRM master spreadsheet.
 * Run setupLeadCRM() once to create CRM tabs and install the Google Form trigger.
 * NOTE: the CRM already holds every historical lead. Do NOT run
 * backfillExistingResponses() again.
 *
 * Website submissions arrive through doPost(e). After changing this file, update the
 * existing Web App deployment (Deploy → Manage deployments → Edit → New version) so the
 * /exec URL stays the same.
 */

const CONFIG = Object.freeze({
  NOTIFY_EMAIL: 'sean31sean31@gmail.com',
  MASTER_SPREADSHEET_ID: '1VTA84euv1LcA3FDDH_LcNNOyEgRcs7TxP7luAq291DI',
  GOOGLE_FORM_ID: '1lwPL9RImgo7utZk3QV4XBNa2VNxbcdzT_6rEtxAFtBs',
  CRM_SHEET_NAME: 'CRM 名單',
  DASHBOARD_SHEET_NAME: '名單總覽',
  OWNER: 'Sean'
});

const CRM_HEADERS = [
  'Lead ID', '收件時間', '姓名', '手機', 'Email', 'LINE / WeChat',
  '服務需求', '預算範圍', '預計購買時間', '購屋目的', '偏好區域',
  '購屋進度', '希望協助方式', '其他需求／備註',
  'UTM Source', 'UTM Medium', 'UTM Campaign', 'UTM Content', 'UTM Term',
  '進站頁面', '前一頁來源', '意向分數', '優先級', '跟進狀態',
  '負責人', '下次跟進日', '最後聯繫日', '內部備註', '去重鍵', '通知狀態'
];

const STATUS_OPTIONS = [
  '新名單（待聯繫）', '已聯繫待回覆', '已預約諮詢', '持續跟進',
  '已成交', '暫緩／培養', '無效名單'
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('曼谷小靖 CRM')
    .addItem('初始化 CRM／安裝通知', 'setupLeadCRM')
    .addItem('匯入既有表單回覆', 'backfillExistingResponses')
    .addToUi();
}

/**
 * Run once from the linked response spreadsheet, with the response tab selected.
 * Installs an authorized spreadsheet form-submit trigger.
 */
function setupLeadCRM() {
  const ss = SpreadsheetApp.openById(CONFIG.MASTER_SPREADSHEET_ID);
  ensureCrmSheet_(ss);
  ensureDashboardSheet_(ss);
  ensureSubmitTrigger_();

  SpreadsheetApp.getUi().alert(
    '初始化完成',
    '已在指定的 CRM 主表建立名單與總覽，並安裝 Google Form 新回覆觸發器。接著請匯入既有回覆，再用測試資料完成端到端測試。',
    SpreadsheetApp.getUi().ButtonSet.OK
  );
}

/** Google Form installable trigger handler. */

/**
 * Public website endpoint. Deploy this project as a Web App:
 * Execute as: Me; Who has access: Anyone.
 * The browser posts a URL-encoded payload into a hidden iframe, avoiding CORS
 * response restrictions while still receiving a postMessage acknowledgement.
 */
function doPost(e) {
  let requestId = '';
  try {
    const raw = e && e.parameter && e.parameter.payload;
    if (!raw || raw.length > 20000) throw new Error('Invalid payload');
    const p = JSON.parse(raw);
    requestId = String(p.requestId || '').slice(0, 100);

    // Honeypot: silently accept bot submissions without saving them.
    if (String(p.website || '').trim()) {
      return websitePostResponse_({ source: 'bkk-crm', ok: true, requestId: requestId });
    }

    // Name, phone, LINE and service are required; budget is only asked of buyers
    // (rental-management owners send '不適用（出租代管）').
    const has = k => !!String(p[k] || '').trim();
    if (['name', 'phone', 'line', 'service'].some(k => !has(k))) {
      throw new Error('Missing required fields');
    }
    if (!/出租代管/.test(String(p.service)) && !has('budget')) {
      throw new Error('Missing budget');
    }

    const notes = [String(p.notes || '').trim(),
      p.attribution ? '[網站來源]\n' + String(p.attribution).slice(0, 3000) : ''
    ].filter(Boolean).join('\n\n');

    const nv = {
      '時間戳記': [Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')],
      '您的姓名': [String(p.name).slice(0, 200)],
      '手機號碼': [String(p.phone || '').slice(0, 100)],
      'Email': [String(p.email || '').slice(0, 200)],
      'LINE / WeChat ID': [String(p.line || '').slice(0, 200)],
      '你想尋找哪一種服務？': [String(p.service).slice(0, 200)],
      '你的購屋預算是多少？': [String(p.budget || '').slice(0, 200)],
      '你預計什麼時候購買？': [String(p.timeline || '').slice(0, 200)],
      '你的購屋目的？': [String(p.purpose || '').slice(0, 200)],
      '你偏好的曼谷區域？': [String(p.area || '').slice(0, 500)],
      '目前你的購屋進度？': [String(p.progress || '').slice(0, 200)],
      '希望我們如何協助你？': [String(p.assistance || '').slice(0, 300)],
      '其它想讓我知道的資訊或特別需求': [notes],
      '__requestId': [requestId]
    };

    const result = saveLead_(nv, true);
    return websitePostResponse_({
      source: 'bkk-crm',
      ok: true,
      requestId: requestId,
      leadId: result.leadId || '',
      duplicate: !result.inserted
    });
  } catch (err) {
    console.error('Website lead submission failed: ' + String(err));
    return websitePostResponse_({
      source: 'bkk-crm',
      ok: false,
      requestId: requestId,
      message: '目前無法送出，請稍後再試，或改用 LINE 聯繫我們。'
    });
  }
}

/** Return a tiny iframe document that acknowledges the result to the website. */
function websitePostResponse_(result) {
  const json = JSON.stringify(result).replace(/</g, '\\u003c');
  const html = '<!doctype html><html><head><meta charset="utf-8"></head><body>' +
    '<script>(function(){var result=' + json +
    ';var seen=[];[window.top,window.parent].forEach(function(w){try{if(w&&w!==window&&seen.indexOf(w)<0){seen.push(w);w.postMessage(result,"*");}}catch(e){}});})();</script>' +
    '</body></html>';
  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function handleFormSubmit(e) {
  if (!e || !e.response) {
    throw new Error('此函式需由 Google Form 提交觸發器執行，請勿直接按執行。');
  }
  const result = saveLead_(namedValuesFromFormResponse_(e.response), true);
  console.log(JSON.stringify(result));
}

/** Import existing Google Form responses into the configured CRM master. */
function backfillExistingResponses() {
  const form = FormApp.openById(CONFIG.GOOGLE_FORM_ID);
  const responses = form.getResponses();
  let imported = 0;
  let skipped = 0;

  responses.forEach(response => {
    const result = saveLead_(namedValuesFromFormResponse_(response), false);
    if (result.inserted) imported++;
    else skipped++;
  });

  SpreadsheetApp.getUi().alert(
    '既有名單匯入完成',
    '新增 ' + imported + ' 筆；略過重複或無效資料 ' + skipped + ' 筆。',
    SpreadsheetApp.getUi().ButtonSet.OK
  );
}

/** Convert a Google Form response to the same title/value structure used by the CRM parser. */
function namedValuesFromFormResponse_(response) {
  const namedValues = {
    '時間戳記': [Utilities.formatDate(response.getTimestamp(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')]
  };
  response.getItemResponses().forEach(itemResponse => {
    const title = itemResponse.getItem().getTitle();
    const value = itemResponse.getResponse();
    namedValues[title] = [Array.isArray(value) ? value.join('、') : String(value == null ? '' : value)];
  });
  return namedValues;
}

function saveLead_(namedValues, sendNotification) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const ss = SpreadsheetApp.openById(CONFIG.MASTER_SPREADSHEET_ID);
    const crm = ensureCrmSheet_(ss);
    const lead = parseLead_(namedValues);
    if (!lead.name && !lead.phone && !lead.line) return { inserted: false, reason: 'empty' };

    const requestId = namedValues.__requestId ? String(namedValues.__requestId[0] || '') : '';
    const dedupeKey = requestId
      ? ('web|' + requestId).toLowerCase()
      : [lead.receivedAt, lead.phone, lead.email, lead.line].join('|').toLowerCase();
    const lastRow = crm.getLastRow();
    if (lastRow >= 2) {
      const keys = crm.getRange(2, 29, lastRow - 1, 1).getDisplayValues().flat();
      const existing = keys.indexOf(dedupeKey);
      if (existing >= 0) {
        return { inserted: false, reason: 'duplicate', leadId: crm.getRange(existing + 2, 1).getDisplayValue() };
      }
    }
    const recentKey = requestId ? recentLeadKey_(lead) : '';
    const cache = recentKey ? CacheService.getScriptCache() : null;
    if (cache) {
      const recentLeadId = cache.get(recentKey);
      if (recentLeadId) return { inserted: false, reason: 'duplicate', leadId: recentLeadId };
    }

    const score = scoreLead_(lead);
    const priority = score >= 65 ? 'A｜優先聯繫' : score >= 40 ? 'B｜一般跟進' : 'C｜長期培養';
    const leadId = Utilities.getUuid().slice(0, 8).toUpperCase();
    const row = [
      leadId, lead.receivedAt, lead.name, asText_(lead.phone), lead.email, asText_(lead.line),
      lead.service, lead.budget, lead.timeline, lead.purpose, lead.area,
      lead.progress, lead.assistance, lead.notes,
      lead.utmSource, lead.utmMedium, lead.utmCampaign, lead.utmContent, lead.utmTerm,
      lead.landingPage, lead.referrer, score, priority, '新名單（待聯繫）',
      CONFIG.OWNER, '', '', '', dedupeKey, '尚未通知'
    ];
    crm.appendRow(row);
    if (cache) cache.put(recentKey, leadId, 600);
    const newRow = crm.getLastRow();
    crm.getRange(newRow, 2).setNumberFormat('yyyy-mm-dd hh:mm');
    crm.getRange(newRow, 26, 1, 2).setNumberFormat('yyyy-mm-dd');

    if (sendNotification) {
      try {
        sendLeadNotification_(lead, score, priority, leadId);
        crm.getRange(newRow, 30).setValue('已寄出 Email');
      } catch (err) {
        crm.getRange(newRow, 30).setValue('通知失敗：' + String(err).slice(0, 180));
        console.error(err);
      }
    }
    return { inserted: true, leadId: leadId, score: score, priority: priority };
  } finally {
    lock.releaseLock();
  }
}

/** Website leads with the same phone and LINE within 10 minutes are one customer pressing submit again. */
function recentLeadKey_(lead) {
  const phone = String(lead.phone || '').replace(/\D/g, '');
  const line = String(lead.line || '').replace(/\s+/g, '').toLowerCase();
  return phone || line ? 'recent-lead|' + phone + '|' + line : '';
}

/** Keep phone numbers and IDs as text so Sheets does not drop leading zeros or turn them into numbers. */
function asText_(value) {
  const v = String(value == null ? '' : value);
  return v && /^[+\d\s()\-.]+$/.test(v) ? "'" + v : v;
}

function parseLead_(nv) {
  const pick = patterns => {
    const keys = Object.keys(nv);
    const key = keys.find(k => patterns.some(p => p.test(k)));
    if (!key) return '';
    const value = nv[key];
    return Array.isArray(value) ? value.join('、').trim() : String(value || '').trim();
  };

  const notes = pick([/其它想讓我知道|其他想讓我知道|特別需求|備註/]);
  const source = parseAttribution_(notes);
  return {
    receivedAt: pick([/時間戳記|Timestamp|提交時間/]) || new Date(),
    name: pick([/您的姓名|姓名|Name/]),
    phone: pick([/手機號碼|電話|Phone/]),
    email: pick([/^Email$/i, /電子郵件/]),
    line: pick([/LINE\s*\/\s*WeChat|LINE|WeChat/]),
    service: pick([/你想尋找哪一種服務|服務需求/]),
    budget: pick([/購屋預算|預算範圍|預算/]),
    timeline: pick([/預計什麼時候購買|預計購買時間|多快/]),
    purpose: pick([/購屋目的|購屋用途/]),
    area: pick([/偏好的曼谷區域|偏好區域/]),
    progress: pick([/購屋進度|購買進度/]),
    assistance: pick([/希望我們如何協助|協助方式/]),
    notes: notes,
    utmSource: source.source,
    utmMedium: source.medium,
    utmCampaign: source.campaign,
    utmContent: source.content,
    utmTerm: source.term,
    landingPage: source.landingPage,
    referrer: source.referrer
  };
}

function parseAttribution_(notes) {
  const out = { source: '', medium: '', campaign: '', content: '', term: '', landingPage: '', referrer: '' };
  const section = String(notes || '').split('[網站來源]')[1] || '';
  section.split(/\r?\n/).forEach(line => {
    const m = line.match(/^\s*([^：:]+)[：:](.*)$/);
    if (!m) return;
    const key = m[1].trim();
    const value = m[2].trim();
    if (key === '來源') out.source = value;
    else if (key === '媒介') out.medium = value;
    else if (key === '活動') out.campaign = value;
    else if (key === '內容') out.content = value;
    else if (key === '關鍵字') out.term = value;
    else if (key === '進站頁面') out.landingPage = value;
    else if (key === '前一頁') out.referrer = value;
  });
  return out;
}

function scoreLead_(lead) {
  let score = 0;
  if (lead.phone || lead.line) score += 10;
  // Website form since Phase 3: 投資收租／自住購屋／出租代管 (Google Form still sends 投資置產／自住購房).
  if (/出租代管/.test(lead.service)) return scoreRentalLead_(lead, score);
  if (/\[感興趣建案\]/.test(lead.notes)) score += 5;

  const budget = lead.budget;
  if (/2,000萬泰銖以上|2000萬以上/.test(budget)) score += 25;
  else if (/1,200–2,000|1200.*2000/.test(budget)) score += 22;
  else if (/800–1,200|800.*1200/.test(budget)) score += 20;
  else if (/500–800|500.*800/.test(budget)) score += 17;
  else if (/300–500|300.*500/.test(budget)) score += 14;
  else if (/300萬泰銖以[內下]/.test(budget)) score += 10;

  if (/投資置產|投資收租/.test(lead.service)) score += 8;
  else if (/自住購房|自住購屋/.test(lead.service)) score += 6;
  if (/投資收租|出租收租投資|資產配置/.test(lead.purpose)) score += 8;
  else if (/自己居住|長期居留|退休/.test(lead.purpose)) score += 6;

  if (/1 個月內|1–3 個月/.test(lead.timeline)) score += 25;
  else if (/3–6 個月/.test(lead.timeline)) score += 18;
  else if (/6–12 個月/.test(lead.timeline)) score += 10;

  if (/已準備好購買/.test(lead.progress)) score += 25;
  else if (/正在比較物件|心儀選項/.test(lead.progress)) score += 18;
  else if (/已看過/.test(lead.progress)) score += 10;

  if (/視訊諮詢|現場碰面|看房行程/.test(lead.assistance)) score += 10;
  if (/代租代管/.test(lead.assistance)) score += 8;

  return Math.min(score, 100);
}

/**
 * Rental-management owners (initial rule, adjust with real results): the website writes their answers into the
 * notes as 「[出租代管] 建案：…｜格局：…｜租客：…｜希望開始出租：…」 and the property's area into 偏好區域.
 */
function scoreRentalLead_(lead, score) {
  score += 20;
  const m = String(lead.notes || '').match(/\[出租代管\]([^\n]*)/);
  const info = m ? m[1] : '';
  const field = name => ((info.match(new RegExp(name + '：([^｜]*)')) || [])[1] || '').trim();
  const when = field('希望開始出租'), tenant = field('租客'), project = field('建案');
  if (/越快越好/.test(when)) score += 25;
  else if (/1–3 個月/.test(when)) score += 20;
  else if (/3 個月以上/.test(when)) score += 8;
  if (/目前空屋/.test(tenant)) score += 15;
  else if (/租約快到期/.test(tenant)) score += 12;
  else if (/尚未交屋/.test(tenant)) score += 8;
  if (project && project !== '未填') score += 10;
  if (lead.area) score += 5;
  return Math.min(score, 100);
}

function sendLeadNotification_(lead, score, priority, leadId) {
  const subject = '[曼谷小靖新客戶][' + priority + '] ' + (lead.name || '未填姓名') + '｜' + leadId;
  const body = [
    '收到一筆新的網站諮詢名單。',
    '',
    '優先級：' + priority,
    '意向分數：' + score + '/100',
    '姓名：' + lead.name,
    '手機：' + lead.phone,
    'Email：' + lead.email,
    'LINE / WeChat：' + lead.line,
    '服務需求：' + lead.service,
    '預算：' + lead.budget,
    '預計購買時間：' + lead.timeline,
    '購屋目的：' + lead.purpose,
    '偏好區域：' + lead.area,
    '購屋進度：' + lead.progress,
    '希望協助：' + lead.assistance,
    '',
    '來源：' + lead.utmSource,
    '媒介：' + lead.utmMedium,
    '活動：' + lead.utmCampaign,
    '進站頁面：' + lead.landingPage,
    '',
    '其他需求：',
    lead.notes,
    '',
    '請至 Google 試算表「' + CONFIG.CRM_SHEET_NAME + '」更新跟進狀態。'
  ].join('\n');

  MailApp.sendEmail({
    to: CONFIG.NOTIFY_EMAIL,
    subject: subject,
    body: body,
    name: '曼谷小靖網站名單通知'
  });
}
function ensureSubmitTrigger_() {
  const form = FormApp.openById(CONFIG.GOOGLE_FORM_ID);
  const formId = form.getId();
  const exists = ScriptApp.getProjectTriggers().some(t =>
    t.getHandlerFunction() === 'handleFormSubmit' &&
    t.getTriggerSourceId && t.getTriggerSourceId() === formId
  );
  if (!exists) {
    ScriptApp.newTrigger('handleFormSubmit')
      .forForm(form)
      .onFormSubmit()
      .create();
  }
}
function ensureCrmSheet_(ss) {
  let sheet = ss.getSheetByName(CONFIG.CRM_SHEET_NAME);
  if (sheet && sheet.getLastRow() > 0) {
    const existingHeaders = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getDisplayValues()[0];
    const matches = CRM_HEADERS.every((header, i) => existingHeaders[i] === header);
    if (!matches) {
      const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd_HHmm');
      sheet.setName('CRM舊版_' + stamp);
      sheet = null;
    }
  }
  if (!sheet) sheet = ss.insertSheet(CONFIG.CRM_SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, CRM_HEADERS.length).setValues([CRM_HEADERS]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, CRM_HEADERS.length).setFontWeight('bold');
    sheet.getRange(1, 1, 1, CRM_HEADERS.length).createFilter();
    sheet.setColumnWidths(1, CRM_HEADERS.length, 150);
    sheet.setColumnWidth(14, 280);
    sheet.setColumnWidth(30, 180);
  }
  const statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(STATUS_OPTIONS, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 24, Math.max(sheet.getMaxRows() - 1, 1), 1).setDataValidation(statusRule);
  return sheet;
}
function ensureDashboardSheet_(ss) {
  let sheet = ss.getSheetByName(CONFIG.DASHBOARD_SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(CONFIG.DASHBOARD_SHEET_NAME, 0);
  sheet.clear();
  sheet.getRange('A1:B1').merge().setValue('曼谷小靖｜客戶名單總覽').setFontSize(16).setFontWeight('bold');
  sheet.getRange('A3:B8').setValues([
    ['指標', '數量'],
    ['總名單', "=COUNTA('CRM 名單'!A2:A)"],
    ['A 級｜優先聯繫', "=COUNTIF('CRM 名單'!W2:W,\"A｜優先聯繫\")"],
    ['B 級｜一般跟進', "=COUNTIF('CRM 名單'!W2:W,\"B｜一般跟進\")"],
    ['C 級｜長期培養', "=COUNTIF('CRM 名單'!W2:W,\"C｜長期培養\")"],
    ['尚未聯繫', "=COUNTIF('CRM 名單'!X2:X,\"新名單（待聯繫）\")"]
  ]);
  sheet.getRange('A3:B3').setFontWeight('bold');
  sheet.setColumnWidth(1, 220);
  sheet.setColumnWidth(2, 180);
  sheet.getRange('B4:B8').setNumberFormat('0');
}
