/**
 * Brandon Books & Stories — Google Sheets catalog webhook.
 * Deploy as a Google Apps Script Web App (execute as owner).
 * Set Script Properties: SPREADSHEET_ID and WEBHOOK_SECRET.
 * POST JSON: { secret, book: { bookId,title,series,author,format,kindleUrl,paperbackUrl,hardcoverUrl,bnUrl,tiktokUrl,isbn,asin,publicationDate,coverUrl,status,source,updatedAt,notes } }
 */
function doPost(e) {
  try {
    const props = PropertiesService.getScriptProperties();
    const secret = props.getProperty('WEBHOOK_SECRET');
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!secret || body.secret !== secret) return json({ ok: false, error: 'Unauthorized' });

    const book = body.book || {};
    const key = String(book.bookId || book.asin || book.isbn || '').trim();
    if (!key || !book.title) return json({ ok: false, error: 'bookId, ASIN, or ISBN and title are required' });

    const spreadsheetId = props.getProperty('SPREADSHEET_ID');
    if (!spreadsheetId) return json({ ok: false, error: 'SPREADSHEET_ID is not configured' });
    const ss = SpreadsheetApp.openById(spreadsheetId);
    const sheet = ss.getSheetByName('Book Catalog') || ss.insertSheet('Book Catalog');

    const headers = ['Unique Key','Book #','Book Title','Series','Author','Format','Kindle URL','Paperback URL','Hardcover URL','Barnes & Noble URL','TikTok Shop URL','ISBN','ASIN','Publication Date','Cover Image URL','Publishing Status','Source Added','Last Updated','Notes'];
    if (sheet.getLastRow() === 0) sheet.appendRow(headers);
    const existingHeaders = sheet.getRange(1,1,1,headers.length).getValues()[0];
    if (existingHeaders.join('|') !== headers.join('|')) return json({ ok:false, error:'Sheet headers do not match expected schema' });

    const values = [key, book.bookNumber || '', book.title || '', book.series || '', book.author || 'Brandon D. Coleman Jr.', book.format || '', book.kindleUrl || '', book.paperbackUrl || '', book.hardcoverUrl || '', book.bnUrl || '', book.tiktokUrl || '', book.isbn || '', book.asin || '', book.publicationDate || '', book.coverUrl || '', book.status || 'Added', book.source || '', book.updatedAt || new Date().toISOString(), book.notes || ''];
    const lastRow = sheet.getLastRow();
    let rowToUpdate = -1;
    if (lastRow > 1) {
      const keys = sheet.getRange(2,1,lastRow-1,1).getValues().flat().map(String);
      const index = keys.indexOf(key);
      if (index !== -1) rowToUpdate = index + 2;
    }
    if (rowToUpdate > 0) sheet.getRange(rowToUpdate,1,1,values.length).setValues([values]);
    else sheet.appendRow(values);
    return json({ ok:true, action: rowToUpdate > 0 ? 'updated' : 'added', key:key });
  } catch (err) {
    return json({ ok:false, error:String(err) });
  }
}
function json(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
