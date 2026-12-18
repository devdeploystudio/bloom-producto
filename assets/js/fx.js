/* =====================================================================
   BLOOM · movimiento: entrada, parallax, cursor-gota con estela,
   secciones fijas (beneficios y aplicación) y selector de tonos.
   Vanilla JS, cada bloque falla en silencio.
   ===================================================================== */
(function () {
  'use strict';
  var D = document, root = D.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || D).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };

  /* ---------- entrada: la gota cae y el sitio se abre como una flor ---------- */
  function initLoader() {
    var loader = $('#loader');
    if (!loader || reduce) { root.classList.add('is-ready'); if (loader) loader.remove(); return; }
    var minDelay = new Promise(function (res) { setTimeout(res, 1050); });
    var loaded = new Promise(function (res) {
      if (D.readyState === 'complete') res(); else window.addEventListener('load', res, { once: true });
    });
    Promise.all([minDelay, loaded]).then(function () {
      loader.classList.add('is-open');
      setTimeout(function () { root.classList.add('is-ready'); }, 420);
      setTimeout(function () { loader.remove(); }, 1800);
    });
    /* por si el navegador no anima la propiedad @property: nunca queda trabado */
    setTimeout(function () { root.classList.add('is-ready'); if (loader.parentNode) loader.remove(); }, 4500);
  }

  /* ---------- barra ---------- */
  var nav = $('#nav');
  function navState() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 30); }

  /* ---------- parallax con el mouse en el hero ---------- */
  function initParallax() {
    var hero = $('.hero'); if (!hero || !fine || reduce) return;
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - .5) * 2;
      ty = ((e.clientY - r.top) / r.height - .5) * 2;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    hero.addEventListener('mouseleave', function () { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
    function loop() {
      cx += (tx - cx) * .08; cy += (ty - cy) * .08;
      hero.style.setProperty('--mx', cx.toFixed(3)); hero.style.setProperty('--my', cy.toFixed(3));
      raf = (Math.abs(tx - cx) > .002 || Math.abs(ty - cy) > .002) ? requestAnimationFrame(loop) : 0;
    }
  }

  /* ---------- cursor: gota de lip oil + estela de brillo + besito al clic ---------- */
  var KISS_OK = true;
  function kiss(x, y) {
    if (reduce) return;
    var k = D.createElement('div'); k.className = 'kiss';
    k.style.left = x + 'px'; k.style.top = y + 'px'; k.style.setProperty('--kr', rnd(-24, 24).toFixed(0) + 'deg');
    k.innerHTML = '<svg viewBox="0 0 100 62" width="100%" height="100%"><use href="#lips"/></svg>';
    D.body.appendChild(k); setTimeout(function () { k.remove(); }, 1550);
    for (var i = 0; i < 6; i++) {
      var s = D.createElement('div'); s.className = 'kspark';
      var a = rnd(0, Math.PI * 2), d = rnd(26, 64);
      s.style.left = x + 'px'; s.style.top = y + 'px';
      s.style.setProperty('--dx', (Math.cos(a) * d).toFixed(0) + 'px'); s.style.setProperty('--dy', (Math.sin(a) * d - 14).toFixed(0) + 'px');
      s.innerHTML = '<svg viewBox="0 0 24 24" width="100%" height="100%"><use href="#spark"/></svg>';
      D.body.appendChild(s); (function (el) { setTimeout(function () { el.remove(); }, 950); })(s);
    }
  }

  function initCursor() {
    if (!fine || reduce) return;
    var cur = $('#cur'), cv = $('#trail'); if (!cur || !cv) return;
    var ctx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2), W = 0, H = 0;
    function size() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); window.addEventListener('resize', size);
    var label = $('.cur__label', cur);
    var LABELS = [['.btn, .nav__cta', 'Dale'], ['.tone', 'Elegir'], ['.hero__objs .o', '¡Ey!'], ['.social a', 'Seguir'], ['.apply__photo', 'Brillo']];
    var mx = -100, my = -100, px = -100, py = -100, seen = false, pts = [], rafOn = false, lastX = -100, lastY = -100, vx = 0;
    var hoverSel = 'a, button, .btn, .tone, input, .social a';
    root.classList.add('has-drop');
    D.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!seen) { seen = true; px = mx; py = my; root.classList.add('cur-on'); }
      var t = e.target, hov = t.closest && t.closest(hoverSel);
      cur.classList.toggle('is-hover', !!hov);
      var txt = '';
      for (var i = 0; i < LABELS.length; i++) { if (t.closest && t.closest(LABELS[i][0])) { txt = LABELS[i][1]; break; } }
      label.textContent = txt; cur.classList.toggle('has-label', !!txt);
      var dx = mx - lastX, dy = my - lastY, dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 5) { pts.push({ x: mx, y: my, l: 1, r: clamp(dist * .5 + 5, 5, 14) }); lastX = mx; lastY = my; if (pts.length > 70) pts.shift(); }
      start();
    }, { passive: true });
    D.addEventListener('mouseleave', function () { root.classList.remove('cur-on'); seen = false; });
    D.addEventListener('mousedown', function (e) {
      cur.classList.add('is-down');
      var t = e.target;
      if (KISS_OK && !(t.closest && t.closest('input'))) kiss(e.clientX, e.clientY);
    });
    D.addEventListener('mouseup', function () { cur.classList.remove('is-down'); });
    function start() { if (!rafOn) { rafOn = true; requestAnimationFrame(frame); } }
    function frame() {
      px += (mx - px) * .3; py += (my - py) * .3; vx += ((mx - px) - vx) * .3;
      cur.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0)';
      var d = $('.cur__drop', cur); if (d) d.style.rotate = clamp(vx * .6, -28, 28).toFixed(1) + 'deg';
      ctx.clearRect(0, 0, W, H);
      for (var i = pts.length - 1; i >= 0; i--) {
        var p = pts[i]; p.l -= .03;
        if (p.l <= 0) { pts.splice(i, 1); continue; }
        var r = p.r * (.5 + p.l * .7);
        var g = ctx.createRadialGradient(p.x - r * .3, p.y - r * .3, 0, p.x, p.y, r);
        g.addColorStop(0, 'rgba(255,255,255,' + (p.l * .85).toFixed(2) + ')');
        g.addColorStop(.45, 'rgba(238,150,145,' + (p.l * .45).toFixed(2) + ')');
        g.addColorStop(1, 'rgba(217,139,134,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.2832); ctx.fill();
      }
      if (pts.length || Math.abs(mx - px) > .3 || Math.abs(my - py) > .3) requestAnimationFrame(frame); else rafOn = false;
    }
  }

  /* ---------- beneficios (fijo): uno por vez con el scroll ---------- */
  var feat = $('#beneficios'), featLis = $$('#featList li'), scenes = $$('.feat .scene'), featNum = $('#featNum'), featIdx = -1;
  function featUpdate() {
    if (!feat) return;
    var r = feat.getBoundingClientRect(), H = innerHeight;
    if (r.bottom < -100 || r.top > H + 100) return;
    var p = reduce ? 0 : clamp(-r.top / Math.max(1, r.height - H), 0, .999);
    var i = Math.min(3, Math.floor(p * 4));
    if (i === featIdx) return;
    featIdx = i;
    featLis.forEach(function (li, k) { li.classList.toggle('is-on', k === i); });
    scenes.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
    if (featNum) featNum.textContent = '0' + (i + 1);
  }

  /* ---------- aplicación (fijo): el brillo se prende con el scroll ---------- */
  var apply = $('#aplicacion'), glossEl = $('#gloss'), photo = $('.apply__photo'), gNum = $('#glossNum'), appList = $$('#applyList li');
  function applyUpdate() {
    if (!apply || !photo) return;
    var r = apply.getBoundingClientRect(), H = innerHeight;
    if (r.bottom < -100 || r.top > H + 100) return;
    var p = reduce ? 1 : clamp(-r.top / Math.max(1, r.height - H), 0, 1);
    var g = clamp((p - .1) / .62, 0, 1), s = clamp((p - .08) / .5, 0, 1);
    photo.style.setProperty('--g', g.toFixed(3)); photo.style.setProperty('--s', s.toFixed(3));
    if (gNum) gNum.textContent = Math.round(g * 100) + '%';
    apply.classList.toggle('k1', g > .35); apply.classList.toggle('k2', g > .6); apply.classList.toggle('k3', g > .85);
    appList.forEach(function (li, k) { li.classList.toggle('is-on', p > .3 + k * .16); });
  }

  /* ---------- tonos ---------- */
  var TONES = {
    frutos: { soft: '#f5cdc9', halo: '#e8908f', ink: '#a8403f', tone: 'rgba(168,64,63,.55)', filter: 'hue-rotate(-12deg) saturate(1.7) brightness(.92)', obj: 'frutilla', desc: 'Frutos Rojos: un rojo profundo y jugoso, para labios con carácter.' },
    durazno: { soft: '#fbe0c6', halo: '#f2b98a', ink: '#b8742a', tone: 'rgba(217,162,78,.6)', filter: 'hue-rotate(26deg) saturate(1.3) brightness(1.06)', obj: 'durazno', desc: 'Durazno: un naranja dulce y luminoso, con calidez de verano.' },
    coral: { soft: '#fbe3dd', halo: '#f7c9c0', ink: '#c06864', tone: 'rgba(192,104,100,.6)', filter: 'none', obj: 'coral', desc: 'Coral: rosa cálido con un toque de durazno, el que va con todo.' }
  };
  function initTones() {
    var sec = $('#tonos'); if (!sec) return;
    var btns = $$('.tone', sec), bottle = $('#toneBottle'), obj = $('#toneObj'), desc = $('#toneDesc'), splash = $('#splash'), cur = 'coral', busy = false;
    function apply(key) {
      var t = TONES[key];
      sec.style.setProperty('--tone-soft', t.soft); sec.style.setProperty('--tone-halo', t.halo);
      sec.style.setProperty('--tone-ink', t.ink); sec.style.setProperty('--tone', t.tone);
      sec.style.setProperty('--bf', t.filter);
      btns.forEach(function (b) { var on = b.getAttribute('data-tone') === key; b.classList.toggle('is-on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
      desc.textContent = t.desc;
      obj.classList.add('swap');
      setTimeout(function () { obj.src = 'assets/img/fx/' + t.obj + '.webp'; obj.classList.remove('swap'); }, 220);
      bottle.classList.remove('pop'); void bottle.offsetWidth; bottle.classList.add('pop');
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function (e) {
        var key = b.getAttribute('data-tone'); if (key === cur || busy) return;
        cur = key;
        if (reduce || !splash) { apply(key); return; }
        busy = true;
        var r = sec.getBoundingClientRect(), br = b.getBoundingClientRect();
        splash.style.setProperty('--sx', (br.left + br.width / 2 - r.left) + 'px'); splash.style.setProperty('--sy', (br.top + br.height / 2 - r.top) + 'px');
        splash.style.setProperty('--splash', TONES[key].soft);
        splash.classList.remove('go'); void splash.offsetWidth; splash.classList.add('go');
        apply(key);
        setTimeout(function () { splash.classList.remove('go'); busy = false; }, 1020);
        kiss(br.left + br.width / 2, br.top + br.height * .2);
      });
    });
  }

  /* ---------- footer gigante ---------- */
  function initGiant() {
    var g = $('#footGiant'); if (!g) return;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { g.classList.toggle('is-lit', en[0].isIntersecting); }, { threshold: .4 }).observe(g);
    else g.classList.add('is-lit');
  }

  /* ---------- scroll ---------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; navState(); featUpdate(); applyUpdate(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  function boot() { initLoader(); initParallax(); initCursor(); initTones(); initGiant(); navState(); featUpdate(); applyUpdate(); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();

  window.BloomFX = { kiss: kiss };
})();
