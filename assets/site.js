/* Omega Solutions Elite — interface behaviour
   No dependencies. Progressive enhancement: every feature degrades to
   plain, readable HTML. */

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

/* --------------------------------------------------------------------------
   Theme
   -------------------------------------------------------------------------- */
(() => {
  const toggle = document.querySelector('.theme-toggle');
  if (!toggle) return;

  const apply = (theme) => {
    root.dataset.theme = theme;
    toggle.setAttribute('aria-pressed', String(theme === 'light'));
    toggle.setAttribute('aria-label', theme === 'light' ? 'Switch to obsidian theme' : 'Switch to parchment theme');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f6eee2' : '#070504');
  };

  apply(root.dataset.theme === 'light' ? 'light' : 'dark');

  toggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    apply(next);
    try {
      localStorage.setItem('ose-theme', next);
    } catch (e) { /* private mode */ }
  });
})();

/* --------------------------------------------------------------------------
   Header state + reading progress
   -------------------------------------------------------------------------- */
(() => {
  const header = document.querySelector('.site-header');
  const bar = document.getElementById('scroll-progress-bar');
  const readBar = document.getElementById('read-progress-bar');
  const article = document.querySelector('.prose');
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    if (header) header.dataset.scrolled = String(y > 8);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.setProperty('--p', String(max > 0 ? Math.min(y / max, 1) : 0));

    if (readBar && article) {
      const start = article.offsetTop - window.innerHeight * 0.35;
      const end = start + article.offsetHeight;
      const p = (y - start) / Math.max(end - start, 1);
      readBar.style.setProperty('--p', String(Math.min(Math.max(p, 0), 1)));
    }
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();

/* --------------------------------------------------------------------------
   Mobile navigation
   -------------------------------------------------------------------------- */
(() => {
  const toggle = document.querySelector('.nav-toggle');
  const panel = document.getElementById('mobile-nav');
  if (!toggle || !panel) return;

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    panel.dataset.open = String(open);
    panel.setAttribute('aria-hidden', String(!open));
    panel.inert = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };

  setOpen(false);
  toggle.addEventListener('click', () => setOpen(panel.dataset.open !== 'true'));
  panel.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel.dataset.open === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 880 && panel.dataset.open === 'true') setOpen(false);
  });
})();

/* --------------------------------------------------------------------------
   Scroll reveals
   -------------------------------------------------------------------------- */
(() => {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  items.forEach((el) => io.observe(el));
})();

/* --------------------------------------------------------------------------
   Pointer light on cards
   -------------------------------------------------------------------------- */
(() => {
  if (!finePointer.matches || reduceMotion.matches) return;
  const cards = document.querySelectorAll('.card, .article-card, .invention');

  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    }, { passive: true });
  });
})();

/* --------------------------------------------------------------------------
   Hero emblem — soft parallax
   -------------------------------------------------------------------------- */
(() => {
  const stage = document.querySelector('.hero-visual');
  const plate = stage && stage.querySelector('.plate');
  if (!stage || !plate || !finePointer.matches || reduceMotion.matches) return;

  const strength = 9;
  let frame = 0;

  stage.addEventListener('pointermove', (e) => {
    const rect = stage.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      plate.style.transform = `perspective(1000px) rotateX(${(-y * strength).toFixed(2)}deg) rotateY(${(x * strength).toFixed(2)}deg) translateZ(0)`;
    });
  }, { passive: true });

  stage.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    plate.style.transform = '';
  });
})();

/* --------------------------------------------------------------------------
   Ember field — a sparse drift of embers behind the hero
   -------------------------------------------------------------------------- */
(() => {
  const canvas = document.getElementById('embers');
  if (!canvas || reduceMotion.matches) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const palette = [
    [232, 69, 37],
    [255, 116, 72],
    [213, 161, 108],
    [179, 41, 26]
  ];

  /* pre-tinted glow sprites keep the frame loop cheap */
  const makeSprite = (color, size) => {
    const layer = document.createElement('canvas');
    layer.width = size;
    layer.height = size;
    const lctx = layer.getContext('2d');
    const half = size / 2;
    const gradient = lctx.createRadialGradient(half, half, 0, half, half, half);
    gradient.addColorStop(0, `rgba(${color},1)`);
    gradient.addColorStop(0.32, `rgba(${color},0.42)`);
    gradient.addColorStop(1, `rgba(${color},0)`);
    lctx.fillStyle = gradient;
    lctx.fillRect(0, 0, size, size);
    return layer;
  };

  const sprites = palette.map((color) => makeSprite(color.join(','), 96));
  let width = 0;
  let height = 0;
  let particles = [];
  let raf = 0;
  let visible = true;

  const random = (min, max) => min + Math.random() * (max - min);

  const spawn = (seed) => {
    const tint = (Math.random() * sprites.length) | 0;
    return {
      x: random(0, width),
      y: seed ? random(0, height) : height + random(0, 80),
      size: random(10, 30),
      speed: random(6, 26),
      phase: random(0, Math.PI * 2),
      freq: random(0.25, 0.8),
      alpha: random(0.12, 0.5),
      tint,
      lastT: 0
    };
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(rect.width, 1);
    height = Math.max(rect.height, 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.round(Math.min(Math.max((width * height) / 34000, 12), 38));
    const now = performance.now();
    particles = Array.from({ length: count }, () => {
      const p = spawn(true);
      p.lastT = now;
      return p;
    });
  };

  const frame = (t) => {
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';

    for (const p of particles) {
      const dt = Math.min(t - (p.lastT || t), 64);
      p.lastT = t;
      p.y -= (p.speed * dt) / 1000;
      p.x += Math.sin((t / 2200) * p.freq + p.phase) * 0.16;

      if (p.y < -40 || p.x < -50 || p.x > width + 50) {
        Object.assign(p, spawn(false), { lastT: t });
      }

      const flicker = 0.72 + 0.28 * Math.sin(t / 560 + p.phase);
      ctx.globalAlpha = p.alpha * flicker;
      ctx.drawImage(sprites[p.tint], p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (raf || document.hidden) return;
    const now = performance.now();
    particles.forEach((p) => { p.lastT = now; });
    raf = requestAnimationFrame(frame);
  };

  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  resize();
  start();

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 180);
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    }, { threshold: 0 });
    io.observe(canvas);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (visible) start();
  });
})();

/* --------------------------------------------------------------------------
   Video router — big viewer + floating mini player
   Age-weighted pick: weight = 1 / (1 + ageDays / 30)
   Nothing autoplays on load; an iframe is only created after a click.
   Main embed starts muted; it unmutes only while in view
   (IntersectionObserver) and mutes again when scrolled out of view.
   -------------------------------------------------------------------------- */
const VIDEOS = [
  {
    id: 'OAZSRMAvjic',
    published: '2026-12-25',
    kicker: 'Walkthrough',
    title: 'Lucifer Mobile — Full Walkthrough',
    caption: 'Lucifer Mobile — full walkthrough, by Occam Morning'
  },
  {
    id: '9MektO4UFs0',
    published: '2026-12-25',
    kicker: 'Morning Star Crew',
    title: '4.8 Million Tokens, Zero Winners — Then One Line Won',
    caption: '4.8M tokens, 0 winners, then one line won — by Occam Morning'
  }
];

const thumbFor = (id) => ({
  small: `url("https://i.ytimg.com/vi/${id}/hqdefault.jpg")`,
  large: `url("https://i.ytimg.com/vi/${id}/hq720.jpg"), url("https://i.ytimg.com/vi/${id}/hqdefault.jpg")`
});

const pickVideo = (excludeId) => {
  const pool = VIDEOS.filter((v) => v.id !== excludeId);
  if (!pool.length) return null;
  const now = Date.now();
  const weights = pool.map((v) => {
    const ageDays = Math.max((now - new Date(v.published).getTime()) / 86400000, 0);
    return 1 / (1 + ageDays / 30);
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = Math.random() * total;
  for (let i = 0; i < pool.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
};

const byId = (id) => VIDEOS.find((v) => v.id === id) || null;

(() => {
  const facade = document.getElementById('player-facade');
  const stage = document.getElementById('player');
  const rowWrap = document.getElementById('video-rows');
  const mini = document.getElementById('mini');
  if (!facade || !stage) return;

  let current = VIDEOS[0];
  let miniVideo = null;
  let miniDismissed = false;
  let miniSuspended = false;
  try { miniDismissed = sessionStorage.getItem('ose-mini-dismissed') === '1'; } catch (err) { /* noop */ }

  const setFacade = (video) => {
    current = video;
    const thumbs = thumbFor(video.id);
    facade.style.backgroundImage = thumbs.large;
    facade.dataset.videoId = video.id;
    facade.setAttribute('aria-label', `Play ${video.title}`);

    const kicker = facade.querySelector('[data-player-kicker]');
    const title = facade.querySelector('[data-player-title]');
    const runtime = facade.querySelector('[data-player-runtime]');
    if (kicker) kicker.textContent = video.kicker;
    if (title) title.textContent = video.title;
    if (runtime) runtime.textContent = 'YouTube · click to play';

    document.querySelectorAll('#video-rows .video-row').forEach((row) => {
      row.setAttribute('aria-current', String(row.dataset.videoId === video.id));
    });
  };

  /* Main embed volume follows visibility: muted by default, unmuted only
     while the stage is in view, muted again when it leaves view. Uses the
     YouTube IFrame API postMessage commands (enablejsapi=1); no autoplay
     is introduced; playback still starts from a click. */
  let mainFrame = null;
  let stageInView = false;
  const ytCommand = (func) => {
    if (!mainFrame || !mainFrame.contentWindow) return;
    mainFrame.contentWindow.postMessage(
      JSON.stringify({ event: 'command', func, args: [] }),
      'https://www.youtube-nocookie.com'
    );
  };
  const applyStageVolume = () => ytCommand(stageInView ? 'unMute' : 'mute');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        stageInView = entry.isIntersecting && entry.intersectionRatio >= 0.5;
        applyStageVolume();
      });
    }, { threshold: [0, 0.5, 1] }).observe(stage);
  }

  const playInline = (video) => {
    setFacade(video);
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&mute=1&enablejsapi=1&playsinline=1&rel=0&modestbranding=1`;
    frame.title = video.title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.loading = 'eager';
    frame.addEventListener('load', () => {
      /* Starts muted (mute=1); unmute now only if already in view. */
      applyStageVolume();
      window.setTimeout(applyStageVolume, 600);
    });
    stage.querySelectorAll('iframe').forEach((f) => f.remove());
    mainFrame = frame;
    stage.appendChild(frame);
    facade.hidden = true;
    maybeShowMini();
  };

  const showFacade = (video) => {
    mainFrame = null;
    stage.querySelectorAll('iframe').forEach((f) => f.remove());
    facade.hidden = false;
    setFacade(video);
  };

  /* mini player — appears automatically shortly after load (unless dismissed
     earlier in this session), and steps aside while the proof calendar or
     contact card is on screen so it never covers the demo it supports. */
  const blockingNow = new Set();

  const hideMini = () => {
    if (!mini || mini.hidden) return;
    mini.dataset.visible = 'false';
    window.setTimeout(() => {
      if (mini.dataset.visible !== 'true') mini.hidden = true;
    }, 380);
  };

  const setMini = (video) => {
    if (!mini || !video || miniDismissed) return;
    miniVideo = video;
    const thumbs = thumbFor(video.id);
    const thumb = mini.querySelector('.mini-thumb');
    const caption = mini.querySelector('.mini-caption');
    if (thumb) {
      thumb.style.backgroundImage = thumbs.large;
      thumb.dataset.videoId = video.id;
    }
    if (caption) caption.textContent = video.caption;
    if (blockingNow.size) {
      mini.dataset.visible = 'false';
      mini.hidden = true;
      miniSuspended = true;
      return;
    }
    miniSuspended = false;
    mini.hidden = false;
    requestAnimationFrame(() => { mini.dataset.visible = 'true'; });
  };

  const maybeShowMini = () => {
    if (!mini || miniDismissed || miniVideo) return;
    setMini(pickVideo(current.id));
  };

  const nextMini = () => {
    const next = pickVideo(miniVideo ? miniVideo.id : current.id);
    if (next) setMini(next);
  };

  const openInViewer = (video, scroll) => {
    playInline(video);
    if (mini && miniVideo && miniVideo.id === video.id) nextMini();
    if (scroll) {
      stage.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
    }
  };

  /* rows */
  if (rowWrap) {
    VIDEOS.forEach((video, index) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'video-row';
      row.dataset.videoId = video.id;

      const thumb = document.createElement('span');
      thumb.className = 'video-thumb';
      thumb.style.backgroundImage = thumbFor(video.id).small;

      const meta = document.createElement('span');
      meta.className = 'video-meta';
      meta.innerHTML = `<span class="video-title"></span><span class="video-sub"></span>`;
      meta.querySelector('.video-title').textContent = video.title;
      meta.querySelector('.video-sub').textContent = `${video.kicker} · 2026`;

      row.append(thumb, meta);
      row.addEventListener('click', () => openInViewer(video, false));
      rowWrap.appendChild(row);
      if (index === 0) row.setAttribute('aria-current', 'true');
    });
  }

  /* initial state: latest video parked on the facade; the mini player
     slides in shortly after load unless the visitor dismissed it. */
  showFacade(VIDEOS[0]);
  window.setTimeout(() => setMini(pickVideo(VIDEOS[0].id)), 900);

  facade.addEventListener('click', () => playInline(current));

  const shuffle = document.getElementById('shuffle-video');
  if (shuffle) {
    shuffle.addEventListener('click', () => {
      const next = pickVideo(current.id);
      if (!next) return;
      showFacade(next);
      maybeShowMini();
      if (mini && miniVideo && miniVideo.id === next.id) nextMini();
    });
  }

  if (mini) {
    const open = mini.querySelector('.mini-open');
    const close = mini.querySelector('.mini-close');
    const next = mini.querySelector('.mini-next');

    if (open) open.addEventListener('click', () => {
      if (!miniVideo) return;
      openInViewer(miniVideo, true);
      nextMini();
    });

    if (next) next.addEventListener('click', (e) => {
      e.stopPropagation();
      nextMini();
    });

    if (close) close.addEventListener('click', (e) => {
      e.stopPropagation();
      mini.dataset.visible = 'false';
      window.setTimeout(() => { mini.hidden = true; }, 380);
      miniDismissed = true;
      miniSuspended = false;
      try { sessionStorage.setItem('ose-mini-dismissed', '1'); } catch (err) { /* noop */ }
    });

    if (miniDismissed) {
      mini.dataset.visible = 'false';
      mini.hidden = true;
    }

    /* step aside while the proof calendar / contact card is on screen */
    const noGoZones = document.querySelectorAll('.proof-demo, .contact-panel');
    if ('IntersectionObserver' in window && noGoZones.length) {
      const zoneObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.intersectionRatio >= 0.2) blockingNow.add(entry.target);
          else blockingNow.delete(entry.target);
        });
        if (blockingNow.size) {
          if (miniVideo && !mini.hidden) {
            miniSuspended = true;
            hideMini();
          }
        } else if (miniSuspended && miniVideo && !miniDismissed) {
          miniSuspended = false;
          setMini(miniVideo);
        }
      }, { threshold: [0, 0.2, 0.5] });
      noGoZones.forEach((zone) => zoneObserver.observe(zone));
    }
  }
})();

/* --------------------------------------------------------------------------
   Copy to clipboard + toast
   -------------------------------------------------------------------------- */
(() => {
  const toast = document.getElementById('toast');
  let toastTimer = 0;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.dataset.show = 'true';
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toast.dataset.show = 'false'; }, 2200);
  };

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      field.remove();
      return ok;
    }
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      const ok = await copy(value);
      btn.dataset.copied = String(ok);
      if (ok) {
        showToast(btn.dataset.copyLabel ? `${btn.dataset.copyLabel} copied` : 'Copied');
        window.setTimeout(() => { delete btn.dataset.copied; }, 1800);
      } else {
        showToast('Copy failed — select the text instead');
      }
    });
  });

  document.querySelectorAll('[data-share]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const network = btn.dataset.share;
      const url = btn.dataset.url || window.location.href;
      const title = document.title.split(' — ')[0];
      if (network === 'copy') {
        const ok = await copy(url);
        showToast(ok ? 'Link copied' : 'Copy failed');
        return;
      }
      const targets = {
        x: `https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
      };
      if (targets[network]) {
        window.open(targets[network], '_blank', 'noopener,noreferrer,width=640,height=560');
      }
    });
  });
})();

/* --------------------------------------------------------------------------
   Table of contents highlighting (article pages)
   -------------------------------------------------------------------------- */
(() => {
  const links = [...document.querySelectorAll('.toc a')];
  if (!links.length || !('IntersectionObserver' in window)) return;

  const headings = links
    .map((link) => {
      const id = decodeURIComponent(link.getAttribute('href').slice(1));
      return document.getElementById(id);
    })
    .filter(Boolean);

  const setActive = (id) => {
    links.forEach((link) => {
      const active = decodeURIComponent(link.getAttribute('href').slice(1)) === id;
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };

  const io = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    if (visible.length) setActive(visible[0].target.id);
  }, { rootMargin: '-18% 0px -70% 0px', threshold: 0 });

  headings.forEach((heading) => io.observe(heading));
})();

/* --------------------------------------------------------------------------
   Section awareness in the header nav
   -------------------------------------------------------------------------- */
(() => {
  const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
  if (!navLinks.length || !('IntersectionObserver' in window)) return;

  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        if (link.getAttribute('href') === `#${entry.target.id}`) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

  sections.forEach((section) => io.observe(section));
})();

/* --------------------------------------------------------------------------
   Footer year
   -------------------------------------------------------------------------- */
(() => {
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
})();
