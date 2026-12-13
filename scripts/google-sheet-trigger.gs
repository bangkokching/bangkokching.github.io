/**
 * Stand-alone Google Apps Script (make it at https://script.google.com in your own Google account;
 * no edit access to the listing sheet is needed, it only reads the sheet the way the website does).
 *
 * Every 10 minutes it reads the listing sheet. When the listings changed (added, removed,
 * status or photo link changed) it tells GitHub to refresh the website's photos, videos and covers.
 * It also sends one refresh every hour as a safety net, because GitHub's own schedule runs late.
 *
 * Setup (once):
 *   1. Project Settings > Script properties > add GITHUB_TOKEN = a classic GitHub token with the
 *      "public_repo" scope (https://github.com/settings/tokens/new?scopes=public_repo&description=listing-sync)
 *   2. Choose setup in the toolbar, press Run, and allow the permissions it asks for.
 */
const REPO = 'bangkokching/bangkokching.github.io';
const SHEET = '1Ge0EZTBJZLOGC6FzoX4pUQcmpNg7Dze3bkppj3FldO4';
const TABS = ['1250657676', '0']; // sale, rent

function setup() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('check').timeBased().everyMinutes(10).create();
  ScriptApp.newTrigger('hourly').timeBased().everyHours(1).create();
  check();
  notifyGitHub('setup');
}

// fingerprint of what matters to the website: code, status and photo link of every row
function fingerprint() {
  return TABS.map(gid => {
    const csv = UrlFetchApp.fetch('https://docs.google.com/spreadsheets/d/' + SHEET + '/gviz/tq?tqx=out:csv&gid=' + gid).getContentText();
    const rows = Utilities.parseCsv(csv), h = rows.shift().map(x => x.trim().toLowerCase());
    const c = h.indexOf('sic code'), s = h.indexOf('management'), l = h.indexOf('link pic');
    return rows.map(r => [r[c], r[s], r[l]].join('|')).sort().join('\n');
  }).join('\n#\n');
}

function check() {
  const props = PropertiesService.getScriptProperties();
  const now = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, fingerprint()));
  if (now !== props.getProperty('LAST')) { notifyGitHub('sheet changed'); props.setProperty('LAST', now); }
}

function hourly() { notifyGitHub('hourly'); }

function notifyGitHub(reason) {
  const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  if (!token) throw new Error('Add GITHUB_TOKEN in Project Settings > Script properties');
  const res = UrlFetchApp.fetch('https://api.github.com/repos/' + REPO + '/dispatches', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' },
    payload: JSON.stringify({ event_type: 'listings-changed', client_payload: { reason: reason } })
  });
  if (res.getResponseCode() !== 204) throw new Error('GitHub said ' + res.getResponseCode() + ': ' + res.getContentText());
}
