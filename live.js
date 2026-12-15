/* =========================================================
   Work: the project deck.
   A stack of live cards. The front card plays its scene,
   the rest wait fanned out behind it. Flick, drag, use the
   arrows or the list to move through them.
   Only transforms animate, so nothing reflows mid-motion.
   Add a project in config.js; its `tile` picks a scene below
   (unknown names fall back to 'placeholder').
   ========================================================= */
(() => {
const { S, t: tr, reduce, hasGsap, $, $$, asset } = window.APP;
const deck = $('#deck'), tabsEl = $('#deckTabs');
if (!deck || !tabsEl) return;
const P = (S.projects || []).map(p => ({ ...p, title:tr(p.title), tag:tr(p.tag), role:tr(p.role || ''), year:p.year || '' }));
const n = P.length; if (!n) return;
const anim = hasGsap && !reduce;

/* ---------- Scenes ---------- */
const OZZY = `<svg class="oz" viewBox="0 0 200 210" aria-hidden="true">
  <ellipse cx="100" cy="196" rx="54" ry="30" fill="#8DB4F8"/><ellipse cx="100" cy="200" rx="30" ry="18" fill="#fff"/>
  <g><circle cx="56" cy="62" r="38" fill="#7FA8F5"/><circle cx="58" cy="66" r="22" fill="#F59CC4"/></g>
  <g><circle cx="144" cy="62" r="38" fill="#7FA8F5"/><circle cx="142" cy="66" r="22" fill="#F59CC4"/></g>
  <ellipse cx="100" cy="112" rx="66" ry="60" fill="#8DB4F8"/>
  <ellipse cx="60" cy="132" rx="11" ry="7" fill="#F59CC4" opacity=".85"/><ellipse cx="140" cy="132" rx="11" ry="7" fill="#F59CC4" opacity=".85"/>
  <g class="lids" fill="none" stroke="#2A2350" stroke-width="5" stroke-linecap="round"><path d="M64 104q13 10 26 0"/><path d="M110 104q13 10 26 0"/></g>
  <g class="open"><circle cx="77" cy="104" r="7" fill="#2A2350"/><circle cx="123" cy="104" r="7" fill="#2A2350"/><circle cx="79" cy="101" r="2.2" fill="#fff"/><circle cx="125" cy="101" r="2.2" fill="#fff"/></g>
  <ellipse cx="100" cy="128" rx="13" ry="15" fill="#F2668E"/><ellipse cx="96" cy="121" rx="4" ry="3" fill="#fff" opacity=".85"/>
</svg>`;
const FACES = ['#F4A09A','#F2B84E','#F2E14E','#4FD8E0','#4CD964'];

const SCENES = {
  serenitas(el){
    el.innerHTML = `<div class="sc-ser"><i class="sky s1"></i><i class="sky s2"></i><div class="ser-oz">${OZZY}</div><div class="ser-chat"></div></div>`;
    const chat = el.querySelector('.ser-chat'), oz = el.querySelector('.oz');
    const lines = [['oz','Hi. How are you today?'],['me','A bit better than yesterday.'],['mood'],['oz','Small steps count. Want a two-minute reset?']];
    const bubble = l => {
      const d = document.createElement('div');
      if (l[0] === 'mood'){ d.className = 'b oz mood'; d.innerHTML = FACES.map(c => `<i style="background:${c}"></i>`).join(''); }
      else { d.className = 'b ' + l[0]; d.textContent = l[1]; }
      return d;
    };
    const still = () => { chat.innerHTML = ''; lines.forEach(l => { const b = bubble(l); b.classList.add('in'); chat.appendChild(b); }); chat.querySelector('.mood i:nth-child(3)').classList.add('pick'); };
    still();
    if (reduce) return { play(){}, pause(){} };
    let timers = [], running = false, blinkT = null;
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const blink = () => { oz.classList.add('awake'); setTimeout(() => oz.classList.remove('awake'), 800); blinkT = setTimeout(blink, 3200 + Math.random()*2500); };
    const loop = () => {
      chat.innerHTML = ''; let t = 250;
      lines.forEach(l => {
        if (l[0] !== 'me'){ at(t, () => { const ty = document.createElement('div'); ty.className = 'b oz typing in'; ty.innerHTML = '<i></i><i></i><i></i>'; chat.appendChild(ty); }); t += 800; }
        at(t, () => { const ty = chat.querySelector('.typing'); if (ty) ty.remove(); const b = bubble(l); chat.appendChild(b); requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add('in'))); });
        t += l[0] === 'mood' ? 900 : 1100;
        if (l[0] === 'mood') at(t - 300, () => { const f = chat.querySelector('.mood i:nth-child(3)'); if (f) f.classList.add('pick'); });
      });
      at(t + 2400, () => chat.classList.add('fade'));
      at(t + 3000, () => { chat.classList.remove('fade'); if (running) loop(); });
    };
    return {
      play(){ if (running) return; running = true; loop(); blink(); },
      pause(){ running = false; timers.forEach(clearTimeout); timers = []; clearTimeout(blinkT); chat.classList.remove('fade'); still(); }
    };
  },
  damen(el){
    el.innerHTML = `<div class="sc-dm"><div class="dm-page"><i class="t"></i><i class="h"><b>Knowledge Base</b></i><i class="s"></i><span class="c"><i></i><i></i><i></i><i></i></span></div><div class="dm-fig"><i class="t"></i><i class="h"></i><i class="s"></i><span class="c"><i></i><i></i><i></i><i></i></span></div><span class="dm-line"></span><span class="dm-tag l">Figma</span><span class="dm-tag r">Code</span></div>`;
    return { play(){ el.classList.add('run'); }, pause(){ el.classList.remove('run'); } };
  },
  miles(el){
    const img = n => `<img src="${asset('assets/img/miles/' + n + '.webp')}" alt="" width="437" height="850">`;
    el.innerHTML = `<div class="sc-ml"><div class="ml-ph"><span class="a">${img('home-regular')}</span><span class="b">${img('home-low')}</span></div><div class="ml-w"><i class="ml-h"></i><b>72</b><small>BPM</small></div><div class="ml-e"><i></i></div></div>`;
    const w = el.querySelector('.ml-w b'); let t = null, low = false, beat = null, r = 72;
    const flip = () => { low = !low; el.classList.toggle('low', low); t = setTimeout(flip, 2600); };
    return {
      play(){ if (reduce || t) return; flip(); beat = setInterval(() => { r = low ? Math.max(66, r - 1) : Math.min(84, r + 1); w.textContent = r; }, 260); },
      pause(){ clearTimeout(t); clearInterval(beat); t = null; low = false; el.classList.remove('low'); }
    };
  },
  clingendael(el){
    const fps = ['redwood','thuja','linde','oak','zilverlinde','taxodium'], inks = ['#A8322B','#3F6470','#6B6B22','#5E3F63','#B5562F','#2F4A3F'];
    el.innerHTML = `<div class="sc-cl"><div class="cl-sheet"><b>PASSPORT</b><span>Clingendael</span><i class="cl-slot"><i class="cl-ink"></i></i></div><div class="cl-st"><i></i><i></i><i></i></div><div class="cl-count"></div></div>`;
    const ink = el.querySelector('.cl-ink'), cnt = el.querySelector('.cl-count'), sc = el.querySelector('.sc-cl');
    let k = 0, t = null;
    const set = j => { ink.style.setProperty('--fp', `url(${new URL(asset('assets/img/clingendael/fp-' + fps[j] + '.webp'), location.href).href})`); ink.style.background = inks[j]; cnt.textContent = (j+1) + ' / 6'; };
    set(0);
    const loop = () => { sc.classList.remove('hit'); void sc.offsetWidth; set(k); sc.classList.add('hit'); k = (k+1) % 6; t = setTimeout(loop, 2400); };
    return { play(){ if (reduce){ sc.classList.add('hit'); return; } if (!t) loop(); }, pause(){ clearTimeout(t); t = null; } };
  },
  placeholder(el){
    el.innerHTML = `<div class="sc-ph"><div class="ph-win"><i class="k1"></i><i class="k2"></i><i class="k3"></i><i class="k4"></i><i class="k5"></i><i class="k6"></i></div><span class="ph-tag">${tr('Case study on its way')}</span></div>`;
    return { play(){ el.classList.add('run'); }, pause(){ el.classList.remove('run'); } };
  }
};

/* ---------- Build cards and the list ---------- */
deck.innerHTML = ''; tabsEl.innerHTML = '';
tabsEl.setAttribute('role', 'tablist'); tabsEl.setAttribute('aria-label', tr('Projects'));
const cards = [], tabs = [], scenes = [];
P.forEach((p, i) => {
  const href = `work/${p.slug}.html`;
  const c = document.createElement('article');
  c.className = 'dcard'; c.style.setProperty('--c', p.colour);
  c.setAttribute('aria-label', `${p.no} ${p.title}`);
  c.innerHTML = `<div class="card-scene" id="scene-${p.slug}"></div>
    <div class="card-foot"><span class="mono no">${p.no}</span><h3>${p.title}</h3>
    <p>${[p.tag, p.role, p.year].filter(Boolean).join(' · ')}</p>
    <a class="pill" href="${href}" data-track data-vt-for="scene-${p.slug}" data-cursor="Open">${tr('Open case study')}</a>
    <div class="card-sum"><p>${tr(p.summary || '')}</p></div></div>`;
  deck.appendChild(c); cards.push(c);
  scenes.push((SCENES[p.tile] || SCENES.placeholder)(c.querySelector('.card-scene'), p));

  const li = document.createElement('li'); li.setAttribute('role', 'presentation');
  li.innerHTML = `<button class="dk-tab" type="button" role="tab" style="--c:${p.colour}" data-cursor="Show"><span class="no mono">${p.no}</span><b>${p.title}</b><small>${p.tag}</small></button>`;
  tabsEl.appendChild(li); const b = li.firstElementChild; tabs.push(b);
  b.addEventListener('click', () => jump(i));
});
$('#deckAll').textContent = String(n).padStart(2, '0');

/* ---------- Stack geometry ---------- */
let order = P.map((_, i) => i);
const slot = k => {
  const W = deck.clientWidth, H = deck.clientHeight, small = W < 520;
  const kk = Math.min(k, 3);
  return { x: W*(small ? .03 : .04)*kk, y: -H*(small ? .012 : .018)*kk, rotation: kk*(small ? 1.6 : 2.2), scale: 1 - kk*.045, dim: Math.min(.6, kk*.2), hidden: k > 3 };
};
const flying = new Set();   /* cards mid flip: their stacking and motion are left alone */
function place(instant){
  order.forEach((idx, k) => {
    const c = cards[idx], s = slot(k);
    c.classList.toggle('front', k === 0);
    c.setAttribute('aria-hidden', k !== 0); c.querySelector('a.pill').tabIndex = k === 0 ? 0 : -1;
    if (flying.has(c)) return;
    c.style.zIndex = n - k; c.style.setProperty('--dim', s.dim);
    const to = { x:s.x, y:s.y, rotation:s.rotation, scale:s.scale, opacity: s.hidden ? 0 : 1 };
    if (!anim || instant) hasGsap ? gsap.set(c, to) : c.style.transform = `translate(${s.x}px,${s.y}px) rotate(${s.rotation}deg) scale(${s.scale})`;
    else gsap.to(c, { ...to, duration:.7, ease:'power3.out', overwrite:'auto' });
  });
  const f = order[0];
  tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === f); t.tabIndex = j === f ? 0 : -1; });
  $('#deckNow').textContent = P[f].no;
  if (matchMedia('(max-width:1000px)').matches){ const t = tabs[f].parentElement; tabsEl.scrollTo({ left: t.offsetLeft - (tabsEl.clientWidth - t.offsetWidth)/2, behavior: anim && !instant ? 'smooth' : 'auto' }); }   /* scroll the strip only, never the page */
  playFront();
}

/* ---------- Scenes run only on the front card, and only while visible ---------- */
let inView = false;
function playFront(){ scenes.forEach((s, j) => (inView && j === order[0]) ? s.play() : s.pause()); }
new IntersectionObserver(([e]) => { inView = e.isIntersecting; playFront(); }, { threshold:.25 }).observe(deck);

/* ---------- Moving through the deck ---------- */
let busy = false;
function next(dir = -1){
  if (busy) return;
  const f = order.shift(); order.push(f);
  const c = cards[f], W = deck.clientWidth;
  if (!anim){ place(true); return; }
  busy = true;
  gsap.killTweensOf(c);
  flying.add(c);
  c.style.zIndex = n + 1; c.style.setProperty('--dim', 0);
  place(false);                       /* the rest of the stack moves up underneath */
  gsap.to(c, { x: dir*W*.75, y: 24, rotation: dir*14, duration:.38, ease:'power2.in', onComplete(){
    flying.delete(c);
    place(false);                     /* then it tucks in at the back, in its real stacking order */
    busy = false;
  }});
}
function prev(){
  if (busy) return;
  const b = order.pop(); order.unshift(b);
  const c = cards[b], W = deck.clientWidth;
  if (!anim){ place(true); return; }
  busy = true;
  gsap.killTweensOf(c); flying.delete(c);
  gsap.set(c, { x: -W*.75, y: 24, rotation: -14, scale: 1, opacity: 1 });
  place(false);
  setTimeout(() => busy = false, 380);
}
function jump(i){
  if (order[0] === i) return;
  const k = order.indexOf(i);
  order = order.slice(k).concat(order.slice(0, k));
  place(false);
}
window.APP.deck = { n, jump, front: () => order[0] };   /* the scroll guide flips the deck as you scroll */
$('#deckNext').addEventListener('click', () => next());
$('#deckPrev').addEventListener('click', prev);
deck.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight'){ e.preventDefault(); next(); }
  if (e.key === 'ArrowLeft'){ e.preventDefault(); prev(); }
});
tabsEl.addEventListener('keydown', e => {
  const f = order[0];
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown'){ e.preventDefault(); jump((f+1)%n); tabs[order[0]].focus(); }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp'){ e.preventDefault(); jump((f-1+n)%n); tabs[order[0]].focus(); }
});

/* ---------- Drag or flick the front card; tap a back card to bring it forward ---------- */
let drag = null, justDragged = false;
deck.addEventListener('pointerdown', e => {
  const c = e.target.closest('.dcard'); if (!c || e.target.closest('a,button')) return;
  if (!c.classList.contains('front')) return;
  drag = { c, x0:e.clientX, y0:e.clientY, dx:0, id:e.pointerId, moved:false, base:slot(0) };
  c.setPointerCapture(e.pointerId); c.classList.add('drag');
});
deck.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  drag.dx = e.clientX - drag.x0;
  if (Math.abs(drag.dx) > 6) drag.moved = true;
  if (hasGsap) gsap.set(drag.c, { x: drag.base.x + drag.dx, rotation: drag.base.rotation + drag.dx*.035 });
});
const endDrag = e => {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null; d.c.classList.remove('drag');
  if (d.moved){ justDragged = true; setTimeout(() => justDragged = false, 60); }
  if (Math.abs(d.dx) > Math.min(90, deck.clientWidth*.18)) next(d.dx < 0 ? -1 : 1);
  else if (!d.moved) d.c.querySelector('a.pill').click();
  else place(false);
};
deck.addEventListener('pointerup', endDrag);
deck.addEventListener('pointercancel', e => { if (drag && e.pointerId === drag.id){ drag.c.classList.remove('drag'); drag = null; place(false); } });
deck.addEventListener('click', e => {
  if (justDragged){ justDragged = false; return; }
  const c = e.target.closest('.dcard');
  if (c && !c.classList.contains('front')) jump(cards.indexOf(c));
});
addEventListener('resize', () => place(true));
place(true);

/* ---------- Entrance: the cards deal themselves in ---------- */
if (anim && window.ScrollTrigger){
  gsap.set(cards, { opacity:0, x:'+=60', y:'+=40', rotation:'+=8' });
  ScrollTrigger.create({ trigger:deck, start:'top 80%', once:true, onEnter(){
    order.slice().reverse().forEach((idx, j) => {
      const k = n - 1 - j, s = slot(k);
      gsap.to(cards[idx], { opacity: s.hidden ? 0 : 1, x:s.x, y:s.y, rotation:s.rotation, duration:.8, delay:j*.12, ease:'power3.out' });
    });
    gsap.from('.dk-tab', { opacity:0, x:-16, duration:.6, stagger:.07, ease:'power3.out' });
  }});
}
})();
