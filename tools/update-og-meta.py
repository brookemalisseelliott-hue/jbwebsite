"""Point every root page's link preview at its /og/ card and fill in the
social meta tags a page is missing. Safe to re-run: it only adds what is
absent and updates image tags in place.

    python3 tools/update-og-meta.py [page.html ...]
"""
import glob, html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://www.jbcontractingatx.com/'
CARDS = json.load(open(os.path.join(ROOT, 'tools', 'og-cards.json'), encoding='utf-8'))


def attr(head, sel, key='content'):
    m = re.search(r'<meta ' + sel + r' content="([^"]*)"', head)
    return m.group(1) if m else None


def set_or_add(head, sel, value, after_sel, added):
    """Update <meta SEL content> in place, or add it after the AFTER_SEL tag."""
    tag = f'<meta {sel} content="{value}">'
    pat = re.compile(r'<meta ' + re.escape(sel) + r' content="[^"]*">')
    if pat.search(head):
        return pat.sub(lambda m: tag, head, count=1)
    anchor = re.search(r'<meta ' + re.escape(after_sel) + r' content="[^"]*">\n?', head)
    if not anchor:
        sys.exit(f'no anchor {after_sel!r}')
    added.append(sel)
    end = anchor.end() if anchor.group(0).endswith('\n') else anchor.end()
    sep = '' if anchor.group(0).endswith('\n') else '\n'
    return head[:end] + sep + tag + '\n' + head[end:]


def process(name):
    path = os.path.join(ROOT, name)
    src = open(path, encoding='utf-8').read()
    cut = src.index('</head>')
    head, rest = src[:cut], src[cut:]
    added = []

    title_tag = re.search(r'<title>([^<]*)</title>', head).group(1)
    og_title = attr(head, 'property="og:title"') or html.escape(html.unescape(title_tag), quote=True)
    desc = attr(head, 'name="description"')
    canonical = re.search(r'<link rel="canonical" href="([^"]+)"', head)

    if name == '404.html' and not desc:
        desc = "This page doesn&#39;t exist or has moved. Find decks, fences, roofing and cost guides from JB Contracting ATX in Austin."
        head = head.replace('<meta name="robots" content="noindex">', '<meta name="robots" content="noindex">\n<meta name="description" content="' + desc + '">', 1)
        added.append('name="description"')

    # Anchor: the existing og:image, or (404) the description.
    if not attr(head, 'property="og:image"'):
        head = set_or_add(head, 'property="og:image"', '', 'name="description"', added)

    card = f'{SITE}og/{name[:-5]}.jpg'
    # Alt text says what the card says: its headline, plus the business name.
    card_title = CARDS[name]['title']
    alt = card_title if 'JB Contracting' in card_title else f'{card_title}, from JB Contracting ATX'
    alt = html.escape(alt, quote=True)
    head = set_or_add(head, 'property="og:image"', card, 'property="og:image"', added)
    head = set_or_add(head, 'property="og:image:width"', '1200', 'property="og:image"', added)
    head = set_or_add(head, 'property="og:image:height"', '630', 'property="og:image:width"', added)
    head = set_or_add(head, 'property="og:image:alt"', alt, 'property="og:image:height"', added)
    if not attr(head, 'property="og:title"'):
        head = set_or_add(head, 'property="og:title"', og_title, 'property="og:image:alt"', added)
    if not attr(head, 'property="og:description"') and desc:
        head = set_or_add(head, 'property="og:description"', desc, 'property="og:title"', added)
    if not attr(head, 'property="og:url"') and canonical:
        head = set_or_add(head, 'property="og:url"', canonical.group(1), 'property="og:description"', added)
    if not attr(head, 'property="og:type"'):
        head = set_or_add(head, 'property="og:type"', 'website', 'property="og:image:alt"', added)
    if not attr(head, 'property="og:site_name"'):
        head = set_or_add(head, 'property="og:site_name"', 'JB Contracting ATX', 'property="og:type"', added)
    if not attr(head, 'property="og:locale"'):
        head = set_or_add(head, 'property="og:locale"', 'en_US', 'property="og:site_name"', added)
    if not attr(head, 'name="twitter:card"'):
        head = set_or_add(head, 'name="twitter:card"', 'summary_large_image', 'property="og:locale"', added)
    if not attr(head, 'name="twitter:title"'):
        head = set_or_add(head, 'name="twitter:title"', attr(head, 'property="og:title"'), 'name="twitter:card"', added)
    if not attr(head, 'name="twitter:description"') and attr(head, 'property="og:description"'):
        head = set_or_add(head, 'name="twitter:description"', attr(head, 'property="og:description"'), 'name="twitter:title"', added)
    head = set_or_add(head, 'name="twitter:image"', card, 'name="twitter:card"', added)
    head = set_or_add(head, 'name="twitter:image:alt"', alt, 'name="twitter:image"', added)

    open(path, 'w', encoding='utf-8').write(head + rest)
    return added


if __name__ == '__main__':
    pages = sys.argv[1:] or sorted(os.path.basename(p) for p in glob.glob(os.path.join(ROOT, '*.html')))
    for p in pages:
        if p not in CARDS or not os.path.exists(os.path.join(ROOT, 'og', p[:-5] + '.jpg')):
            sys.exit(f'missing card og/{p[:-5]}.jpg: run tools/make-og-cards.js first')
        print(f'{p:50s} added: {", ".join(a.split("=")[1].strip(chr(34)) for a in process(p))}')
