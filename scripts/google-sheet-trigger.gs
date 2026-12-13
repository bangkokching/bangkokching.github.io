/**
 * Google Apps Script for the company listing sheet.
 * Tells GitHub to refresh the website's listing photos, videos and covers:
 *   - a few minutes after anyone adds, edits or deletes a listing, and
 *   - every hour, as a safety net (GitHub's own hourly schedule can be hours late).
 *
 * Setup (once): Extensions > Apps Script, paste this file, then
 *   Project Settings > Script properties > add GITHUB_TOKEN = a classic token with the
 *   "public_repo" scope, made by any GitHub account that can write to this repository
 *   (https://github.com/settings/tokens/new?scopes=public_repo&description=listing-sync);
 *   then run setup() once and allow the permissions it asks for.
 */
const REPO = 'bangkokching/bangkokching.github.io';

function setup() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('onSheetChange').forSpreadsheet(SpreadsheetApp.getActive()).onChange().create();
  ScriptApp.newTrigger('hourly').timeBased().everyHours(1).create();
  notifyGitHub('setup');
}

// many edits in a row only send one update: wait until nothing changed for 3 minutes
function onSheetChange() {
  PropertiesService.getScriptProperties().setProperty('LAST_EDIT', String(Date.now()));
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'afterEdits').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('afterEdits').timeBased().after(3 * 60 * 1000).create();
}

function afterEdits() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'afterEdits').forEach(t => ScriptApp.deleteTrigger(t));
  notifyGitHub('sheet edited');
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
