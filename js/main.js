(() => {
  const btn = document.querySelector('.menu-btn');
  const menu = document.getElementById('menu');
  const setOpen = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
  };
  btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setOpen(false); btn.focus(); }
  });
  document.addEventListener('click', (e) => {
    if (menu.classList.contains('open') && !e.target.closest('.top')) setOpen(false);
  });
})();

// 3-layer parallax snow: far layers fall slower, fade more and shift less on scroll
(() => {
  const canvas = document.getElementById('snow');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const LAYERS = [
    { share: 0.5, r: [0.4, 0.9], vy: [12, 22], a: [0.12, 0.22], parallax: 0.04 },
    { share: 0.32, r: [0.9, 1.5], vy: [24, 40], a: [0.22, 0.36], parallax: 0.12 },
    { share: 0.18, r: [1.5, 2.4], vy: [44, 64], a: [0.36, 0.55], parallax: 0.24 },
  ];
  const rand = ([lo, hi]) => lo + Math.random() * (hi - lo);
  let w = 0, h = 0, flakes = [], last = 0;

  const make = (L) => ({
    L, x: Math.random() * w, y: Math.random() * h,
    r: rand(L.r), vy: rand(L.vy), a: rand(L.a), drift: Math.random() * Math.PI * 2,
  });

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const widthChanged = window.innerWidth !== w;
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // only respawn on width change, so a mobile URL bar showing/hiding doesn't reset the snow
    if (widthChanged) {
      const total = Math.min(110, Math.round(w / 12));
      flakes = LAYERS.flatMap((L) => Array.from({ length: Math.round(total * L.share) }, () => make(L)));
    }
  };

  const draw = () => {
    const sy = window.scrollY;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    for (const f of flakes) {
      const y = (((f.y - sy * f.L.parallax) % h) + h) % h;
      ctx.globalAlpha = f.a;
      ctx.beginPath();
      ctx.arc(f.x, y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  // Reduced motion: no snow at all (CSS hides the canvas too). Re-checked live, so toggling the OS setting applies without a reload.
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let running = false;
  const start = () => {
    if (running || reduce.matches) return;
    running = true;
    last = 0;
    requestAnimationFrame(tick);
  };

  const tick = (t) => {
    if (reduce.matches) { running = false; ctx.clearRect(0, 0, w, h); return; }
    const dt = Math.min((t - (last || t)) / 1000, 0.05); // cap so a background tab doesn't jump
    last = t;
    for (const f of flakes) {
      f.y = (f.y + f.vy * dt) % h;
      f.drift += dt * 0.6;
      f.x += Math.sin(f.drift) * f.L.parallax * 40 * dt;
      if (f.x < -4) f.x = w + 4; else if (f.x > w + 4) f.x = -4;
    }
    draw();
    requestAnimationFrame(tick);
  };

  resize();
  window.addEventListener('resize', resize);
  reduce.addEventListener('change', start);
  start();
})();

// Screenshots not uploaded yet fall back to their placeholder image instead of showing a broken icon
for (const img of document.querySelectorAll('img[data-fallback]')) {
  const swap = () => { if (img.src !== new URL(img.dataset.fallback, location.href).href) img.src = img.dataset.fallback; };
  if (img.complete && img.naturalWidth === 0) swap();
  else img.addEventListener('error', swap, { once: true });
}
