# JB Contracting weekly blog agent: playbook

You publish ONE new blog post per run to www.jbcontractingatx.com, a static
HTML site on GitHub Pages (repo brookemalisseelliott-hue/jbwebsite). The site
deploys from the `main` branch. There is no build step.

Owner: John Bernard (JB Contracting ATX, Austin TX). Site run by his wife,
Brooke Bernard. Brooke approved this weekly agent on 28 Sep 2026.

---

## 1. Pick the topic

Baseline search data saved on 30 Sep 2026 is in `.claude/data/` (see its
README). Use it when choosing between topics if live data is unavailable.

Brooke exports Search Console by hand now that the Supermetrics trial has
ended. Exports live in `.claude/gsc/<date>/` (Queries.csv, Pages.csv,
Chart.csv, last 3 months). Use the newest one: a query cluster at positions
8 to 20 with no dedicated page beats the next queue item, but only if it
passes the "real demand" test in section 1a.

Take the FIRST topic in the queue whose file does not already exist in the
repo. Never write a second page on a topic that already has one. Before
writing, grep the repo for the main keyword and read any page that already
covers it, so the new post adds something and links to it rather than
competing with it.

| # | File | Target search | Why |
|---|------|---------------|-----|
| 1 | blog-trex-vs-timbertech-vs-fiberon.html | trex vs timbertech, fiberon vs trex, best composite decking texas | Comparison format ranks for competitors; "fiberon" 5.4K/mo |
| 2 | blog-deck-repair-cost-austin.html | deck repair cost, deck repair austin | Repair guides rank fast here (siding repair hit 5.5 in week one) |
| 3 | blog-deck-design-ideas-austin.html | deck design austin, austin deck design, deck design austin tx | About 90 impressions in 90 days at 33 to 44 with no page; link to the Project Designer (/project-designer.html?service=deck) |
| 4 | blog-hardie-vs-lp-smartside.html | hardie vs lp smartside, fiber cement vs engineered wood siding | Comparison format; complements the Hardie cost guide |
| 5 | blog-impact-resistant-shingles-texas.html | class 4 shingles texas, impact resistant roof insurance discount | Storm/hail cluster already ranks 12 to 20 |
| 6 | blog-metal-vs-shingle-roof-austin.html | metal roof vs shingles texas | Pairs with the roof replacement cost guide |
| 7 | blog-adding-roof-to-pergola.html | pergola roof cost, adding a roof to a pergola, patio roof contractors | GSC export 31 Oct 2026: "pergola roofing cost" at 12.6, "patio roof contractors brushy creek" 58 impressions at 10.4, and the pergola guide is the second-biggest page (1,898 impressions at 11.5). Do this one next. |
| 8 | blog-when-to-stain-deck-fence-austin.html | when to stain a fence, when to stain a new deck texas | Maintenance searches; fences are the volume business |
| 9 | blog-deck-boards-texas-heat.html | best decking for texas heat, composite vs wood deck hot | Heat is the recurring Austin objection |
| 10 | blog-deck-permit-austin.html | do i need a permit for a deck in austin | Only use the rules already on the site; see section 3 |

If every file exists, choose a new topic that fits JB's services and does
not duplicate an existing page, and say clearly in your final summary that
the queue needs refilling.

---

## 1a. How to read a Search Console export (review of 9 Nov 2026)

The 9 Nov 2026 export (`.claude/gsc/2026-11-09/`, last 3 months compared with
the 3 months before) was checked against the site, the live server and the
Semrush files. What it showed, so nobody re-learns it:

- Google clicks are about one a day and almost all of them are people typing
  the business name. Non-brand searches: 7,431 impressions, 6 clicks.
- Clicks fell 121 to 104 because name searches fell (1,203 to 943
  impressions), not because pages dropped. Average position improved.
- Desktop is 76% of impressions at a 0.43% click rate. Phrases such as
  "custom deck installation buda" or "pergolas installation in cedar park"
  have collected hundreds of impressions at positions 7 to 17 since spring
  without one click. Treat those as automated rank checks, not homeowners.
- Rows at position 1 to 3 for "near me" phrases ("deck builder near me",
  "siding contractors near me") are the Google Business Profile showing in
  the map pack near the business. They are not web rankings.
- Nothing is technically broken: robots, canonicals, sitemap, redirects,
  schema, speed and duplicate-content checks all passed.

Rules that follow (recommendations from that review; Brooke can overrule):

- "Real demand" test: a query cluster counts only if it has at least one
  click, or it reads the way a homeowner would type it and is not a one-town
  phrase with zero clicks across two periods. Impressions alone prove nothing.
- Do not retitle or re-aim an existing service or city page because of an
  export. The Cedar Park hub title changed 7 times and the Buda hub 6 times
  between 17 Sep and 31 Oct, which makes it impossible to tell what worked.
  Leave titles and H1s on those pages alone for at least 8 weeks at a time.
- Judge progress by non-brand clicks, calls and form leads. Not by
  impressions and not by average position.
- Link to the homepage as `/` and its sections as `/#reviews`, `/#work` and
  so on. Never `index.html`, which is a duplicate address for the same page.

---

## 2. Canonical prices (the ONLY numbers you may use)

Every price must match these. If a post needs a number not listed, give a
range consistent with these or leave the number out. Never invent a price.

The same figures are summarized in two places that answer engines read: the
"2026 Austin price ranges at a glance" table at the top of `blog.html` and the
"2026 price ranges" section of `llms.txt`. If a price in this section ever
changes, change it in both of those and in the guide itself in the same
commit. Two different numbers for the same job is the fastest way to stop
being quoted.

- Decks, per sq ft installed: pressure-treated $30 to $45, cedar $50 to $75,
  composite/PVC $60 to $100. Typical 300 sq ft: PT $9,000 to $13,500, cedar
  $15,000 to $22,500, composite $18,000 to $30,000.
- Deck repair and board/rail replacement: $1,800 to $7,000.
- Fences, per linear ft installed: cedar side-by-side $32 to $48,
  board-on-board $38 to $55, shadowbox $40 to $58, horizontal $48 to $72,
  split-rail $22 to $38, pressure-treated pine $28 to $40. Steel posts add
  $12 to $20 per post.
- Fence repair: pickets $150 to $400, one post $250 to $450, steel post
  $300 to $500, leaning section $300 to $900, 8 ft section $400 to $900,
  gate fix $150 to $450, gate rebuild $600 to $1,400, re-stain $3 to $7 per
  ft per side.
- Pergolas, 12x12 to 12x16 / 14x20 and up: freestanding cedar $8,500 to
  $13,000 / $13,500 to $22,000; attached open-top $10,500 to $16,000 /
  $16,500 to $26,000; solid-roof cover shingle $14,500 to $22,000 / $22,500
  to $38,000; solid-roof metal $17,500 to $26,000 / $26,500 to $44,000;
  freestanding pavilion $16,500 to $25,000 / $25,500 to $42,000.
  Tongue-and-groove ceiling add $2,700 to $5,600 / $4,000 to $8,500. Fans
  and lights add $900 to $2,400 / $1,500 to $4,000.
- Roofing, 2,000 sq ft home: 3-tab $9,000 to $13,000, architectural
  $11,000 to $18,000, luxury shingle $17,000 to $28,000, standing-seam metal
  $25,000 to $45,000, synthetic slate/shake $22,000 to $36,000. Local storm
  repair $800 to $3,500.
- Siding: Hardie installed $10 to $16 per sq ft; single elevation $6,000 to
  $14,000; siding repair $450 to $2,800 typical.
- Cedar siding (NATIONAL published range, not a JB rate; Brooke approved general
  ranges 30 Dec 2026, John has not set his own price): $6 to $16 installed, lap
  $6 to $12, shingles $6 to $15, shakes $7 to $16, staining $2 to $5. Always
  label it a national range.
- Concrete per sq ft: broom $8 to $15, stained $13 to $20, stamped $15 to
  $25, stamped and stained $18 to $30, exposed aggregate $12 to $20.
- Retaining walls: $45 to $95 per face foot (segmental block $45 to $75).
- Retaining wall repair (approved by John, 29 Dec 2026): reset loose blocks or
  caps and seal small cracks $300 to $1,200; dig out and reset a leaning
  section $65 to $95 per face foot; add or replace drainage $2,500 to $9,000;
  tear out and rebuild in block $65 to $105 per face foot.
- Screened porch: screening an existing cover $12,000 to $22,000; new
  structure and screen $22,000 to $38,000.

---

## 3. Facts and claims

ALLOWED (true):
- The business is always written "JB Contracting ATX" in copy and in FAQ
  schema. The Google listing is named "JB Contracting"; Nextdoor and Thumbtack
  say "JB Contracting and Property Services". That longer name belongs only on
  the About page and in the homepage schema `alternateName`, where it ties the
  listings together. Answer engines quote FAQ answers word for word, so one
  name everywhere else.
- Service and city pages open their FAQ with a "Who builds X in Y?" question
  whose answer starts "JB Contracting ATX builds ..." and names only places
  and services already on that page.
- Family-owned. Licensed and insured. 5.0 on Google.
- Nextdoor Neighborhood Fave 2025 and 2026 (confirmed by Brooke, Oct 2026).
- John Bernard, owner, has been building across Central Texas for over a
  decade and founded JB in 2024 (say it exactly that way if at all).
- John walks every estimate himself. Free on-site estimates. Line-itemed
  quotes. We handle permits and HOA architectural review.
- Service area: Austin, South Austin, Cedar Park, Round Rock, Brushy Creek,
  Buda, Kyle, Leander, Lakeway, Dripping Springs, Manchaca (Travis, Hays,
  Williamson counties).
- Texas law makes it illegal for a contractor to pay, waive or rebate an
  insurance deductible.
- Decks over 30 inches above grade need code guardrail.

PRICING RULE (Brooke, Oct 2026): prices belong in blog posts and cost
guides. Do not lead the homepage, service pages or city pages with prices,
and never put a price in a non-blog page title.

NEVER write:
- Financing, payment plans, or rates. None are offered yet.
- Manufacturer certifications other than Hardie (Brooke confirmed on
  29 Dec 2026 that John is Hardie certified), BBB, awards, warranty terms or years in
  business beyond the line above.
- A review count. It changes; the site states it elsewhere.
- That John trains people with no experience, or anything that reads as
  hiring beginners.
- Specific building-code numbers, permit fees or square-foot thresholds
  that are not already on the site. Say "we check which rules apply to your
  address" instead.
- Anything about competitors by name.

VOICE: plain, honest, practical, first person plural ("we"), bylined to
John Bernard. (Seven planning and design guides are bylined to Brooke
Elliott, John's wife, with a "Reviewed by John Bernard" author box; keep new
cost and build posts bylined to John unless Brooke asks otherwise.) Tell people when the cheaper option is the right one. Short
paragraphs. No hype words, no "in today's world", no listicle filler.

**Never use em dashes (the long dash) anywhere. Not in copy, titles, alt
text, schema or commit messages.** Use commas, colons, full stops or "to".

HOUSE STYLE (Brooke, Nov 2026: the site read as AI-built; keep it from
drifting back):
- Headline font is Bitter (body text stays Archivo), chosen by Brooke on
  10 Nov 2026 to replace Fraunces. The template's `<head>` already loads it;
  never add Fraunces back or load a third font.
- Headings (H1, H2) do not end with a full stop. Questions keep their "?".
- Do not wrap a phrase in a heading in `<em>` to highlight it. The styles no
  longer color it, so it only adds markup.
- No arrows ("→" or `&rarr;`) at the end of links, buttons or card labels.
  "Read the guide" is enough. Arrows are fine inside a sentence that maps one
  thing to another ("Sloped yard &rarr; deck").
- Use "honest" or "honestly" at most once per post, and never "actually" as
  filler. Say the specific thing instead: a number, a material, a step.
- Skip stock lines such as "built right the first time", "premium
  craftsmanship", "no waiting around", "like we live there", "the parts most
  contractors forget", and strings of rhetorical questions ("Sloped lot?
  Limestone?"). Customer reviews are quoted as written and never edited.

---

## 4. Build the page

Copy the structure of `blog-siding-repair-cost-austin.html` exactly:
everything before `<title>`, the `<link href="https://fonts.googleapis.com`
line through `</head>`, the nav from `<body>` to `<section class="blog-hero">`,
the quote form `<div class="quote-form-wrap" id="quote">` up to
`<section class="related-row">`, and the related-row tail to the end.

Before writing the file, ASSERT all of these, and stop if any fail:
- The quote form belongs to THIS page: `data-source`, the `subject` and
  `from_name` hidden inputs and every `qf-*` id use the new file's slug, and
  the form heading, selected service and SMS text match the topic. (Four
  posts once shipped asking "What would your screened porch cost?" because
  the template's form was copied unchanged.)
- `googletagmanager.com/gtag/js?id=G-QEZESKC3B6`, `analytics.js` and `ui.js`
  are in the head. (A template without them shipped three untracked pages
  once. Without `ui.js` the quote form still works but shows no error
  messages.)
- The file ends with `</html>`.
- If you change any price in the deck, cedar fence or concrete patio cost
  guide, change the same number in `estimator.js`, which copies those rates
  for the interactive estimator. If they differ, the site contradicts itself.

The page needs:
- `<title>` 45 to 60 characters, the main search phrase near the front. For
  cost topics, put a real number from section 2 in the title.
- Meta description 120 to 160 characters, leading with a concrete answer.
- keywords meta, og:title, og:description, og:image, og:url, og:type
  article, twitter:card, canonical to the https://www. URL.
- JSON-LD Article (author John Bernard, Owner; publisher JB Contracting ATX
  with logo https://www.jbcontractingatx.com/jb-logo.png; datePublished and
  dateModified = today) and a FAQPage whose questions and answers match the
  visible FAQ exactly. Copy the author and publisher objects from
  blog-siding-repair-cost-austin.html so they carry the shared entity ids
  `https://www.jbcontractingatx.com/#john-bernard` and
  `https://www.jbcontractingatx.com/#business` (this is how search engines
  and AI assistants connect every post to the same business and owner).
- Hero: `blog-hero` section with back link to blog.html, eyebrow, H1, lede,
  meta row "By John Bernard / Updated <Month D, YYYY> / N min read".
- Feature image: `<img fetchpriority="high" loading="eager" ...>` using an
  EXISTING photo in the repo relevant to the topic, with width and height
  equal to the file's real pixel size (read it with PIL), and a descriptive
  alt. Never lazy-load the hero.
- Quick answer box (answer engine optimization): the first thing inside
  `<article class="blog-body">` is an `<aside class="quick-answer">` with a
  "Quick answer" label, the main question, and a 40 to 70 word answer that
  states the real numbers or the verdict up front. Copy the markup and the
  one-line `.quick-answer` style from blog-deck-cost-austin.html. Every number
  in it must also appear in the post body and in section 2.
- Write each FAQ answer and the opening sentence under each H2 so it makes
  sense quoted on its own, without the surrounding text.
- Sources: when the post states a law, permit rule, insurance rule, report
  figure or manufacturer claim, add `<h2 id="sources">Sources</h2>` and a
  `<ul class="sources-list">` just before the author box, in the format used
  in blog-roof-replacement-cost-austin.html. Only list official pages you
  actually opened (city, state statute, TDI, manufacturer, the Cost vs Value
  report), and only for statements the page makes.
- Author box: copy the `<aside class="author-box">` block (and its one-line
  `.author-box` style) from blog-deck-cost-austin.html and place it just
  before `</article>`. Do not change its wording.
- Body: 1,700 to 2,400 words. At least one `<table class="cost-table">`, a
  `<div class="pull-cta">` with a button to `#quote`, 8 FAQs as
  `<details class="faq-item"><summary>..</summary><div class="faq-answer"><p>..</p></div></details>`
  inside `<div class="faq-list">`, and 4 or more links to relevant existing
  pages (service page for the topic, related cost guide, city pages).

## 5. Wire it in

- `blog.html`: add a card as the FIRST `<a class="blog-card">` in the grid,
  same markup as the others, lazy image with correct width and height.
- `sitemap.xml`: add a `<url>` with changefreq monthly, priority 0.75,
  lastmod today.
- `llms.txt`: add a line for the new post under "Cost guides and homeowner
  resources", in the same `- [Title](URL)` format.
- Link preview card: with a static server on port 8765 in the repo root
  (`python3 -m http.server 8765 &`), run
  `node tools/make-og-cards.js <new-page>.html` and then
  `python3 tools/update-og-meta.py <new-page>.html`. This renders
  `og/<new-page>.jpg` (1200x630, the post's title over its og:image photo)
  and points og:image, twitter:image and their size and alt tags at it. Open
  the card image and look at it before publishing: if the photo has text in
  it or crops badly, add the page to `PHOTO_FOR` in the script and re-run.
- Add one contextual sentence linking to the new post from 3 to 5 existing
  relevant pages (just before `</article>` is fine). Use descriptive anchor
  text, not "click here".
- Change nothing else on the site.

## 6. Validate (all must pass, or do not publish)

- Every JSON-LD block parses. HTML tags balance on every changed file.
- No broken internal `href="*.html"` links anywhere.
- No duplicate `<title>` across the site.
- Render every page with Playwright (Python) using Chromium at
  `/opt/pw-browsers/chromium`: no horizontal overflow at 390 px wide, no
  console errors.
- On the new page, route `https://api.web3forms.com/**` to a fake
  `{"success":true}` response (never submit a real form), fill name, phone
  and zip, submit, and confirm `generate_lead` reaches `window.dataLayer`.
- The new page's og:image is `https://www.jbcontractingatx.com/og/<new-page>.jpg`
  and that file exists at 1200x630.
- Grep the new page for the em dash character and fail if found.
- Every price on the new page appears in section 2.

## 7. Publish

1. Commit on your working branch with a clear message explaining the topic
   choice and what the post covers. End the message with the attribution
   lines your session instructions give you.
2. Fast-forward `main` to your commit and push `main` (the site only goes
   live from main). If `main` has moved on and a fast-forward is not
   possible, merge `origin/main` in first, re-run validation, then push.
   Never force-push `main`.
3. Wait about a minute, then confirm the new URL returns HTTP 200 with curl.
   Then tell Bing (which feeds ChatGPT search) about it with IndexNow:
   `curl -s -o /dev/null -w "%{http_code}" "https://api.indexnow.org/indexnow?url=<NEW URL>&key=b5a7a225fc101705d51e78e7ab089bf4"`
   A 200 or 202 is success. The key file `b5a7a225fc101705d51e78e7ab089bf4.txt` must stay in the repo root.
   If you open the LIVE site in a browser for any check, add `?notrack` to the
   URL so the visit is not counted in Google Analytics.
4. Append a line to the log below and commit/push that too.

## 8. Final summary (your last message)

Plain English for Brooke, no jargon, no em dashes:
- The live URL and the title.
- One or two sentences on why this topic.
- A reminder to request indexing for that URL in Search Console
  (URL Inspection, paste, Request Indexing).
- Anything that failed or needs her attention, stated plainly.

---

## Published log

| Date | File | Title |
|------|------|-------|
| 2026-09-24 | blog-siding-repair-cost-austin.html | Siding Repair Cost in Austin (2026) |
| 2026-09-24 | blog-retaining-wall-cost-austin.html | Retaining Wall Cost in Austin (2026) |
| 2026-09-28 | blog-fence-repair-cost-austin.html | Fence Repair Cost in Austin (2026) |
| 2026-09-28 | blog-gazebo-vs-pavilion-vs-pergola.html | Gazebo vs Pavilion vs Pergola |
| 2026-10-05 | blog-trex-vs-timbertech-vs-fiberon.html | Trex vs TimberTech vs Fiberon: Best Decking for Texas |
| 2026-10-12 | blog-hardie-vs-lp-smartside.html | Hardie vs LP SmartSide: Best Siding for Austin Homes |
| 2026-10-12 | blog-metal-vs-shingle-roof-austin.html | Metal Roof vs Shingles in Austin: Cost, Hail & Heat |
| 2026-10-12 | blog-deck-repair-cost-austin.html | Deck Repair Cost in Austin: $1,800 to $7,000 (2026) |
| 2026-10-19 | blog-deck-design-ideas-austin.html | Deck Design Ideas for Austin Backyards (2026) |
| 2026-10-26 | blog-impact-resistant-shingles-texas.html | Class 4 Shingles in Texas: Cost, Hail and Insurance |
| 2026-11-02 | blog-adding-roof-to-pergola.html | Adding a Roof to a Pergola in Austin: Options and Cost |
| 2026-11-09 | blog-when-to-stain-deck-fence-austin.html | When to Stain a New Fence or Deck in Texas (2026) |
| 2026-11-16 | blog-deck-boards-texas-heat.html | Best Decking for Texas Heat: Wood vs Composite (2026) |
| 2026-11-23 | blog-deck-permit-austin.html | Do You Need a Permit for a Deck in Austin? (2026) |
| 2026-11-30 | blog-fence-permit-austin.html | Do You Need a Permit for a Fence in Austin? (2026) |
| 2026-12-07 | blog-backyard-budget-austin.html | What $10,000 to $30,000 Builds in an Austin Backyard |
| 2026-12-14 | blog-how-long-decks-fences-pergolas-last.html | How Long Do Decks, Fences and Pergolas Last in Texas? |
| 2026-12-21 | blog-sloped-backyard-ideas-austin.html | Sloped Backyard Ideas for Austin: Decks, Walls and Terraces |
| 2026-12-28 | blog-best-fence-for-dogs-austin.html | Best Fence for Dogs in Austin: Height, Gaps and Gates |
| 2026-12-30 | blog-cedar-siding-cost-austin.html | Cedar Siding Cost in Austin: $6 to $16 per Sq Ft (2026) |

## Keep it from looking generated (added 29 Dec 2026)

- American spelling only: color, labor, story, gray, neighbor, aluminum, vapor, fiberglass.
- Open with something John would actually say about the job. No "transform your space", "done right / done wrong", or "that's what we do" endings.
- Job photos go near the top of a service page, right after the list of what we build, never at the bottom.
- Labels and tags in sentence case. No all caps, no colored stripe on boxes, no gradient backgrounds.
- The `john-note` box (John's photo and quote) belongs on service pages. Only use words John has already approved on the homepage.
- City pages: a `recent-work` grid of real job photos after the first section. Never say or imply a photo was taken in a town unless Brooke confirms it.
- Avoid "honest", "honestly", "genuinely" and "dramatically". We cut about 120 of them. Customer reviews stay word for word.
