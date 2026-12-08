# Hendrix's Scholarship Closet

A scholarship tracker with a *27 Dresses* theme. Every submitted application becomes a dress in Hendrix's closet. The goal is the University of Chicago estimated cost of attendance: $103,821.

## What it does

- **Social feed.** The home screen reads like a feed: deadline "stories" across the top, a paste-a-link composer, and posts for every save, submission, approval, finalist spot, win, bonus and streak. Everyone can cheer a post, and parents can approve straight from the feed.
- **Weekly streaks.** A week counts when at least one submission made that week gets approved. Her profile shows the current streak and the last 8 weeks. Parents can add streak challenges, for example $40 for a 4-week streak.
- **Logins.** Hendrix signs in as the student. Mom and Dad sign in as parents. Every sign-in attempt (who, when, result, device, IP) goes to a Logins tab in the sheet, and parents see it on the Parents tab.
- **Paste a link, get a row.** Hendrix pastes a scholarship link. The backend reads the page and fills in name, sponsor, amount, deadline and requirements. She reviews and saves, and a row lands in the Google Sheet.
- **Deadline calendar.** A month calendar on the main screen, a "Next up" countdown list, a red banner for anything due within 7 days, and a one-click export to a phone calendar with reminders 3 days and 1 day before.
- **Proof and approval.** To mark an application Submitted, Hendrix uploads proof (screenshot, PDF or email). A parent views the proof and approves it or sends it back with a note. Only approved submissions earn the $10 graduation gift.
- **Win confirmation.** Hendrix can mark a scholarship Won and enter the award. It shows as "needs confirming" until a parent confirms it in the feed or on the Parents tab. Only confirmed wins count toward the goal or trigger bonuses. "Not yet" sends it back with a note.
- **Statuses.** Researching, In progress, Submitted, Finalist, Won, Not selected. Not selected changes nothing; the gift stays.
- **Rewards.** $10 per approved submission (editable). A finalist bonus and a win bonus percentage, both hidden from Hendrix until you reveal them.
- **Bonus challenges.** Parents create challenges such as "next win gets 20%" or "$50 for two local wins". Each can be shown or kept as a mystery card.
- **Progress and accounting.** A progress bar toward $103,821 split into scholarship awards, graduation gifts and bonuses, plus a ledger showing who pays each amount.
- **Theme.** 15 original dress illustrations inspired by the film's bridesmaid dresses (southern belle, rodeo, sari, kimono, gothic, emerald puff, prom ruffles, sunshine, aqua suit, powder blue ruffle, coral drape and more), plus a bride's gown for every win, a closet rail with 27 hangers, rotating movie quotes, and the poster's white, black and hot pink palette.

## How it fits together

```
GitHub Pages (docs/)  ──►  AWS Lambda Function URL (backend/)  ──►  Google Sheet
                                   │
                                   └──►  S3 bucket (proof files, private)
```

- `web/` is the dashboard source: React with the [Astryx](https://www.npmjs.com/package/@astryxdesign/core) design system and a custom "Closet" theme (`web/src/themes/closet`). `npm run build` in `web/` writes the static site to `docs/`, which GitHub Pages serves. Commit `docs/` after each build.
- With no API URL set in `docs/config.js` (source: `web/public/config.js`), it runs in demo mode with sample data stored in the browser.
- `backend/src/` is a dependency-free Node.js Lambda. It handles logins, reads and writes the sheet, signs S3 upload links and reads scholarship pages.
- `web/src/lib/ledger.js` holds the money rules. The browser and the Lambda share this one file.

## Try it now

Open `docs/index.html` through any static server, for example `npx serve docs`, and sign in with the demo buttons.

To change the dashboard: `cd web && npm install && npm run dev`. To change the theme, edit `web/src/themes/closet/closetTheme.ts`, then run `npx astryx theme build src/themes/closet/closetTheme.ts`.

## Set it up for real

Follow [SETUP.md](SETUP.md).
