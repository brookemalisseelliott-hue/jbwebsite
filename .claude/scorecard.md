# JB Contracting ATX monthly scorecard

One row per month. Judge progress by clicks from non-brand searches, form leads
and phone taps, not by impressions or average position.

Home-turf pages: South Austin (`south-austin-contractor.html`), Manchaca
(`manchaca-contractor.html`), Buda (`buda-contractor.html`), Kyle
(`kyle-contractor.html`).

| Month | Non-brand clicks | Brand clicks | Form leads | Phone taps | Leads by "how did you hear" | South Austin clicks | Manchaca clicks | Buda clicks | Kyle clicks | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| Baseline (30 Sep 2026) | 2 | 18 | 5 | 5 | Not tracked yet | 0 | 0 | 0 | 0 | See baseline notes below |
| Dec 2026 | | | | | | | | | | |
| Jan 2027 | | | | | | | | | | |
| Feb 2027 | | | | | | | | | | |
| Mar 2027 | | | | | | | | | | |

### Baseline notes (from `.claude/data/`)

- Clicks are Search Console totals for the 90 days to 29 Sep 2026 (see
  `.claude/data/README.md`). Non-brand searches had 6,156 impressions and 2
  clicks; brand searches 1,170 impressions and 18 clicks.
- Form leads and phone taps are September 2026 only, from
  `ga4-real-leads-2026.csv` (July: 2 and 0, August: 1 and 0). Test leads from
  3 Sep are already excluded.
- Home-turf page clicks are from `gsc-queries-by-page-90d-2026-09-30.csv`.
  Impressions in that window: South Austin 17, Manchaca 0, Buda 581, Kyle 8.
  That file only counts searches Google reports by name, so page totals in
  Search Console's Pages tab can run slightly higher.
- The "how did you hear about us?" question was added to every quote form on
  31 Oct 2026, so there is no baseline for it.

## How to fill in a month by hand

Do this in the first week of each month for the month just ended. Leave out
your own test submissions.

### Google Search Console (search.google.com/search-console)

1. Open **Performance > Search results**. Set **Date > Custom** to the month
   (for example 1 Dec to 31 Dec).
2. **Brand clicks:** click **+ Add filter > Query > Custom (regex)**, choose
   **Matches regex**, and enter `jb|j b|bernard`. Note the total clicks.
3. **Non-brand clicks:** change the same filter to **Doesn't match regex**.
   Note the total clicks. (Google hides rare searches, so brand plus non-brand
   adds up to less than the unfiltered total. That is normal.)
4. **Home-turf page clicks:** remove the query filter, add **Page > URLs
   containing**, and enter `south-austin-contractor`. Note the clicks. Repeat
   for `manchaca-contractor`, `buda-contractor` and `kyle-contractor`.
5. Optional: click **Export > Download CSV** and send the file to Claude, which
   can fill the row and save the export in `.claude/gsc/<date>/`.

### Google Analytics 4 (analytics.google.com, property "brooke")

1. Open **Reports > Engagement > Events** and set the date range to the month.
2. **Form leads:** the event count for `generate_lead`. It covers the homepage
   form, the pop-up and every page's quote form.
3. **Phone taps:** the event count for `phone_call_click`.
4. **Leads by "how did you hear":** one-time setup first. Go to **Admin >
   Custom definitions > Create custom dimension**, name it "Heard about",
   scope **Event**, event parameter `heard_about`. GA4 only collects it from
   the day it is created. Then each month go to **Explore > Free form**, add
   the "Heard about" dimension and the **Event count** metric, and filter
   **Event name** exactly `generate_lead`. Write the counts as, for example,
   "Google 2, Nextdoor 1, Not given 1".
5. Backup: every quote email from the website also shows the "How did you hear
   about us?" answer, so you can tally them from your inbox.

### Sanity checks

- Visits from links with `?notrack` and from your own testing are not real
  leads. Leave them out.
- A spike in form leads with no matching emails usually means test or spam
  submissions. Check the emails before you count them.
