# Google Sheets backend: leaderboard + «Шығарманы талдау» form

One small Apps Script, [`Code.gs`](Code.gs), does two jobs:

- **Leaderboard:** the games save every finished attempt to the «Нәтижелер»
  tab. The leaderboard shows each student's best attempt.
- **Шығарманы талдау:** the page's answers are submitted to a Google Form in
  your account. Its responses land in the same spreadsheet.

## One-time setup (about 5 minutes)

1. **Create the sheet.** Go to [sheets.new](https://sheets.new) with the
   teacher's Google account. Name it, for example "Оқырман зертханасы — нәтижелер".
2. **Add the script.** In the sheet, open **Extensions → Apps Script**.
   Delete everything in the editor, paste the whole content of `Code.gs`,
   and click **Save** (💾).
3. **Give permission.** In the toolbar's function list pick `setup`, click
   **Run**, and allow access when Google asks. Google may warn that the app
   isn't verified. That's expected for your own script: click **Advanced →
   Go to … (unsafe)**. A «Нәтижелер» tab appears in the sheet.
4. **Create the form.** Pick `createAnalysisForm` in the function list and click
   **Run**. Google asks for permission again, this time for Forms: allow it.
   The Execution log prints the new form's edit link, and a «Form Responses»
   tab appears in the sheet. Running it again only prints the link and never
   makes a second form.
5. **Deploy.** Click **Deploy → New deployment**, click the gear ⚙ and choose
   **Web app**, then set:
   - *Execute as:* **Me**
   - *Who has access:* **Anyone**

   Click **Deploy** and copy the **Web app URL**. It ends in `/exec`.
6. **Connect the site.** In the project folder, copy `.env.example` to `.env`
   and paste the URL:

   ```
   VITE_LEADERBOARD_URL=https://script.google.com/macros/s/XXXX/exec
   ```

   Restart `bun run dev`, or rebuild with `bun run build`. When the site is
   hosted (Vercel, Netlify, …), add the same variable in the host's settings.

## Day to day

- **See results:** open the «Нәтижелер» tab. Each row is one attempt: date,
  game, name, score, total, and time in seconds.
- **Reset a leaderboard:** delete that game's rows. Keep the header row.
- **Remove a bad entry:** delete its row.
- **Read the analyses:** open the «Form Responses» tab, or the form's
  **Responses** tab in Google Forms.
- **Don't delete the form's questions.** The script finds them by their
  internal ID, so a deleted question makes submissions fail. Changing a
  question's wording, or the form's title, description and theme, is fine.
- **Book list:** the form's dropdown must contain exactly the site's book
  titles (`BOOKS` in `Code.gs`). If you add a book to the site, add it to
  `BOOKS` and to the form's dropdown too.

## If you change `Code.gs`

Paste the new code, save, then open **Deploy → Manage deployments**, click
the pencil ✏️, set *Version* to **New version**, and click **Deploy**. The URL
stays the same. Creating a *new deployment* would produce a new URL instead.

## Notes

- Without `VITE_LEADERBOARD_URL`, the site still works and keeps results in
  the browser only. That's handy for development.
- Anyone who uses the site can submit to the leaderboard, so a student who
  knows how could post a fake score. The script rejects impossible results,
  such as a score above the maximum or a time over an hour.
