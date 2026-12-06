# Google Sheets Book Catalog Integration

This Apps Script endpoint receives catalog events from the Brandon Books & Stories website or another authorized book source. It uses a stable book ID, ASIN, or ISBN to update an existing row rather than creating duplicate entries.

## Setup

1. Create a Google Sheet named **Brandon Books & Stories — Master Book Catalog**.
2. In the first row of the **Book Catalog** tab, use the exact header schema initialized by `Code.gs`. The first webhook request initializes the headers if the tab is empty.
3. Open Extensions → Apps Script in that Sheet and paste the contents of `Code.gs`.
4. In Apps Script → Project Settings → Script Properties, add:
   - `SPREADSHEET_ID`: the ID segment from the Sheet URL.
   - `WEBHOOK_SECRET`: a long random secret. Do not commit or share this value.
5. Deploy → New deployment → Web app. Execute as **Me**. Choose access suitable for webhook calls (usually anyone with the URL), because the request is authenticated by the secret. Keep the URL private.
6. Store the deployed web app URL and secret in the website hosting environment as server-side variables (not browser/client variables):
   - `BBS_GOOGLE_SHEETS_WEBHOOK_URL`
   - `BBS_GOOGLE_SHEETS_WEBHOOK_SECRET`
7. Implement server-side POST calls on book create/publish/update events. Send JSON shaped as:
   ```json
   {
     "secret": "configured-secret",
     "book": {
       "bookId": "internal-stable-book-id",
       "title": "Book title",
       "author": "Brandon D. Coleman Jr.",
       "format": "Kindle",
       "isbn": "",
       "asin": "",
       "source": "website",
       "status": "Published",
       "updatedAt": "ISO-8601 timestamp"
     }
   }
   ```
8. Test with a sample record, then verify it appears or updates in the Sheet. Never send secret values from client-side JavaScript.

## Amazon KDP

KDP automatic ingestion is not implemented by this endpoint itself. Use a permitted metadata export/feed or supported API source, then have a secure server-side job transform each new/updated title into the same webhook payload. Avoid assuming KDP offers a universally available public catalog webhook.

## Current state

The endpoint source is committed in this repository. The live Google Sheet, Apps Script deployment URL, and environment secrets have not yet been configured; those require access to the user's Google account and must be set by the account owner.
