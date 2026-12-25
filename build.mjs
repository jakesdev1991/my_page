#!/usr/bin/env node
/**
 * build.mjs — Omega Solutions Elite static builder
 *
 * Reads the markdown masters in articles/*.md and writes a complete,
 * self-contained article page for each one into articles/<slug>.html,
 * plus sitemap.xml and an article index fragment.
 *
 * No dependencies. Run with:  node build.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const articleDir = path.join(here, 'articles');

const SITE = 'https://omega-solutions-elite.pages.dev';
const AUTHOR = 'Occam Morning';
const YEAR = new Date().getFullYear();

/* ------------------------------------------------------------------ helpers */
const esc = (s) => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const slugify = (s) => String(s)
  .toLowerCase()
  .replace(/[’'"]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 60);

function parseFrontMatter(raw) {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!match) return { data: {}, body: raw };
  const data = {};
  match[1].split('\n').forEach((line) => {
    const at = line.indexOf(':');
    if (at === -1) return;
    const key = line.slice(0, at).trim();
    let value = line.slice(at + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key) data[key] = value;
  });
  return { data, body: raw.slice(match[0].length) };
}

function inline(text) {
  let t = esc(text);
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2">$1</a>');
  return t;
}

/* ----------------------------------------------------------------- markdown */
function markdownToHtml(md) {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  const usedIds = new Set();
  let list = null;
  let i = 0;

  const closeList = () => {
    if (list) {
      out.push(`</${list}>`);
      list = null;
    }
  };

  const uniqueId = (text) => {
    const base = slugify(text) || 'section';
    let id = base;
    let n = 2;
    while (usedIds.has(id)) id = `${base}-${n++}`;
    usedIds.add(id);
    return id;
  };

  const startsBlock = (line) => /^(#{2,4}\s|>\s?|\s*[-*]\s+|\s*\d+\.\s+|--+\s*$)/.test(line);

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) { closeList(); i += 1; continue; }

    if (/^--+\s*$/.test(line.trim())) { closeList(); out.push('<hr>'); i += 1; continue; }

    const heading = line.match(/^(#{2,4})\s+(.*)$/);
    if (heading) {
      closeList();
      const level = heading[1].length;
      out.push(`<h${level} id="${uniqueId(heading[2])}">${inline(heading[2])}</h${level}>`);
      i += 1;
      continue;
    }

    if (/^>\s?/.test(line)) {
      closeList();
      const buffer = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buffer.push(lines[i].replace(/^>\s?/, ''));
        i += 1;
      }
      out.push(`<blockquote>${buffer.map((t) => `<p>${inline(t)}</p>`).join('')}</blockquote>`);
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      if (list !== 'ul') { closeList(); out.push('<ul>'); list = 'ul'; }
      out.push(`<li>${inline(line.replace(/^\s*[-*]\s+/, ''))}</li>`);
      i += 1;
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      if (list !== 'ol') { closeList(); out.push('<ol>'); list = 'ol'; }
      out.push(`<li>${inline(line.replace(/^\s*\d+\.\s+/, ''))}</li>`);
      i += 1;
      continue;
    }

    closeList();
    const buffer = [line];
    i += 1;
    while (i < lines.length && lines[i].trim() && !startsBlock(lines[i])) {
      buffer.push(lines[i]);
      i += 1;
    }
    out.push(`<p>${inline(buffer.join(' '))}</p>`);
  }

  closeList();
  return out.join('\n');
}

/* --------------------------------------------------------------------- icons */
const SPRITE = `<svg class="sprite" aria-hidden="true" focusable="false">
    <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></symbol>
    <symbol id="i-arrow-right" viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></symbol>
    <symbol id="i-phone" viewBox="0 0 24 24"><path d="M21 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 1.1 4.2 2 2 0 0 1 3.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L7.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></symbol>
    <symbol id="i-mail" viewBox="0 0 24 24"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/></symbol>
    <symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.4M12 19.6V22M4.2 4.2l1.7 1.7M18.1 18.1l1.7 1.7M2 12h2.4M19.6 12H22M4.2 19.8l1.7-1.7M18.1 5.9l1.7-1.7"/></symbol>
    <symbol id="i-moon" viewBox="0 0 24 24"><path d="M20.5 14.8A8.7 8.7 0 0 1 9.2 3.5a8.8 8.8 0 1 0 11.3 11.3Z"/></symbol>
    <symbol id="i-menu" viewBox="0 0 24 24"><path d="M3.5 7h17M3.5 12h17M3.5 17h17"/></symbol>
    <symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>
    <symbol id="i-copy" viewBox="0 0 24 24"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M15 5.5V4.5A2.5 2.5 0 0 0 12.5 2h-8A2.5 2.5 0 0 0 2 4.5v8A2.5 2.5 0 0 0 4.5 15h1"/></symbol>
    <symbol id="i-check" viewBox="0 0 24 24"><path d="m4 12.5 5 5L20 6.5"/></symbol>
    <symbol id="i-youtube" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15.2V8.8l5.2 3.2Z"/></symbol>
    <symbol id="i-facebook" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M22 12a10 10 0 1 0-11.6 9.9v-7h-2.5V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.7l-.4 2.9h-2.3v7A10 10 0 0 0 22 12Z"/></symbol>
    <symbol id="i-x" viewBox="0 0 24 24"><path d="M3 3l7.4 9.7L3.4 21h2.2l6-6.7L16.5 21H21l-7.7-10.1L20.5 3h-2.2l-5.5 6.2L8.2 3z" fill="currentColor" stroke="none"/></symbol>
    <symbol id="i-link" viewBox="0 0 24 24"><path d="M9.5 14.5 14.5 9.5"/><path d="M11 7l1.5-1.5a3.5 3.5 0 0 1 5 5L16 12M8 12l-1.5 1.5a3.5 3.5 0 0 0 5 5L13 17"/></symbol>
    <symbol id="i-chevron" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></symbol>
    <symbol id="i-article" viewBox="0 0 24 24"><path d="M5 3.5h9.5L19 8v12.5H5z"/><path d="M14 3.5V8h5M8 12h8M8 16h8"/></symbol>
  </svg>`;

/* ------------------------------------------------------------- page template */
function page({ title, description, url, body, jsonLd }) {
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url}">
  <meta name="theme-color" content="#070504">
  <meta name="color-scheme" content="dark light">
  <meta name="author" content="Jacob See — Omega Solutions Elite">

  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Omega Solutions Elite">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE}/assets/og.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${SITE}/assets/og.jpg">

  <link rel="icon" href="../favicon.svg" type="image/svg+xml">
  <link rel="icon" href="../assets/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="../assets/apple-touch-icon.png">
  <link rel="manifest" href="../site.webmanifest">

  <link rel="preload" href="../assets/fonts/cinzel.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="../assets/fonts/manrope.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="../assets/site.css">

  <script>
    (function () {
      document.documentElement.classList.add('js');
      try {
        if (localStorage.getItem('ose-theme') === 'light') document.documentElement.dataset.theme = 'light';
      } catch (e) { /* private mode */ }
    })();
  </script>

  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body class="article-page">
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="grain" aria-hidden="true"></div>
  <div class="page-glow" aria-hidden="true"></div>
  <div class="read-progress" aria-hidden="true"><span id="read-progress-bar"></span></div>

  ${SPRITE}

  <header class="site-header" id="site-header">
    <div class="container header-inner">
      <a class="brand" href="../index.html" aria-label="Omega Solutions Elite — home">
        <img class="brand-mark" src="../assets/logo-320.webp" alt="" width="40" height="40" decoding="async">
        <span class="brand-text">
          <span class="brand-name">Omega Solutions Elite</span>
          <span class="brand-sub">Occam Morning archive</span>
        </span>
      </a>

      <nav class="nav" aria-label="Primary">
        <a href="../index.html#work">Work</a>
        <a href="../index.html#writing" aria-current="true">Writing</a>
        <a href="../index.html#watch">Watch</a>
        <a href="../index.html#proof">Proof</a>
        <a href="../index.html#contact">Contact</a>
      </nav>

      <div class="header-actions">
        <button class="icon-btn theme-toggle" type="button" aria-pressed="false" aria-label="Switch to parchment theme">
          <svg class="icon-moon" aria-hidden="true"><use href="#i-moon"></use></svg>
          <svg class="icon-sun" aria-hidden="true"><use href="#i-sun"></use></svg>
        </button>
        <a class="btn btn--primary btn--sm" href="tel:+19803751702">
          <svg aria-hidden="true"><use href="#i-phone"></use></svg>
          <span>(980) 375-1702</span>
        </a>
      </div>
    </div>
  </header>

  <main id="main">
${body}
  </main>

  <footer class="site-footer">
    <div class="meander meander--footer" aria-hidden="true"></div>
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="brand" href="../index.html">
            <img class="brand-mark" src="../assets/logo-320.webp" alt="" width="40" height="40" loading="lazy" decoding="async">
            <span class="brand-text">
              <span class="brand-name">Omega Solutions Elite</span>
              <span class="brand-sub">Myrtle Beach, SC</span>
            </span>
          </a>
          <p>Written by Occam Morning. Software by Omega Solutions Elite — booking systems, proof audits, and static hubs on servers you own.</p>
        </div>
        <div class="footer-col">
          <h4>Explore</h4>
          <ul>
            <li><a href="../index.html#work">Work</a></li>
            <li><a href="../index.html#writing">All writing</a></li>
            <li><a href="../index.html#watch">Watch</a></li>
            <li><a href="../index.html#proof">Zero-Sand proof</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Direct</h4>
          <ul>
            <li><a href="tel:+19803751702">(980) 375-1702</a></li>
            <li><a href="mailto:jake.s.dev1991@gmail.com">jake.s.dev1991@gmail.com</a></li>
            <li><a href="../index.html#contact">Start a project</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <p class="sig">Written by <b>Occam Morning</b> · Software by <b>Omega Solutions Elite</b></p>
        <p class="mono">© ${YEAR} · All rights reserved · Static, no trackers</p>
      </div>
    </div>
  </footer>

  <a class="call-fab" href="tel:+19803751702" aria-label="Call Omega Solutions Elite at (980) 375-1702">
    <svg aria-hidden="true"><use href="#i-phone"></use></svg>
  </a>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <script type="module" src="../assets/site.js"></script>
</body>
</html>
`;
}

/* ------------------------------------------------------------------- build */
const files = fs.readdirSync(articleDir).filter((f) => f.endsWith('.md'));

if (!files.length) {
  console.error('No markdown masters found in articles/.');
  process.exit(1);
}

const articles = files.map((file) => {
  const raw = fs.readFileSync(path.join(articleDir, file), 'utf8');
  const { data, body } = parseFrontMatter(raw);
  const slug = path.basename(file, '.md');
  const words = body.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 230));
  return {
    slug,
    file,
    title: data.title || slug,
    subtitle: data.subtitle || '',
    kicker: data.kicker || 'Occam Morning',
    description: data.description || '',
    author: data.author || AUTHOR,
    body,
    minutes
  };
});

const order = ['the-rootkit', 'the-virus-of-thought', 'the-care-protocol'];
articles.sort((a, b) => {
  const ai = order.indexOf(a.slug);
  const bi = order.indexOf(b.slug);
  return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
});

articles.forEach((article, index) => {
  const html = markdownToHtml(article.body);
  const nav = [];
  const headingRe = /<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g;
  let match;
  while ((match = headingRe.exec(html)) !== null) {
    nav.push({ id: match[1], text: match[2].replace(/<[^>]+>/g, '') });
  }

  const url = `${SITE}/articles/${article.slug}.html`;
  const prev = articles[index - 1];
  const next = articles[index + 1];

  const toc = nav.length > 1
    ? `        <aside class="toc" aria-label="Contents">
          <div class="toc-inner">
            <h2>Contents</h2>
            <ol>
${nav.map((item) => `              <li><a href="#${item.id}">${item.text}</a></li>`).join('\n')}
            </ol>
          </div>
        </aside>`
    : '';

  const body = `
    <section class="article-hero">
      <div class="container">
        <p class="article-kicker">
          <a href="../index.html#writing">${esc(article.kicker)}</a>
          <span aria-hidden="true">◆</span>
          <span>${article.minutes} min read</span>
        </p>
        <h1 class="article-title">${esc(article.title)}</h1>
        ${article.subtitle ? `<p class="article-sub">${esc(article.subtitle)}</p>` : ''}
        <div class="article-byline">
          <span class="author">By ${esc(article.author)}</span>
          <span aria-hidden="true">·</span>
          <span>Occam Morning archive</span>
          <span aria-hidden="true">·</span>
          <span>Software by Omega Solutions Elite</span>
        </div>
      </div>
    </section>

    <div class="container article-shell${nav.length > 1 ? '' : ' no-toc'}">
${toc}
      <div class="prose-wrap">
        <article class="prose">
${html}
          <div class="endmark">End of essay</div>
        </article>

        <div class="article-foot">
          <div class="share">
            <span class="share-label">Share</span>
            <button class="icon-btn" type="button" data-share="x" data-url="${url}" aria-label="Share on X">
              <svg aria-hidden="true"><use href="#i-x"></use></svg>
            </button>
            <button class="icon-btn" type="button" data-share="facebook" data-url="${url}" aria-label="Share on Facebook">
              <svg aria-hidden="true"><use href="#i-facebook"></use></svg>
            </button>
            <button class="icon-btn" type="button" data-share="copy" data-url="${url}" aria-label="Copy a link to this essay">
              <svg aria-hidden="true"><use href="#i-link"></use></svg>
            </button>
          </div>
          <a class="link-arrow" href="../index.html#writing">
            All writing <svg aria-hidden="true"><use href="#i-arrow"></use></svg>
          </a>
        </div>

        <div class="article-cta">
          <div>
            <h2>A system that cannot silently fail.</h2>
            <p>Omega Solutions Elite builds booking cores, compliance forms, document signers, and static hubs on servers you own. Direct line to the engineer, no gatekeepers.</p>
          </div>
          <a class="btn btn--primary" href="tel:+19803751702">
            <svg aria-hidden="true"><use href="#i-phone"></use></svg>
            <span>(980) 375-1702</span>
          </a>
        </div>

        <nav class="post-nav" aria-label="More writing">
${prev ? `          <a href="${prev.slug}.html">
            <span class="post-dir">← Previous</span>
            <span class="post-title">${esc(prev.title)}</span>
          </a>` : '          <span></span>'}
${next ? `          <a class="post-next" href="${next.slug}.html">
            <span class="post-dir">Next →</span>
            <span class="post-title">${esc(next.title)}</span>
          </a>` : '          <span></span>'}
        </nav>
      </div>
    </div>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    author: { '@type': 'Person', name: article.author },
    publisher: {
      '@type': 'Organization',
      name: 'Omega Solutions Elite',
      logo: { '@type': 'ImageObject', url: `${SITE}/assets/icon-512.png` }
    },
    image: `${SITE}/assets/og.jpg`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    inLanguage: 'en-US',
    isPartOf: { '@type': 'Blog', name: 'The Occam Morning archive', url: `${SITE}/index.html#writing` }
  };

  const html5 = page({
    title: `${article.title} | Occam Morning — Omega Solutions Elite`,
    description: article.description,
    url,
    body,
    jsonLd
  });

  fs.writeFileSync(path.join(articleDir, `${article.slug}.html`), html5);
  console.log(`  articles/${article.slug}.html   ${article.minutes} min   ${nav.length} sections`);
});

/* ------------------------------------------------------------------ sitemap */
const urls = [
  { loc: `${SITE}/`, priority: '1.0', changefreq: 'monthly' },
  ...articles.map((a) => ({
    loc: `${SITE}/articles/${a.slug}.html`,
    priority: '0.8',
    changefreq: 'yearly'
  }))
];

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(here, 'sitemap.xml'), sitemap);

console.log(`  sitemap.xml                     ${urls.length} urls`);
console.log('Done.');
