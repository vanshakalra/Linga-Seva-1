/* Linga Seva working prototype: interactions (same pattern as the Devi Seva prototype) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mqD = window.matchMedia('(min-width:1024px)');
  var reduce = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var u = function () { return window.innerWidth / 1920; };

  /* ---------- 1. HERO ---------- */
  var hero = $('#s-hero');
  requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('is-in'); }); });
  var hbgs = $$('.hero__bg', hero), hi = 0;
  if (!reduce) {
    setInterval(function () {
      if (document.hidden) return;
      var prev = hbgs[hi];
      prev.classList.remove('is-on'); prev.classList.add('is-out');
      setTimeout(function () { prev.classList.remove('is-out'); }, 1800);
      hi = (hi + 1) % hbgs.length;
      hbgs[hi].classList.remove('is-out'); hbgs[hi].classList.add('is-on');
    }, 6500);
  }

  /* ---------- 2. QUOTE VIDEO (placeholder; set VIDEO_SRC to a real file/URL to use real playback) ---------- */
  var VIDEO_SRC = '';
  var video = $('#video'), vBtn = $('#videoBtn'), vEl = $('#videoEl'), vBar = $('.video__bar b', video);
  var vTimer = null, vFake = 0, FAKE_LEN = 20000, vLast = 0;
  function vSet(state) {
    video.dataset.state = state;
    vBtn.setAttribute('aria-label', state === 'playing' ? 'Pause video' : 'Play video');
  }
  function vTick(ts) {
    if (video.dataset.state !== 'playing') return;
    if (!vLast) vLast = ts;
    vFake += ts - vLast; vLast = ts;
    if (vFake >= FAKE_LEN) { vFake = 0; vBar.style.width = '0%'; vSet('idle'); return; }
    vBar.style.width = (vFake / FAKE_LEN * 100) + '%';
    vTimer = requestAnimationFrame(vTick);
  }
  vBtn.addEventListener('click', function () {
    if (VIDEO_SRC) {
      if (!vEl.src) { vEl.src = VIDEO_SRC; vEl.hidden = false; }
      if (vEl.paused) { vEl.play(); vSet('playing'); } else { vEl.pause(); vSet('idle'); }
      return;
    }
    if (video.dataset.state === 'playing') { vSet('idle'); cancelAnimationFrame(vTimer); }
    else { vSet('playing'); vLast = 0; vTimer = requestAnimationFrame(vTick); }
    video.classList.add('tap');
    setTimeout(function () { video.classList.remove('tap'); }, 1800);
  });
  if (VIDEO_SRC) {
    vEl.addEventListener('timeupdate', function () { vBar.style.width = (vEl.currentTime / (vEl.duration || 1) * 100) + '%'; });
    vEl.addEventListener('ended', function () { vSet('idle'); });
  }

  /* ---------- 3. SLIDER ---------- */
  var exp = $('#s-exp'), slides = $$('.exp__slide', exp), segs = $$('.exp__bar button', exp);
  var fills = segs.map(function (b) { return $('b', b); });
  var cur = 0, prog = 0, hover = false, lastTs = 0, SLIDE_MS = 6000, inView = false;
  function go(n) {
    cur = (n + slides.length) % slides.length; prog = 0;
    slides.forEach(function (s, i) { s.classList.toggle('is-active', i === cur); });
    paint();
  }
  function paint() {
    fills.forEach(function (f, i) { f.style.width = (i === cur ? prog * 100 : 0) + '%'; });
    segs.forEach(function (b, i) { b.setAttribute('aria-selected', i === cur ? 'true' : 'false'); });
  }
  function loop(ts) {
    var dt = ts - (lastTs || ts); lastTs = ts;
    if (inView && !hover && !document.hidden && !reduce) {
      prog += dt / SLIDE_MS;
      if (prog >= 1) go(cur + 1); else paint();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  new IntersectionObserver(function (e) { inView = e[0].isIntersecting; }, { threshold: .2 }).observe(exp);
  $('.exp__prev', exp).addEventListener('click', function () { go(cur - 1); });
  $('.exp__next', exp).addEventListener('click', function () { go(cur + 1); });
  segs.forEach(function (b, i) { b.addEventListener('click', function () { go(i); }); });
    exp.addEventListener('mousemove', function (e) {
    if (!mqD.matches) return;
    var r = exp.getBoundingClientRect();
    exp.dataset.side = (e.clientX - r.left) < r.width / 2 ? 'l' : 'r';
  });
  exp.addEventListener('mouseleave', function () { delete exp.dataset.side; });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (!inView || $('#sheet').classList.contains('is-open')) return;
    var t = e.target; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
    go(cur + (e.key === 'ArrowRight' ? 1 : -1));
  });
  var sx = null;
  exp.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; hover = true; }, { passive: true });
  exp.addEventListener('touchend', function (e) {
    hover = false;
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
  }, { passive: true });
  paint();

  /* ---------- 4. ALL YOU NEED TO KNOW ---------- */
  var ayn = $('#s-ayn'), aynCards = $$('.ayn-card', ayn);
  function aynSet(i) { aynCards.forEach(function (c, k) { c.classList.toggle('is-active', k === i); c.dataset.d = Math.abs(k - i); }); }
  aynCards.forEach(function (c, i) {
    c.addEventListener('mouseenter', function () { if (mqD.matches) aynSet(i); });
    c.addEventListener('focus', function () { aynSet(i); });
    c.addEventListener('click', function () { aynSet(i); });
  });
  var aynM = $('#aynM'), aynRows = $$('.ayn-m__row', aynM), aynPanel = $('.ayn-m__panel', aynM);
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function aynScroll() {
    if (mqD.matches) return;
    var r = ayn.getBoundingClientRect(), span = ayn.offsetHeight - aynM.offsetHeight;
    var p = clamp(-r.top / span, 0, 1);
    aynPanel.style.setProperty('--pp', ease(seg(p, .04, .3)));
    aynRows.forEach(function (row, k) {
      row.style.setProperty('--ro', ease(seg(p, .3 + k * .17, .44 + k * .17)));
    });
  }

  /* ---------- 5. DATE SHEET ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), lastFocus = null;
  var BY_MONTH = {
    12: [{ l: 'Dec 6 - Dec 15, 2026' }, { l: 'Dec 13 - Dec 23, 2026', tag: 'Filling fast' }, { l: 'Dec 21 - Dec 30, 2026' }, { l: 'Dec 28, 2026 - Jan 07, 2027' }, { l: 'Jan 16 - Feb 07, 2027', full: true }],
    1: [{ l: 'Jan 04 - Jan 13, 2027' }, { l: 'Jan 10 - Jan 20, 2027', tag: 'Filling fast' }, { l: 'Jan 16 - Feb 07, 2027', full: true }],
    2: [{ l: 'Feb 01 - Feb 10, 2027' }, { l: 'Feb 08 - Feb 18, 2027' }, { l: 'Feb 15 - Feb 25, 2027', tag: 'Filling fast' }],
    3: [{ l: 'Mar 01 - Mar 10, 2027' }, { l: 'Mar 08 - Mar 18, 2027' }, { l: 'Mar 20 - Mar 30, 2027' }],
    4: [{ l: 'Apr 05 - Apr 14, 2027' }, { l: 'Apr 12 - Apr 22, 2027' }]
  };
  var MONTHS_ORDER = [12, 1, 2, 3, 4];
  var nowM = new Date().getMonth() + 1;
  var DEFAULT_MONTH = MONTHS_ORDER.indexOf(nowM) > -1 ? nowM : 12;
  var month = DEFAULT_MONTH, picked = null, step = 1;
  var elBatches = $('#batches'), elMonths = $('#months'), cta1 = $('#cta1'), cta2 = $('#cta2');
  function renderBatches() {
    var list = BY_MONTH[month] || [];
    elBatches.innerHTML = '';
    if (!list.length) { elBatches.innerHTML = '<p class="batches__empty">No batches announced for this month yet.</p>'; }
    list.forEach(function (b) {
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'batch'; btn.textContent = b.l;
      btn.setAttribute('aria-pressed', picked === b.l ? 'true' : 'false');
      if (b.full) { btn.disabled = true; btn.innerHTML = b.l + '<span class="batch__tag">Fully booked</span>'; }
      else if (b.tag) btn.innerHTML = b.l + '<span class="batch__tag">' + b.tag + '</span>';
      btn.addEventListener('click', function () {
        picked = b.l; cta1.disabled = false; renderBatches();
      });
      elBatches.appendChild(btn);
    });
  }
  function syncMonths() {
    $$('button', elMonths).forEach(function (x) { x.setAttribute('aria-pressed', (+x.dataset.m === month) ? 'true' : 'false'); });
  }
  $$('button', elMonths).forEach(function (b) {
    b.addEventListener('click', function () {
      var m = +b.dataset.m;
      if (m === month) return;
      month = m; picked = null; cta1.disabled = true;
      syncMonths(); renderBatches();
    });
  });
  function setStep(n) {
    step = n;
    $('#step1').hidden = n !== 1; $('#step2').hidden = n !== 2;
    cta1.hidden = n !== 1; cta2.hidden = n !== 2;
    $('#shStep').textContent = 'Step ' + n + '/2';
    $('#shLine').classList.toggle('is-2', n === 2);
    if (n === 2) $('#sumDate').textContent = picked || '–';
  }
  function openSheet() {
    lastFocus = document.activeElement;
    sheet.hidden = false;
    void sheet.offsetWidth;
    sheet.classList.add('is-open');
    document.documentElement.style.overflow = 'hidden';
    month = DEFAULT_MONTH; picked = null; cta1.disabled = true;
    setStep(1); syncMonths(); renderBatches();
    setTimeout(function () { panel.focus(); }, 50);
  }
  function closeSheet() {
    sheet.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    setTimeout(function () { sheet.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }, 380);
  }
  $('#openSheet').addEventListener('click', openSheet);
  $$('[data-open-sheet]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); openSheet(); }); });
  $$('[data-close]', sheet).forEach(function (b) { b.addEventListener('click', closeSheet); });
  $('#shBack').addEventListener('click', function () { if (step === 2) setStep(1); else closeSheet(); });
  cta1.addEventListener('click', function () { if (picked) setStep(2); });
  $$('[data-prototype-link]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); }); });
  var toastT;
  cta2.addEventListener('click', function () {
    var t = $('#toast'); t.textContent = 'Registration form opens here (prototype)';
    t.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, 2400);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheet.classList.contains('is-open')) closeSheet();
  });

  /* ---------- 6. APPLICATION PROCESS ---------- */
  var appCards = $$('.app-card');
  function appSet(i) { appCards.forEach(function (c, k) { c.classList.toggle('is-open', k === i); c.setAttribute('aria-expanded', k === i ? 'true' : 'false'); }); }
  appCards.forEach(function (c, i) {
    c.addEventListener('mouseenter', function () { if (mqD.matches) appSet(i); });
    c.addEventListener('focus', function () { appSet(i); });
    c.addEventListener('click', function () { appSet(i); });
  });
  appSet(0);

  /* ---------- 7. SEVAKAS ---------- */
  var svk = $('#s-svk'), svkTrack = $('#svkTrack'), svkHead = $('.svk__head', svk), svkCards = $$('.svk-card', svk);
  var svkDots = $$('#svkDots i'), svkI = 0;
  var svkCont = $('.svk__content', svk);
  function svkLayout() {
    var vh = window.innerHeight;
    if (mqD.matches) {
      svk.style.height = (Math.max(vh, 801 * u()) + 1272 * u() + 0.15 * vh) + 'px';
      svk.querySelector('.svk__pin').style.height = ''; svkCont.style.transform = '';
    } else {
      svk.style.height = (vh + 1.5 * vh) + 'px';
      svk.querySelector('.svk__pin').style.height = vh + 'px';
      var need = svkHead.offsetHeight + 40 + 614 + 48 + 28;
      var k = Math.min(1, vh / need);
      svkCont.style.transform = k < 1 ? 'scale(' + k + ')' : '';
      svkTrack.style.transform = ''; svkHead.style.opacity = ''; svkHead.style.transform = '';
    }
  }
  function svkScroll() {
    var r = svk.getBoundingClientRect(), vh = window.innerHeight;
    if (!mqD.matches) {
      var f = clamp(-r.top / (1.5 * vh), 0, 1) * (svkCards.length - 1);
      svkCards.forEach(function (c, i) {
        var d = i - f, ad = Math.min(1, Math.abs(d));
        c.style.transform = 'translate3d(' + (d * 312) + 'px,0,0)';
        c.style.opacity = 1 - .75 * ad;
      });
      var n = Math.round(f);
      if (n !== svkI) svkSet(n);
      return;
    }
    var pre = clamp(1 - r.top / vh, 0, 1);               // entrance while arriving
    var t = Math.max(0, -r.top), dist = 1272 * u();
    var h = clamp(t / dist, 0, 1);
    var e = clamp((pre - .15) / .85, 0, 1);
    svkHead.style.opacity = e; svkHead.style.transform = 'translateY(' + ((1 - e) * 30 * u()) + 'px)';
    svkCards.forEach(function (c, i) {
      var ce = clamp(e * 1.6 - i * .18, 0, 1);
      c.style.opacity = ce;
      c.style.transform = 'translateX(' + ((1 - ce) * 120 * u()) + 'px)';
    });
    svkTrack.style.transform = 'translate3d(' + (-h * dist) + 'px,0,0)';
  }
  function svkSet(i) {
    svkI = (i + svkCards.length) % svkCards.length;
    svkCards.forEach(function (c, k) { c.classList.toggle('is-active', k === svkI); });
    svkDots.forEach(function (d, k) { d.classList.toggle('on', k === svkI); });
  }
  /* ---------- scroll / resize ---------- */
  var ticking = false;
  function onScroll() { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; aynScroll(); svkScroll(); }); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { svkLayout(); onScroll(); });
  svkLayout(); onScroll();
})();

/* ---------- sections 8-15 ---------- */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mqD = window.matchMedia('(min-width:1024px)');

  function btnState(btn, off, back) {
    btn.classList.toggle('is-off', off);
    btn.disabled = false;
    var img = $('img', btn);
    if (!back) return;
    /* left arrow: grey chevron when off, red (mirrored right chevron) when active */
    if (off) { img.src = 'img/n/chev_l.svg'; img.style.transform = ''; }
    else { img.src = 'img/n/chev_r.svg'; img.style.transform = 'scaleX(-1)'; }
  }

  /* ----- 8. stories: circular slot carousel ----- */
  var stCards = $$('#stStage .st-c'), N = stCards.length, START = 4, cur = START;
  var stFill = $('#stFill'), stPrev = $('#stPrev'), stNext = $('#stNext');
  function stLayout() {
    var off = ((cur - START) % N + N) % N;
    stCards.forEach(function (c, i) {
      var d = i - cur;
      if (d > N / 2) d -= N; if (d < -N / 2) d += N;
      var lim = mqD.matches ? 3 : 2;
      c.dataset.d = Math.abs(d) > lim ? 'far' : d;
      if (Math.abs(d) > lim) c.dataset.d = d < 0 ? '-' + (lim) : String(lim);
      c.style.zIndex = Math.abs(d) <= 1 ? 2 : 1;
      c.style.visibility = Math.abs(d) <= (mqD.matches ? 2 : 1) ? '' : (Math.abs(d) <= lim ? '' : 'hidden');
    });
    var track = stFill.parentNode.clientWidth, w = stFill.offsetWidth;
    stFill.style.left = (off / (N - 1)) * (track - w) + 'px';
    btnState(stPrev, off === 0, true);
  }
  function stGo(n) { cur = (cur + n + N) % N; stLayout(); }
  stPrev.addEventListener('click', function () { stGo(-1); });
  stNext.addEventListener('click', function () { stGo(1); });
  stCards.forEach(function (c, i) {
    c.addEventListener('click', function (e) {
      var d = +c.dataset.d;
      if (e.target.closest('.st-c__play')) { openLb(c, true); return; }
      if (d !== 0 && !isNaN(d)) { stGo(d > 0 ? 1 : -1); }
    });
  });
  var sx = null;
  $('#stStage').addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  $('#stStage').addEventListener('touchend', function (e) {
    if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 40) stGo(dx < 0 ? 1 : -1);
  });
  window.addEventListener('resize', stLayout);
  stLayout();
  requestAnimationFrame(function () { requestAnimationFrame(function () { $('#stStage').classList.add('is-ready'); }); });

  /* ----- lightbox (placeholder for video / photo) ----- */
  var lb = document.createElement('div');
  lb.className = 'lb'; lb.hidden = true;
  lb.innerHTML = '<div class="lb__bg"></div><figure class="lb__f"><img alt=""><figcaption>Video placeholder: add the real video source here</figcaption></figure><button class="lb__x" type="button" aria-label="Close">×</button>';
  document.body.appendChild(lb);
  function openLb(el, vid) {
    var src = $('img', el).getAttribute('src');
    $('img', lb).src = src;
    lb.classList.toggle('is-photo', !vid);
    lb.hidden = false;
    requestAnimationFrame(function () { lb.classList.add('is-on'); });
  }
  function closeLb() { lb.classList.remove('is-on'); setTimeout(function () { lb.hidden = true; }, 250); }
  lb.addEventListener('click', closeLb);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) closeLb(); });
  $$('.yr-t').forEach(function (t) {
    t.addEventListener('click', function () {
      var p = $('.yr-t__play', t);
      openLb(t, !!p && getComputedStyle(p).display !== 'none');
    });
  });

  /* ----- 10. life tabs (desktop) + accordion (mobile) ----- */
  var tabs = $$('.lf-tab'), panels = $$('.lf-p');
  function lfSet(i) {
    tabs.forEach(function (t, k) { t.classList.toggle('is-on', k === i); t.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
    panels.forEach(function (p, k) {
      var on = k === i; p.hidden = !on;
      p.classList.remove('is-on'); if (on) { void p.offsetWidth; p.classList.add('is-on'); var v = $('.lf-p__view', p); v.style.scrollBehavior = 'auto'; v.scrollLeft = 0; v.style.scrollBehavior = ''; lfNav(p); }
    });
  }
  tabs.forEach(function (t, k) { t.addEventListener('click', function () { lfSet(k); }); });
  function lfNav(p) {
    var v = $('.lf-p__view', p), fill = $('.car-nav__track i', p), prev = $('[data-dir="-1"]', p), next = $('[data-dir="1"]', p);
    var max = v.scrollWidth - v.clientWidth, x = v.scrollLeft;
    var track = fill.parentNode.clientWidth, w = fill.offsetWidth;
    fill.style.left = (max > 0 ? x / max : 0) * (track - w) + 'px';
    btnState(prev, x < 4, true);
    btnState(next, x > max - 4, false);
    next.classList.toggle('is-off', x > max - 4);
  }
  panels.forEach(function (p) {
    var v = $('.lf-p__view', p);
    v.addEventListener('scroll', function () { lfNav(p); }, { passive: true });
    $$('.car-nav__btn', p).forEach(function (b) {
      b.addEventListener('click', function () { v.scrollBy({ left: +b.dataset.dir * 324, behavior: 'smooth' }); });
    });
  });
  lfNav(panels[0]);
  window.addEventListener('resize', function () { panels.forEach(function (p) { if (!p.hidden) lfNav(p); }); });
  var acc = $$('.lf-a');
  acc.forEach(function (a) {
    $('.lf-a__hd', a).addEventListener('click', function () {
      var on = !a.classList.contains('is-on');
      acc.forEach(function (x) { x.classList.remove('is-on'); $('.lf-a__hd', x).setAttribute('aria-expanded', 'false'); });
      if (on) { a.classList.add('is-on'); $('.lf-a__hd', a).setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ----- 12. FAQ accordion + search ----- */
  var cats = $$('.fq-c');
  cats.forEach(function (c) {
    $('.fq-c__hd', c).addEventListener('click', function () {
      var on = !c.classList.contains('is-open');
      cats.forEach(function (x) { x.classList.remove('is-open'); $('.fq-c__hd', x).setAttribute('aria-expanded', 'false'); });
      if (on) { c.classList.add('is-open'); $('.fq-c__hd', c).setAttribute('aria-expanded', 'true'); }
    });
    $$('.fq-q', c).forEach(function (q) {
      $('.fq-q__hd', q).addEventListener('click', function () {
        var on = !q.classList.contains('is-open');
        q.classList.toggle('is-open', on); $('.fq-q__hd', q).setAttribute('aria-expanded', on ? 'true' : 'false');
      });
    });
  });
  var fqIn = $('#fqSearch'), fqNone = $('#fqNone');
  function fqPh() { fqIn.placeholder = mqD.matches ? 'Search' : 'Search Question'; }
  fqPh(); window.addEventListener('resize', fqPh);
  fqIn.addEventListener('input', function () {
    var v = fqIn.value.trim().toLowerCase(), any = false, first = null;
    cats.forEach(function (c) {
      var title = $('.fq-c__t', c).textContent.toLowerCase(), hit = 0;
      $$('.fq-q', c).forEach(function (q) {
        var m = !v || q.textContent.toLowerCase().indexOf(v) > -1 || title.indexOf(v) > -1;
        q.classList.toggle('is-hid', !m); if (m) hit++;
      });
      c.classList.toggle('is-hid', !hit);
      if (hit) { any = true; if (v && !first) first = c; }
    });
    fqNone.hidden = any;
    if (v && first) { cats.forEach(function (x) { x.classList.remove('is-open'); }); first.classList.add('is-open'); }
  });

  /* ----- 13. path carousel ----- */
  var ptV = $('#ptView'), ptFill = $('#ptFill'), ptPrev = $('#ptPrev'), ptNext = $('#ptNext');
  function ptStep() { var c = $('.pt-c', ptV); return c.offsetWidth + parseFloat(getComputedStyle($('#ptTrack')).columnGap || 12); }
  function ptUpd() {
    var max = ptV.scrollWidth - ptV.clientWidth, x = ptV.scrollLeft;
    var track = ptFill.parentNode.clientWidth, w = ptFill.offsetWidth;
    ptFill.style.left = (max > 0 ? x / max : 0) * (track - w) + 'px';
    ptPrev.classList.toggle('is-off', x < 4); ptNext.classList.toggle('is-off', x > max - 4);
  }
  ptV.addEventListener('scroll', ptUpd, { passive: true });
  ptPrev.addEventListener('click', function () { ptV.scrollBy({ left: -ptStep(), behavior: 'smooth' }); });
  ptNext.addEventListener('click', function () { ptV.scrollBy({ left: ptStep(), behavior: 'smooth' }); });
  window.addEventListener('resize', ptUpd); ptUpd();
  setTimeout(function () { lfNav(panels[0]); ptUpd(); stLayout(); }, 400);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { lfNav(panels[0]); ptUpd(); stLayout(); });
})();
