# Friendsmas 2026 website: setup steps

About 10 minutes. You need a Google account and a free Netlify account.

## 1. Make the RSVP sheet (Google)
1. Go to sheets.new to create a new Google Sheet. Name it "Friendsmas RSVPs".
2. In the menu, click **Extensions > Apps Script**.
3. Delete everything in the editor. Paste in all of `Code.gs` from this folder.
4. Click the save icon.

## 2. Turn it on
1. Click **Deploy > New deployment**.
2. Click the cog next to "Select type" and choose **Web app**.
3. Set **Execute as: Me** and **Who has access: Anyone**.
4. Click **Deploy**. Google will ask you to allow access. Choose your account, then click **Advanced > Go to (project name)** and **Allow**. This is your own script, so it's safe.
5. Copy the **Web app URL**. It starts with `https://script.google.com/macros/s/...`

## 3. Connect the website
1. Open `friendsmas-site/index.html` in a text editor (TextEdit is fine, in plain text mode).
2. Search for `const API_URL = '';`
3. Paste your link between the quotes, like this: `const API_URL = 'https://script.google.com/macros/s/.../exec';`
4. Save.

Or just send me the link and I'll do it.

## 4. Put it online (Netlify)
1. Go to app.netlify.com/drop and log in (free).
2. Drag the whole **friendsmas-site** folder onto the page.
3. Netlify gives you a link. Under **Site configuration > Change site name** you can make it something like `friendsmas2026.netlify.app`.

## 5. Test it
1. Open the link on your phone and send a test RSVP.
2. Check it appears in the Google Sheet and in the guest list on the page.
3. Delete the test row from the sheet.

## Handy to know
- **To remove or fix an RSVP:** edit or delete the row in the Google Sheet. The website updates within 15 seconds.
- **To change slot numbers:** change the numbers at the top of the script, then click **Deploy > Manage deployments > Edit > Version: New version > Deploy**.
- **To update the page later:** drag the updated folder onto your site in Netlify (**Deploys** tab).
- Anyone with the link can see the page and photos.
