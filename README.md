# Omega Solutions Elite — Business Webpage (my_page)

Public repository for the Omega Solutions Elite business webpage.
Proprietary, all rights reserved (see LICENSE).

Live site: https://omega-solutions-elite.pages.dev
(Cloudflare Pages project `omega-solutions-elite`, direct-upload deploy of
this repo's contents as a zip with `index.html` at the root; `_headers`
forces `text/html` so the page renders instead of serving raw source.)

The public face of Omega Solutions Elite: custom websites w/ customer
owned servers, articles by Occam Morning, video routing, contact.
Master copies of articles live in the archive on Ryzenvoid (nvme0n1p3);
this repo holds the published snapshot.

## Files

- `index.html` — hub with article viewer, big video viewer, and the
  lower-right mini player. Mini player does NOT autoplay on load
  (YouTube nocookie embed, `playsinline=1` only); clicking swaps the
  video into the big viewer. Next pick is age-weighted random:
  weight = 1/(1+ageDays/30).
- `articles/` — article sources.
- `assets/logo.webp` — logo.
- `stitch-code.html` — original Stitch export, kept as design reference.
- `_headers` — Cloudflare Pages content-type rules.
- Videos: add `{id, published, caption}` entries to the `VIDEOS` array
  in `index.html`; captions render under the mini player.

## Connected channels

### YouTube — Omega Solutions Elite SC

- Channel: https://www.youtube.com/@OmegaSolutionsEliteSC
  (channel ID `UCH3SOJXShzO2-bmFG5sZBMA`)
- Lucifer Mobile — Full Walkthrough | by Occam Morning:
  https://youtu.be/OAZSRMAvjic (published 2026-12-25, embedded in hub)
- 4.8 Million Tokens, Zero Winners — Then One Line Won | Morning Star Crew:
  https://youtu.be/9MektO4UFs0 (published 2026-12-25, embedded in hub)

### Facebook — Omega Solutions Elite Page

- Page: https://www.facebook.com/61598081336350
- Lucifer Mobile walkthrough Reel:
  https://www.facebook.com/reel/1597044495594124
- Morning Star Crew Reel:
  https://www.facebook.com/reel/1003924712494384

### Deploy

Zip this repo's contents (excluding `.git`) with `index.html` at the zip
root and direct-upload to the Cloudflare Pages `omega-solutions-elite`
project, production branch. Verify the live page renders, both video
IDs are present, and no video autoplays on load.

No secrets, tokens, or credentials belong in this repo.
