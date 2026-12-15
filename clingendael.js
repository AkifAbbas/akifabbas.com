/* =========================================================
   Clingendael case study: six passports that get stamped
   with each tree's real bark fingerprint, a collector counter,
   the bark/fingerprint compare and the journey trail.
   ========================================================= */
(() => {
const { reduce, asset, $, $$ } = window.APP;
const IMG = n => asset(`assets/img/clingendael/${n}.webp`);

const TREES = [
  { k:'redwood',     no:370, name:'Chinese Dawn Redwood', lat:'Metasequoia glyptostroboides', from:'China',               age:56,  dia:'50 to 75 cm',  ink:'#A8322B', post:'BEIJING',  line:'Thought extinct, then found again in 1944.' },
  { k:'thuja',       no:868, name:'Western Arborvitae',   lat:'Thuja occidentalis',           from:'North America',       age:205, dia:'50 to 75 cm',  ink:'#3F6470', post:'1956',     line:'Here since the early 1800s, before the Japanese garden.' },
  { k:'linde',       no:258, name:'Gewone linde',         lat:'Tilia × europaea',             from:'Europe',              age:105, dia:'over 100 cm',  ink:'#6B6B22', post:'70',       line:'Every summer its blossoms hum with bees.', mon:true },
  { k:'oak',         no:910, name:'Zomereik',             lat:'Quercus robur',                from:'Europe',              age:145, dia:'over 100 cm',  ink:'#5E3F63', post:'SVERIGE',  line:'Over 400 species depend on a single oak.', mon:true },
  { k:'zilverlinde', no:734, name:'Zilverlinde',          lat:'Tilia tomentosa',              from:'Southeast Europe',    age:145, dia:'75 to 100 cm', ink:'#B5562F', post:'30',       line:'A flicker of silver in its crown is a hello.', mon:true },
  { k:'taxodium',    no:575, name:'Moerascypres',         lat:'Taxodium distichum',           from:'Southeastern USA',    age:68,  dia:'50 to 75 cm',  ink:'#2F4A3F', post:'USA',      line:'A swamp tree that took root in a Dutch garden.' }
];

const crest = `<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="currentColor"><path d="M20 6c2 2 2 5 0 7-2-2-2-5 0-7z"/><path d="M20 13c-6-4-13-3-17 1 4 1 7 3 9 6-3 0-5 1-7 3 4 1 8 1 11-1v6l-3 5h14l-3-5v-6c3 2 7 2 11 1-2-2-4-3-7-3 2-3 5-5 9-6-4-4-11-5-17-1z"/></g></svg>`;
const stampSvg = `<svg viewBox="0 0 100 120" aria-hidden="true">
  <defs><linearGradient id="wood" x1="0" x2="1"><stop offset="0" stop-color="#6B4A2E"/><stop offset=".5" stop-color="#9A7048"/><stop offset="1" stop-color="#5A3D25"/></linearGradient>
  <linearGradient id="pla" x1="0" x2="1"><stop offset="0" stop-color="#B9B6AE"/><stop offset=".5" stop-color="#E4E1D8"/><stop offset="1" stop-color="#A9A69E"/></linearGradient></defs>
  <ellipse cx="50" cy="20" rx="22" ry="18" fill="url(#wood)"/><rect x="42" y="34" width="16" height="34" rx="4" fill="url(#wood)"/>
  <rect x="10" y="66" width="80" height="34" rx="6" fill="url(#pla)"/><rect x="10" y="96" width="80" height="10" rx="3" fill="#8E8B83"/></svg>`;

/* ---------- Build the passports ---------- */
const grid = $('#passGrid');
if (!grid) return;
grid.innerHTML = TREES.map((t, i) => `
<article class="pass" style="--ink:${t.ink}" data-i="${i}">
  <span class="post" aria-hidden="true"><i>${t.post}</i></span>
  <header>${crest}<b>PASSPORT</b><span>C.N. R M.S · No. ${t.no}</span></header>
  <div class="pid">
    <img loading="lazy" src="${IMG('bark-' + t.k)}" alt="Bark of the ${t.name}" width="460" height="680"/>
    <dl>
      <dt>Tree type</dt><dd>${t.name}<br><i>${t.lat}</i></dd>
      <dt>Origin</dt><dd>${t.from}</dd>
      <dt>Age</dt><dd>${t.age} years${t.mon ? ' · Monumental' : ''}</dd>
      <dt>Stem diameter</dt><dd>${t.dia}</dd>
    </dl>
  </div>
  <p class="pline">${t.line}</p>
  <button class="pslot" type="button" aria-label="Stamp the ${t.name} passport" data-cursor="Stamp">
    <span>Stamp here</span><i class="ink" style="--fp:url(${IMG('fp-' + t.k)})"></i>
    <span class="stamper">${stampSvg}</span>
  </button>
  <footer>Clingendael Nature Passport · Know your trees</footer>
</article>`).join('');
const cards = $$('.pass', grid);

/* ---------- Collector counter ---------- */
const col = document.createElement('a');
col.className = 'collect'; col.href = '#trees'; col.setAttribute('aria-live', 'polite'); col.dataset.cursor = 'Trees';
col.innerHTML = `<b>0 / 6</b><span>fingerprints</span><ol>${TREES.map(t => `<li style="--ink:${t.ink}"><i style="--fp:url(${IMG('fp-' + t.k)})"></i></li>`).join('')}</ol>`;
document.body.appendChild(col);
const got = new Set();
function count(i){
  if (got.has(i)) return;
  got.add(i);
  $$('li', col)[i].classList.add('on');
  $('b', col).textContent = `${got.size} / 6`;
  col.classList.remove('pop'); void col.offsetWidth; col.classList.add('pop');
}
const trees = $('#trees'), outcome = $('#outcome');
function showCol(){
  const r = trees.getBoundingClientRect();
  const past = outcome && outcome.getBoundingClientRect().top < innerHeight*.6;
  col.classList.toggle('show', r.top < innerHeight*.7 && !past);
}
addEventListener('scroll', showCol, { passive:true }); showCol();

/* ---------- Stamping ---------- */
function stamp(card, again){
  const i = +card.dataset.i, ink = $('.ink', card), st = $('.stamper', card);
  const r = (Math.random()*16 - 8).toFixed(1) + 'deg';
  if (reduce || !st.animate){
    ink.style.setProperty('--r', r); card.classList.add('done'); count(i); return;
  }
  if (card._busy) return; card._busy = true;
  if (again){ card.classList.remove('done'); }
  const fall = st.animate([
    { transform:'translate(-50%,-170%) rotate(-10deg)', opacity:0 },
    { transform:'translate(-50%,-150%) rotate(-6deg)', opacity:1, offset:.3 },
    { transform:'translate(-50%,8%) rotate(0deg) scale(1,.9)', opacity:1, offset:.72 },
    { transform:'translate(-50%,4%) rotate(0deg) scale(1,1)', opacity:1, offset:.82 },
    { transform:'translate(-50%,-190%) rotate(8deg)', opacity:0 }
  ], { duration:1250, easing:'cubic-bezier(.5,0,.4,1)' });
  setTimeout(() => {
    ink.style.setProperty('--r', r);
    ink.animate([{ opacity:0, transform:`rotate(${r}) scale(1.08)` }, { opacity:.92, transform:`rotate(${r}) scale(1)` }], { duration:260, easing:'ease-out' });
    card.classList.add('done'); count(i);
    $('.pslot', card).animate([{ transform:'translateY(0)' }, { transform:'translateY(3px)' }, { transform:'translateY(0)' }], { duration:220 });
  }, 880);
  fall.onfinish = () => { card._busy = false; };
}
cards.forEach(c => $('.pslot', c).addEventListener('click', () => stamp(c, c.classList.contains('done'))));
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  io.unobserve(e.target);
  const delay = (+e.target.dataset.i % 3) * 260;
  setTimeout(() => stamp(e.target), delay);
}), { threshold:.6 });
cards.forEach(c => io.observe(c));

/* ---------- Bark / fingerprint compare ---------- */
const cmp = $('#cmp');
if (cmp){
  const inp = $('input', cmp);
  const set = v => cmp.style.setProperty('--x', v + '%');
  inp.addEventListener('input', () => set(inp.value));
  if (!reduce){
    let done = false;
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting || done) return; done = true; o.disconnect();
      const t0 = performance.now();
      const tick = now => { const p = Math.min(1, (now - t0)/1800); const v = 50 + Math.sin(p*Math.PI*2)*30*(1-p); set(v.toFixed(1)); inp.value = v; if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, { threshold:.6 }).observe(cmp);
  }
}

/* ---------- Journey trail draws when it comes into view ---------- */
const trail = $('#trail');
if (trail){
  if (reduce) trail.classList.add('in');
  else new IntersectionObserver(([e], o) => { if (e.isIntersecting){ trail.classList.add('in'); o.disconnect(); } }, { threshold:.4 }).observe(trail);
}
})();
