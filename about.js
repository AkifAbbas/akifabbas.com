/* =========================================================
   About: equaliser portrait, tracklist, full notes drawer
   The photo is cut into horizontal strips. They slide in like
   faders as you scroll, lock into the portrait, then sway away
   from the cursor and pulse to the loop when Sound is on.
   ========================================================= */
(() => {
const { S, t: tr, asset, reduce, fine, hasGsap, sound, $, $$ } = window.APP;
const fig = $('#portrait'); if (!fig) return;

/* ---------- Tracklist: hover (mouse) or tap opens a line ---------- */
/* Lines: on the homepage the scroll guide lights them up in order and they stay lit.
   Clicking a line lights it (and any before it) straight away. The mouse only highlights. */
const lines = $$('.tracklist li');
lines.forEach((li, i) => {
  const btn = li.querySelector('.tl-row');
  btn.addEventListener('click', () => {
    if (window.APP.tlPick) return window.APP.tlPick(i);
    const on = !li.classList.contains('open'); li.classList.toggle('open', on); btn.setAttribute('aria-expanded', on);
  });
});

/* ---------- Taped photos: one per line, popping out on hover or tap ---------- */
$$('.tracklist li[data-photo]').forEach((li, i) => {
  const src = li.dataset.photo; if (!src) return;
  const cap = li.dataset.caption || '';
  const ph = document.createElement('figure');
  ph.className = 'taped'; ph.setAttribute('aria-hidden', 'true');
  ph.style.setProperty('--tilt', [-4, 3, -2.5, 4.5, -3.5][i % 5] + 'deg');
  if (li.dataset.ratio) ph.style.setProperty('--ar', li.dataset.ratio);
  ph.innerHTML = `<i class="tape t1"></i><i class="tape t2"></i><span class="paper"><img src="${asset(src)}" alt="" loading="lazy" decoding="async" draggable="false"></span>${cap ? `<figcaption>${cap}</figcaption>` : ''}`;
  li.classList.add('has-photo');
  li.appendChild(ph);
});

/* ---------- Before the Netherlands: prints drop onto the wall ---------- */
const wall = $('#wall');
if (wall){
  const pins = $$('.pin', wall);
  if (reduce || !('IntersectionObserver' in window)) pins.forEach(p => p.classList.add('in'));
  else new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); if (document.documentElement.classList.contains('guided-wall')) return; pins.forEach((p, k) => { p.style.setProperty('--d', k); p.classList.add('in'); }); }, { threshold:.2 }).observe(wall);
}

/* ---------- Full notes drawer ---------- */
const drawer = $('#notesDrawer'), tog = $('#notesToggle');
drawer.querySelectorAll('.nd-paper p').forEach((p, i) => p.style.setProperty('--i', i));
const setNotes = (on, early) => {
  if (early) drawer.classList.add('instant', 'pre');      /* make room at once, fold the paper until it is seen */
  drawer.classList.toggle('open', on); tog.setAttribute('aria-expanded', on);
  tog.textContent = on ? tr('Close the notes') : tr('Read the full notes');
  if (early){ drawer.offsetHeight; requestAnimationFrame(() => { drawer.classList.remove('instant'); hasGsap && ScrollTrigger.refresh(); }); }
  else if (hasGsap) setTimeout(() => ScrollTrigger.refresh(), 750);
};
tog.addEventListener('click', () => { drawer.classList.remove('pre'); setNotes(!drawer.classList.contains('open')); });
/* Used by the scroll guide: opens the notes while they are still below the screen,
   so the page never grows under the reader; the paper unfolds when it comes into view */
window.APP.openNotesEarly = () => {
  if (drawer.classList.contains('open')) return;
  setNotes(true, true);
  if (!('IntersectionObserver' in window)) return drawer.classList.remove('pre');
  new IntersectionObserver(([e], o) => { if (e.isIntersecting){ o.disconnect(); drawer.classList.remove('pre'); } }, { rootMargin: '0px 0px -20% 0px' }).observe(drawer.querySelector('.nd-paper') || drawer);
};

if (reduce || !hasGsap) return;

/* ---------- Build the strips ---------- */
const img = fig.querySelector('.pt-img'), wrap = fig.querySelector('.pt-strips');
const N = innerWidth < 900 ? 18 : 26;
const strips = [];
for (let i=0;i<N;i++){ const s=document.createElement('div'); s.className='pt-strip'; wrap.appendChild(s); strips.push(s); }

let src = '';
function layout(){
  const W = fig.clientWidth, H = fig.clientHeight, h = H/N;
  src = src || img.currentSrc || img.src;
  strips.forEach((s,i) => {
    s.style.top = (i*h)+'px';
    s.style.height = (h+1)+'px';                       /* 1px overlap hides seams */
    s.style.backgroundImage = `url("${src}")`;
    s.style.backgroundSize = `${W}px ${H}px`;
    s.style.backgroundPosition = `0 ${-i*h}px`;
  });
}
const ready = () => { layout(); fig.classList.add('sliced'); ScrollTrigger.refresh(); };
if (img.complete && img.naturalWidth) ready(); else img.addEventListener('load', ready, { once:true });
addEventListener('resize', layout);

/* ---------- Scroll: strips slide in from alternating sides ---------- */
const from = strips.map((_,i) => (i%2 ? 1 : -1) * (55 + ((i*37)%45)));   /* fixed, varied distances */
gsap.set(strips, { xPercent:i => from[i] });
gsap.to(strips, {
  xPercent:0, ease:'power3.out',
  stagger:{ each:.035, from:'center' },
  scrollTrigger:{ trigger:fig, start:'top 85%', end:'top 20%', scrub:1 }
});

/* ---------- More than one photo: tabs, and the strips shuffle between them ---------- */
const photos = (S.photos || []).filter(p => p && p.name);
if (photos.length > 1){
  const tabs = $('#ptTabs'); tabs.hidden = false;
  tabs.innerHTML = photos.map((p,i) => `<button type="button" aria-pressed="${i===0}" aria-label="${tr('Photo')} ${i+1}" data-cursor="Swap">${String(i+1).padStart(2,'0')}</button>`).join('') + '<span class="pt-prog" aria-hidden="true"><i></i></span>';
  const btns = $$('button', tabs), bar = tabs.querySelector('.pt-prog i');
  const srcs = [];
  const load = i => srcs[i] || (srcs[i] = new Promise(res => {
    const im = new Image(), n = asset('assets/img/' + photos[i].name);
    im.sizes = img.sizes; im.srcset = `${n}-900.webp 900w, ${n}.webp 1414w, ${n}-2x.webp 2828w`; im.src = n + '.webp';
    im.decode().then(() => res(im.currentSrc || im.src)).catch(() => res(im.src));
  }));
  let cur = 0, busy = false, timer = null;
  const go = async i => {
    if (busy || i === cur) return; busy = true;
    const next = await load(i);
    btns.forEach((b,k) => b.setAttribute('aria-pressed', k===i));
    gsap.timeline({ onComplete:() => { busy = false; } })
      .to(strips, { xPercent:k => (k%2 ? 1 : -1) * 104, duration:.45, ease:'power3.in', stagger:{ each:.012, from:'center' } })
      .add(() => { src = next; layout(); img.src = next; img.alt = tr(photos[i].alt || ''); })
      .to(strips, { xPercent:0, duration:.6, ease:'power3.out', stagger:{ each:.015, from:'edges' } });
    cur = i; restart();
  };
  btns.forEach((b,i) => b.addEventListener('click', () => go(i)));
  /* Gentle auto-play while the photo is on screen; pauses while you hover it */
  let paused = false;
  fig.addEventListener('pointerenter', () => { paused = true; gsap.getTweensOf(bar).forEach(t => t.pause()); });
  fig.addEventListener('pointerleave', () => { paused = false; gsap.getTweensOf(bar).forEach(t => t.resume()); });
  function restart(){
    gsap.killTweensOf(bar); gsap.set(bar, { width:'0%' });
    gsap.to(bar, { width:'100%', duration:6, ease:'none', paused, onComplete:() => go((cur+1) % photos.length) });
  }
  ScrollTrigger.create({ trigger:fig, start:'top 20%', once:true, onEnter:restart });
  photos.forEach((_,i) => i && load(i));
}

/* ---------- After it locks: equaliser sway, cursor push, tap wave ---------- */
const setX = strips.map(s => gsap.quickSetter(s, 'x', 'px'));
const off = new Float32Array(N), target = new Float32Array(N);
let mx = -1, my = -1, inside = false, waveT = -1, waveRow = 0, visible = false;

new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(fig);
fig.addEventListener('pointermove', e => { const b=fig.getBoundingClientRect(); mx=(e.clientX-b.left)/b.width; my=(e.clientY-b.top)/b.height; inside=true; });
fig.addEventListener('pointerleave', () => { inside=false; });
fig.addEventListener('pointerdown', e => { const b=fig.getBoundingClientRect(); waveRow=(e.clientY-b.top)/b.height*N; waveT=performance.now(); });

const t0 = performance.now();
gsap.ticker.add(() => {
  if (!visible) return;
  const now = performance.now(), t = (now-t0)/1000, W = fig.clientWidth;
  const lv = sound.playing ? sound.read() : 0;
  for (let i=0;i<N;i++){
    let v = Math.sin(t*1.1 + i*.55) * 1.2;                                  /* resting breath */
    if (inside && fine){
      const d = (i+.5)/N - my, k = Math.exp(-(d*d)/(2*.07*.07));          /* rows near the cursor */
      v += (mx < .5 ? 1 : -1) * k * W * .07;                                /* push away from it */
    }
    if (waveT > 0){
      const age = (now-waveT)/1000, dist = Math.abs(i+.5-waveRow), front = age*30;
      const k = Math.exp(-((dist-front)**2)/6) * Math.max(0, 1-age/1.1);
      v += (i%2 ? 1 : -1) * k * W * .06;                                    /* tap sends a wave */
    }
    if (lv) v += (i%2 ? 1 : -1) * lv * W * .05 * (.5 + .5*Math.sin(i*1.7)); /* pulse to the loop */
    target[i] = v;
    off[i] += (target[i]-off[i]) * .12;
    setX[i](off[i]);
  }
});
})();
