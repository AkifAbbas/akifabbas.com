/* =========================================================
   Damen case study: the plotted ship, the Figma to code
   split and the WAVE token cascade.
   ========================================================= */
(() => {
const { reduce, hasGsap, $, $$ } = window.APP;
const motion = hasGsap && !reduce;

/* ---------- Hero: the ship is drawn like a plotter, then a line keeps scanning ---------- */
const ship = $('.ship'), plot = $('.plot'), band = $('.p-band');
if (ship && motion){
  const lines = $$('path', ship);
  lines.forEach(p => { const L = p.getTotalLength ? p.getTotalLength() : 1000; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
  gsap.to(lines, { strokeDashoffset:0, duration:2.2, stagger:.06, ease:'power2.inOut', delay:.4,
    onComplete(){ lines.forEach(p => { if (!p.classList.contains('f')) p.style.strokeDasharray = ''; }); $$('.l.f', ship).forEach(p => p.style.strokeDasharray = '4 5'); } });
  gsap.from($$('text', ship), { opacity:0, duration:.6, stagger:.15, delay:2.2 });
  gsap.from('.chips-float span', { opacity:0, x:20, duration:.6, stagger:.12, delay:1.4, ease:'power3.out' });
  /* moves with transform, not left, so the scanning line never re-lays out the page */
  if (plot){ plot.style.left = '0'; gsap.fromTo(plot, { x: 0 }, { x: () => band.clientWidth, duration:5.5, ease:'none', repeat:-1, delay:.4, invalidateOnRefresh:true }); }
} else if (plot) plot.style.display = 'none';

/* ---------- Figma to code: same page, two skins ---------- */
const split = $('#split');
if (split){
  const kb = (fig) => `<div class="kb">
    <div class="kb-top" ${fig ? 'data-ln="Header / Desktop"' : ''}><span class="kb-logo">MyDamen</span><span class="kb-nav"><span>Vessels</span><span>Documents</span><span>Support</span></span></div>
    <div class="kb-hero" ${fig ? 'data-ln="Hero / Brand"' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 8c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5-1M2 13c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5-1M2 18c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5-1"/></svg><b>Knowledge Base</b>${fig ? '<span class="redline" style="right:3cqi;bottom:1cqi">pad 48</span>' : ''}</div>
    <div class="kb-body" ${fig ? 'data-ln="Card / Search"' : ''}>
      <h4>How can we help you?</h4>
      <div class="kb-search" ${fig ? 'data-ln="Input / Default"' : ''}><span>Ask anything</span><span>⌕</span></div>
      <div class="kb-cards">
        ${['Getting started','Manuals and technical papers','Webinars and trainings','General questions'].map((t,i) => `<button type="button" tabindex="${fig ? -1 : 0}" ${fig && i===0 ? 'data-ln="Card / Category"' : ''}><i></i>${t}</button>`).join('')}
      </div>
      ${fig ? '<span class="redline" style="left:50%;bottom:-1.6cqi;transform:translateX(-50%)">gap 24</span>' : ''}
    </div>
    <div class="kb-out" ${fig ? 'data-ln="Results / Grid"' : ''}><span></span><span></span><span></span><span></span><span></span><span></span></div>
  </div>`;
  $('.layer.code', split).innerHTML = kb(false);
  $('.layer.fig', split).innerHTML = kb(true);
  const cards = $$('.layer.code .kb-cards button', split);
  cards.forEach(b => b.addEventListener('click', () => { cards.forEach(c => c.classList.toggle('sel', c === b)); }));

  const handle = $('.split-handle button', split);
  let x = 52;
  const set = v => { x = Math.max(2, Math.min(98, v)); split.style.setProperty('--x', x + '%'); handle.setAttribute('aria-valuenow', Math.round(x)); };
  let drag = false;
  const fromEvent = e => { const r = split.getBoundingClientRect(); set((e.clientX - r.left)/r.width*100); };
  handle.addEventListener('pointerdown', e => { drag = true; handle.setPointerCapture(e.pointerId); e.preventDefault(); });
  handle.addEventListener('pointermove', e => { if (drag) fromEvent(e); });
  handle.addEventListener('pointerup', () => drag = false);
  handle.addEventListener('pointercancel', () => drag = false);
  /* Pressing on the Figma side moves the line there too */
  $('.layer.fig', split).addEventListener('pointerdown', e => { fromEvent(e); });
  handle.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft'){ e.preventDefault(); set(x - 5); }
    if (e.key === 'ArrowRight'){ e.preventDefault(); set(x + 5); }
    if (e.key === 'Home'){ e.preventDefault(); set(2); }
    if (e.key === 'End'){ e.preventDefault(); set(98); }
  });
  /* A small hint sweep the first time it scrolls into view */
  if (motion && window.ScrollTrigger){
    ScrollTrigger.create({ trigger:split, start:'top 70%', once:true, onEnter(){
      const o = { v:52 };
      gsap.timeline().to(o, { v:22, duration:.9, ease:'power2.inOut', onUpdate:() => set(o.v) })
        .to(o, { v:80, duration:1.2, ease:'power2.inOut', onUpdate:() => set(o.v) })
        .to(o, { v:52, duration:.9, ease:'power2.inOut', onUpdate:() => set(o.v) });
    }});
  }
}

/* ---------- WAVE token cascade ---------- */
const cascade = $('#cascade');
if (cascade){
  const FAM = [
    { id:'damen-blue', name:'damen-blue', role:'primary', base:'#2546B1' },
    { id:'sunset-orange', name:'sunset-orange', role:'accent', base:'#FA7247' },
    { id:'light-blue', name:'light-blue', role:'information', base:'#2F8FD8' },
    { id:'seaweed-green', name:'seaweed-green', role:'success', base:'#1F9A73' },
    { id:'signal-red', name:'signal-red', role:'error', base:'#D63A3F' },
    { id:'neutral', name:'neutral', role:'neutral', base:'#5A6478' }
  ];
  const hex = h => [1,3,5].map(i => parseInt(h.slice(i, i+2), 16));
  const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v)*t).toString(16).padStart(2, '0')).join('');
  const ramp = base => ({ 50:mix(base,'#ffffff',.92), 100:mix(base,'#ffffff',.84), 200:mix(base,'#ffffff',.66), 300:mix(base,'#ffffff',.46), 400:mix(base,'#ffffff',.24),
    500:base, 600:mix(base,'#000000',.14), 700:mix(base,'#000000',.28), 800:mix(base,'#000000',.44), 900:mix(base,'#000000',.6), 950:mix(base,'#000000',.74) });
  const steps = [50,100,200,300,400,500,600,700,800,900,950];

  const box = $('.cc-prims', cascade);
  FAM.forEach((f, i) => {
    const r = ramp(f.base);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'fam'; b.dataset.i = i; b.setAttribute('aria-pressed', i === 0);
    b.style.setProperty('--f', f.base);
    b.innerHTML = `<span class="sw"></span><b>${f.name}</b><span class="ramp">${steps.map(s => `<i style="background:${r[s]}"></i>`).join('')}</span>`;
    box.appendChild(b);
  });

  /* Semantic map: which primitive step each role reads, per theme */
  const MAP = {
    light:{ band:['p',600], act:['p',500], hov:['p',600], focus:['p',400], link:['p',600], badge:['p',100], badgetx:['p',800], bg:'#ffffff', tx:'#0E1B3D', bandtx:'#ffffff' },
    dark: { band:['p',950], act:['p',500], hov:['p',400], focus:['p',300], link:['p',300], badge:['p',900], badgetx:['p',100], bg:'#0E1530', tx:'#E6ECFF', bandtx:'#ffffff' }
  };
  let fam = 0, mode = 'light';
  const prev = $('#prev');
  const wires = $('.cc-wires', cascade);

  function apply(pulse){
    const r = ramp(FAM[fam].base), m = MAP[mode], v = k => r[m[k][1]];
    const set = (n, c) => prev.style.setProperty(n, c);
    set('--pband', v('band')); set('--pact', v('act')); set('--phov', v('hov')); set('--pacv', r[mode === 'light' ? 700 : 600]);
    set('--pfocus', v('focus')); set('--plink', v('link')); set('--pbadge', v('badge')); set('--pbadgetx', v('badgetx'));
    set('--pbg', m.bg); set('--ptx', m.tx); set('--pbandtx', m.bandtx);
    $$('.sem', cascade).forEach(s => {
      const k = s.dataset.k, step = m[k][1];
      s.querySelector('[data-r]').textContent = `${FAM[fam].role}/${step}`;
      s.querySelector('i').style.setProperty('--v', r[step]);
      if (pulse){ s.classList.remove('hit'); void s.offsetWidth; s.classList.add('hit'); setTimeout(() => s.classList.remove('hit'), 900); }
    });
    $$('.fam', cascade).forEach((b, i) => b.setAttribute('aria-pressed', i === fam));
    draw(pulse);
  }

  /* Wires: from the chosen family to each semantic token, and on to the component part it styles */
  function draw(pulse){
    if (getComputedStyle(wires).display === 'none') return;
    const cr = cascade.getBoundingClientRect();
    const pt = (el, side) => { const r = el.getBoundingClientRect(); return [side === 'r' ? r.right - cr.left : r.left - cr.left, r.top + r.height/2 - cr.top]; };
    const famEl = $$('.fam', cascade)[fam];
    let d = '';
    const path = (a, b) => { const mx = (a[0] + b[0])/2; return `<path class="${pulse !== false ? 'live' : ''}" d="M${a[0]} ${a[1]} C${mx} ${a[1]}, ${mx} ${b[1]}, ${b[0]} ${b[1]}"/>`; };
    $$('.sem', cascade).forEach(s => {
      d += path(pt(famEl, 'r'), pt(s, 'l'));
      const target = $(`[data-w="${s.dataset.k}"]`, prev) || (s.dataset.k === 'hov' ? $('[data-w="act"]', prev) : null);
      if (target) d += path(pt(s, 'r'), pt(target, 'l'));
    });
    wires.setAttribute('viewBox', `0 0 ${cr.width} ${cr.height}`);
    wires.innerHTML = d;
  }

  box.addEventListener('click', e => { const b = e.target.closest('.fam'); if (!b) return; fam = +b.dataset.i; apply(true); });
  $$('.modes button', cascade).forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.mode; $$('.modes button', cascade).forEach(x => x.setAttribute('aria-pressed', x === b)); apply(true);
  }));
  addEventListener('resize', () => draw(true));
  apply(false);
  /* Light the wires once the section is reached */
  if ('IntersectionObserver' in window) new IntersectionObserver(([e], o) => { if (e.isIntersecting){ draw(true); o.disconnect(); } }, { threshold:.3 }).observe(cascade);
  addEventListener('load', () => draw(true));
}
})();
