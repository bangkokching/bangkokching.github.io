/**
 * Bangkok Ching — Google Forms → Sheets lead CRM
 *
 * Install this script in the spreadsheet linked to the existing Google Form.
 * Run setupLeadCRM() once while the form response tab is selected.
 * Then run backfillExistingResponses() once to import historical submissions.
 */

const CONFIG = Object.freeze({
  NOTIFY_EMAIL: 'sean31sean31@gmail.com',
  CRM_SHEET_NAME: 'CRM 名單',
  DASHBOARD_SHEET_NAME: '名單總覽',
  RESPONSE_SHEET_ID_PROPERTY: 'BC_RESPONSE_SHEET_ID',
  OWNER: 'Sean'
});

const CRM_HEADERS = [
  'Lead ID', '收件時間', '姓名', '手機', 'Email', 'LINE / WeChat',
  '預算範圍', '購屋目的', '房產了解程度', '置產興趣', '預計購買時間',
  '希望協助方式', '方便聯繫時段', '其他需求／備註',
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
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const responseSheet = ss.getActiveSheet();
  if ([CONFIG.CRM_SHEET_NAME, CONFIG.DASHBOARD_SHEET_NAME].includes(responseSheet.getName())) {
    throw new Error('請先切換到 Google Forms 原始回覆分頁，再執行初始化。');
  }
  if (responseSheet.getLastRow() < 1 || responseSheet.getLastColumn() < 1) {
    throw new Error('目前分頁沒有表單欄位，請確認你選的是 Google Forms 回覆分頁。');
  }

  PropertiesService.getScriptProperties()
    .setProperty(CONFIG.RESPONSE_SHEET_ID_PROPERTY, String(responseSheet.getSheetId()));

  ensureCrmSheet_(ss);
  ensureDashboardSheet_(ss);
  ensureSubmitTrigger_(ss);

  SpreadsheetApp.getUi().alert(
    '初始化完成',
    '已建立 CRM 名單與總覽，並安裝新回覆通知。接著請執行「匯入既有表單回覆」，再用測試資料送出一次表單。',
    SpreadsheetApp.getUi().ButtonSet.OK
  );
}

/** Spreadsheet installable trigger handler. */
function handleFormSubmit(e) {
  if (!e || !e.namedValues || !e.range) {
    throw new Error('此函式需由 Google 試算表的表單提交觸發器執行，請勿直接按執行。');
  }
  const expectedId = PropertiesService.getScriptProperties()
    .getProperty(CONFIG.RESPONSE_SHEET_ID_PROPERTY);
  if (expectedId && String(e.range.getSheet().getSheetId()) !== expectedId) return;

  const result = saveLead_(e.namedValues, true);
  console.log(JSON.stringify(result));
}

/**
 * Import existing Google Forms responses once. Safe to run again:
 * each submission is checked against a stable timestamp/contact dedupe key.
 * Historical imports do not send notification emails.
 */
function backfillExistingResponses() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const responseId = PropertiesService.getScriptProperties()
    .getProperty(CONFIG.RESPONSE_SHEET_ID_PROPERTY);
  if (!responseId) throw new Error('請先執行 setupLeadCRM()。');

  const responseSheet = ss.getSheets().find(s => String(s.getSheetId()) === responseId);
  if (!responseSheet) throw new Error('找不到原始表單回覆分頁，請重新執行初始化。');

  const values = responseSheet.getDataRange().getValues();
  if (values.length < 2) {
    SpreadsheetApp.getUi().alert('目前沒有既有回覆需要匯入。');
    return;
  }

  const headers = values[0].map(v => String(v));
  let imported = 0;
  let skipped = 0;
  for (let r = 1; r < values.length; r++) {
    const row = values[r];
    if (row.every(v => v === '' || v === null)) continue;
    const namedValues = {};
    headers.forEach((h, i) => {
      const v = row[i];
      namedValues[h] = [v instanceof Date
        ? Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')
        : String(v == null ? '' : v)];
    });
    const result = saveLead_(namedValues, false);
    if (result.inserted) imported++;
    else skipped++;
  }

  SpreadsheetApp.getUi().alert(
    '既有名單匯入完成',
    '新增 ' + imported + ' 筆；略過重複或無效資料 ' + skipped + ' 筆。',
    SpreadsheetApp.getUi().ButtonSet.OK
  );
}

function saveLead_(namedValues, sendNotification) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const crm = ensureCrmSheet_(ss);
    const lead = parseLead_(namedValues);
    if (!lead.name && !lead.phone && !lead.line) return { inserted: false, reason: 'empty' };

    const dedupeKey = [lead.receivedAt, lead.phone, lead.email, lead.line].join('|').toLowerCase();
    const lastRow = crm.getLastRow();
    if (lastRow >= 2) {
      const keys = crm.getRange(2, 29, lastRow - 1, 1).getDisplayValues().flat();
      if (keys.includes(dedupeKey)) return { inserted: false, reason: 'duplicate' };
    }

    const score = scoreLead_(lead);
    const priority = score >= 65 ? 'A｜優先聯繫' : score >= 40 ? 'B｜一般跟進' : 'C｜長期培養';
    const leadId = Utilities.getUuid().slice(0, 8).toUpperCase();
    const row = [
      leadId, lead.receivedAt, lead.name, lead.phone, lead.email, lead.line,
      lead.budget, lead.purpose, lead.experience, lead.interest, lead.timeline,
      lead.assistance, lead.contactTime, lead.notes,
      lead.utmSource, lead.utmMedium, lead.utmCampaign, lead.utmContent, lead.utmTerm,
      lead.landingPage, lead.referrer, score, priority, '新名單（待聯繫）',
      CONFIG.OWNER, '', '', '', dedupeKey, '尚未通知'
    ];
    crm.appendRow(row);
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
    line: pick([/LINE\\s*\\/\\s*WeChat|LINE|WeChat/]),
    budget: pick([/預算範圍|預算/]),
    purpose: pick([/出於什麼原因|購屋目的|投資.*自住/]),
    experience: pick([/了解程度/]),
    interest: pick([/興趣程度/]),
    timeline: pick([/多快|購買時間|置產時間/]),
    assistance: pick([/該如何協助|協助你|協助方式/]),
    contactTime: pick([/方便聯繫時段/]),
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
  section.split(/\\r?\\n/).forEach(line => {
    const m = line.match(/^\\s*([^：:]+)[：:](.*)$/);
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

  const budget = lead.budget;
  if (/5000萬以上|5000萬泰銖以上/.test(budget)) score += 30;
  else if (/2000萬/.test(budget)) score += 25;
  else if (/1000~2000|1000.*2000/.test(budget)) score += 22;
  else if (/600~1000|600.*1000/.test(budget)) score += 18;
  else if (/300~600|300.*600/.test(budget)) score += 14;
  else if (/300萬以內|300.*以內/.test(budget)) score += 10;

  if (/投資與自住|投資.*自住/.test(lead.purpose)) score += 10;
  else if (/投資/.test(lead.purpose)) score += 8;
  else if (/自住/.test(lead.purpose)) score += 6;

  if (/已經確定要買/.test(lead.interest)) score += 25;
  else if (/還在考慮/.test(lead.interest)) score += 8;

  if (/現在就可以購買/.test(lead.timeline)) score += 25;
  else if (/還沒有確定/.test(lead.timeline)) score += 5;

  if (/碰面諮詢|視訊會議|泰國考察/.test(lead.assistance)) score += 10;
  if (/已經有投資經驗/.test(lead.experience)) score += 5;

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
    '預算：' + lead.budget,
    '購屋目的：' + lead.purpose,
    '興趣程度：' + lead.interest,
    '預計購買時間：' + lead.timeline,
    '希望協助：' + lead.assistance,
    '方便聯繫：' + lead.contactTime,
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
  ].join('\\n');

  MailApp.sendEmail({
    to: CONFIG.NOTIFY_EMAIL,
    subject: subject,
    body: body,
    name: '曼谷小靖網站名單通知'
  });
}

function ensureSubmitTrigger_(ss) {
  const exists = ScriptApp.getProjectTriggers()
    .some(t => t.getHandlerFunction() === 'handleFormSubmit');
  if (!exists) {
    ScriptApp.newTrigger('handleFormSubmit')
      .forSpreadsheet(ss)
      .onFormSubmit()
      .create();
  }
}

function ensureCrmSheet_(ss) {
  let sheet = ss.getSheetByName(CONFIG.CRM_SHEET_NAME);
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
    ['總名單', '=COUNTA(\\'CRM 名單\\'!A2:A)'],
    ['A 級｜優先聯繫', '=COUNTIF(\\'CRM 名單\\'!W2:W,"A｜優先聯繫")'],
    ['B 級｜一般跟進', '=COUNTIF(\\'CRM 名單\\'!W2:W,"B｜一般跟進")'],
    ['C 級｜長期培養', '=COUNTIF(\\'CRM 名單\\'!W2:W,"C｜長期培養")'],
    ['尚未聯繫', '=COUNTIF(\\'CRM 名單\\'!X2:X,"新名單（待聯繫）")']
  ]);
  sheet.getRange('A3:B3').setFontWeight('bold');
  sheet.setColumnWidth(1, 220);
  sheet.setColumnWidth(2, 180);
  sheet.getRange('B4:B8').setNumberFormat('0');
}
