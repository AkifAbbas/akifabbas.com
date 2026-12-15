/* =========================================================
   Brand: the Eye contact mark (two A's for Akif Abbas)
   - [data-mark]        the mark, pupils follow the cursor
   - [data-label]       spinning record label with the mark
   - [data-tracklist]   A1 Akif / A2 Abbas / no B-sides sticker
   ========================================================= */
(() => {
const L = 'M0,92 L0,32 Q0,0 32,0 L56,0 Q80,0 80,24 L80,110 L58,110 L58,82 Q58,74 50,74 L32,74 Q24,74 24,82 L24,110 L18,110 Z M32,36 a14,14 0 1,0 28,0 a14,14 0 1,0 -28,0 Z';
const R = 'M172,92 L172,32 Q172,0 140,0 L116,0 Q92,0 92,24 L92,110 L114,110 L114,82 Q114,74 122,74 L140,74 Q148,74 148,82 L148,110 L154,110 Z M112,36 a14,14 0 1,0 28,0 a14,14 0 1,0 -28,0 Z';
const EYE_L = [46,36], EYE_R = [126,36], REACH = 7;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function mark(){
  return `<svg class="aa" viewBox="0 0 172 110" aria-hidden="true" focusable="false">
    <path class="aa-l" fill-rule="evenodd" d="${L}"/>
    <path class="aa-r" fill-rule="evenodd" d="${R}"/>
    <g class="aa-g aa-gl" transform="translate(7 0)"><circle class="aa-p aa-pl" cx="${EYE_L[0]}" cy="${EYE_L[1]}" r="7"/></g>
    <g class="aa-g aa-gr" transform="translate(-7 0)"><circle class="aa-p aa-pr" cx="${EYE_R[0]}" cy="${EYE_R[1]}" r="7"/></g>
  </svg>`;
}

let uid = 0;
function label(ring, centre){
  const id = 'ring' + (++uid);
  ring = ring || 'AKIF ABBAS ● DESIGN WITH EYE CONTACT ● NO B-SIDES ●';
  const parts = ring.split('●').map(s => s.trim()).filter(Boolean);
  const txt = parts.map(p => `${p} <tspan class="rl-dot">●</tspan> `).join('');
  return `<svg class="rl" viewBox="0 0 320 320" aria-hidden="true" focusable="false">
    <defs><path id="${id}" d="M160,160 m-122,0 a122,122 0 1,1 244,0 a122,122 0 1,1 -244,0"/></defs>
    <circle cx="160" cy="160" r="158" class="rl-bg"/>
    <circle cx="160" cy="160" r="150" class="rl-line"/>
    <circle cx="160" cy="160" r="104" class="rl-line"/>
    <g transform="translate(160,160)"><g class="rl-spin"><g transform="translate(-160,-160)">
      <text class="rl-text" textLength="752" lengthAdjust="spacing"><textPath href="#${id}">${txt}</textPath></text>
    </g></g></g>
    <g transform="translate(103,124) scale(.66)">${mark().replace(/<svg[^>]*>|<\/svg>/g,'')}</g>
    <text x="160" y="232" text-anchor="middle" class="rl-centre">${centre || 'SIDE A · 128 BPM'}</text>
  </svg>`;
}

function tracklist(){
  const t = s => (window.I18N && window.I18N[s] !== undefined ? window.I18N[s] : s);
  return `<div class="tk" aria-label="Akif Abbas">
    <div class="tk-mark">${mark()}</div>
    <ul>
      <li><b>A1</b><span>Akif</span><i>${t('first name')}</i></li>
      <li><b>A2</b><span>Abbas</span><i>${t('surname')}</i></li>
      <li class="no"><b>B</b><span>${t('no B-sides')}</span><i>${t('every track counts')}</i></li>
    </ul></div>`;
}

function render(root=document){
  root.querySelectorAll('[data-mark]:not([data-done])').forEach(el => { el.innerHTML = mark(); el.dataset.done='1'; });
  root.querySelectorAll('[data-label]:not([data-done])').forEach(el => { el.innerHTML = label(el.dataset.ring, el.dataset.centre); el.dataset.done='1'; });
  root.querySelectorAll('[data-tracklist]:not([data-done])').forEach(el => { el.innerHTML = tracklist(); el.dataset.done='1'; });
}
render();

/* ---------- Pupils follow the cursor, then return to eye contact ---------- */
const rest = { l:[REACH,0], r:[-REACH,0] };            // looking at each other
function setPupils(svg, l, r){
  svg.querySelector('.aa-gl').style.transform = `translate(${l[0]}px,${l[1]}px)`;
  svg.querySelector('.aa-gr').style.transform = `translate(${r[0]}px,${r[1]}px)`;
}
function aim(svg, x, y){
  const b = svg.getBoundingClientRect();
  if (b.bottom < 0 || b.top > innerHeight || !b.width) return;
  const s = b.width/172;
  const look = ([ex,ey]) => {
    const dx = x-(b.left+ex*s), dy = y-(b.top+ey*s), d = Math.hypot(dx,dy) || 1;
    const k = Math.min(1, d/(60*s+40));
    return [dx/d*REACH*k, dy/d*REACH*k*.8];
  };
  setPupils(svg, look(EYE_L), look(EYE_R));
}
const all = () => document.querySelectorAll('svg.aa');
all().forEach(svg => setPupils(svg, rest.l, rest.r));

if (!reduce){
  let mx=0, my=0, raf=0, idle=0;
  const tick = () => { raf=0; all().forEach(svg => aim(svg, mx, my)); };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mx=e.clientX; my=e.clientY; if (!raf) raf=requestAnimationFrame(tick);
    clearTimeout(idle); idle=setTimeout(() => all().forEach(svg => setPupils(svg, rest.l, rest.r)), 1800);
  }, { passive:true });
  document.addEventListener('mouseleave', () => all().forEach(svg => setPupils(svg, rest.l, rest.r)));
  /* Blink now and then */
  const blink = () => {
    all().forEach(svg => { svg.classList.add('blink'); setTimeout(() => svg.classList.remove('blink'), 140); });
    setTimeout(blink, 3500 + Math.random()*4000);
  };
  setTimeout(blink, 2500);
}

window.BRAND = { mark, label, tracklist, render, setPupils, rest };
})();
