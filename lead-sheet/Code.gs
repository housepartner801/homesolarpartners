// Google Apps Script: saves each website lead to this Google Sheet and emails you.
// Setup steps are in README.md under "Lead form". Keep the secret in Script Properties, not in this file.
const COLUMNS = ['submittedAt', 'firstName', 'lastName', 'email', 'phone', 'street', 'city', 'state', 'zip', 'ownsHome', 'source', 'consent', 'ip', 'userAgent'];

function doPost(e) {
  const reply = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  const props = PropertiesService.getScriptProperties();
  const lead = JSON.parse(e.postData.contents);
  const secret = props.getProperty('SECRET');
  if (!secret || lead.secret !== secret) return reply({ ok: false });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName('Leads') || book.insertSheet('Leads');
    if (!sheet.getLastRow()) sheet.appendRow([...COLUMNS, 'sentToSunrun']);
    // The leading ' keeps every value as plain text (ZIP zeros survive, formulas never run)
    sheet.appendRow(COLUMNS.map(c => "'" + (lead[c] || '')));
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  // The lead is already saved, so a failed email must not show the visitor an error
  try {
    const to = props.getProperty('NOTIFY_EMAIL');
    if (to) MailApp.sendEmail(to, 'New solar lead from the website',
      'Owns home: ' + lead.ownsHome + '\nSee the full details in your Leads sheet:\n' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
  } catch (err) {
    console.error(err);
  }
  return reply({ ok: true });
}
