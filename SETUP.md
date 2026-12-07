# Setup guide

Plan on about 45 minutes. You need a Google account, an AWS account and this GitHub repo. Nothing here costs money at family scale: Google Sheets is free, and Lambda plus S3 for a few hundred uploads stays inside the AWS free tier or costs pennies.

You will collect six values along the way. Keep a note open:

| Value | Where it comes from |
| --- | --- |
| `SHEET_ID` | Step 1 |
| `GOOGLE_CLIENT_EMAIL` | Step 2 |
| `GOOGLE_PRIVATE_KEY` | Step 2 |
| `PROOF_BUCKET` | Step 3 |
| `USERS` | Step 4 |
| `JWT_SECRET` | Step 4 |

## 1. Create the Google Sheet

1. Go to https://sheets.new and name the sheet "Hendrix Scholarship Tracker".
2. Copy the ID from the address bar. It is the long string between `/d/` and `/edit`.
   Example: `https://docs.google.com/spreadsheets/d/`**`1AbC...xyz`**`/edit`
3. Leave the sheet empty. The backend creates three tabs on first use: Scholarships, Challenges and Settings. The Scholarships tab starts with your list from [`web/src/lib/starter.js`](web/src/lib/starter.js) (KDL Foundation Black & Gold and NAACP Lansing Free to Learn).

## 2. Create a Google service account

The backend signs in to Google as a robot account that you share the sheet with.

1. Go to https://console.cloud.google.com/projectcreate and create a project named `scholarship-tracker`.
2. Turn on the Sheets API: https://console.cloud.google.com/apis/library/sheets.googleapis.com, then click **Enable**.
3. Go to https://console.cloud.google.com/iam-admin/serviceaccounts, click **Create service account**, name it `tracker-bot`, then click **Done**. Skip the optional role steps.
4. Click the new account, open the **Keys** tab, click **Add key > Create new key > JSON**. A file downloads.
5. Open that file in a text editor. Copy:
   - `client_email` into your note as `GOOGLE_CLIENT_EMAIL`
   - `private_key` into your note as `GOOGLE_PRIVATE_KEY`. Copy the whole value between the quotes, including `-----BEGIN PRIVATE KEY-----` and the `\n` characters. Keep it on one line.
6. Back in the Google Sheet, click **Share**, paste the `client_email`, give it **Editor** access, untick "Notify people", then click **Share**.
7. Delete the downloaded JSON file once the values are saved somewhere safe, such as a password manager.

## 3. Create the S3 bucket for proof uploads

1. Sign in to https://console.aws.amazon.com and pick one region for everything, for example **US East (Ohio) us-east-2**.
2. Open **S3 > Create bucket**. Name it something unique like `hendrix-scholarship-proofs-2027`. Leave **Block all public access** turned on. Click **Create bucket**.
3. Open the bucket, go to **Permissions > Cross-origin resource sharing (CORS) > Edit**, paste the contents of [`backend/aws/s3-cors.json`](backend/aws/s3-cors.json), then save.
4. Write the bucket name in your note as `PROOF_BUCKET`.

## 4. Create the logins

You need Node.js 18 or newer on your computer for this step (https://nodejs.org).

1. Clone or download this repo, then open a terminal in its folder.
2. Run one line per person. Pick real passwords:

   ```
   node backend/tools/add-user.mjs hendrix "Hendrix" student HER-PASSWORD
   node backend/tools/add-user.mjs jarrad "Jarrad" admin YOUR-PASSWORD
   node backend/tools/add-user.mjs mom "Mom" admin HER-MOM-PASSWORD
   ```

3. Each line prints one `{...}` entry. Put all of them inside square brackets, separated by commas, on one line. That is your `USERS` value:

   ```
   [{"username":"hendrix",...},{"username":"jarrad",...},{"username":"mom",...}]
   ```

4. Make `JWT_SECRET`, a random string that signs login sessions:

   ```
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

Only password hashes are stored. To change a password later, rerun the command and replace that person's entry.

## 5. Create the Lambda function

1. In the AWS console, open **Lambda > Create function**.
   - Name: `scholarship-tracker-api`
   - Runtime: **Node.js 22.x**
   - Architecture: arm64
   - Click **Create function**.
2. On the **Code** tab, click **Upload from > .zip file** and upload [`backend/dist/lambda.zip`](backend/dist/lambda.zip) from this repo.
3. **Configuration > General configuration > Edit**: set Timeout to **20 seconds** and Memory to **256 MB**.
4. **Configuration > Environment variables > Edit**, add:

   | Key | Value |
   | --- | --- |
   | `SHEET_ID` | from step 1 |
   | `GOOGLE_CLIENT_EMAIL` | from step 2 |
   | `GOOGLE_PRIVATE_KEY` | from step 2, one line with the `\n` characters |
   | `PROOF_BUCKET` | from step 3 |
   | `USERS` | from step 4 |
   | `JWT_SECRET` | from step 4 |
   | `ALLOWED_ORIGIN` | `https://jarradhenderson.github.io` |

5. **Configuration > Permissions**: click the role name to open it in IAM. Click **Add permissions > Create inline policy > JSON**, paste [`backend/aws/lambda-s3-policy.json`](backend/aws/lambda-s3-policy.json), replace `REPLACE-WITH-YOUR-BUCKET-NAME` with your bucket, then save it as `proof-uploads`.
6. **Configuration > Function URL > Create function URL**:
   - Auth type: **NONE** (the app checks its own logins)
   - Leave **Configure cross-origin resource sharing (CORS)** turned off. The function sends its own CORS headers.
   - Save, then copy the Function URL.
7. Test it: open `<your Function URL>/health` in a browser. You should see `{"ok":true}`.

## 6. Point the dashboard at the API and publish it

1. Edit [`web/public/config.js`](web/public/config.js) and paste the Function URL into `apiUrl`. Then also make the same edit in `docs/config.js` (or run `npm run build` in `web/`, which copies it). Commit both.
2. In GitHub, open the repo's **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, branch `main`, folder `/docs`, then **Save**.
3. After a minute the site is live at `https://jarradhenderson.github.io/scholarship-tracker/`.

GitHub Pages on a private repo needs a paid GitHub plan. If you are on the free plan, make the repo public. No scholarship data, passwords or proof files live in the repo; they stay in Google Sheets, Lambda settings and S3.

## 7. First sign-in

1. Sign in as a parent. The Google Sheet now has its three tabs.
2. Open **Parents > Rewards** and set the finalist bonus and win bonus percent when you decide them. They stay hidden from Hendrix until you tick **Reveal hidden bonuses**.
3. Add your first bonus challenges under **Parents > Bonus challenges**.
4. Send Hendrix the site link and her login.

## Updating the backend

After a change in `backend/src` or `web/src/lib/ledger.js`, run `bash backend/build.sh` and upload the new `backend/dist/lambda.zip` in the Lambda console.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| "Setup problem: ..." on sign-in | The message names the setting to fix. Edit it under Lambda > Configuration > Environment variables, then save. No re-upload needed. |
| "Server error" on sign-in or load | Lambda > Monitor > View CloudWatch logs. A Google error usually means the sheet is not shared with the service account, or the private key lost its `\n` characters. |
| Upload fails with a storage error | Check the bucket CORS from step 3 and the inline policy from step 5. |
| Browser shows a CORS error | Check `ALLOWED_ORIGIN` matches the site address exactly, with no trailing slash, and that Function URL CORS is turned off. |
| Link auto-fill leaves fields blank | Some sites block automated reads. Fill those fields by hand. |
