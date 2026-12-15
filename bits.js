/* =========================================================
   BITS: four small effects ported from React Bits to plain
   JavaScript and GSAP (no React on this site).
   1. Text reveals   (React Bits: Split Text / Blur Text)
   2. Magnet         (React Bits: Magnet)
   3. Click spark    (React Bits: Click Spark)
   4. Scroll velocity text (React Bits: Scroll Velocity), homepage only
   All of them stay off for reduced motion; the magnet only runs with a mouse.
   ========================================================= */
(() => {
const A = window.APP || {}, $ = A.$ || (s => document.querySelector(s)), $$ = A.$$ || (s => [...document.querySelectorAll(s)]);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const G = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;
const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/* ---------- 1. Text reveals: section headings blur in word by word ---------- */
const reveal = () => {
  if (reduce || !G || !ST || !Split) return;
  $$('.sec-head h2, .hw-h2, main h2.rv').forEach(el => {
    if (el.id === 'nextTitle' || el.closest('.bounce, [data-intro], .hero')) return;
    if (el.classList.contains('rv')){ el.classList.remove('rv'); el.style.opacity = 1; el.style.transform = 'none'; }
    const split = Split.create(el, { type: 'words', wordsClass: 'bw' });
    G.from(split.words, {
      opacity: 0, yPercent: 40, filter: 'blur(10px)', duration: 1, ease: 'power3.out', stagger: .08,
      scrollTrigger: { trigger: el, start: 'top 86%' },
      onComplete: () => split.words.forEach(w => w.style.filter = '')
    });
  });
};

/* ---------- 2. Magnet: pills lean towards a nearby cursor ---------- */
const magnet = () => {
  if (reduce || !fine || !G) return;
  const items = $$('.pill, .chip, #notesToggle').filter(el => !el.closest('[data-no-magnet]'));
  const mag = items.map(el => ({ el, x: G.quickTo(el, 'x', { duration: .5, ease: 'power3.out' }), y: G.quickTo(el, 'y', { duration: .5, ease: 'power3.out' }), on: false }));
  let mx = -999, my = -999, raf = 0;
  const pad = 46, pull = .28;
  const tick = () => {
    raf = 0;
    mag.forEach(m => {
      const r = m.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || !r.width){ if (m.on){ m.x(0); m.y(0); m.on = false; } return; }
      const cx = r.left + r.width/2, cy = r.top + r.height/2, dx = mx - cx, dy = my - cy;
      const inside = Math.abs(dx) < r.width/2 + pad && Math.abs(dy) < r.height/2 + pad;
      if (inside){ m.x(dx*pull); m.y(dy*pull); m.on = true; }
      else if (m.on){ m.x(0); m.y(0); m.on = false; }
    });
  };
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  document.addEventListener('pointerleave', () => { mx = my = -999; tick(); });
};

/* ---------- 3. Click spark: a small orange burst wherever you click ---------- */
const spark = () => {
  if (reduce) return;
  const cv = document.createElement('canvas'); cv.className = 'click-spark'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d'); let sparks = [], raf = 0, dpr = 1;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth*dpr; cv.height = innerHeight*dpr; };
  size(); addEventListener('resize', size);
  const draw = now => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, innerWidth, innerHeight);
    sparks = sparks.filter(s => now - s.t < 260);
    sparks.forEach(s => {
      const k = (now - s.t) / 260, e = 1 - Math.pow(1 - k, 3), d = 6 + e*14, len = 8*(1 - e);
      ctx.strokeStyle = s.c; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.globalAlpha = 1 - k;
      ctx.beginPath(); ctx.moveTo(s.x + Math.cos(s.a)*d, s.y + Math.sin(s.a)*d); ctx.lineTo(s.x + Math.cos(s.a)*(d + len), s.y + Math.sin(s.a)*(d + len)); ctx.stroke();
    });
    ctx.globalAlpha = 1;
    raf = sparks.length ? requestAnimationFrame(draw) : 0;
  };
  addEventListener('pointerdown', e => {
    if (e.button && e.button !== 0) return;
    /* only on things you can press, not on empty space */
    if (!e.target.closest || !e.target.closest('a, button, [role=button], label, summary, .sleeve, .dcard')) return;
    const c = css('--rec-ink') || '#FF6A45', t = performance.now();
    for (let i = 0; i < 6; i++) sparks.push({ x: e.clientX, y: e.clientY, a: i/6*Math.PI*2 + Math.PI/6, t, c });
    if (!raf) raf = requestAnimationFrame(draw);
  }, { passive: true });
};

/* ---------- 4. Scroll velocity text (homepage): two lines that drift, faster as you scroll ---------- */
const velocity = () => {
  const band = $('.velo'); if (!band) return;
  const rows = $$('.velo-row', band);
  if (reduce || !G) { band.classList.add('still'); return; }
  const state = rows.map((row, i) => {
    const track = row.querySelector('.velo-track'), copy = track.firstElementChild;
    for (let k = 0; k < 3; k++) track.appendChild(copy.cloneNode(true));   /* enough copies to loop */
    [...track.children].slice(1).forEach(c => c.setAttribute('aria-hidden', 'true'));
    return { track, copy, x: 0, dir: i % 2 ? 1 : -1 };
  });
  let visible = false, lastY = scrollY, vel = 0;
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(band);
  G.ticker.add((t, dt) => {
    const y = scrollY, dy = y - lastY; lastY = y;
    vel += (Math.min(60, Math.abs(dy)) - vel) * .12;
    if (!visible) return;
    const sp = (36 + vel*14) * (dt/1000);           /* base drift, plus a push from scrolling */
    state.forEach(s => {
      const w = s.copy.offsetWidth || 1;
      s.x = (s.x + s.dir*sp) % w; if (s.x > 0) s.x -= w;
      s.track.style.transform = `translate3d(${s.x.toFixed(1)}px,0,0)`;
    });
  });
};

const start = () => { reveal(); magnet(); spark(); velocity(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
