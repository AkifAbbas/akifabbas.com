/* =========================================================
   Miles case study: energy day chart, energy mode switch,
   round 1/2 iteration toggle and the Miles watch guide.
   ========================================================= */
(() => {
const { reduce, $, $$ } = window.APP;

/* ---------- Energy day chart (journal data, anonymised) ---------- */
const day = [['08:00',4],['09:00',3],['10:00',2],['11:30',5],['13:00',3],['14:30',2],['16:00',1],['18:00',3],['20:00',2],['22:00',1]];
const svg = $('#eday svg');
if (svg){
  const NS = 'http://www.w3.org/2000/svg', W = 640, H = 260, L = 34, R = 14, T = 16, B = 34;
  const toMin = t => { const [h,m] = t.split(':').map(Number); return h*60+m; };
  const x0 = toMin('08:00'), x1 = toMin('22:00');
  const X = t => L + (toMin(t)-x0)/(x1-x0)*(W-L-R);
  const Y = v => T + (1 - v/6)*(H-T-B);
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const g = $('.grid', svg);
  [0,2,4,6].forEach(v => { el('line',{x1:L,x2:W-R,y1:Y(v),y2:Y(v)},g); el('text',{x:L-10,y:Y(v)+4,'text-anchor':'end'},g).textContent = v; });
  ['08:00','11:30','16:00','22:00'].forEach(t => { el('text',{x:X(t),y:H-10,'text-anchor':'middle'},g).textContent = t; });
  const pts = day.map(([t,v]) => [X(t),Y(v)]);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i=1;i<pts.length;i++){ const [a,b] = pts[i-1], [c,e] = pts[i], m = (a+c)/2; d += ` C${m},${b} ${m},${e} ${c},${e}`; }
  const ln = $('.ln', svg), area = $('.area', svg);
  ln.setAttribute('d', d);
  area.setAttribute('d', d + ` L${pts.at(-1)[0]},${Y(0)} L${pts[0][0]},${Y(0)} Z`);
  const pg = $('.pts', svg);
  day.forEach(([t,v],i) => {
    const c = el('circle',{cx:pts[i][0],cy:pts[i][1],r:5},pg);
    if (t==='16:00'){ c.setAttribute('class','crash'); const tx = el('text',{x:pts[i][0],y:pts[i][1]-14,'text-anchor':'middle',class:'cr'},pg); tx.textContent = 'Crash'; }
    if (t==='11:30'){ const tx = el('text',{x:pts[i][0],y:pts[i][1]-14,'text-anchor':'middle',class:'lb'},pg); tx.textContent = 'Short burst'; }
  });
  if (!reduce){
    const len = ln.getTotalLength();
    ln.style.strokeDasharray = len; ln.style.strokeDashoffset = len;
    area.style.opacity = 0; pg.style.opacity = 0;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io.disconnect();
      ln.style.transition = 'stroke-dashoffset 2.4s cubic-bezier(.65,0,.35,1)'; ln.style.strokeDashoffset = 0;
      area.style.transition = 'opacity 1s 1.6s'; area.style.opacity = 1;
      pg.style.transition = 'opacity .6s 2s'; pg.style.opacity = 1;
    }), { threshold:.4 });
    io.observe(svg);
  }
}

/* ---------- Generic two-state toggle ---------- */
function toggle(box, attr, auto){
  if (!box) return;
  const btns = $$('.toggle button', box);
  let touched = false, timer;
  const set = v => { box.dataset[attr] = v; btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset[attr] === v))); };
  btns.forEach(b => b.addEventListener('click', () => { touched = true; clearInterval(timer); set(b.dataset[attr]); }));
  if (auto && !reduce){
    const io = new IntersectionObserver(es => es.forEach(e => {
      clearInterval(timer);
      if (e.isIntersecting && !touched) timer = setInterval(() => set(box.dataset[attr] === auto[0] ? auto[1] : auto[0]), 3200);
    }), { threshold:.5 });
    io.observe(box);
  }
}
toggle($('#modesw'), 'm', ['reg','low']);
toggle($('#iter'), 'r', ['2','1']);

/* ---------- The Miles watch guide ---------- */
const chapters = $$('[data-watch-say]');
if (chapters.length){
  const wg = document.createElement('div');
  wg.className = 'wg'; wg.setAttribute('aria-live','polite');
  wg.innerHTML = `<p class="bub"></p><button type="button" aria-label="Miles watch guide" data-cursor="Watch">
<svg class="watch" viewBox="0 0 120 150" aria-hidden="true">
<rect x="34" y="0" width="52" height="34" rx="8" fill="#2B3A33"/><rect x="34" y="116" width="52" height="34" rx="8" fill="#2B3A33"/>
<circle cx="60" cy="75" r="46" fill="#8A97A0"/><circle cx="60" cy="75" r="40" fill="#14201B"/>
<circle class="ring" cx="60" cy="75" r="36"/>
<path class="heart" d="M60 60c-3-6-13-5-13 2 0 6 8 10 13 15 5-5 13-9 13-15 0-7-10-8-13-2z" transform="translate(0,-8)"/>
<text class="bpm" x="60" y="94" text-anchor="middle">72</text><text class="unit" x="60" y="105" text-anchor="middle">BPM</text>
</svg></button>`;
  document.body.appendChild(wg);
  const bub = $('.bub', wg), bpm = $('.bpm', wg);
  let rate = 72, target = 72, hidden = false, current = '', quietT;
  $('button', wg).addEventListener('click', () => { if (wg.classList.contains('quiet')){ wg.classList.remove('quiet'); clearTimeout(quietT); quietT = setTimeout(() => wg.classList.add('quiet'), 5000); } else { hidden = true; wg.classList.remove('show'); } });
  const say = (txt, alert) => {
    if (hidden || txt === current) return;
    current = txt; wg.classList.toggle('alert', !!alert);
    target = alert ? 102 : 72;
    bub.classList.add('swap');
    setTimeout(() => { bub.textContent = txt; bub.classList.remove('swap'); }, reduce ? 0 : 260);
    wg.classList.add('show'); wg.classList.remove('quiet');
    clearTimeout(quietT); quietT = setTimeout(() => wg.classList.add('quiet'), 5000);
  };
  setInterval(() => {
    if (rate !== target) rate += Math.sign(target - rate) * Math.min(3, Math.abs(target - rate));
    const jitter = reduce ? 0 : Math.round(Math.random()*2 - 1);
    bpm.textContent = rate + jitter;
  }, 220);
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) say(e.target.dataset.watchSay, e.target.id === 'safety');
  }), { rootMargin:'-40% 0px -45% 0px' });
  chapters.forEach(c => io.observe(c));
  window.addEventListener('scroll', () => { if (scrollY < innerHeight*.5){ wg.classList.remove('show'); current = ''; } }, { passive:true });
}
})();
