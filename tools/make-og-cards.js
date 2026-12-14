// Builds the 1200x630 link preview card for each page into /og/<page>.jpg.
//
// Each card uses the page's own title (og:title, else <title>), its eyebrow
// label, and the photo the page already points og:image at. Run it after
// adding or retitling a page, from the repo root:
//
//   python3 -m http.server 8765 &      (any static server on port 8765)
//   node tools/make-og-cards.js [page.html ...]
//
// Needs Playwright. With no arguments it rebuilds every root page's card
// (/review/ keeps its own hand-made card, review-preview.jpg).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BASE = 'http://localhost:8765/';
const DEFAULT_PHOTO = 'hero-pergola-hill-country.jpg';
// Pages whose og:image photo doesn't crop well into a card (e.g. it has text in it).
const PHOTO_FOR = { 'blog-when-to-stain-deck-fence-austin.html': 'gallery-fence-stained.jpg' };
const RECORD_FILE = path.join(__dirname, 'og-cards.json');
const RECORD = fs.existsSync(RECORD_FILE) ? JSON.parse(fs.readFileSync(RECORD_FILE, 'utf8')) : {};

const decode = s => s.replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '’').replace(/&quot;/g, '"').replace(/&middot;/g, '·').replace(/&ndash;/g, '–');
const pick = (html, re) => { const m = html.match(re); return m ? decode(m[1].trim()) : null; };

function cardData(file) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  let title = pick(head, /<meta property="og:title" content="([^"]+)"/) || pick(head, /<title>([^<]+)<\/title>/);
  title = title.replace(/\s*\|\s*JB Contracting ATX\s*$/, '');
  // SEO-style pipes read as clutter on a card; a colon says the same thing.
  title = title.replace(/\s+\|\s+/g, ': ');
  let photo = pick(head, /<meta property="og:image" content="https?:\/\/[^/"]+\/([^"]+)"/);
  if (!photo || photo.startsWith('og/') || /logo/.test(photo) || !fs.existsSync(path.join(ROOT, photo))) photo = DEFAULT_PHOTO;
  // Once a page points og:image at its card, the source photo is the one
  // recorded in tools/og-cards.json on the previous run.
  const prev = (RECORD[file] || {}).photo;
  if (prev && fs.existsSync(path.join(ROOT, prev))) photo = prev;
  if (PHOTO_FOR[file]) photo = PHOTO_FOR[file];
  const eyebrow = pick(html, /class="blog-eyebrow"[^>]*>([^<]+)</) || (file === 'index.html' ? 'Austin Contractor' : 'JB Contracting ATX');
  return { title, photo, eyebrow };
}

(async () => {
  let pages = process.argv.slice(2);
  if (!pages.length) pages = fs.readdirSync(ROOT).filter(f => f.endsWith('.html'));
  fs.mkdirSync(path.join(ROOT, 'og'), { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const report = { ...RECORD };
  for (const file of pages) {
    const d = cardData(file);
    await page.goto(BASE + 'tools/og-card.html', { waitUntil: 'networkidle' });
    await page.evaluate(({ d, base }) => {
      document.getElementById('photo').src = base + d.photo;
      const eb = document.getElementById('eyebrow');
      eb.textContent = d.eyebrow;
      // One line only: drop trailing " · area" parts until it fits.
      while (eb.scrollWidth > eb.clientWidth && eb.textContent.includes(' · ')) eb.textContent = eb.textContent.replace(/ · [^·]*$/, '');
      const h = document.getElementById('title');
      h.textContent = d.title;
      // Largest size that fits the panel in at most four lines.
      for (const size of [64, 58, 52, 47, 43, 39]) {
        h.style.fontSize = size + 'px';
        const lines = Math.round(h.getBoundingClientRect().height / (size * 1.08));
        if (lines <= (size >= 52 ? 3 : 4)) break;
      }
    }, { d, base: BASE });
    await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode().catch(() => {}))]));
    const out = path.join('og', file.replace(/\.html$/, '.jpg'));
    await page.screenshot({ path: path.join(ROOT, out), type: 'jpeg', quality: 86 });
    report[file] = { ...d, card: out };
    console.log(`${out}  <- "${d.title}" [${d.eyebrow}] ${d.photo}`);
  }
  await browser.close();
  fs.writeFileSync(RECORD_FILE, JSON.stringify(report, null, 1) + '\n');
})();
