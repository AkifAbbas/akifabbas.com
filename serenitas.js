/* =========================================================
   Serenitas case study: Ozzy the guide, the live chat,
   the scrolling phone and the animated research pieces.
   ========================================================= */
(() => {
const { reduce, hasGsap, $, $$ } = window.APP;
const motion = hasGsap && !reduce;
let chatRun = 0, chatDone = false;

/* ---------- Ozzy, drawn in SVG so he can blink and wiggle ---------- */
const OZZY = `<svg class="ozzy-svg" viewBox="0 0 200 210" aria-hidden="true">
  <ellipse cx="100" cy="196" rx="54" ry="30" fill="#8DB4F8"/>
  <ellipse cx="100" cy="200" rx="30" ry="18" fill="#fff"/>
  <g class="ear-l"><circle cx="56" cy="62" r="38" fill="#7FA8F5"/><circle cx="58" cy="66" r="22" fill="#F59CC4"/></g>
  <g class="ear-r"><circle cx="144" cy="62" r="38" fill="#7FA8F5"/><circle cx="142" cy="66" r="22" fill="#F59CC4"/></g>
  <ellipse cx="100" cy="112" rx="66" ry="60" fill="#8DB4F8"/>
  <ellipse cx="60" cy="132" rx="11" ry="7" fill="#F59CC4" opacity=".85"/>
  <ellipse cx="140" cy="132" rx="11" ry="7" fill="#F59CC4" opacity=".85"/>
  <g class="lids" fill="none" stroke="#2A2350" stroke-width="5" stroke-linecap="round"><path d="M64 104q13 10 26 0"/><path d="M110 104q13 10 26 0"/></g>
  <g class="open"><circle cx="77" cy="104" r="7" fill="#2A2350"/><circle cx="123" cy="104" r="7" fill="#2A2350"/><circle cx="79" cy="101" r="2.2" fill="#fff"/><circle cx="125" cy="101" r="2.2" fill="#fff"/></g>
  <ellipse cx="100" cy="128" rx="13" ry="15" fill="#F2668E"/>
  <ellipse cx="96" cy="121" rx="4" ry="3" fill="#fff" opacity=".85"/>
</svg>`;
$$('[data-ozzy]').forEach(el => el.innerHTML = OZZY);

const blinkLoop = svg => {
  if (!motion) return;
  const wake = () => { svg.classList.add('awake'); setTimeout(() => svg.classList.remove('awake'), 900 + Math.random()*700); setTimeout(wake, 3500 + Math.random()*4000); };
  setTimeout(wake, 1500 + Math.random()*3000);
  const ears = () => {
    gsap.timeline()
      .to(svg.querySelector('.ear-l'), { rotate:-12, duration:.18, yoyo:true, repeat:3, ease:'sine.inOut' }, 0)
      .to(svg.querySelector('.ear-r'), { rotate:12, duration:.18, yoyo:true, repeat:3, ease:'sine.inOut' }, 0);
    setTimeout(ears, 5000 + Math.random()*5000);
  };
  setTimeout(ears, 2500);
};

/* ---------- Hero: clouds drift, Ozzy peeks over the band ---------- */
const CLOUD = id => `<svg viewBox="0 0 160 100"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8EC5FF"/><stop offset=".6" stop-color="#A99BFF"/><stop offset="1" stop-color="#E59BF0"/></linearGradient></defs><g fill="url(#${id})"><circle cx="50" cy="60" r="30"/><circle cx="85" cy="42" r="36"/><circle cx="120" cy="62" r="28"/><rect x="40" y="60" width="90" height="30" rx="15"/></g></svg>`;
const band = $('.p-band');
if (band){
  [['c1','cg1'],['c2','cg2']].forEach(([c,g]) => { const d = document.createElement('div'); d.className = 'cloud '+c; d.setAttribute('aria-hidden','true'); d.innerHTML = CLOUD(g); band.appendChild(d); });
  if (motion){
    gsap.to('.cloud.c1', { x:40, y:-8, duration:9, yoyo:true, repeat:-1, ease:'sine.inOut' });
    gsap.to('.cloud.c2', { x:-50, y:10, duration:11, yoyo:true, repeat:-1, ease:'sine.inOut' });
    gsap.from('.ozzy-peek', { yPercent:100, duration:1.2, delay:1, ease:'back.out(1.6)' });
    gsap.to('.ozzy-peek', { rotate:3, duration:2.4, yoyo:true, repeat:-1, ease:'sine.inOut', delay:2.2 });
  }
}
$$('.ozzy-svg').forEach(blinkLoop);

/* ---------- Ozzy guide: follows you through the chapters ---------- */
const guide = document.createElement('div');
guide.className = 'oz-guide';
guide.innerHTML = `<p class="bub" aria-live="polite"></p><button type="button" aria-label="Ozzy" data-cursor="Hi">${OZZY}</button>`;
document.body.appendChild(guide);
const gSvg = guide.querySelector('svg'), bub = guide.querySelector('.bub');
blinkLoop(gSvg);
let said = '';
const say = txt => {
  if (!txt || txt === said) return; said = txt;
  bub.classList.add('swap');
  setTimeout(() => { bub.textContent = txt; bub.classList.remove('swap'); }, 220);
  if (motion) gsap.fromTo(gSvg, { y:0 }, { y:-10, duration:.22, yoyo:true, repeat:1, ease:'power2.out' });
};
const extras = ['Hi. Breathe in for four, out for six.', 'Drink some water while you read.', 'You can tap Emergency any time in the app.', 'I like it when people scroll slowly.'];
guide.querySelector('button').addEventListener('click', () => {
  said = ''; say(extras[Math.floor(Math.random()*extras.length)]);
  if (motion) gsap.fromTo(gSvg, { rotate:-8 }, { rotate:8, duration:.12, yoyo:true, repeat:5, ease:'sine.inOut', onComplete:() => gsap.set(gSvg,{ rotate:0 }) });
});
const chapters = $$('[data-ozzy-say]');
const pickChapter = () => {
  const mid = innerHeight * .5;
  let cur = null;
  chapters.forEach(c => { const r = c.getBoundingClientRect(); if (r.top < mid && r.bottom > mid) cur = c; });
  const heroGone = $('.process').getBoundingClientRect().top < 120;
  const foot = $('.foot').getBoundingClientRect().top < innerHeight - 40;
  const sc = $('.sc').getBoundingClientRect(), onPhone = sc.top < mid && sc.bottom > mid;
  guide.classList.toggle('show', heroGone && !foot && !onPhone);
  if (cur) say(cur.dataset.ozzySay);
};
addEventListener('scroll', pickChapter, { passive:true });
pickChapter();

/* ---------- Framework tabs ---------- */
const tabs = $$('.fw-tabs button');
const fillMeters = panel => $$('.meter', panel).forEach(m => {
  const lv = +m.dataset.lv;
  $$('i', m).forEach((i, k) => {
    i.classList.toggle('on', k < lv);
    if (motion && k < lv) gsap.fromTo(i, { scaleX:0 }, { scaleX:1, duration:.5, delay:k*.12, ease:'power3.out' });
  });
});
tabs.forEach(b => b.addEventListener('click', () => {
  tabs.forEach(x => x.setAttribute('aria-selected', x === b));
  $$('.fw-panel').forEach(p => p.classList.toggle('on', p.id === 'fw-'+b.dataset.fw));
  fillMeters($('#fw-'+b.dataset.fw));
}));
fillMeters($('#fw-porter'));

/* ---------- Count-ups ---------- */
const countUp = el => {
  const to = +el.dataset.count, dec = +el.dataset.dec || 0, pre = el.dataset.prefix || '';
  const fmt = v => pre + v.toLocaleString('en-GB', { minimumFractionDigits:dec, maximumFractionDigits:dec });
  if (!motion){ el.textContent = fmt(to); return; }
  const o = { v:0 };
  gsap.to(o, { v:to, duration:1.4, ease:'power3.out', onUpdate:() => el.textContent = fmt(o.v),
    scrollTrigger:{ trigger:el, start:'top 85%', once:true } });
};
$$('[data-count]').forEach(countUp);

/* ---------- Forecast bars ---------- */
const fcs = $$('.fc'); const max = Math.max(...fcs.map(f => Math.abs(+f.dataset.v)));
fcs.forEach(f => {
  const h = (Math.abs(+f.dataset.v)/max*44).toFixed(1)+'%';
  f.style.setProperty('--h', h); f.querySelector('.bar').style.height = h;
});

if (!motion){
  setupScroller(); setupBoard(true); playChat(true); return;
}

/* ---------- Scroll-driven pieces ---------- */
gsap.from('.pains span', { scaleX:0, duration:.9, stagger:.07, ease:'power3.out', scrollTrigger:{ trigger:'.pains', start:'top 80%', once:true } });
gsap.from('.cmp .tick', { scale:0, duration:.4, stagger:.025, ease:'back.out(2)', scrollTrigger:{ trigger:'.cmp', start:'top 80%', once:true } });
gsap.from('.fc .bar', { scaleY:0, duration:1.1, stagger:.2, ease:'power3.out', scrollTrigger:{ trigger:'#forecast', start:'top 80%', once:true } });
gsap.from('.fc .val', { opacity:0, y:8, duration:.5, stagger:.2, delay:.6, scrollTrigger:{ trigger:'#forecast', start:'top 80%', once:true } });
const mobile = matchMedia('(max-width:900px)').matches;
gsap.to('#roadmap .line i', { [mobile ? 'scaleY' : 'scaleX']:1, ease:'none', scrollTrigger:{ trigger:'#roadmap', start:'top 80%', end:'bottom 55%', scrub:.6 } });
gsap.from('#roadmap .stop', { opacity:0, y:12, stagger:.15, duration:.6, ease:'power3.out', scrollTrigger:{ trigger:'#roadmap', start:'top 75%', once:true } });
gsap.from('.seg', { y:20, opacity:0, stagger:.1, duration:.7, ease:'power3.out', scrollTrigger:{ trigger:'.segs', start:'top 80%', once:true } });

setupScroller();
setupBoard(false);

/* ---------- Scrolling phone ---------- */
function setupScroller(){
  const steps = $$('.sc-steps .step'), scrs = $$('.scr'), dots = $$('.phone-dots i');
  let cur = -1;
  const show = n => {
    if (n === cur) return; cur = n;
    scrs.forEach((s, k) => s.classList.toggle('on', k === n));
    dots.forEach((d, k) => d.classList.toggle('on', k === n));
    steps.forEach((s, k) => s.classList.toggle('on', k === n));
    if (n === 4) playChat(false);
  };
  if (!motion){ steps.forEach(s => s.classList.add('on')); show(0); }
  steps.forEach((s, k) => {
    const sm = matchMedia('(max-width:900px)').matches;
    if (window.ScrollTrigger) ScrollTrigger.create({ trigger:s, start: sm ? 'top 82%' : 'top 55%', end: sm ? 'bottom 82%' : 'bottom 55%', onToggle:st => st.isActive && show(k) });
  });
  if (!window.ScrollTrigger) show(0);
  const rp = $('.replay'); if (rp) rp.addEventListener('click', () => playChat(false, true));
}

/* ---------- The chat with Ozzy ---------- */
function face(kind){
  const m = { sad:'M9 17q3-3 6 0', upset:'M9 17q3-2 6 0', flat:'M9 16h6', smile:'M9 14q3 3 6 0', grin:'M8.5 13.5q3.5 4.5 7 0z' }[kind];
  const brows = kind === 'upset' ? '<path d="M8 8.5l2.5 1M16 8.5l-2.5 1"/>' : '';
  return `<svg viewBox="0 0 24 24" fill="none" stroke="#2A2350" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/>${brows}<circle cx="9" cy="10.5" r=".9" fill="#2A2350"/><circle cx="15" cy="10.5" r=".9" fill="#2A2350"/><path d="${m}"${kind==='grin'?' fill="#2A2350"':''}/></svg>`;
}
function playChat(instant, force){
  const body = $('#chat .chat-body'); if (!body) return;
  if (chatDone && !force) return;
  const run = ++chatRun; chatDone = true;
  body.innerHTML = '';
  const script = [
    ['oz', 'Hello Danny. How are you today?'],
    ['me', 'A bit better than last time. But I still can\'t get past my anxiety in public.'],
    ['mood'],
    ['oz', 'Thanks for telling me. Busy places feel loud when your head already is.'],
    ['oz', 'Want to try a two-minute grounding exercise before you head out?'],
    ['chips']
  ];
  const add = (cls, html) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; body.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in'))); return d; };
  const make = ([who, txt]) => {
    if (who === 'mood'){
      const cols = ['#F4A09A','#F2B84E','#F2E14E','#4FD8E0','#4CD964'], kinds = ['sad','upset','flat','smile','grin'];
      return add('msg oz mood', `How are you doing today?<div class="faces">${kinds.map((k,i) => `<i style="background:${cols[i]}">${face(k)}</i>`).join('')}</div>`);
    }
    if (who === 'chips') return add('chips', '<span>Yes, let\'s try</span><span>Just talk</span>');
    return add('msg '+who, txt);
  };
  if (instant){ script.forEach(make); const f = $$('#chat .faces i')[2]; if (f) f.classList.add('pick'); return; }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  (async () => {
    for (const line of script){
      if (run !== chatRun) return;
      if (line[0] === 'oz' || line[0] === 'mood'){
        const t = add('typing', '<i></i><i></i><i></i>'); await wait(900); t.remove();
      } else await wait(line[0] === 'me' ? 1100 : 500);
      if (run !== chatRun) return;
      const el = make(line);
      if (line[0] === 'mood'){ await wait(1100); const f = el.querySelectorAll('.faces i')[2]; if (f) f.classList.add('pick'); await wait(500); }
      await wait(350);
    }
  })();
}

/* ---------- Scrum board: the semester runs as you scroll ---------- */
function setupBoard(staticEnd){
  const board = $('#board'); if (!board) return;
  const names = ['Choosing the idea','DESTEP','Five forces','SWOT','Value proposition','Segments','Competitors','Landing page','App prototype','Testing','Marketing plan','Financial plan'];
  const cards = names.map(n => { const c = document.createElement('div'); c.className = 'kcard'; c.innerHTML = `<i></i><span>${n}</span>`; board.appendChild(c); return c; });
  const cols = $$('.col', board), counters = { todo:$('[data-n="todo"]'), doing:$('[data-n="doing"]'), done:$('[data-n="done"]') };
  const N = cards.length;
  const place = p => {
    const br = board.getBoundingClientRect();
    const rects = cols.map(c => { const r = c.getBoundingClientRect(); return { x:r.left-br.left, y:r.top-br.top, w:r.width }; });
    const state = cards.map((c, i) => { const s = i/(N+3); return p < s ? 0 : p < s + 3/(N+3) ? 1 : 2; });
    const slot = [0,0,0], gap = innerWidth < 560 ? 33 : 36;
    cards.forEach((c, i) => {
      const st = state[i], r = rects[st], pad = innerWidth < 560 ? 4 : 10;
      c.style.width = (r.w - pad*2) + 'px';
      c.style.transform = `translate(${r.x + pad}px, ${r.y + 40 + slot[st]*gap}px)`;
      slot[st]++;
      c.classList.toggle('doing', st === 1); c.classList.toggle('done', st === 2);
    });
    counters.todo.textContent = slot[0]; counters.doing.textContent = slot[1]; counters.done.textContent = slot[2];
  };
  let last = staticEnd ? 1 : 0;
  place(last);
  addEventListener('resize', () => place(last));
  if (staticEnd || !window.ScrollTrigger) return;
  ScrollTrigger.create({ trigger:board, start:'top 75%', end:'bottom 30%', onUpdate:s => { last = s.progress; place(last); } });
}

addEventListener('load', () => window.ScrollTrigger && ScrollTrigger.refresh());
})();
