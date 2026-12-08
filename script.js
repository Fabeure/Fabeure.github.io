(function () {
  'use strict';
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Theme: circular reveal from the toggle where View Transitions exist */
  var themeMeta = $('#theme-color-meta');
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    localStorage.setItem('theme', t);
    if (themeMeta) themeMeta.setAttribute('content', t === 'dark' ? '#000000' : '#FFFFFF');
    document.dispatchEvent(new CustomEvent('themechange'));
  }
  if (themeMeta) themeMeta.setAttribute('content', root.getAttribute('data-theme') === 'light' ? '#FFFFFF' : '#000000');
  $('#thm').addEventListener('click', function (e) {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || reduceMotion) { applyTheme(next); return; }
    var r = e.currentTarget.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(function () { applyTheme(next); }).ready.then(function () {
      root.animate(
        { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 550, easing: 'cubic-bezier(.77,0,.175,1)', pseudoElement: '::view-transition-new(root)' }
      );
    });
  });

  /* Scroll progress + back to top, one rAF per frame */
  var bar = $('#scroll-progress'), btt = $('#btt'), ticking = false;
  function onScroll() {
    var h = root.scrollHeight - root.clientHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? window.scrollY / h : 0) + ')';
    btt.classList.toggle('show', window.scrollY > 400);
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  btt.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });

  /* Mobile menu */
  var hbg = $('#hbg'), mm = $('#mob-menu'), mo = $('#mob-overlay');
  function setMenu(open) {
    mm.classList.toggle('open', open);
    mo.classList.toggle('open', open);
    hbg.setAttribute('aria-expanded', String(open));
    hbg.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  hbg.addEventListener('click', function () { setMenu(!mm.classList.contains('open')); });
  mo.addEventListener('click', function () { setMenu(false); });
  $$('#mob-menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mm.classList.contains('open')) { setMenu(false); hbg.focus(); } });

  /* Active section in both navs */
  var navLinks = $$('.nav-a'), mobLinks = $$('#mob-menu a[href^="#"]');
  var secIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var id = en.target.id;
      navLinks.forEach(function (l) { l.classList.toggle('active', l.dataset.s === id); });
      mobLinks.forEach(function (l) { l.classList.toggle('mob-active', l.getAttribute('href') === '#' + id); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(function (s) { secIO.observe(s); });

  /* Reveal on scroll */
  var revIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('on'); revIO.unobserve(en.target); }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  $$('.up,.lft,.rgt,.sfade').forEach(function (el) { revIO.observe(el); });

  /* Typewriter */
  var words = ['Full-stack engineer', 'Ships AI to production', 'AI agents · LLM systems', 'Frontend · Backend · DevOps', '.NET · Go · TypeScript'];
  var typ = $('#typ');
  if (typ && !reduceMotion) {
    var wi = 0, ci = words[0].length, del = true;
    var tick = function () {
      var w = words[wi];
      typ.textContent = del ? w.slice(0, --ci) : w.slice(0, ++ci);
      var sp = del ? 30 : 68;
      if (!del && ci === w.length) { sp = 2200; del = true; }
      else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; sp = 320; }
      setTimeout(tick, sp);
    };
    setTimeout(tick, 2600);
  }

  /* Experience cards */
  $$('.exp-c').forEach(function (card) {
    var lbl = $('.lbl', card);
    function toggle() {
      var open = card.getAttribute('aria-expanded') !== 'true';
      card.setAttribute('aria-expanded', String(open));
      lbl.textContent = open ? 'Show less' : 'View details';
    }
    card.addEventListener('click', function (e) { if (!e.target.closest('a')) toggle(); });
    card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  });

  /* Project fan */
  var GH = 'https://api.iconify.design/ri/github-line.svg', EXT = 'https://api.iconify.design/ri/external-link-line.svg';
  var LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>';
  var projects = [
    { title: 'AI-Generated Test Suites', where: 'Medius · 2023 – 2025', tech: ['Python', 'LLMs', 'CI/CD'],
      desc: ['Generated test suites with LLMs inside custom CI/CD pipelines, all powered by Python.',
        'Cut testing cycle times by <strong>30%</strong> on production services.'], links: [], locked: true },
    { title: 'Legal-Rate Monitoring Agent', where: 'Medius · 2025', tech: ['.NET', 'AI agent', 'Web search', 'Microsoft Teams'],
      desc: ['Custom AI agent that searches the web for <strong>legal rate updates</strong> across several scopes of Medius.',
        '<strong>.NET</strong> infrastructure triggers the agent automatically and handles its responses.',
        'Results land as notifications in <strong>Microsoft Teams</strong>.'], links: [], locked: true },
    { title: 'PAI Hybrid RAG', where: 'Neuroflash · 2026', tech: ['Go', 'Postgres', 'pgvector', 'BM25', 'RRF', 'MCP'],
      desc: ['Production-scale hybrid RAG design for the company\'s internal Claude platform: p95 &lt; 1 s SLO, <strong>pgvector with HNSW</strong> on Cloud Run.',
        'Go retrieval prototype: type-aware chunking, <strong>BM25 + vector</strong> fused with Reciprocal Rank Fusion, re-ranking, permission filtering and PII redaction.'],
      links: [], locked: true },
    { title: 'Studyflux', where: 'Side project', tech: ['React', '.NET 8', 'PyTorch', 'scikit-learn'],
      desc: ['LLM-powered website that helps students learn efficiently, with customized content generation and custom parsing.',
        'Designed and built the UI from scratch, boosting engagement by <strong>35%</strong>.',
        'Scalable <strong>.NET 8</strong> backend with AI-ready architecture, cutting API response times by <strong>20%</strong>.',
        'Adaptive learning algorithms built with Python\'s AI libraries.'],
      links: [{ icon: EXT, label: 'Live site', url: 'https://fabeure.github.io/Studyfied/' },
        { icon: GH, label: 'Frontend on GitHub', url: 'https://github.com/Fabeure/Studyfied' },
        { icon: GH, label: 'Backend on GitHub', url: 'https://github.com/Fabeure/StudyfiedBackend' }] },
    { title: 'Knowledge Platform for Humans and Agents', where: 'Neuroflash · 2026', tech: ['Go', 'MCP', 'Next.js'],
      desc: ['Knowledge-sharing platform accessible to both people and AI agents.',
        'Built with <strong>Go</strong>, <strong>MCP</strong> servers and <strong>Next.js</strong>.'], links: [], locked: true },
    { title: 'Bitmaze', where: 'Side project', tech: ['Python', 'Neural networks', 'Genetic algorithms'],
      desc: ['Evolution-driven pathfinding simulation: <strong>50-agent populations</strong> evolve over generations to solve navigation challenges.',
        'Full genetic algorithm pipeline with elitism (top 5%), tournament selection and adaptive mutation rates.',
        'Real-time neural network inference on <strong>8-dimensional sensor data</strong> for autonomous movement.'],
      links: [{ icon: GH, label: 'GitHub', url: 'https://github.com/Fabeure/BitMaze' }] }
  ];

  var fan = $('#fan'), cards = $$('.proj-fan-card', fan), active = -1, dealt = reduceMotion;
  var det = $('#fan-details'), detCard = $('#fan-card');

  function layoutFan() {
    var w = window.innerWidth;
    var spread = w >= 1024 ? 150 : 135, rotF = 8, drop = 15;
    if (w <= 900) spread = 95;
    if (w <= 640) { spread = 38; rotF = 5; drop = 8; }
    if (w <= 420) { spread = 30; rotF = 5; drop = 6; }
    fan.classList.toggle('has-active', active !== -1);
    cards.forEach(function (c, i) {
      var off = i - (cards.length - 1) / 2;
      var tx = dealt ? off * spread : off * 6, rot = dealt ? off * rotF : off * 1.5, ty = dealt ? Math.abs(off) * drop : 30;
      var sc = 1, z = Math.round(10 - Math.abs(off) * 2);
      if (active !== -1) {
        if (i === active) { ty = -30; rot = 0; sc = 1.12; z = 50; }
        else { ty += 20; sc = 0.92; }
      }
      c.classList.toggle('active', i === active);
      c.classList.toggle('flip', off > 0);
      c.setAttribute('aria-pressed', String(i === active));
      c.style.setProperty('--tx', tx + 'px');
      c.style.setProperty('--ty', ty + 'px');
      c.style.setProperty('--rot', rot + 'deg');
      c.style.setProperty('--scale', sc);
      c.style.zIndex = z;
    });
  }

  function fillDetails(p) {
    $('#det-where').textContent = p.where;
    $('#det-title').textContent = p.title;
    $('#det-links').innerHTML = p.locked ? '<span class="lock-pill" title="Professional work happens in private repos">' + LOCK + 'Private repo</span>' : p.links.map(function (l) {
      var ext = l.url.charAt(0) !== '#';
      return '<a href="' + l.url + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + ' class="ib ib-md" aria-label="' + l.label + '" title="' + l.label + '"><img src="' + l.icon + '" alt=""></a>';
    }).join('');
    $('#det-tags').innerHTML = p.tech.map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('');
    $('#det-desc').innerHTML = p.desc.map(function (d) { return '<div class="bul"><span>' + d + '</span></div>'; }).join('');
  }

  var swapTimer;
  function showDetails() {
    clearTimeout(swapTimer);
    if (active === -1) { det.classList.remove('open'); return; }
    var p = projects[active];
    if (!det.classList.contains('open')) { fillDetails(p); det.classList.add('open'); return; }
    detCard.classList.add('swap');
    swapTimer = setTimeout(function () { fillDetails(p); detCard.classList.remove('swap'); }, reduceMotion ? 0 : 200);
  }

  cards.forEach(function (c, i) {
    c.addEventListener('click', function () {
      active = active === i ? -1 : i;
      layoutFan();
      showDetails();
    });
  });
  layoutFan();
  window.addEventListener('resize', layoutFan);
  if (!dealt) {
    var fanIO = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      fanIO.disconnect();
      cards.forEach(function (c, i) { c.style.transitionDelay = (Math.abs(i - (cards.length - 1) / 2) * 70) + 'ms'; });
      dealt = true;
      layoutFan();
      setTimeout(function () { cards.forEach(function (c) { c.style.transitionDelay = ''; }); }, 900);
    }, { threshold: 0.35 });
    fanIO.observe(fan);
  }

  /* Copy email */
  var copyBtn = $('#copy-email');
  copyBtn.addEventListener('click', function () {
    var done = function () {
      copyBtn.classList.add('copied');
      setTimeout(function () { copyBtn.classList.remove('copied'); }, 1800);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(copyBtn.dataset.email).then(done, function () { location.href = 'mailto:' + copyBtn.dataset.email; });
    else location.href = 'mailto:' + copyBtn.dataset.email;
  });

  $('#year').textContent = new Date().getFullYear();

  /* Hero: Saber + Claude send work to each part of the stack in turn until all of it is shipped */
  var cv = $('#graph');
  if (!cv) return;
  var ctx = cv.getContext('2d');
  var capNow = $('#cap-now'), capText = '';
  var W = 0, H = 0, ink = '#fff', bg = '#000', running = false, raf = 0, t0 = 0;
  var START = 0.4, STEP = 1.3, TRAVEL = 0.6, DONE = START + 6 * STEP, CYCLE = DONE + 2, STILL = DONE + 1.2;
  function P(d) { return new Path2D(d); }
  var DOMAINS = [
    { name: 'frontend', stack: 'react', icon: P('M3 5h18v14H3z M3 9h18 M6 7h.01 M9 7h.01') },
    { name: 'backend', stack: '.net · go', icon: P('M4 4h16v6H4z M4 14h16v6H4z M8 7h.01 M8 17h.01') },
    { name: 'devops', stack: 'terraform', icon: P('M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4z') },
    { name: 'data', stack: 'postgres', icon: P('M3 5a9 3 0 1 0 18 0a9 3 0 1 0-18 0 M3 5v14a9 3 0 0 0 18 0V5 M3 12a9 3 0 0 0 18 0') },
    { name: 'ml', stack: 'neural nets', icon: P('M7 6a2 2 0 1 1-4 0a2 2 0 1 1 4 0 M7 18a2 2 0 1 1-4 0a2 2 0 1 1 4 0 M14 12a2 2 0 1 1-4 0a2 2 0 1 1 4 0 M21 6a2 2 0 1 1-4 0a2 2 0 1 1 4 0 M21 18a2 2 0 1 1-4 0a2 2 0 1 1 4 0 M6.5 7.3L10.5 10.7 M13.5 10.7L17.5 7.3 M6.5 16.7L10.5 13.3 M13.5 13.3L17.5 16.7') },
    { name: 'agents', stack: 'llms · mcp', icon: P('M6 8h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z M12 8V4 M9 13v2 M15 13v2') }
  ];
  var PROMPT = P('M7 8l4 4-4 4 M13 16h4'), CHECK = P('M7.5 12.5l3 3 6-6.5');
  var SPARK = P('M12 2c.6 5.4 4.6 9.4 10 10-5.4.6-9.4 4.6-10 10-.6-5.4-4.6-9.4-10-10 5.4-.6 9.4-4.6 10-10z');
  DOMAINS.forEach(function (d, i) { var a = (i * 60 - 120) * Math.PI / 180; d.ax = Math.cos(a); d.ay = Math.sin(a); d.p = i * 1.7; });
  var order = [0, 1, 2, 3, 4, 5];
  function shuffle() { for (var i = 5; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = order[i]; order[i] = order[j]; order[j] = x; } }
  function clamp(x) { return Math.min(1, Math.max(0, x)); }
  function ease(x) { return 1 - Math.pow(1 - clamp(x), 3); }
  function eio(x) { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function readColors() {
    var cs = getComputedStyle(root);
    ink = cs.getPropertyValue('--t0').trim() || '#fff';
    bg = cs.getPropertyValue('--bg0').trim() || '#000';
  }
  function resize() {
    var r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    if (!running) draw(STILL);
  }
  function glyph(path, x, y, size, color, alpha, lw, rot) {
    if (alpha <= 0) return;
    var s = size / 24;
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.scale(s, s);
    ctx.translate(-12, -12);
    ctx.globalAlpha = alpha;
    if (lw) { ctx.strokeStyle = color; ctx.lineWidth = lw / s; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(path); }
    else { ctx.fillStyle = color; ctx.fill(path); }
    ctx.restore();
  }
  function disc(x, y, r, color, alpha, stroke) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283);
    if (stroke) { ctx.strokeStyle = color; ctx.lineWidth = stroke; ctx.stroke(); } else { ctx.fillStyle = color; ctx.fill(); }
    ctx.restore();
  }
  function caption(t) {
    if (!capNow) return;
    var d = DOMAINS[order[Math.max(0, Math.min(5, Math.floor((t - START) / STEP)))]];
    var txt = t >= DONE ? '<b>full stack</b> · shipped' : '<b>' + d.name + '</b> · ' + d.stack;
    if (txt === capText) return;
    capText = txt;
    capNow.innerHTML = txt;
    if (running && capNow.animate) capNow.animate([{ opacity: 0, filter: 'blur(2px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 220, easing: 'ease-out' });
  }
  function draw(t, clock) {
    clock = clock === undefined ? t : clock;
    var k = Math.max(W / 340, 0.45), lw = Math.max(0.7, k), big = W > 200;
    var cx = W / 2, cy = (big ? 0.45 : 0.5) * H, R = 0.32 * W, rn = 18 * k, rc = 24 * k, ro = rc + 13 * k;
    var end = 1 - ease((t - CYCLE + 0.7) / 0.6);
    ctx.clearRect(0, 0, W, H);

    var st = [], lastSend = -1;
    order.forEach(function (di, i) {
      var s = START + i * STEP, a = s + TRAVEL;
      if (t >= s) lastSend = s;
      st[di] = { tr: eio((t - s) / TRAVEL), flash: t >= a ? 1 - ease((t - a) / 0.8) : 0, ship: ease((t - a) / 0.35) * end, ring: t >= a ? (t - a) / 0.9 : -1 };
    });
    var pts = DOMAINS.map(function (d) {
      return { x: cx + d.ax * R + Math.sin(clock * 0.6 + d.p) * 2 * k, y: cy + d.ay * R + Math.cos(clock * 0.5 + d.p) * 2 * k };
    });

    ctx.save();
    ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.globalAlpha = 0.1;
    ctx.setLineDash([2 * k, 6 * k]); ctx.lineDashOffset = -clock * 8;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.stroke();
    ctx.restore();

    var all = ease((t - DONE - 0.1) / 0.6) * end;
    if (all > 0) {
      ctx.save();
      ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.globalAlpha = 0.45 * all;
      ctx.beginPath();
      pts.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
      ctx.closePath(); ctx.stroke();
      ctx.restore();
    }

    pts.forEach(function (p, di) {
      var s = st[di], dx = p.x - cx, dy = p.y - cy, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
      var x0 = cx + ux * (ro + 7 * k), y0 = cy + uy * (ro + 7 * k), x1 = p.x - ux * (rn + 3 * k), y1 = p.y - uy * (rn + 3 * k);
      ctx.save();
      ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.lineCap = 'round';
      ctx.globalAlpha = 0.16; ctx.setLineDash([3 * k, 4 * k]);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.setLineDash([]);
      if (s.tr > 0 && end > 0) {
        var px = x0 + (x1 - x0) * s.tr, py = y0 + (y1 - y0) * s.tr;
        ctx.globalAlpha = (s.tr < 1 ? 0.85 : 0.35 + 0.5 * s.flash) * end;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(px, py); ctx.stroke();
        if (s.tr < 1) disc(px, py, 2.6 * k, ink, 1);
      }
      ctx.restore();
    });

    pts.forEach(function (p, di) {
      var s = st[di], d = DOMAINS[di];
      if (s.ring >= 0 && s.ring < 1) disc(p.x, p.y, rn + ease(s.ring) * 14 * k, ink, (1 - s.ring) * 0.6 * end, lw);
      disc(p.x, p.y, rn, bg, 1);
      disc(p.x, p.y, rn, ink, s.flash);
      disc(p.x, p.y, rn, ink, 0.25 + 0.65 * s.ship, lw);
      glyph(d.icon, p.x, p.y, rn * 1.05, ink, (0.45 + 0.55 * s.ship) * (1 - s.flash), 1.4 * k);
      glyph(d.icon, p.x, p.y, rn * 1.05, bg, s.flash, 1.4 * k);
      if (s.ship > 0) {
        var bx = p.x + rn * 0.72, by = p.y - rn * 0.72, br = 6 * k * (0.6 + 0.4 * s.ship);
        disc(bx, by, br, ink, s.ship);
        glyph(CHECK, bx, by, br * 2, bg, s.ship, 1.5 * k);
      }
      if (big) {
        ctx.save();
        ctx.fillStyle = ink; ctx.globalAlpha = 0.45 + 0.55 * Math.max(s.ship, s.flash);
        ctx.font = '600 ' + Math.round(10 * k) + 'px "JetBrains Mono", monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        var tw = ctx.measureText(d.name).width, ly = p.y + rn + 6 * k;
        ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = bg; ctx.fillRect(p.x - tw / 2 - 3 * k, ly - 2 * k, tw + 6 * k, 14 * k); ctx.restore();
        ctx.fillText(d.name, p.x, ly);
        ctx.restore();
      }
    });

    if (lastSend >= 0) {
      var pr = (t - lastSend) / 0.9;
      if (pr < 1) disc(cx, cy, rc + ease(pr) * 20 * k, ink, (1 - pr) * 0.5 * end, lw);
    }
    disc(cx, cy, ro, ink, 0.18, lw);
    disc(cx, cy, rc, ink, 1);
    glyph(PROMPT, cx, cy, rc * 1.1, bg, 1, 1.8 * k);
    var ang = clock * 1.1 - 1.2, sx = cx + Math.cos(ang) * ro, sy = cy + Math.sin(ang) * ro;
    disc(sx, sy, 7 * k, bg, 1);
    glyph(SPARK, sx, sy, 13 * k, ink, 1, 0, clock * 1.5);

    caption(t);
  }
  var lastCycle = -1;
  function frame(now) {
    if (!running) return;
    var clock = (now - t0) / 1000, cyc = Math.floor(clock / CYCLE);
    if (cyc !== lastCycle) { lastCycle = cyc; shuffle(); }
    draw(clock % CYCLE, clock);
    raf = requestAnimationFrame(frame);
  }
  function start() { if (running || reduceMotion) return; running = true; t0 = performance.now(); lastCycle = -1; raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  readColors();
  new ResizeObserver(resize).observe(cv);
  document.addEventListener('themechange', function () { readColors(); if (!running) draw(STILL); });
  var visible = true;
  new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible && !document.hidden) start(); else stop(); }).observe(cv);
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (visible) start(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!running) draw(STILL); });
})();
