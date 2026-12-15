/* =========================================================
   SCROLL GUIDE: everything that opens on hover or tap also
   opens by itself as you scroll, one thing at a time, so a
   first-time visitor on a phone sees it all just by scrolling.
   The cursor still plays with everything as before.

   Pacing: every sequence moves one step at a time, with a
   minimum pause between steps, so a quick scroll never makes
   things flicker. On larger screens the Work deck and the About
   tracklist hold still while they play through.
   ========================================================= */
(() => {
const A = window.APP || {}, { $, $$, reduce, hasGsap } = A;
if (document.body.dataset.page !== 'home' || !$) return;
const html = document.documentElement;
html.classList.add('guided');
const ST = hasGsap && !reduce && window.ScrollTrigger;
const wide = () => matchMedia('(min-width:1200px)').matches;

/* One step at a time: asks for item `want`, moves there one step per `gap` ms */
const stepper = (apply, gap, start = -1) => {
  let cur = start, want = start, last = 0, timer = 0;
  const tick = () => {
    timer = 0; if (cur === want) return;
    const wait = gap - (performance.now() - last);
    if (wait > 0){ timer = setTimeout(tick, wait); return; }
    if (want < 0) cur = -1;                         /* left the section: stop at once */
    else if (cur < 0) cur = want;                   /* arriving: start where the reader is */
    else if (Math.abs(want - cur) > 1) cur = want;  /* a big jump (scrollbar, fast fling): go straight there */
    else cur += Math.sign(want - cur);              /* otherwise one step at a time */
    last = performance.now(); apply(cur);
    if (cur !== want) timer = setTimeout(tick, gap);
  };
  return { set(i){ want = i; if (!timer) tick(); }, sync(i){ cur = want = i; clearTimeout(timer); timer = 0; }, get cur(){ return cur; } };
};

/* 1. Work: the deck holds still and flips through the four projects.
      It is pinned inside a plain holder, so the orange frame drawn around it can live in the
      same holder and move with it by itself, without being recalculated on every frame. */
const dk0 = $('.dk');
let dk = dk0;
if (dk0){ dk = document.createElement('div'); dk.className = 'dk-hold'; dk0.before(dk); dk.append(dk0); A.deckHold = dk; }
if (dk && A.deck && ST){
  const n = A.deck.n;
  const flip = stepper(i => { A.lastAutoFlip = performance.now(); A.deck.jump(i); }, 650, A.deck.front());
  A.deckFlip = flip;
  A.deckPin = ScrollTrigger.create({
    trigger: dk, pin: true,
    start: () => dk.offsetHeight > innerHeight*.86 ? 'top top+=64' : 'center center+=20',
    end: () => '+=' + Math.round(innerHeight*.9*(n - 1)),
    onUpdate: st => flip.set(Math.min(n - 1, Math.floor(st.progress*n*.9999))),
    onRefresh: () => dispatchEvent(new CustomEvent('guide:pin'))
  });
}

/* 1a. Coming back from a case study: land on that project in the deck, not on the first one */
try {
  const lp = sessionStorage.getItem('lastProject');
  if (lp !== null && location.hash === '#work' && A.deckPin){
    sessionStorage.removeItem('lastProject');
    const i = +lp, st = A.deckPin, go = () => {
      const y = st.start + (st.end - st.start) * ((i + .5) / A.deck.n);
      A.lenis ? A.lenis.scrollTo(y, { immediate:true }) : scrollTo(0, y);
      A.deck.jump(i);
    };
    addEventListener('load', () => setTimeout(go, 350)); if (document.readyState === 'complete') setTimeout(go, 350);
  }
} catch (e) {}

/* 1b. The card in front tells you what the project is: a short summary
       slides open under the title a moment after it lands */
const dcards = $$('.dcard');
if (dcards.length){
  let tt;
  const tell = () => {
    clearTimeout(tt); dcards.forEach(c => { if (!c.classList.contains('front') && c.classList.contains('told')) c.classList.remove('told'); });
    const f = dcards.find(c => c.classList.contains('front'));
    /* A click, tab or swipe while the deck is held: move the page to match, so scrolling carries on from there */
    const st = A.deckPin, i = dcards.indexOf(f);
    if (st && A.deckFlip && f && performance.now() - (A.lastAutoFlip || 0) > 400 && scrollY > st.start - 2 && scrollY < st.end + 2 && A.deckFlip.cur !== i){
      A.deckFlip.sync(i);
      const y = st.start + (st.end - st.start) * ((i + .5) / A.deck.n);
      A.lenis ? A.lenis.scrollTo(y, { duration: .9 }) : scrollTo({ top: y, behavior: 'smooth' });
    }
    if (f && !f.classList.contains('told')) tt = setTimeout(() => f.classList.add('told'), reduce ? 0 : 550);
  };
  const mo = new MutationObserver(tell); dcards.forEach(c => mo.observe(c, { attributes:true, attributeFilter:['class'] }));
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { if (e.isIntersecting) tell(); }, { threshold:.4 }).observe($('#deck'));
}

/* 4b. The kit: a shadow board. Each piece swings onto its painted outline when it reaches
       the reading line, in reading order, and stays hung. CSS transitions do the motion,
       so anything caught mid-swing simply settles. No pin, nothing to fight the scroll. */
const board = $('.kit-board');
if (board){
  const parts = $$('.kb-skill, .kb-chip, .kb-lang', board);
  const hang = (list, stagger) => list.forEach((p, k) => { p.style.setProperty('--d', stagger ? Math.min(k, 8) : 0); p.classList.add('in'); });
  if (reduce || !('IntersectionObserver' in window)) hang(parts, false);
  else {
    const io = new IntersectionObserver(es => {
      const fresh = es.filter(e => e.isIntersecting).map(e => e.target).sort((a, b) => parts.indexOf(a) - parts.indexOf(b));
      fresh.forEach(p => io.unobserve(p)); hang(fresh, true);
    }, { rootMargin: '0px 0px -16% 0px' });
    parts.forEach(p => io.observe(p));
    /* dragged the scrollbar right past it: hang the rest at once, so it is complete on the way back */
    const past = () => { if (board.getBoundingClientRect().bottom < 0){ const left = parts.filter(p => !p.classList.contains('in')); left.forEach(p => io.unobserve(p)); hang(left, false); removeEventListener('scroll', past); } };
    addEventListener('scroll', past, { passive:true });
  }
}

/* 2. About tracklist.
      Every line and its photo has its place in the page from the start, so nothing ever
      grows, shrinks or pushes the page. Scrolling lights the lines up in order (1, 2, 3, 4)
      and they stay lit. A fast scroll lights everything up to where you are at once, in
      order; scrolling back never switches anything off. */
const lines = $$('.tracklist li'), tl = $('.tracklist');
if (lines.length){
  html.classList.add('tl-guided');
  lines.forEach(li => { li.classList.add('open'); li.querySelector('.tl-row').setAttribute('aria-expanded', true); });
  let lit = -1;
  const light = i => {
    if (i <= lit) return;
    lines.forEach((li, j) => { if (j > lit && j <= i){ li.style.setProperty('--k', j - lit - 1); li.classList.add('lit'); } });
    lit = i;
  };
  A.tlPick = light;
  if (reduce || !('IntersectionObserver' in window)) light(lines.length - 1);
  else {
    const where = () => {
      const line = innerHeight*.66; let k = -1;
      lines.forEach((li, j) => { if (li.getBoundingClientRect().top < line) k = j; });
      if (k > lit) light(k);
      if (lit === lines.length - 1) removeEventListener('scroll', onScroll);
    };
    let ticking = false;
    const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; where(); }); };
    addEventListener('scroll', onScroll, { passive:true }); where();
  }
}

/* 3. The full notes open by themselves when you reach them (once) */
const tog = $('#notesToggle'), drawer = $('#notesDrawer');
if (tog && drawer && 'IntersectionObserver' in window){
  /* Opens a screen ahead of the reader, so nothing on screen moves when it does */
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    if (A.openNotesEarly) A.openNotesEarly(); else if (!drawer.classList.contains('open')) tog.click();
  }, { rootMargin: '0px 0px 100% 0px' }).observe(tog);
}

/* 4. Tools: the dials turn up one after another */
const knobs = $$('.knob');
if (knobs.length && 'IntersectionObserver' in window){
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    knobs.forEach((k, i) => setTimeout(() => { k.classList.add('turn'); setTimeout(() => k.classList.remove('turn'), 1200); }, i*220));
  }, { rootMargin: '0px 0px -35% 0px' }).observe(knobs[0].parentElement);
}

/* 5. The How I work card wakes up as it passes the middle */
const peek = $('#peek');
if (peek && 'IntersectionObserver' in window)
  new IntersectionObserver(([e]) => peek.classList.toggle('lit', e.isIntersecting), { rootMargin: '-30% 0px -40% 0px' }).observe(peek);

/* 6. Before the Netherlands: each print drops onto the wall as you reach it,
      then straightens up while you read it (and settles back afterwards) */
const pins = $$('#wall .pin');
if (pins.length && 'IntersectionObserver' in window && !reduce){
  html.classList.add('guided-wall');
  pins.forEach(p => p.style.setProperty('--d', 0));
  const drop = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); drop.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' });
  pins.forEach((p, i) => { p.style.setProperty('--k', i % 4); drop.observe(p); });
  const timers = new Map();
  const litIO = new IntersectionObserver(es => es.forEach(e => {
    clearTimeout(timers.get(e.target));
    if (e.isIntersecting) timers.set(e.target, setTimeout(() => e.target.classList.add('lit'), 250));
    else timers.set(e.target, setTimeout(() => e.target.classList.remove('lit'), 500));
  }), { rootMargin: '-22% 0px -32% 0px' });
  pins.forEach(p => litIO.observe(p));
}

/* 7. After hours: the records take turns playing, one at a time, at a calm pace */
const floor = $('#crateFloor'), list = $('#crateList');
const label = s => { const t = s.querySelector('.cover .t'); if (t && !s.dataset.title) s.dataset.title = t.textContent.trim(); };
const player = recs => stepper(k => recs.forEach((s, j) => s.classList.toggle('lit', j === k)), 1100);
if (ST){
  if (floor){
    const recs = $$('.sleeve', floor); recs.forEach(label); const p = player(recs);
    ScrollTrigger.create({ trigger: floor, start: 'top 92%', end: 'bottom 8%',
      onUpdate: st => p.set(Math.min(recs.length - 1, Math.floor(st.progress*recs.length))),
      onLeave: () => p.set(-1), onLeaveBack: () => p.set(-1) });
  }
  if (list){
    /* phones: the row of records glides along by itself while you scroll down */
    const recs = $$('.sleeve', list); recs.forEach(label);
    const p = stepper(k => {
      recs.forEach((s, j) => s.classList.toggle('lit', j === k));
      if (k >= 0 && list.offsetParent !== null){
        const s = recs[k]; list.style.scrollSnapType = 'none';
        list.scrollTo({ left: s.offsetLeft - (list.clientWidth - s.offsetWidth)/2, behavior: 'smooth' });
      }
    }, 1100);
    ScrollTrigger.create({ trigger: list, start: 'top 92%', end: 'bottom 5%',
      onUpdate: st => { if (list.offsetParent !== null) p.set(Math.min(recs.length - 1, Math.floor(st.progress*recs.length))); },
      onLeave: () => { list.style.scrollSnapType = ''; p.set(-1); }, onLeaveBack: () => { list.style.scrollSnapType = ''; p.set(-1); } });
  }
}
})();
