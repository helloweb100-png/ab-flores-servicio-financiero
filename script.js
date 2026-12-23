/* A&B Flores Servicios Financieros · script.js
   Única constante de WhatsApp (sin 52, solo 10 dígitos). Vacía = botones y formulario se ocultan. */
const WHATSAPP = "3251418928";

(function () {
  'use strict';
  const root = document.documentElement, body = document.body;
  root.classList.add('ok'); // el JS arrancó: cancela los respaldos CSS de 3.2 s
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v));
  const motion = root.classList.contains('motion');
  const fine = matchMedia('(pointer:fine)').matches;
  const vis = { hero: true, imss: false };
  const waUrl = (msg) => `https://wa.me/52${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  const readyCbs = []; let isReady = false;
  const onReady = (fn) => (isReady ? fn() : readyCbs.push(fn));

  /* ---------- WhatsApp ---------- */
  if (!WHATSAPP) {
    root.classList.add('wa-off');
    $$('[data-wa]').forEach((a) => { a.hidden = true; });
    const fb = $('#fBtn'); if (fb) fb.hidden = true;
  } else {
    $$('[data-wa]').forEach((a) => {
      if (a.id === 'vCta') return;
      a.href = waUrl(a.dataset.msg || 'Hola, quiero más información.');
      a.target = '_blank'; a.rel = 'noopener';
    });
  }

  /* ---------- Cargador ---------- */
  const loader = $('#loader'), ldNum = $('#ldNum');
  const t0 = performance.now(); let closed = false;
  (function tickLd(now) {
    const p = clamp((now - t0) / 1100);
    ldNum.textContent = Math.round(p * 100);
    if (p < 1) requestAnimationFrame(tickLd); else loader.classList.add('full');
  })(t0);
  function setReady() {
    if (isReady) return; isReady = true; body.classList.add('ready');
    readyCbs.splice(0).forEach((f) => f());
  }
  function closeLoader() {
    if (closed) return; closed = true;
    ldNum.textContent = '100'; loader.classList.add('full');
    setTimeout(() => {
      loader.classList.add('closing');
      setTimeout(setReady, 350);
      setTimeout(() => { loader.style.display = 'none'; body.classList.remove('loading'); }, 850);
    }, 150);
  }
  window.addEventListener('load', () => setTimeout(closeLoader, Math.max(0, 1200 - (performance.now() - t0))));
  setTimeout(closeLoader, 1400);
  setTimeout(() => { setReady(); body.classList.remove('loading'); }, 3000);

  /* ---------- Reveals con respaldo por geometría ---------- */
  $$('.step').forEach((s) => s.classList.add('rv'));
  const revealEls = $$('.rv,.bi');
  const revIO = 'IntersectionObserver' in window ? new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); revIO.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null;
  revealEls.forEach((el) => revIO && revIO.observe(el));
  function geo() {
    const vh = innerHeight;
    revealEls.forEach((el) => {
      if (el.classList.contains('is-in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 1.02) { el.classList.add('is-in'); revIO && revIO.unobserve(el); }
    });
  }
  if (!revIO) revealEls.forEach((el) => el.classList.add('is-in'));

  /* ---------- Contadores ---------- */
  function countUp(el) {
    const end = +el.dataset.count, pre = el.dataset.pre || '';
    if (!motion) { el.textContent = pre + end; return; }
    const t = performance.now(), d = 1400;
    (function s(now) {
      const p = clamp((now - t) / d), e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(end * e);
      if (p < 1) requestAnimationFrame(s);
    })(t);
  }
  const cntIO = 'IntersectionObserver' in window ? new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { cntIO.unobserve(e.target); onReady(() => countUp(e.target)); } });
  }, { threshold: 0.4 }) : null;
  $$('[data-count]').forEach((el) => { if (motion) el.textContent = (el.dataset.pre || '') + '0'; cntIO && cntIO.observe(el); });

  /* ---------- Menú móvil ---------- */
  const burger = $('#burger'), mmenu = $('#mmenu');
  function menu(open) {
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open); mmenu.setAttribute('aria-hidden', !open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  burger.addEventListener('click', () => menu(!body.classList.contains('menu-open')));
  $$('a', mmenu).forEach((a) => a.addEventListener('click', () => menu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && body.classList.contains('menu-open')) menu(false); });

  /* ---------- Hero: rotor, texto, tarjeta A ---------- */
  const rotor = $('#rotor');
  if (rotor && motion) {
    let idx = 0; const n = rotor.children.length;
    setInterval(() => {
      if (document.hidden || !vis.hero) return;
      idx++; rotor.style.transform = `translateY(${-idx * 100 / n}%)`;
      if (idx === n - 1) {
        setTimeout(() => { rotor.style.transition = 'none'; idx = 0; rotor.style.transform = 'translateY(0)'; void rotor.offsetWidth; rotor.style.transition = ''; }, 760);
      }
    }, 2400);
  }
  const caNum = $('#caNum');
  function heroNum(now) {
    if (!caNum) return;
    const t = (now % 6000) / 6000;
    const v = t < 0.6 ? 1 - Math.pow(1 - t / 0.6, 3) : t < 0.85 ? 1 : 0;
    caNum.textContent = '$' + Math.round(v * 36600).toLocaleString('es-MX');
  }
  if (!motion && caNum) caNum.textContent = '$36,600*';

  /* ---------- Hero: canvas «flujo de capital» ---------- */
  const cv = $('#flow'), ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, parts = [];
  const curves = [
    [[.02, .98], [.22, 1.08], [.7, 1.0], [.95, .22]],
    [[0, .82], [.2, .98], [.55, .86], [.86, .1]],
    [[.12, 1.02], [.38, .8], [.62, .72], [1.0, .34]]
  ];
  const bez = (c, t) => {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t;
    return [(a * c[0][0] + b * c[1][0] + d * c[2][0] + e * c[3][0]) * W, (a * c[0][1] + b * c[1][1] + d * c[2][1] + e * c[3][1]) * H];
  };
  function seed() {
    const n = innerWidth < 700 ? 32 : 60; parts = [];
    for (let i = 0; i < n; i++) parts.push({ c: i % 3, t: Math.random(), sp: 0.0016 + Math.random() * 0.0024, off: (Math.random() - 0.5) * 46, coin: Math.random() < 0.14, g: Math.random() < 0.4, r: 1.4 + Math.random() * 1.8 });
  }
  function sizeCanvas() {
    dpr = Math.min(2, devicePixelRatio || 1);
    const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const ptr = { x: -999, y: -999 };
  function drawFlow(dt) {
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.t += p.sp * dt / 16.7; if (p.t > 1) { p.t = 0; p.off = (Math.random() - 0.5) * 46; }
      for (let k = 6; k >= 0; k--) {
        const tt = p.t - k * 0.012; if (tt < 0) continue;
        let [x, y] = bez(curves[p.c], tt); x += p.off * 0.5; y += p.off * 0.3;
        const dx = x - ptr.x, dy = y - ptr.y, d = Math.hypot(dx, dy);
        if (d < 130) { const f = (1 - d / 130) * 38; x += dx / d * f; y += dy / d * f; }
        const a = (1 - k / 7) * Math.sin(Math.PI * p.t) * 0.9;
        ctx.beginPath();
        if (p.coin && k === 0) { ctx.fillStyle = `rgba(242,182,50,${a})`; ctx.arc(x, y, 3.6, 0, 6.283); ctx.fill(); ctx.fillStyle = `rgba(255,240,180,${a})`; ctx.beginPath(); ctx.arc(x - 1, y - 1, 1.3, 0, 6.283); ctx.fill(); }
        else { ctx.fillStyle = p.g ? `rgba(95,168,58,${a * 0.8})` : `rgba(31,75,191,${a * 0.8})`; ctx.arc(x, y, p.r * (1 - k * 0.1), 0, 6.283); ctx.fill(); }
      }
    }
  }
  sizeCanvas(); seed();
  const hero = $('#inicio');
  hero.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; });
  hero.addEventListener('pointerleave', () => { ptr.x = ptr.y = -999; });
  if (!motion) { drawFlow(0); }

  /* ---------- Escenario 3D: tilt ---------- */
  const stage = $('#stage'); const tl = { rx: 0, ry: 0, tx: 0, ty: 0 };
  if (fine && motion) {
    hero.addEventListener('pointermove', (e) => {
      if (innerWidth < 900) return;
      const r = stage.getBoundingClientRect();
      tl.ty = clamp(((e.clientX - r.left) / r.width - 0.5) * 18, -9, 9);
      tl.tx = clamp(-((e.clientY - r.top) / r.height - 0.5) * 18, -9, 9);
      stage.classList.add('tilting');
    });
    hero.addEventListener('pointerleave', () => { tl.tx = tl.ty = 0; setTimeout(() => { if (!tl.tx && !tl.ty) stage.classList.remove('tilting'); }, 900); });
  }

  /* ---------- Halo y botones magnéticos ---------- */
  const halo = $('#halo');
  if (fine && motion) {
    addEventListener('pointermove', (e) => { halo.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`; }, { passive: true });
    $$('.mag').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${clamp((e.clientX - r.left - r.width / 2) / r.width * 16, -8, 8)}px,${clamp((e.clientY - r.top - r.height / 2) / r.height * 12, -6, 6)}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- Marquesina ---------- */
  const mqRows = $$('.mq-row').map((row) => {
    const tr = $('.mq-track', row), s = document.createElement('div'); s.className = 'mq-shift';
    tr.before(s); s.append(tr); return { s, dir: +row.dataset.dir };
  });

  /* ---------- Partículas de monedas ($) ---------- */
  ['coinsRise', 'coinsRise2'].forEach((id) => {
    const box = document.getElementById(id); if (!box || !motion) return;
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('span'); s.textContent = '$';
      s.style.cssText = `left:${Math.random() * 100}%;font-size:${0.9 + Math.random() * 1.4}rem;animation-duration:${14 + Math.random() * 14}s;animation-delay:${-Math.random() * 20}s`;
      box.appendChild(s);
    }
  });

  /* ---------- RETIRO: candado que se desbloquea ---------- */
  const ret = $('#retiro'), lockEl = $('#lock'), lockNum = $('#lockNum'), ringOut = $('#ringOut'), unlockBox = $('#unlockBox');
  const segs = [0, 1, 2].map((i) => $('#seg' + i)), reqLi = $$('#reqs li');
  const thr = [0.18, 0.42, 0.66]; let unlocked = false, spinTimer = null;
  const LOCKED_TXT = '$ · · , · · ·';
  function slot() {
    const final = '36,600', t = performance.now(); clearInterval(spinTimer);
    spinTimer = setInterval(() => {
      const el = performance.now() - t; let out = '$';
      for (let k = 0; k < final.length; k++) {
        const ch = final[k]; if (ch === ',') { out += ','; continue; }
        out += el > 500 + k * 170 ? ch : Math.floor(Math.random() * 10);
      }
      if (el >= 1400) { clearInterval(spinTimer); out = '$36,600*'; }
      lockNum.textContent = out;
    }, 60);
  }
  function burst() {
    const els = [];
    for (let i = 0; i < 28; i++) { const d = document.createElement('i'); d.className = 'coin-burst'; if (i % 3 === 0) { d.style.background = '#7BD34F'; d.style.boxShadow = '0 0 14px #7BD34F'; d.style.width = d.style.height = '10px'; } lockEl.appendChild(d); els.push(d); }
    const rx = () => (Math.random() - 0.5) * 520, ry = () => -60 - Math.random() * 300;
    if (window.anime) {
      anime({ targets: els, translateX: rx, translateY: ry, scale: [1, 0.2], opacity: [1, 0], rotate: () => Math.random() * 360, duration: 1500, easing: 'easeOutExpo', delay: anime.stagger(14), complete: () => els.forEach((e) => e.remove()) });
    } else {
      els.forEach((e, i) => { const a = e.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${rx()}px,${ry()}px) scale(.2)`, opacity: 0 }], { duration: 1500, delay: i * 14, easing: 'cubic-bezier(.1,.8,.2,1)' }); a.onfinish = () => e.remove(); });
    }
  }
  function setUnlock(on, quiet) {
    if (on === unlocked) return; unlocked = on;
    lockEl.classList.toggle('open', on); unlockBox.classList.toggle('show', on);
    if (on) { if (quiet) lockNum.textContent = '$36,600*'; else { slot(); burst(); } }
    else { clearInterval(spinTimer); lockNum.textContent = LOCKED_TXT; }
  }
  function retiroStep(p) {
    ringOut.style.setProperty('--lp', p.toFixed(3));
    thr.forEach((t, i) => { const on = p >= t; reqLi[i].classList.toggle('on', on); segs[i].classList.toggle('on', on); });
    if (p >= 0.75) setUnlock(true); else if (p < 0.7) setUnlock(false);
  }
  if (!motion) { reqLi.forEach((l) => l.classList.add('on')); segs.forEach((s) => s.classList.add('on')); setUnlock(true, true); }
  else lockNum.textContent = LOCKED_TXT;

  /* ---------- PROCESO ---------- */
  const proc = $('#proceso'), procSticky = $('#procSticky'), procTrack = $('#procTrack'), procSvg = $('#procSvg'), procPath = $('#procPath'), procCoin = $('#procCoin');
  const steps = $$('.step', proc).filter((s) => !s.classList.contains('step-cta')), navI = $$('#procNav i');
  let mp = null, mpLen = 0;
  if (procPath) {
    mp = procPath.cloneNode(); mp.removeAttribute('pathLength'); mp.removeAttribute('id'); mp.removeAttribute('vector-effect');
    mp.setAttribute('class', 'pa-m'); mp.style.cssText = 'fill:none;stroke:none'; procSvg.appendChild(mp);
  }
  function procStep() {
    const r = proc.getBoundingClientRect(), vh = innerHeight;
    if (r.bottom < -vh || r.top > vh * 2) return;
    const pinned = motion && innerWidth >= 900;
    let p, coinX, coinY;
    if (pinned) {
      p = clamp(-r.top / (r.height - vh));
      const max = Math.max(0, procTrack.offsetWidth - innerWidth);
      procTrack.style.setProperty('--tx', (-p * max).toFixed(1) + 'px');
      if (!mpLen && mp) mpLen = mp.getTotalLength();
      if (mpLen) {
        const pt = mp.getPointAtLength(p * mpLen);
        const x = pt.x / 2400 * procTrack.offsetWidth, y = pt.y / 500 * procTrack.offsetHeight;
        procCoin.style.left = x + 'px'; procCoin.style.top = y + 'px';
        const tr = procTrack.getBoundingClientRect(); coinX = tr.left + x;
      }
      procSticky.style.setProperty('--pp', p.toFixed(3));
      let cur = -1;
      steps.forEach((s, i) => { const sr = s.getBoundingClientRect(); const lit = sr.left + sr.width * 0.3 <= coinX; s.classList.toggle('lit', lit); if (lit) cur = i; });
      navI.forEach((n, i) => n.classList.toggle('on', i <= cur));
    } else if (motion) {
      const tr = procTrack.getBoundingClientRect();
      p = clamp((vh * 0.55 - tr.top) / tr.height); coinY = tr.top + p * tr.height;
      procSticky.style.setProperty('--pp', p.toFixed(3));
      steps.forEach((s) => s.classList.toggle('lit', s.getBoundingClientRect().top + 30 <= coinY));
    }
  }

  /* ---------- IMSS: cilindro 3D ---------- */
  const imss = $('#imss'), cyl = $('#cyl'), cylWrap = $('#cylWrap'), panels = $$('.panel', cyl);
  const b40 = $('#big40'), b40f = $('#b40f');
  let angAuto = 0, angDrag = 0, vel = 0, dragging = false, lastX = 0;
  function updateCyl() {
    const total = angAuto + angDrag + (motion ? scrollY * 0.08 : 0);
    cyl.style.setProperty('--ang', total.toFixed(2) + 'deg');
    panels.forEach((pn, i) => {
      let a = ((i * 40 + total) % 360 + 360) % 360; if (a > 180) a = 360 - a;
      pn.style.setProperty('--b', (0.55 + 0.85 * Math.max(0, Math.cos(a * Math.PI / 180))).toFixed(2));
    });
  }
  cylWrap.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; vel = 0; cylWrap.classList.add('drag'); try { cylWrap.setPointerCapture(e.pointerId); } catch (_) {} });
  cylWrap.addEventListener('pointermove', (e) => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; angDrag += dx * 0.4; vel = dx * 0.4; if (!motion) updateCyl(); });
  const endDrag = () => { dragging = false; cylWrap.classList.remove('drag'); };
  cylWrap.addEventListener('pointerup', endDrag); cylWrap.addEventListener('pointercancel', endDrag);
  updateCyl();
  if (!motion) b40f.style.setProperty('--f', 1);

  /* ---------- Manifiesto palabra por palabra ---------- */
  const mf = $('#manifest'); let words = [];
  if (motion && mf) {
    const parts = mf.textContent.trim().split(/\s+/); mf.textContent = '';
    parts.forEach((w) => { const s = document.createElement('span'); s.className = 'wd'; s.textContent = w; mf.appendChild(s); words.push(s); });
    mf.classList.add('mf-on');
  }

  /* ---------- Pensionados: celular y tarjetas apiladas ---------- */
  const phone = $('#phone'), phImg = $('#phImg'), pcards = $$('#pcards .pcard');
  function pensStep() {
    const vh = innerHeight, d = innerWidth >= 900;
    if (motion) phone.style.setProperty('--pry', (Math.sin(scrollY / 260) * 8).toFixed(1) + 'deg');
    const gr = $('#pcards').getBoundingClientRect();
    let act = -1;
    if (gr.top < vh * 0.7 && gr.bottom > 0) {
      if (d && motion) { pcards.forEach((c, i) => { if (c.getBoundingClientRect().top <= 96 + i * 24 + 40) act = i; }); if (act < 0) act = 0; }
      else { let best = 1e9; pcards.forEach((c, i) => { const r = c.getBoundingClientRect(); const dist = Math.abs(r.top + r.height / 2 - vh / 2); if (dist < best) { best = dist; act = i; } }); }
    }
    if (act >= 0) { phImg.style.setProperty('--z', motion ? 1.9 : 1.4); phImg.style.setProperty('--zo', pcards[act].dataset.zoom); }
    else phImg.style.setProperty('--z', 1);
    if (d && motion) {
      pcards.forEach((c, i) => {
        const inn = $('.pc-in', c); const nx = pcards[i + 1];
        if (!nx) return;
        const cur = c.getBoundingClientRect(), nr = nx.getBoundingClientRect();
        const t = clamp(1 - (nr.top - cur.top - 24) / Math.max(200, $('.pc-in', c).offsetHeight));
        inn.style.setProperty('--sc', (1 - 0.06 * t).toFixed(3)); inn.style.setProperty('--op', (1 - 0.35 * t).toFixed(3));
      });
    } else pcards.forEach((c) => { const inn = $('.pc-in', c); inn.style.removeProperty('--sc'); inn.style.removeProperty('--op'); });
  }

  /* ---------- Folletos: abanico y visor ---------- */
  const fol = $('#folletos'), fan = $('#fan'), fos = $$('.fo', fan);
  function folStep() {
    const fm = motion && innerWidth >= 900;
    fol.classList.toggle('fan-mode', fm);
    if (!fm) { fos.forEach((f) => ['--x', '--y', '--r', '--s', '--z'].forEach((k) => f.style.removeProperty(k))); return; }
    const r = fol.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight + 100) return;
    const p = clamp(-r.top / (r.height - innerHeight)), o = clamp(p / 0.6), sp = Math.min(230, Math.max(110, innerWidth * 0.16));
    fos.forEach((f, i) => {
      const d = i - 2, ease = 1 - Math.pow(1 - o, 3);
      f.style.setProperty('--x', (d * sp * ease).toFixed(1) + 'px');
      f.style.setProperty('--y', (Math.abs(d) * 18 * ease).toFixed(1) + 'px');
      f.style.setProperty('--r', (d * 6 * ease + (1 - ease) * (i % 2 ? 3 : -3)).toFixed(2) + 'deg');
      f.style.setProperty('--s', (0.9 + (d === 0 ? 0.14 : 0.04) * ease).toFixed(3));
      f.style.setProperty('--z', 10 - Math.abs(d));
    });
  }
  function carouselCenter() {
    if (fol.classList.contains('fan-mode')) { fos.forEach((f) => f.classList.remove('is-c')); return; }
    const fr = fan.getBoundingClientRect(), c = fr.left + fr.width / 2; let best = 1e9, bi = 0;
    fos.forEach((f, i) => { const r = f.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - c); if (d < best) { best = d; bi = i; } });
    fos.forEach((f, i) => f.classList.toggle('is-c', i === bi));
  }
  fan.addEventListener('scroll', () => requestAnimationFrame(carouselCenter), { passive: true });

  const caps = ['Apoyo por desempleo de tu AFORE', 'Afíliate al IMSS: servicios incluidos', 'IMSS con solo $40 pesos diarios', 'Asesorías para pensionados', 'Todos nuestros servicios y las AFOREs donde apoyamos'];
  const viewer = $('#viewer'), vImg = $('#vImg'), vCap = $('#vCap'), vCta = $('#vCta');
  let vIdx = 0, opener = null;
  function showFol(i, from) {
    vIdx = (i + fos.length) % fos.length;
    const src = $('img', fos[vIdx]);
    vImg.src = src.currentSrc || src.src; vImg.alt = src.alt; vCap.textContent = caps[vIdx];
    if (WHATSAPP) { vCta.href = waUrl('Hola, quiero este servicio: ' + caps[vIdx]); vCta.target = '_blank'; vCta.rel = 'noopener'; }
    const go = () => {
      if (!from || !motion || !vImg.animate) return;
      const a = from.getBoundingClientRect(), b = vImg.getBoundingClientRect(); if (!b.width) return;
      vImg.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`, opacity: 0.6 }, { transformOrigin: '0 0', transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
    };
    (vImg.decode ? vImg.decode().catch(() => {}) : Promise.resolve()).then(go);
  }
  function openViewer(i, from) {
    opener = from; viewer.hidden = false; body.style.overflow = 'hidden';
    showFol(i, $('img', from)); $('#vClose').focus();
  }
  function closeViewer() { viewer.hidden = true; body.style.overflow = ''; if (opener) opener.focus(); }
  fos.forEach((f, i) => f.addEventListener('click', () => openViewer(i, f)));
  $('#vClose').addEventListener('click', closeViewer);
  $('#vPrev').addEventListener('click', () => showFol(vIdx - 1));
  $('#vNext').addEventListener('click', () => showFol(vIdx + 1));
  viewer.addEventListener('click', (e) => { if (e.target === viewer) closeViewer(); });
  document.addEventListener('keydown', (e) => {
    if (viewer.hidden) return;
    if (e.key === 'Escape') closeViewer();
    else if (e.key === 'ArrowLeft') showFol(vIdx - 1);
    else if (e.key === 'ArrowRight') showFol(vIdx + 1);
    else if (e.key === 'Tab') {
      const f = $$('button,a[href]', viewer).filter((x) => !x.hidden && x.offsetParent !== null); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Servicios: spotlight y tilt ---------- */
  if (fine && motion) {
    $$('.card').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
        c.style.setProperty('--ty', ((x / r.width - 0.5) * 12).toFixed(2) + 'deg');
        c.style.setProperty('--tx', (-(y / r.height - 0.5) * 12).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--tx', '0deg'); c.style.setProperty('--ty', '0deg'); });
    });
  }

  /* ---------- Confianza: parallax ---------- */
  const conf = $('#confianza'), stats = $$('.stat'), bw = $$('.big-w');
  function confStep() {
    if (!motion) return;
    const r = conf.getBoundingClientRect(), vh = innerHeight; if (r.bottom < 0 || r.top > vh) return;
    stats.forEach((s) => { const sr = s.getBoundingClientRect(); s.style.setProperty('--py', ((sr.top + sr.height / 2 - vh / 2) * (+s.dataset.speed) * 0.004).toFixed(1) + 'px'); });
    bw[0].style.setProperty('--bx', (r.top * 0.25).toFixed(0) + 'px');
    bw[1].style.setProperty('--bx', (-80 - r.top * 0.25).toFixed(0) + 'px');
    bw[2].style.setProperty('--bx', (r.top * 0.18).toFixed(0) + 'px');
  }

  /* ---------- Ubicación: estado en vivo ---------- */
  const status = $('#status'), statusTxt = $('#statusTxt');
  function liveStatus() {
    let parts;
    try { parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mazatlan', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()); } catch (_) { return; }
    const g = (t) => parts.find((p) => p.type === t).value;
    const day = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[g('weekday')];
    const m = (+g('hour') % 24) * 60 + +g('minute'), wk = day >= 1 && day <= 5;
    $$('#hours tr').forEach((tr) => tr.classList.toggle('today', +tr.dataset.d === day));
    let st = 'closed', txt;
    if (wk && m >= 540 && m < 840) { st = 'open'; txt = 'Abierto ahora · cerramos a las 2:00 pm'; }
    else if (wk && m >= 960 && m < 1080) { st = 'open'; txt = 'Abierto ahora · cerramos a las 6:00 pm'; }
    else if (wk && m >= 840 && m < 960) txt = 'Cerrado · abrimos a las 4:00 pm';
    else if (wk && m < 540) txt = 'Cerrado · abrimos hoy a las 9:00 am';
    else if (day === 5 || day === 6 || day === 0) txt = 'Cerrado · abrimos el lunes a las 9:00 am';
    else txt = 'Cerrado · abrimos mañana a las 9:00 am';
    status.dataset.state = st; statusTxt.textContent = txt;
  }
  liveStatus(); setInterval(liveStatus, 60000);

  /* ---------- Formulario ---------- */
  const form = $('#form'), fN = $('#fNombre'), fS = $('#fServ'), fA = $('#fAfore'), fAB = $('#fAforeBox'), fM = $('#fMsg'), fOk = $('#fOk');
  fS.addEventListener('change', () => { const show = /AFORE/i.test(fS.value); fAB.hidden = !show; if (!show) fA.value = ''; });
  function bad(box, input, errId, msg) { box.classList.toggle('bad', !!msg); $('#' + errId).textContent = msg || ''; input.setAttribute('aria-invalid', !!msg); }
  fN.addEventListener('input', () => bad(fN.parentNode, fN, 'eNombre', ''));
  fS.addEventListener('change', () => bad(fS.parentNode, fS, 'eServ', ''));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const n = fN.value.trim(); let ok = true;
    if (n.length < 2) { bad(fN.parentNode, fN, 'eNombre', 'Escribe tu nombre para saludarte bien.'); ok = false; }
    if (!fS.value) { bad(fS.parentNode, fS, 'eServ', 'Elige qué necesitas.'); ok = false; }
    if (!ok) { (n.length < 2 ? fN : fS).focus(); return; }
    if (!WHATSAPP) return;
    let msg = `Hola, soy ${n}. Me interesa: ${fS.value}.`;
    if (!fAB.hidden && fA.value) msg += ` AFORE: ${fA.value}.`;
    if (fM.value.trim()) msg += ` ${fM.value.trim()}`;
    msg += ' Los encontré en su página web.';
    fOk.hidden = false;
    const a = document.createElement('a'); a.href = waUrl(msg); a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
  });

  /* ---------- WhatsApp flotante: burbuja ---------- */
  const bub = $('#waBubble');
  if (WHATSAPP && !sessionStorage.getItem('waBub')) setTimeout(() => bub.classList.add('show'), 5000);
  $('#waClose').addEventListener('click', () => { bub.classList.remove('show'); try { sessionStorage.setItem('waBub', '1'); } catch (_) {} });

  /* ---------- Scroll unificado ---------- */
  const hdr = $('#hdr'), progBar = $('#progBar'), nav = $('.nav'), navLine = $('#navLine');
  const links = $$('.nav a'), dotsA = $$('.dots a');
  const ids = ['inicio', 'retiro', 'servicios', 'proceso', 'imss', 'pensionados', 'folletos', 'confianza', 'ubicacion', 'preguntas', 'contacto'];
  const secs = ids.map((id) => document.getElementById(id));
  const cssProg = window.CSS && CSS.supports && CSS.supports('animation-timeline', 'scroll()');
  let curSec = '';
  function spy() {
    let cur = ids[0]; const vh = innerHeight;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= vh * 0.4) cur = ids[i]; });
    if (cur === curSec) return; curSec = cur;
    links.forEach((a) => a.classList.toggle('act', a.getAttribute('href') === '#' + cur));
    dotsA.forEach((a) => a.classList.toggle('act', a.getAttribute('href') === '#' + cur));
    const al = links.find((a) => a.classList.contains('act'));
    if (al) { navLine.style.width = al.offsetWidth + 'px'; navLine.style.transform = `translateX(${al.offsetLeft}px)`; } else navLine.style.width = '0px';
  }
  let ticking = false;
  function onScroll() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    hdr.classList.toggle('sm', y > 40);
    if (!cssProg) progBar.style.setProperty('--p', clamp(y / (document.documentElement.scrollHeight - vh)).toFixed(4));
    geo(); spy();
    if (motion) {
      mqRows.forEach((m) => { m.s.style.transform = `translateX(${(Math.sin(y / 500) * 100 * m.dir).toFixed(1)}px)`; });
      const rr = ret.getBoundingClientRect();
      if (rr.bottom > -50 && rr.top < vh + 50) {
        const pinned = getComputedStyle(ret.querySelector('.ret-sticky') || ret).position === 'sticky';
        retiroStep(pinned ? clamp(-rr.top / (rr.height - vh)) : clamp((vh * 0.75 - rr.top) / (rr.height * 0.8)));
      }
    }
    procStep(); folStep(); carouselCenter(); pensStep(); confStep();
    const ir = imss.getBoundingClientRect();
    if (motion) b40f.style.setProperty('--f', clamp((vh * 0.85 - b40.getBoundingClientRect().top) / (vh * 0.5)).toFixed(3));
    if (mf && words.length) {
      const r = mf.getBoundingClientRect(), p = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.45)), n = words.length; let c = -1;
      words.forEach((w, i) => { const k = clamp((p * (n + 5) - i) / 3); w.style.setProperty('--k', k.toFixed(2)); if (k > 0.05 && k < 0.9) c = i; });
      words.forEach((w, i) => w.classList.toggle('cur', i === c));
    }
    if (motion && ir.bottom > 0 && ir.top < vh && !vis.imss) updateCyl();
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { req(); sizeCanvas(); mpLen = 0; if (innerWidth < 700 && parts.length > 40) seed(); });
  onScroll(); setTimeout(() => { geo(); onScroll(); }, 2000);
  let gt = 0; const gi = setInterval(() => { geo(); if (++gt > 20) clearInterval(gi); }, 500);
  addEventListener('touchmove', () => requestAnimationFrame(geo), { passive: true });
  window.addEventListener('load', () => { sizeCanvas(); onScroll(); });

  /* ---------- Visibilidad de loops ---------- */
  if ('IntersectionObserver' in window) {
    const vio = new IntersectionObserver((es) => es.forEach((e) => { vis[e.target.dataset.v] = e.isIntersecting; }), { rootMargin: '80px' });
    hero.dataset.v = 'hero'; imss.dataset.v = 'imss'; vio.observe(hero); vio.observe(imss);
  }

  /* ---------- Bucle principal ---------- */
  if (motion) {
    let last = performance.now();
    (function loop(now) {
      requestAnimationFrame(loop);
      const dt = Math.min(50, now - last); last = now;
      if (document.hidden) return;
      if (vis.hero) {
        drawFlow(dt); heroNum(now);
        if (stage.classList.contains('tilting')) {
          tl.rx += (tl.tx - tl.rx) * 0.08; tl.ry += (tl.ty - tl.ry) * 0.08;
          stage.style.setProperty('--rx', tl.rx.toFixed(2) + 'deg'); stage.style.setProperty('--ry', tl.ry.toFixed(2) + 'deg');
        }
      }
      if (vis.imss) {
        if (!dragging) { angDrag += vel; vel *= 0.95; if (Math.abs(vel) < 0.01) vel = 0; }
        angAuto += 0.12 * dt / 16.7; updateCyl();
      }
    })(last);
  }
})();
