#!/usr/bin/env python3
"""Builds the deployable site into dist/. Standard library only, so it runs on Render's build image as it is.

The source folder is the page as authored (also published as a claude.ai artifact, which is why index.html has no <head>).
The build:
  - copies every file the page uses into dist/assets/, renamed after its content (kit.4f2a91c03b.js), so the CDN and
    browsers can keep them for a year and a new deploy is picked up at once;
  - swaps the 3D library from the CDN for the copy in vendor/, so the site loads no third-party script;
  - wraps the page in a full document with its <head>, and writes the table of renamed files into it (kit.js reads it);
  - writes robots.txt, the favicon and the link-preview image.

Environment (all optional):
  ALLOW_INDEXING  "true" lets search engines index the site. Anything else keeps it out of them (the default).
  SITE_URL        the public address, for link previews. Defaults to Render's RENDER_EXTERNAL_URL.
"""
import hashlib
import json
import os
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT = ROOT / 'dist'
THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js'
THREE_LOCAL = 'vendor/three.min.js'
TITLE = 'code.store · AI writes code. We build software that runs your business.'
DESCRIPTION = ('One hundred and thirty years of business software in one screen: punched cards, mainframes, '
               'personal computers, the Internet, SaaS, and the agents that now run the business.')
SITE_URL = (os.environ.get('SITE_URL') or os.environ.get('RENDER_EXTERNAL_URL') or '').strip().rstrip('/')
INDEXABLE = os.environ.get('ALLOW_INDEXING', '').strip().lower() in ('1', 'true', 'yes')
MEDIA = ('.js', '.css', '.jpg', '.jpeg', '.png', '.webp', '.svg', '.mp4')


def page_files():
    """Every file the page can ask for: the scripts and styles beside index.html, the pictures, the music, the vendored library."""
    found = []
    for p in sorted(ROOT.iterdir()):
        if p.is_file() and p.suffix in ('.js', '.css') and not p.name.startswith(('_', '.')) and p.name != 'build.py':
            found.append(p)
    for d in ('img', 'vendor'):
        for p in sorted((ROOT / d).rglob('*')):
            if p.is_file() and p.suffix.lower() in MEDIA and not any(x.startswith(('.', '_')) for x in p.relative_to(ROOT).parts):
                found.append(p)
    found += [p for p in (ROOT / 'music.mp4', ROOT / 'music-aac.mp4') if p.is_file()]
    return found


def hashed(p):
    digest = hashlib.sha256(p.read_bytes()).hexdigest()[:10]
    rel = p.relative_to(ROOT)
    return (Path('assets') / rel.parent / f'{rel.stem}.{digest}{rel.suffix}').as_posix()


def main():
    src = (ROOT / 'index.html').read_text(encoding='utf-8')
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / 'assets').mkdir(parents=True)

    table = {}
    for p in page_files():
        name = hashed(p)
        (OUT / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(p, OUT / name)
        table[p.relative_to(ROOT).as_posix()] = name

    # split the authored page: link tags before the first section are head material, the rest is the body
    cut = src.index('<section')
    head_src, body = src[:cut], src[cut:]
    links = [l for l in re.findall(r'<link\b[^>]*>', head_src)]

    def swap(m):
        attr, url = m.group(1), m.group(2)
        if url == THREE_CDN:
            url = THREE_LOCAL
        if url not in table:
            return m.group(0)
        return f'{attr}="{table[url]}"'

    links = [re.sub(r'(href)="([^"]+)"', swap, l) for l in links]
    body = re.sub(r'(src|href)="([^"#][^"]*)"', swap, body)
    missing = [u for u in re.findall(r'<script src="([^"]+)"', body) if not u.startswith('assets/')]
    if missing:
        sys.exit(f'build: scripts not found beside index.html: {missing}')

    # the files the scripts ask for by name at run time (pictures, music); scripts and styles are already rewritten above
    runtime = {k: v for k, v in table.items() if not k.endswith(('.js', '.css'))}
    asset_map = json.dumps(runtime, separators=(',', ':')).replace('</', '<\\/')

    shutil.copyfile(ROOT / 'site' / 'favicon.svg', OUT / 'favicon.svg')
    og = ''
    if (ROOT / 'site' / 'og.jpg').is_file():
        shutil.copyfile(ROOT / 'site' / 'og.jpg', OUT / 'og.jpg')
        og_url = f'{SITE_URL}/og.jpg' if SITE_URL else 'og.jpg'
        og = (f'<meta property="og:image" content="{og_url}">\n<meta property="og:image:width" content="1200">\n'
              f'<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n')
    canonical = f'<link rel="canonical" href="{SITE_URL}/">\n<meta property="og:url" content="{SITE_URL}/">\n' if SITE_URL else ''
    robots = '' if INDEXABLE else '<meta name="robots" content="noindex, nofollow">\n'
    (OUT / 'robots.txt').write_text('User-agent: *\n' + ('Allow: /\n' if INDEXABLE else 'Disallow: /\n'), encoding='utf-8')

    doc = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
           '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
           f'<title>{TITLE}</title>\n<meta name="description" content="{DESCRIPTION}">\n{robots}'
           '<meta name="theme-color" content="#16130f">\n<meta name="color-scheme" content="light">\n'
           '<link rel="icon" href="favicon.svg" type="image/svg+xml">\n'
           f'<meta property="og:type" content="website">\n<meta property="og:site_name" content="code.store">\n'
           f'<meta property="og:title" content="AI writes code. We build software that runs your business.">\n'
           f'<meta property="og:description" content="{DESCRIPTION}">\n{og}{canonical}'
           + '\n'.join(links) + '\n'
           f'<script type="application/json" id="asset-map">{asset_map}</script>\n'
           '</head>\n<body>\n' + body.strip() + '\n</body>\n</html>\n')
    (OUT / 'index.html').write_text(doc, encoding='utf-8')

    size = sum(f.stat().st_size for f in OUT.rglob('*') if f.is_file())
    print(f'build: {len(table)} files into dist/ ({size / 1e6:.1f} MB), '
          f'{"indexable" if INDEXABLE else "kept out of search engines"}, site URL {SITE_URL or "not set"}')


if __name__ == '__main__':
    main()
