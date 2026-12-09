// Dynamic version: Apps Script serves the page (HtmlService) and writes to the sheet.
// Deploy: Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone.

const SHEET_ID = '1chhi1rPiuq5SFXn_yxSTjWkMRwftjcNtOTEE2xguvrI'; // "רישום נסיעות - דינמי"

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('רישום נסיעות ברכב')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Called from the page with google.script.run
function addTrip(name, destination) {
  name = String(name || '').trim().slice(0, 100);
  destination = String(destination || '').trim().slice(0, 200);
  if (!name || !destination) throw new Error('יש למלא שם ויעד');

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
    const now = Utilities.formatDate(new Date(), 'Asia/Jerusalem', 'dd/MM/yyyy HH:mm');
    // "'" prefix: never treat input as a formula
    sheet.appendRow([now, "'" + name, "'" + destination]);
    return now;
  } finally {
    lock.releaseLock();
  }
}
