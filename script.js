/* ============================================================
   lobo.studio — interaction layer
   • Custom cursor with magnetic hover states
   • Aurora / drifting starfield (canvas)
   • Moonlight beam that lerps toward the cursor
   • Idle "searching" drift across the wordmark
   • Orchestrated entrance
   ============================================================ */

(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  const root   = document.querySelector('[data-root]');
  const word   = document.querySelector('[data-word]');
  const moon   = document.querySelector('[data-moon]');
  const canvas = document.querySelector('[data-aurora]');
  const cursor = document.querySelector('[data-cursor]');
  if (!root) return;

  /* ---------- Entrance ---------- */
  requestAnimationFrame(() => document.body.classList.add('is-ready'));

  /* ---------- Pointer state (smoothed) ---------- */
  // target = raw pointer, eased = what we render
  const target = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.42 };
  const eased  = { ...target };
  let userMoved = false;
  let idleT = Math.random() * 1000;

  function onMove(e) {
    userMoved = true;
    target.x = e.clientX;
    target.y = e.clientY;
  }
  if (finePointer) window.addEventListener('mousemove', onMove, { passive: true });

  /* ---------- Custom cursor ---------- */
  if (cursor && finePointer) {
    window.addEventListener('mousemove', (e) => {
      cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    }, { passive: true });

    const hot = document.querySelectorAll('a, [data-word]');
    hot.forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hot'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hot'));
    });
  }

  /* ---------- Apply light position ---------- */
  function place(x, y) {
    const r = root.getBoundingClientRect();
    if (moon) moon.style.transform = `translate(${x - r.left}px, ${y - r.top}px)`;
    if (word) {
      const w = word.getBoundingClientRect();
      word.style.setProperty('--mx', `${x - w.left}px`);
      word.style.setProperty('--my', `${y - w.top}px`);
    }
  }

  /* ---------- Aurora / starfield ---------- */
  const ctx = canvas ? canvas.getContext('2d') : null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let W = 0, H = 0;
  let stars = [];
  let blobs = [];

  function build() {
    const r = root.getBoundingClientRect();
    W = r.width; H = r.height;
    if (canvas) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    // Stars — quiet field of points
    const count = Math.round((W * H) / 14000);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.1 + 0.2,
      a: Math.random() * 0.5 + 0.1,
      tw: Math.random() * Math.PI * 2,
      sp: 0.004 + Math.random() * 0.012,
      drift: (Math.random() - 0.5) * 0.06,
    }));
    // Aurora blobs — slow colored clouds, drawn very soft
    blobs = [
      { x: W * 0.25, y: H * 0.30, r: Math.max(W, H) * 0.42, c: getVar('--aurora-a'), ph: 0 },
      { x: W * 0.78, y: H * 0.62, r: Math.max(W, H) * 0.38, c: getVar('--aurora-b'), ph: 2 },
      { x: W * 0.55, y: H * 0.18, r: Math.max(W, H) * 0.30, c: getVar('--ember'),    ph: 4 },
    ];
  }

  function getVar(name) {
    return getComputedStyle(root).getPropertyValue(name).trim() || '#3b6ea5';
  }

  function drawAurora(t) {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    // Soft aurora clouds (additive)
    ctx.globalCompositeOperation = 'lighter';
    for (const b of blobs) {
      const ox = Math.cos(t * 0.00012 + b.ph) * W * 0.05;
      const oy = Math.sin(t * 0.00010 + b.ph) * H * 0.05;
      const g = ctx.createRadialGradient(b.x + ox, b.y + oy, 0, b.x + ox, b.y + oy, b.r);
      g.addColorStop(0, hexA(b.c, 0.16));
      g.addColorStop(0.5, hexA(b.c, 0.05));
      g.addColorStop(1, hexA(b.c, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    // Stars (twinkle + slow upward drift)
    ctx.globalCompositeOperation = 'source-over';
    for (const s of stars) {
      s.tw += s.sp;
      s.y -= s.drift;
      if (s.y < -2) s.y = H + 2;
      const tw = 0.55 + Math.sin(s.tw) * 0.45;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(230,238,255,${s.a * tw})`;
      ctx.fill();
    }
  }

  // hex (#rrggbb) -> rgba()
  function hexA(hex, a) {
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  /* ---------- Main loop ---------- */
  function frame(t) {
    // Idle searchlight — drift the beam across the wordmark
    if (!userMoved && word) {
      const w = word.getBoundingClientRect();
      const cx = w.left + w.width * 0.45;
      const cy = w.top + w.height * 0.5;
      idleT += 0.006;
      target.x = cx + Math.cos(idleT) * w.width * 0.36;
      target.y = cy + Math.sin(idleT * 1.4) * w.height * 0.5;
    }

    // Ease the rendered light toward the target
    eased.x += (target.x - eased.x) * 0.12;
    eased.y += (target.y - eased.y) * 0.12;
    place(eased.x, eased.y);

    if (!reduceMotion) drawAurora(t);
    requestAnimationFrame(frame);
  }

  /* ---------- Boot ---------- */
  let resizeRaf;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(build);
  }, { passive: true });

  build();
  if (reduceMotion && ctx) drawAurora(0); // single static frame
  requestAnimationFrame(frame);
})();
