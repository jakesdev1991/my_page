# Omega Solutions Elite — my_page

Public site for **Omega Solutions Elite**: custom software, booking systems,
proof audits, and static hubs built on servers the client owns. Based in
Myrtle Beach, SC. The hub also publishes the writing of **Occam Morning** and
routes visitors to the video work.

Live: https://omega-solutions-elite.pages.dev
Target domain: https://omegasolutionselite.com (not attached yet)

> Absolute URLs (canonical, Open Graph, JSON-LD, sitemap) use the current live
> host `omega-solutions-elite.pages.dev`. When the custom domain is attached,
> replace that string in `build.mjs`, `index.html`, `404.html`, `robots.txt`,
> then run `node build.mjs`.

---

## The mission (unchanged)

One static hub that earns trust before it asks for anything:

1. **Writing** — long-form essays, hosted as first-class pages.
2. **Video** — the Omni-Bridge series and walkthroughs, routed from the hub.
3. **Proof** — booking systems with a machine-checked invariant (Zero-Sand).
4. **Build** — bespoke software, forms, signers, static infrastructure.
5. **Contact** — one direct line to the engineer who writes the code.

No trackers, no cookie banner, no platform rent. Static files, owned servers.

---

## What changed in this rebuild

- **Hand-written design system** instead of the Tailwind CDN. Tokens, fluid
  type, and components live in `assets/site.css` (~70 KB, ~13 KB gzipped).
- **Articles are real pages.** `articles/*.html` are generated from the
  markdown masters so each essay has its own URL, metadata, table of contents,
  reading progress, and share links. No more article HTML hidden inside a
  script tag.
- **Dark + parchment themes**, remembered in `localStorage`, with the mark’s
  obsidian/ember/bronze palette expressed as OKLCH-friendly tokens.
- **Self-hosted variable fonts.** Cinzel, Manrope, and Newsreader are subset to
  Latin WOFF2 (~190 KB total; a page only fetches the faces it sets) and live in
  `assets/fonts/` under the SIL Open Font License. The site makes no
  third-party requests at all until a visitor plays a video.
- **Cinematic hub**: ember particle field (canvas, paused off-screen and under
  `prefers-reduced-motion`), spotlight cards, scroll reveals, parallax emblem,
  a rotating proof seal, and an infinite capability ticker.
- **Lighter video**: a click-to-load facade instead of an iframe on load.
  Nothing autoplays. The mini player still picks the next video with the
  age-weighted formula `weight = 1 / (1 + ageDays / 30)`.
- **Real channel links** (YouTube, Facebook, both reels), working "Read" and
  "Watch" buttons, copy-to-clipboard for the phone and emails.
- **SEO + sharing**: canonical URLs, Open Graph/Twitter cards, a generated
  1200×630 `assets/og.jpg`, JSON-LD for the business and each article,
  `sitemap.xml`, `robots.txt`, and a manifest/favicon set.
- **Correct `_headers`.** The old blanket `/*  Content-Type: text/html` rule
  would break CSS, JS, and images if the site ever served them as files. Only
  HTML pages are forced to HTML now; assets keep their real MIME types and get
  real security headers plus a CSP.

---

## Files

```
index.html               the hub (hand-authored)
404.html                 styled not-found page
articles/*.md            content masters (front matter + markdown)
articles/*.html          generated article pages — do not edit by hand
assets/site.css          the whole design system
assets/site.js           theme, nav, reveals, embers, video router, copy, TOC
assets/logo*.webp        optimized marks (320, 640, original)
assets/og.jpg            1200×630 social card
assets/icon-*.png        manifest / touch icons
assets/favicon-32.png    favicon fallback
favicon.svg              vector omega
site.webmanifest         install metadata
sitemap.xml              generated
robots.txt               sitemap pointer
_headers                 Cloudflare Pages MIME + security + cache rules
build.mjs                zero-dependency article builder
stitch-code.html         original Stitch export, kept as design reference
```

Chrome and the footer are duplicated between `index.html` and `build.mjs`;
if you change navigation, change both.

---

## Build

Requires Node 18+ (no dependencies):

```bash
node build.mjs
```

It reads every `articles/*.md`, renders the markdown, builds the article page
with header/footer, TOC, reading time, share buttons, previous/next links and
JSON-LD, then rewrites `sitemap.xml`.

Article order in the "previous / next" navigation follows the list in
`build.mjs` (`order`). Reading time assumes ~230 words per minute.

---

## Typography

Everything is self-hosted and subset to Latin:

| family | role | file |
| --- | --- | --- |
| Cinzel | display / headlines | `assets/fonts/cinzel.woff2` |
| Manrope | interface / body | `assets/fonts/manrope.woff2` |
| Newsreader | long-form prose | `assets/fonts/newsreader*.woff2` |

All three are variable fonts under the SIL Open Font License (the license text
sits next to each file). To refresh or re-subset them:

```bash
pip install fonttools brotli
fonttools subset Source.ttf \
  --unicodes="U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2122,U+2190-21BB,U+2212,U+2215" \
  --layout-features='*' --name-IDs='*' --flavor=woff2 \
  --output-file=assets/fonts/name.woff2
```

Colour, spacing, type and motion all live as custom properties at the top of
`assets/site.css`. Change `--ember`, `--bronze`, `--bg`, or the `--step-*` scale
and the whole site follows.

## Add an article

1. Create `articles/my-essay.md` with front matter:

```markdown
---
title: My Essay
subtitle: A short deck that sits under the title
kicker: Experiences with AI
description: One sentence for search results and social cards.
author: Occam Morning
---

Opening paragraph…

## First section
```

2. Run `node build.mjs`.
3. Add a card in the Writing section of `index.html` (class
   `article-card`, links to `articles/my-essay.html`).
4. Optionally add the slug to `order` in `build.mjs`.

Markdown supported: `##`/`###` headings, paragraphs, `**bold**`, `*italic*`,
`` `code` ``, `>` quotes, `-`/`1.` lists, `---` ornamental rules, and links.

---

## Add a video

Edit the `VIDEOS` array in `assets/site.js`:

```js
{
  id: 'YOUTUBE_ID',
  published: '2026-12-25',   // drives the age-weighted shuffle
  kicker: 'Walkthrough',
  title: 'Human title for the viewer',
  caption: 'Caption under the mini player'
}
```

The facade, the "Latest broadcasts" list, and the mini player update
automatically. Thumbnails come from `i.ytimg.com`; nothing loads from YouTube
until a visitor clicks play.

---

## Deploy

Zip this repo’s contents with `index.html` at the zip root and direct-upload to
the Cloudflare Pages project `omega-solutions-elite` on the production branch.
Exclude `.git` and `stitch-code.html` (the old Stitch export is a design
reference only — it relies on a CDN and is marked `noindex`).

After deploying, check:

- the page renders (not raw source) at `/` and at `/articles/the-rootkit.html`;
- `assets/site.css` and `assets/site.js` return their real content types;
- no video loads or autoplays until clicked;
- the phone number, both emails, and all channel links work;
- `sitemap.xml` and `robots.txt` resolve.

No secrets, tokens, or credentials belong in this repo.

---

## Connected channels

- YouTube — **Omega Solutions Elite SC**
  https://www.youtube.com/@OmegaSolutionsEliteSC
  (channel ID `UCH3SOJXShzO2-bmFG5sZBMA`)
  - Lucifer Mobile — Full Walkthrough | Occam Morning — https://youtu.be/OAZSRMAvjic
  - 4.8 Million Tokens, Zero Winners — Then One Line Won — https://youtu.be/9MektO4UFs0
- Facebook — **Omega Solutions Elite**
  https://www.facebook.com/61598081336350
  - Lucifer Mobile reel — https://www.facebook.com/reel/1597044495594124
  - Morning Star Crew reel — https://www.facebook.com/reel/1003924712494384

---

## Editorial rules

- The original `.txt` export of The Virus of Thought is kept beside its markdown master for reference. Master copies of the essays live in the archive on Ryzenvoid (`nvme0n1p3`);
  this repo holds the published snapshot.
- The C.A.R.E. essays state clearly what exists and what does not. Nothing is
  for sale. Keep that honesty in any future edit.
- Don’t invent clients, testimonials, dates, or metrics. The numbers on the
  page (0 double-bookings in the proof model, 10 Lean theorems, 4.4 tok/s,
  1,000 subscribers / 4,000 watch hours) come from the project’s own record.

---

## License

Proprietary, all rights reserved. See `LICENSE`.
