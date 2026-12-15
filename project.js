/* =========================================================
   Project page: header from config.js, process playhead,
   dry/wet switches, next track
   ========================================================= */
(() => {
const { S, t: tr, reduce, hasGsap, wavePath, reveals, $, $$ } = window.APP;
const list = S.projects || [];
const slug = document.body.dataset.slug;
const i = Math.max(0, list.findIndex(p => p.slug === slug));
const p = list[i], next = list[(i+1) % list.length];
document.documentElement.style.setProperty('--c', p.colour);

/* Header values come from config.js, so titles stay in sync everywhere */
const set = (k, v) => $$(`[data-p="${k}"]`).forEach(e => e.textContent = v);
set('no', p.no); set('title', tr(p.title)); set('tag', tr(p.tag)); set('summary', tr(p.summary));
set('metric', p.metric.value); set('metric-label', tr(p.metric.label));
document.title = `${tr(p.title)} · Akif Abbas`;
$('#bandWave').setAttribute('d', wavePath(i*31+3, 140));

$$('.t-right nav a').forEach(a => { const q = list.find(x => a.getAttribute('href') === `${x.slug}.html`); if (q) a.textContent = q.title; });

/* Next track */
const nt = $('#nextTrack');
nt.href = `${next.slug}.html`; nt.style.setProperty('--c', next.colour);
$('#nextTitle').textContent = tr(next.title);

/* Dry / wet switches */
$$('.dw').forEach(fig => {
  const btn = fig.querySelector('.dw-switch');
  const setWet = on => { fig.dataset.wet = on; btn.setAttribute('aria-checked', on); };
  btn.addEventListener('click', () => setWet(fig.dataset.wet !== 'true'));
  if (!reduce && 'IntersectionObserver' in window){
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting){ setTimeout(() => setWet(true), 700); io.disconnect(); } }, { threshold:.6 });
    io.observe(fig);
  } else setWet(true);
});

/* User testing: rounds line fills, findings strike through and show the change */
{
  const items = $$('.ut-rounds, .ut-row');
  if ('IntersectionObserver' in window && !reduce){
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold:.6 });
    items.forEach(el => io.observe(el));
  } else items.forEach(el => el.classList.add('in'));
}

if (!hasGsap || reduce){ $$('.proc-track a').forEach(a => a.classList.add('on')); return; }

/* Intro */
gsap.from('.p-band', { clipPath:'inset(0 100% 0 0 round 18px)', duration:1.1, ease:'power4.inOut' });
gsap.from('.p-title h1', { yPercent:40, opacity:0, duration:1, ease:'power4.out', delay:.2 });
gsap.from('.p-facts > div', { y:16, opacity:0, duration:.6, stagger:.06, ease:'power3.out', delay:.4 });

/* Playhead across the header band follows the whole page */
ScrollTrigger.create({ start:0, end:'max', onUpdate:s => { $('.p-band .ph-head').style.left = (s.progress*100)+'%'; } });

/* Process stages fill as you read each chapter */
$$('.proc-track a').forEach(a => {
  const ch = $(a.getAttribute('href'));
  if (!ch) return;
  const fillEl = a.querySelector('.fill');
  ScrollTrigger.create({
    trigger: ch, start:'top 60%', end:'bottom 60%',
    onUpdate: s => gsap.set(fillEl, { scaleX: s.progress }),
    onToggle: s => a.classList.toggle('on', s.isActive),
    onLeave: () => gsap.set(fillEl, { scaleX:1 }),
    onLeaveBack: () => gsap.set(fillEl, { scaleX:0 })
  });
  a.addEventListener('click', e => { e.preventDefault(); window.APP.scrollToEl(ch); });
});
reveals();
addEventListener('load', () => ScrollTrigger.refresh());
})();
