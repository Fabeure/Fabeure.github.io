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
  var words = ['Full-stack engineer', 'Ships AI to production', 'AI agents · LLM systems', 'Agents · RAG · Evals', '.NET · Go · TypeScript'];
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
  var projects = [
    { title: 'AI-Generated Test Suites', where: 'Medius · 2023 – 2025', tech: ['Python', 'LLMs', 'CI/CD'],
      desc: ['Generated test suites with LLMs inside custom CI/CD pipelines, all powered by Python.',
        'Cut testing cycle times by <strong>30%</strong> on production services.'], links: [] },
    { title: 'Legal-Rate Monitoring Agent', where: 'Medius · 2025', tech: ['.NET', 'AI agent', 'Web search', 'Microsoft Teams'],
      desc: ['Custom AI agent that searches the web for <strong>legal rate updates</strong> across several scopes of Medius.',
        '<strong>.NET</strong> infrastructure triggers the agent automatically and handles its responses.',
        'Results land as notifications in <strong>Microsoft Teams</strong>.'], links: [] },
    { title: 'PAI Hybrid RAG', where: 'Neuroflash · 2026', tech: ['Go', 'Postgres', 'pgvector', 'BM25', 'RRF', 'MCP'],
      desc: ['Production-scale hybrid RAG design for the company\'s internal Claude platform: p95 &lt; 1 s SLO, <strong>pgvector with HNSW</strong> on Cloud Run.',
        'Go retrieval prototype: type-aware chunking, <strong>BM25 + vector</strong> fused with Reciprocal Rank Fusion, re-ranking, permission filtering and PII redaction.',
        'Golden-set eval lifted <strong>nDCG@5 from 0.08 to 0.90</strong>, with zero permission leaks.'],
      links: [{ icon: EXT, label: 'Read the deep dive', url: '#deep-dive' }] },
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
        'Built with <strong>Go</strong>, <strong>MCP</strong> servers and <strong>Next.js</strong>.'], links: [] },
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
    $('#det-links').innerHTML = p.links.map(function (l) {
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

  /* Deep dive bars grow in when seen */
  var viz = $('#dive-viz');
  if (viz && !reduceMotion) {
    var bars = $$('.bar i', viz);
    bars.forEach(function (b) { b.style.setProperty('--s', '0'); });
    var vizIO = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      vizIO.disconnect();
      bars.forEach(function (b, i) { setTimeout(function () { b.style.setProperty('--s', '1'); }, 250 + i * 350); });
    }, { threshold: 0.5 });
    vizIO.observe(viz);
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

  /* Hero graph: a query fans out to keyword (dashed) and vector (solid) matches, RRF fuses them into a ranked top five */
  var cv = $('#graph');
  if (!cv) return;
  var ctx = cv.getContext('2d');
  var W = 0, H = 0, ink = '#fff', bg = '#000', running = false, raf = 0, t0 = 0;
  var CYCLE = 7.2;
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  var nodes = [];
  for (var n = 0; n < 34; n++) nodes.push({ x: 0.3 + rnd() * 0.62, y: 0.1 + rnd() * 0.72, p: rnd() * 6.28, s: 0.4 + rnd() * 0.6 });
  var Q = { x: 0.15, y: 0.46 };
  var plan;

  function newPlan() {
    var idx = nodes.map(function (_, i) { return i; });
    idx.sort(function () { return rnd() - 0.5; });
    var kw = idx.slice(0, 6);
    var vec = idx.slice(3, 10).sort(function (a, b) { return dist(nodes[a]) - dist(nodes[b]); });
    var score = {};
    kw.forEach(function (i, r) { score[i] = (score[i] || 0) + 1 / (60 + r); });
    vec.forEach(function (i, r) { score[i] = (score[i] || 0) + 1 / (60 + r); });
    var top = Object.keys(score).sort(function (a, b) { return score[b] - score[a]; }).slice(0, 5).map(Number);
    plan = { kw: kw, vec: vec, top: top };
  }
  function dist(nd) { return Math.hypot(nd.x - Q.x, nd.y - Q.y); }
  function ease(x) { x = Math.min(1, Math.max(0, x)); return 1 - Math.pow(1 - x, 3); }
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
    if (!running) draw(4.4);
  }
  function pos(nd, time) {
    return { x: (nd.x + Math.sin(time * 0.35 * nd.s + nd.p) * 0.012) * W, y: (nd.y + Math.cos(time * 0.3 * nd.s + nd.p) * 0.012) * H };
  }
  function line(a, b, prog, alpha, dashed, lw) {
    if (prog <= 0 || alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineWidth = lw;
    ctx.setLineDash(dashed ? [3 * lw, 4 * lw] : []);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(a.x + (b.x - a.x) * prog, a.y + (b.y - a.y) * prog);
    ctx.stroke();
    ctx.restore();
  }
  function draw(t, clock) {
    clock = clock === undefined ? t : clock;
    var k = W / 340, lw = Math.max(0.6, 1 * k);
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = ink; ctx.fillStyle = ink;
    var fadeOut = 1 - ease((t - 6.2) / 0.9);
    var q = { x: Q.x * W, y: Q.y * H };
    var dim = 1 - 0.75 * ease((t - 3.2) / 0.6);
    var isTop = {};
    plan.top.forEach(function (i, r) { isTop[i] = r + 1; });

    plan.kw.forEach(function (i, r) {
      var pr = ease((t - 0.7 - r * 0.12) / 0.7);
      line(q, pos(nodes[i], clock), pr, 0.55 * fadeOut * (isTop[i] ? 1 : dim), true, lw);
    });
    plan.vec.forEach(function (i, r) {
      var pr = ease((t - 1.6 - r * 0.1) / 0.7);
      line(q, pos(nodes[i], clock), pr, 0.7 * fadeOut * (isTop[i] ? 1 : dim), false, lw);
    });

    nodes.forEach(function (nd, i) {
      var p = pos(nd, clock), hit = plan.kw.indexOf(i) > -1 || plan.vec.indexOf(i) > -1;
      ctx.globalAlpha = hit ? 0.35 + 0.5 * ease((t - 1) / 1.5) * fadeOut + 0.35 * (1 - fadeOut) : 0.28;
      ctx.beginPath(); ctx.arc(p.x, p.y, (hit ? 2.4 : 1.7) * Math.max(k, 0.6), 0, 6.283); ctx.fill();
    });
    ctx.globalAlpha = 1;

    var rk = ease((t - 3.4) / 0.6) * fadeOut;
    if (rk > 0) {
      ctx.font = '600 ' + Math.max(8, Math.round(10 * k)) + 'px "JetBrains Mono", monospace';
      ctx.textBaseline = 'middle';
      plan.top.forEach(function (i, r) {
        var p = pos(nodes[i], clock), a = ease((t - 3.4 - r * 0.15) / 0.5) * fadeOut;
        if (a <= 0) return;
        ctx.globalAlpha = a;
        ctx.lineWidth = lw;
        ctx.beginPath(); ctx.arc(p.x, p.y, (5 + 4 * a) * Math.max(k, 0.6), 0, 6.283); ctx.stroke();
        ctx.beginPath(); ctx.arc(p.x, p.y, 3 * Math.max(k, 0.6), 0, 6.283); ctx.fill();
        if (W > 200) ctx.fillText(String(r + 1), p.x + 12 * k, p.y - 9 * k);
      });
      ctx.globalAlpha = 1;
    }

    var pulse = (clock * 0.9) % 1;
    ctx.globalAlpha = (1 - pulse) * 0.5;
    ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(q.x, q.y, (8 + pulse * 22) * Math.max(k, 0.5), 0, 6.283); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(q.x, q.y, 6 * Math.max(k, 0.6), 0, 6.283); ctx.fill();
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(q.x, q.y, 2.2 * Math.max(k, 0.6), 0, 6.283); ctx.fill();
    if (W > 200) {
      ctx.fillStyle = ink; ctx.globalAlpha = 0.6;
      ctx.font = '600 ' + Math.round(9 * k) + 'px "JetBrains Mono", monospace';
      ctx.textBaseline = 'middle';
      ctx.fillText('query', q.x - 14 * k, q.y + 24 * k);
      ctx.globalAlpha = 1;
    }
  }
  var lastCycle = -1;
  function frame(now) {
    if (!running) return;
    var clock = (now - t0) / 1000, cyc = Math.floor(clock / CYCLE);
    if (cyc !== lastCycle) { lastCycle = cyc; newPlan(); }
    draw(clock % CYCLE, clock);
    raf = requestAnimationFrame(frame);
  }
  function start() { if (running || reduceMotion) return; running = true; t0 = performance.now(); lastCycle = -1; raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  newPlan();
  readColors();
  new ResizeObserver(resize).observe(cv);
  document.addEventListener('themechange', function () { readColors(); if (!running) draw(4.4); });
  var visible = true;
  new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible && !document.hidden) start(); else stop(); }).observe(cv);
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (visible) start(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!running) draw(4.4); });
})();
