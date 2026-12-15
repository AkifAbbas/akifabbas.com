/* =========================================================
   Shared eye helpers + the About peek (home) + the toolbox page.
   ========================================================= */
(() => {
const { reduce, $, $$ } = window.APP;

/* Pupils follow the pointer (or drift gently on touch). */
function watch(eyes){
  let tx = 0, ty = 0;
  const irises = eyes.map(e => $('.e-iris', e));
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; }, { passive:true });
  const tick = () => {
    eyes.forEach((e, i) => {
      const r = e.getBoundingClientRect(); if (!r.width) return;
      const cx = r.left + r.width/2, cy = r.top + r.height/2;
      let dx = (tx || cx) - cx, dy = (ty || cy) - cy;
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d/220);
      irises[i].setAttribute('transform', `translate(${(dx/d*8*k).toFixed(2)} ${(dy/d*4.5*k).toFixed(2)})`);
    });
    requestAnimationFrame(tick);
  };
  if (!reduce) requestAnimationFrame(tick);
}
function blinker(el, cls = 'blink'){
  if (reduce) return;
  const go = () => { el.classList.add(cls); setTimeout(() => el.classList.remove(cls), 140); setTimeout(go, 2800 + Math.random()*3200); };
  setTimeout(go, 1600);
}

/* ---------- The dilating pupil, shared by both pages ---------- */
function dot(x, y){
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) / .54;  /* pupil (56%) covers the far corner */
  const d = document.createElement('div');
  d.className = 'eye-dot';
  Object.assign(d.style, { width:R*2 + 'px', height:R*2 + 'px', left:(x - R) + 'px', top:(y - R) + 'px' });
  document.body.appendChild(d);
  return { d, s0: 6 / (R*2) };   /* start the size of a real pupil */
}
addEventListener('pageshow', e => { if (e.persisted) $$('.eye-dot').forEach(d => d.remove()); });

/* ---------- Home: the card in the About section ---------- */
const peek = $('#peek');
if (peek){
  const eye = $('svg', peek);
  watch([eye]);
  const wake = () => {
    peek.classList.add('up');
    setTimeout(() => peek.classList.add('awake'), 700);
    setTimeout(() => { peek.classList.add('blink'); setTimeout(() => peek.classList.remove('blink'), 130); }, 1150);
    setTimeout(() => peek.classList.add('talk'), 1400);
    setTimeout(() => blinker(peek), 2200);
    const l = document.createElement('link'); l.rel = 'prefetch'; l.href = peek.href; document.head.appendChild(l);
  };
  if (reduce) peek.classList.add('up','awake','talk');
  else new IntersectionObserver(([e], o) => { if (e.isIntersecting){ o.disconnect(); wake(); } }, { threshold:.45 }).observe(peek);

  peek.addEventListener('click', ev => {
    if (reduce || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return;
    ev.preventDefault();
    peek.classList.add('go');
    const r = $('.e-pu', eye).getBoundingClientRect();
    const { d, s0 } = dot(r.left + r.width/2, r.top + r.height/2);
    try { sessionStorage.setItem('eyeIn', '1'); } catch(e){}
    d.animate([{ transform:`scale(${s0})` }, { transform:'scale(1)' }],
      { duration:900, easing:'cubic-bezier(.76,0,.24,1)', fill:'forwards' })
      .onfinish = () => { document.documentElement.style.background = '#0B0B0A'; location.href = peek.href; };
  });
}

/* ---------- The toolbox page ---------- */
const board = $('#pegboard');
if (!board) return;
const eyes = $$('.hw-eye');
watch(eyes);
blinker($('.hw-eyes'));

/* Arrived through the eye: the pupil contracts back into the headline */
try { sessionStorage.removeItem('eyeIn'); } catch(e){}
const H = document.documentElement, main = $('.hiw');
if (H.classList.contains('eye-in') && eyes[1]){
  const r = $('.e-pu', eyes[1]).getBoundingClientRect();
  const { d, s0 } = dot(r.left + r.width/2, r.top + r.height/2);
  [...main.children].forEach((c, k) => c.style.setProperty('--k', k));
  main.classList.add('arrive');
  H.classList.remove('eye-in');
  d.animate([{ transform:'scale(1)' }, { transform:`scale(${s0})` }],
    { duration:1000, easing:'cubic-bezier(.76,0,.24,1)', fill:'forwards' })
    .onfinish = () => d.remove();
}
const tools = $$('.tool', board);
/* drop onto the pegs as the board scrolls in */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; io.unobserve(e.target);
  const vis = tools.filter(t => !t.classList.contains('in') && t.getBoundingClientRect().top < innerHeight);
  e.target.style.setProperty('--d', Math.max(0, vis.indexOf(e.target)));
  e.target.classList.add('in');
}), { threshold:.15 });
tools.forEach(t => io.observe(t));

/* sway on the pegs with scroll speed, settling like a pendulum */
if (!reduce){
  let ang = 0, vel = 0, lastY = scrollY, live = false;
  const step = () => {
    const dy = scrollY - lastY; lastY = scrollY;
    vel += -dy * .012 - ang * .06; vel *= .9; ang += vel;
    ang = Math.max(-9, Math.min(9, ang));
    tools.forEach((t, i) => t.style.setProperty('--sw', (ang * (i % 2 ? 1 : -.8) * (.7 + (i % 3) * .2)).toFixed(2) + 'deg'));
    if (Math.abs(ang) > .02 || Math.abs(vel) > .02 || Math.abs(dy) > 0) requestAnimationFrame(step); else live = false;
  };
  addEventListener('scroll', () => { if (!live){ live = true; lastY = scrollY; requestAnimationFrame(step); } }, { passive:true });
}

/* pick a tool up */
tools.forEach(t => {
  const b = $('.tag', t);
  b.addEventListener('click', () => {
    const open = !t.classList.contains('open');
    t.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
  });
});

/* filters */
let cat = 'all', proj = null;
const apply = () => tools.forEach(t => {
  t.classList.toggle('hide', cat !== 'all' && t.dataset.cat !== cat);
  const used = t.dataset.used.split(' ');
  t.classList.toggle('dim', !!proj && !used.includes(proj));
  t.classList.toggle('hit', !!proj && used.includes(proj));
  if (!t.classList.contains('in')) t.classList.add('in');
});
$$('.chip-f').forEach(c => c.addEventListener('click', () => {
  cat = c.dataset.cat; $$('.chip-f').forEach(x => x.setAttribute('aria-pressed', x === c)); apply();
}));
$$('.chip-p').forEach(c => c.addEventListener('click', () => {
  proj = proj === c.dataset.p ? null : c.dataset.p;
  $$('.chip-p').forEach(x => x.setAttribute('aria-pressed', x.dataset.p === proj)); apply();
}));

/* the project loop draws when it arrives */
const loop = $('#loop');
if (reduce) loop.classList.add('in');
else new IntersectionObserver(([e], o) => { if (e.isIntersecting){ loop.classList.add('in'); o.disconnect(); } }, { threshold:.4 }).observe(loop);
})();
