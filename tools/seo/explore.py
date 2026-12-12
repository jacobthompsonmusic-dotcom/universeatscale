# Builds the /explore/ pages (one crawlable page per object + an index) from explore_data.py, and adds them to sitemap.xml.
# usage: python3 tools/seo/explore.py   (from the repo root). Re-run after editing explore_data.py.
import json, os, re, sys, html
sys.path.insert(0, os.path.dirname(__file__))
from explore_data import PAGES, SUN_KM

SITE = 'https://universeatscale.com'
src = open('tools/seo/apply_seo.py').read()
GA = re.search(r"^GA = \((.*?)\)\n\n", src, re.S | re.M).group(1)
GA = eval('(' + GA + ')')
cred = open('credits/index.html').read()
STYLE = cred[cred.index('<link rel="preconnect"'):cred.index('</style>')]
STARS = cred[cred.index('<script>\n// a faint sky'):cred.index('</body>')]
E = lambda s: html.escape(str(s), quote=True)
TODAY = '2026-11-30'

def fmt_len(m):   # metres → a friendly length
    if m < 0.001: return f'{m * 1000:.2f} mm'
    if m < 0.01: return f'{m * 1000:.1f} mm'
    if m < 1: return f'{m * 100:.1f} cm' if m < 0.1 else f'{m * 100:.0f} cm'
    if m < 1000: return f'{m:.0f} m' if m >= 10 else f'{m:.1f} m'
    return f'{m / 1000:.1f} km' if m < 10000 else f'{m / 1000:,.0f} km'

def scale_lines(p):
    k = p['kind']; out = []
    if k == 'planet':
        f = 0.6 / (SUN_KM * 1000)
        if p['slug'] == 'sun':
            out.append(f"If the Sun were a 60-cm beach ball, Earth would be a {fmt_len(12742e3 * f)} bead {fmt_len(149.6e9 * f)} away, Jupiter a {fmt_len(142984e3 * f)} marble {fmt_len(778.5e9 * f)} away, and Neptune {fmt_len(4515e9 * f)} away.")
        else:
            out.append(f"If the Sun were a 60-cm beach ball, {p['name']} would be {fmt_len(p['dia_km'] * 1e3 * f)} across and {fmt_len(p['dist_km'] * 1e3 * f)} away from it.")
            out.append(f"Sunlight takes {p['dist_km'] / 299792.458 / 60:.0f} minutes to get there." if p['dist_km'] / 299792.458 < 3600 else f"Sunlight takes {p['dist_km'] / 299792.458 / 3600:.1f} hours to get there.")
    elif k == 'moon':
        out.append(f"{p['name']} is {100 * p['dia_km'] / p['parent_km']:.0f}% as wide as {p['parent']}; the gap between them is {p['orbit_km'] / p['parent_km']:.1f} times {p['parent']}'s width.")
    elif k == 'star':
        r = p['r_sun'] * 0.01
        out.append(f"If the Sun were a 1-cm marble, {p['name']} would be {fmt_len(r)} across.")
        yrs = p['ly'] * 63241 / 3.6
        yt = f"{yrs / 1e6:.1f} million" if yrs >= 1e6 else f"{round(yrs, -3):,.0f}"
        out.append(f"Its light takes {p['ly']:g} years to reach us; Voyager 1, the fastest craft leaving the Solar System, would need about {yt} years.")
    elif k in ('deep', 'bh'):
        yr = 2026 - p['ly']
        when = f"around AD {yr:.0f}" if yr > 0 else (f"around {-yr:,.0f} BC" if -yr < 12000 else f"about {p['ly']:,.0f} years ago, long before any written history")
        out.append(f"The light you see from it left {when}.")
        if p.get('width'): out.append(f"It spans {p['width']}.")
    elif k == 'galaxy':
        f = 0.25 / 100000
        out.append(f"If the Milky Way were a 25-cm dinner plate, {p['name']} would be {fmt_len(p['width_ly'] * f)} across and {fmt_len(p['ly'] * f)} away.")
        out.append(f"The light you see from it left about {p['ly'] / 1e6:,.1f} million years ago." if p['ly'] >= 1e6 else f"The light you see from it left about {p['ly']:,.0f} years ago.")
    return out

def link(p):
    if p.get('stop'): return f"/universe/#{p['stop']}"
    q = 'see=' + p['see'].replace(' ', '%20').replace('*', '%2A')
    return f"/universe/?{q}" + ('&map=mw' if p['map'] == 'mw' else '')

def head(title, desc, path, graph, og='universe'):
    url = SITE + path
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="author" content="Jacob Thompson">
<meta name="theme-color" content="#05060b">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta property="og:site_name" content="Universe at Scale">
<meta property="og:type" content="article">
<meta property="og:locale" content="en_CA">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:image" content="{SITE}/og/{og}.jpg?v=3">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{E(title)}">
<meta name="twitter:description" content="{E(desc)}">
<meta name="twitter:image" content="{SITE}/og/{og}.jpg?v=3">
<script type="application/ld+json">{json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False)}</script>
{GA}
{STYLE}
  .cta {{ display:inline-block; margin:18px 0 6px; padding:12px 22px; border-radius:999px; border:1px solid rgba(240,181,106,0.55); color:#1a1208; background:var(--amber); font:500 15px/1 var(--body); text-decoration:none; }}
  .cta:hover, .cta:focus-visible {{ background:#ffc983; outline:none; }}
  dl.facts {{ display:grid; grid-template-columns:minmax(140px, 30%) 1fr; gap:6px 18px; margin:14px 0 0; font-size:15px; }}
  dl.facts dt {{ color:var(--dim); }} dl.facts dd {{ margin:0; color:#e6e0d4; }}
  p {{ color:#d9d3c8; max-width:68ch; }}
  .scale p {{ font:400 italic 21px/1.45 var(--display); color:#ece6da; }}
  .faq h3 {{ font:500 16px/1.4 var(--body); margin:18px 0 4px; color:var(--ink); }}
  .faq p {{ margin:0; }}
  .more {{ display:flex; flex-wrap:wrap; gap:8px 10px; margin-top:12px; }}
  .more a {{ border:1px solid var(--rule); border-radius:999px; padding:6px 12px; font-size:14px; }}
  .grid {{ display:grid; grid-template-columns:repeat(auto-fill, minmax(230px, 1fr)); gap:12px; margin-top:14px; }}
  .grid a {{ display:block; border:1px solid var(--rule); border-radius:12px; padding:14px 16px; background:rgba(11,13,22,0.6); }}
  .grid a b {{ display:block; font:400 21px/1.15 var(--display); color:var(--ink); margin-bottom:4px; }}
  .grid a span {{ color:var(--dim); font-size:13.5px; }}
  @media (max-width:640px) {{ dl.facts {{ grid-template-columns:1fr; gap:0 0; }} dl.facts dd {{ margin-bottom:8px; }} }}
</style>
</head>
<body>
<canvas id="stars" aria-hidden="true"></canvas>
<div class="wrap">
'''

FOOT = '''  <footer><span>Made by Jacob Thompson in Ontario, Canada.</span><span>Soundtrack: <a href="https://open.spotify.com/album/5NK09eF6jO8AHI5NAiuBzL">First Time Again</a> · <a href="https://ko-fi.com/universeatscale">Leave a tip ♥</a> · <a href="https://ko-fi.com/universeatscale/shop">Wallpapers &amp; prints</a></span><span><a href="/credits/">Credits &amp; sources</a> · <a href="/privacy/">Privacy</a> · <a href="https://iamjacob.ca">iamjacob.ca</a></span></footer>
</div>
<script>/* keep the site's files on the device for fast repeat visits (sw.js) */ if ('serviceWorker' in navigator && /(^|\\.)universeatscale\\.com$/.test(location.hostname)) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));</script>
''' + STARS + '''</body>
</html>
'''

GROUPS = [('The Solar System', ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'ceres', 'io', 'europa', 'ganymede', 'titan', 'voyager-1']),
          ('Stars', ['proxima-centauri', 'alpha-centauri', 'sirius', 'betelgeuse', 'polaris', 'vega', 'trappist-1']),
          ('Nebulae, clusters & the galactic centre', ['orion-nebula', 'eagle-nebula', 'crab-nebula', 'pleiades', 'sagittarius-a-star', 'milky-way']),
          ('Galaxies & beyond', ['andromeda-galaxy', 'triangulum-galaxy', 'large-magellanic-cloud', 'laniakea-supercluster', 'observable-universe'])]
BY = {p['slug']: p for p in PAGES}
assert sorted(sum((g[1] for g in GROUPS), [])) == sorted(BY), 'every page in exactly one group'

def page(p):
    path = f"/explore/{p['slug']}/"; url = SITE + path
    grp = next(g for g in GROUPS if p['slug'] in g[1])[1]; i = grp.index(p['slug'])
    rel = [BY[s] for s in (grp[i + 1:] + grp[:i])][:6]
    graph = [
        {'@type': 'WebPage', '@id': url + '#page', 'url': url, 'name': p['title'], 'description': p['desc'], 'inLanguage': 'en-CA', 'dateModified': TODAY,
         'isPartOf': {'@id': SITE + '/#website'}, 'about': {'@type': 'Thing', 'name': p['name'], 'sameAs': 'https://en.wikipedia.org/wiki/' + p['wiki']},
         'potentialAction': {'@type': 'ViewAction', 'target': SITE + link(p)}, 'author': {'@id': SITE + '/#jacob'}},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Universe at Scale', 'item': SITE + '/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'Explore', 'item': SITE + '/explore/'},
            {'@type': 'ListItem', 'position': 3, 'name': p['name'], 'item': url}]},
        {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in p['faq']]}]
    sc = scale_lines(p)
    h = head(p['title'], p['desc'], path, graph, og='explore/' + p['slug'] if os.path.exists(f"og/explore/{p['slug']}.jpg") else 'universe')
    h += f'''  <a class="back" href="/explore/">← Explore</a>
  <h1>{E(p['name'])}</h1>
  <p class="lede">{E(p['desc'])}</p>
  <a class="cta" href="{E(link(p))}">See {E(p['name'] if not p['name'].startswith('The ') else p['name'][0].lower() + p['name'][1:])} in 3D →</a>

  <h2>At a glance</h2>
  <dl class="facts">
''' + ''.join(f'    <dt>{E(a)}</dt><dd>{E(b)}</dd>\n' for a, b in p['facts']) + '  </dl>\n'
    if sc: h += '\n  <section class="scale"><h2>To scale</h2>\n' + ''.join(f'  <p>{E(t)}</p>\n' for t in sc) + '  </section>\n'
    h += '\n  <h2>About ' + E(p['name'] if not p['name'].startswith('The ') else p['name'][0].lower() + p['name'][1:]) + '</h2>\n' + ''.join(f'  <p>{E(t)}</p>\n' for t in p['text'])
    h += f'  <a class="cta" href="{E(link(p))}">Open it in the map →</a>\n'
    h += '\n  <section class="faq"><h2>Questions</h2>\n' + ''.join(f'  <h3>{E(q)}</h3>\n  <p>{E(a)}</p>\n' for q, a in p['faq']) + '  </section>\n'
    h += '\n  <h2>More to explore</h2>\n  <div class="more">' + ''.join(f'<a href="/explore/{r["slug"]}/">{E(r["name"])}</a>' for r in rel) + '<a href="/explore/">All places →</a></div>\n\n'
    h += FOOT
    os.makedirs(f"explore/{p['slug']}", exist_ok=True)
    open(f"explore/{p['slug']}/index.html", 'w').write(h)

def index():
    path = '/explore/'; url = SITE + path
    title = 'Explore the Universe to Scale: Planets, Stars, Nebulae & Galaxies'
    desc = 'Thirty-five places to visit in a true-scale 3D map of the universe: every planet, the nearest stars, Betelgeuse, the Orion Nebula, Andromeda and the edge of everything.'
    graph = [{'@type': 'CollectionPage', '@id': url + '#page', 'url': url, 'name': title, 'description': desc, 'isPartOf': {'@id': SITE + '/#website'},
              'hasPart': [{'@type': 'WebPage', 'url': f"{SITE}/explore/{p['slug']}/", 'name': p['name']} for p in PAGES]},
             {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'Universe at Scale', 'item': SITE + '/'}, {'@type': 'ListItem', 'position': 2, 'name': 'Explore', 'item': url}]}]
    h = head(title, desc, path, graph)
    h += f'''  <a class="back" href="/">← Universe at Scale</a>
  <h1>Explore <em>to scale</em></h1>
  <p class="lede">{E(desc)} Each page has the numbers, a sense of the scale, and a button that takes you straight there in the map.</p>
  <a class="cta" href="/#universe">Open the map →</a>
'''
    for name, slugs in GROUPS:
        h += f'\n  <h2>{E(name)}</h2>\n  <div class="grid">' + ''.join(f'<a href="/explore/{s}/"><b>{E(BY[s]["name"])}</b><span>{E(BY[s]["facts"][0][1])}</span></a>' for s in slugs) + '</div>\n'
    h += '\n' + FOOT
    os.makedirs('explore', exist_ok=True); open('explore/index.html', 'w').write(h)

for p in PAGES: page(p)
index()
# sitemap: replace any old /explore/ entries, add the current ones
sm = open('sitemap.xml').read()
sm = re.sub(r'  <url><loc>https://universeatscale.com/explore/[^\n]*\n', '', sm)
add = f'  <url><loc>{SITE}/explore/</loc><lastmod>{TODAY}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>\n' + ''.join(
    f'  <url><loc>{SITE}/explore/{p["slug"]}/</loc><lastmod>{TODAY}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>\n' for p in PAGES)
sm = sm.replace('</urlset>', add + '</urlset>'); open('sitemap.xml', 'w').write(sm)
print(len(PAGES), 'pages + index')
