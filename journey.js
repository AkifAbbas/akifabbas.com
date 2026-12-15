/* =========================================================
   JOURNEY: the homepage as one continuous scroll
   ---------------------------------------------------------
   1. The thread. The hero's waveform folds into one line at the
      ticker. That line carries on down the page, drawn as you
      scroll: it frames the work, rests in the margin during About,
      travels from Baku to The Hague, drops like a needle onto a
      record in After hours, and signs off under the coffee.
   2. The eye. Two chapter changes happen through the eye:
      the Work deck opens like eyelids parting, and the lights
      go down for After hours (and back up for Contact) in a blink.
   3. The room. The background warms a little for Roots and turns
      to night for After hours.
   Reduced motion: the thread is drawn in full, no blinks, colours
   change with a short fade.
   ========================================================= */
(() => {
const { $, $$, reduce } = window.APP || {};
const main = document.querySelector('main');
const hero = document.querySelector('.hero');
if (!main || !hero || !document.querySelector('#side-work')) return;

const html = document.documentElement;
const NS = 'http://www.w3.org/2000/svg';
html.classList.add('jr');

/* ---------- Layers ---------- */
const room = document.createElement('div'); room.className = 'jr-room'; room.setAttribute('aria-hidden','true');
const svg = document.createElementNS(NS, 'svg'); svg.classList.add('jr-thread'); svg.setAttribute('aria-hidden','true');
main.prepend(room); main.append(svg);   /* the line sits above the night backdrop of After hours */
/* The frame around the Work deck lives inside the deck's pinned holder, so it moves with the
   deck by itself: nothing to recalculate while the page scrolls, nothing to fall behind */
const hold = (window.APP || {}).deckHold;
const svgPin = hold ? document.createElementNS(NS, 'svg') : null;
if (svgPin){ svgPin.classList.add('jr-thread', 'jr-pinned'); svgPin.setAttribute('aria-hidden','true'); hold.append(svgPin); }
const lids = document.createElement('div'); lids.className = 'jr-lids'; lids.setAttribute('aria-hidden','true');
lids.innerHTML = '<i class="jr-lid up"></i><i class="jr-lid lo"></i>';
document.body.appendChild(lids);
const lidUp = lids.children[0], lidLo = lids.children[1];

/* ---------- Geometry helpers ---------- */
let mainTop = 0;
/* Entrance animations move things with transforms while we measure; take those out */
const shiftY = el => { let y = 0; for (let n = el; n && n !== main; n = n.parentElement){ const t = getComputedStyle(n).transform; if (t && t !== 'none'){ const m = new DOMMatrixReadOnly(t); y += m.m42; } } return y; };
const box = el => { const r = el.getBoundingClientRect(), dy = shiftY(el); return { l:r.left, r:r.right, t:r.top + scrollY - mainTop - dy, b:r.bottom + scrollY - mainTop - dy, w:r.width, h:r.height }; };
const visible = el => el && el.offsetParent !== null && el.getBoundingClientRect().height > 0;
const f = n => n.toFixed(1);

/* A hand-drawn vertical run: gentle waves instead of a ruler line */
const wavy = (x, y0, y1, amp = 7, period = 340) => {
  let d = '', y = y0, side = 1;
  const n = Math.max(1, Math.round((y1 - y0) / period)), step = (y1 - y0) / n;
  for (let i = 0; i < n; i++){
    const ya = y + step*.33, yb = y + step*.66, ye = y + step;
    d += ` C${f(x + amp*side)},${f(ya)} ${f(x + amp*side)},${f(yb)} ${f(x)},${f(ye)}`;
    y = ye; side *= -1;
  }
  return d;
};

/* ---------- Build the path for the current layout ---------- */
let segs = [], labels = [], pen, penPin, vh = innerHeight, pinG = null, pinFrom = 0, pinLen = 0;
const build = () => {
  vh = innerHeight;
  mainTop = main.getBoundingClientRect().top + scrollY;
  const W = document.documentElement.clientWidth;
  const H = main.scrollHeight;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('width', W); svg.setAttribute('height', H);
  svg.innerHTML = '';
  segs = []; labels = [];

  const pad = parseFloat(getComputedStyle(document.querySelector('.sec-head') || main).paddingLeft) || 40;
  const gx = W - Math.max(10, pad*.5), lx = Math.max(10, pad*.5);
  const tick = document.querySelector('.ticker'), deck = $('#deck'), about = $('#about'),
        rootsLede = document.querySelector('.roots-lede'), roots = $('#roots'), side = $('#side-work'),
        floor = $('#crateFloor'), list = $('#crateList'), contact = $('#contact'),
        cta = document.querySelector('.bounce h2 a');
  if (!tick || !deck || !about || !roots || !contact) return;

  /* If the deck happens to be held in place right now, measure it where it sits in the page */
  const st0 = (window.APP || {}).deckPin, held = st0 && scrollY > st0.start && scrollY < st0.end ? scrollY - st0.start : 0;
  const T = box(tick), D = box(deck), R = box(roots), S = box(side), C = box(contact);
  D.t -= held; D.b -= held;
  const maxS = document.documentElement.scrollHeight - vh - 8;
  /* Each stretch starts drawing only once the one before it is finished, so the line is
     always one connected stroke, however fast the page is moved */
  let prevB = -Infinity;
  const add = (d, a, b, cls = '', pin = false) => {
    b = Math.min(b + mainTop, maxS); a = Math.max(Math.min(a + mainTop, b - 40), prevB);
    if (b - a < 40) b = a + 40;
    prevB = b; segs.push({ d, a, b, cls, pin });
  };


  /* While the Work deck is pinned the frame rides along with it */
  const st = (window.APP || {}).deckPin;
  pinFrom = st ? st.start : 0; pinLen = st ? Math.max(0, st.end - st.start) : 0;
  const L = pinLen;
  /* 1. Out of the ticker, down the right margin to the Work deck */
  const y0 = T.b, fl = Math.max(lx + 8, D.l - 22), ft = D.t - 22, fb = D.b + 22, rr = 26;
  add(`M${f(gx)},${f(y0)}` + wavy(gx, y0, ft - rr, 6, 260) + ` Q${f(gx)},${f(ft)} ${f(gx - rr)},${f(ft)}`,
      y0 - vh*.62, st ? pinFrom - mainTop : ft - vh*.62, '', true);
  /* 2. The frame: along the top, down the side, back along the bottom */
  add(`M${f(gx - rr)},${f(ft)} L${f(fl + rr)},${f(ft)} Q${f(fl)},${f(ft)} ${f(fl)},${f(ft + rr)} L${f(fl)},${f(fb - rr)} Q${f(fl)},${f(fb)} ${f(fl + rr)},${f(fb)} L${f(gx - rr)},${f(fb)} Q${f(gx)},${f(fb)} ${f(gx)},${f(fb + rr)}`,
      st ? pinFrom - mainTop : ft - vh*.62, st ? pinFrom + pinLen - mainTop : ft - vh*.12, 'frame', true);   /* drawn while the deck flips */

  /* 3. Quiet: About runs in the margin */
  const lede = rootsLede ? box(rootsLede) : { b: R.t + 260 };
  const yr = lede.b + 66;
  add(`M${f(gx)},${f(fb + rr + L)}` + wavy(gx, fb + rr + L, yr - 60, 8, 420) + ` Q${f(gx)},${f(yr)} ${f(gx - 60)},${f(yr)}`,
      fb + rr + L - vh*.62, yr - vh*.62);

  /* 4. The route: Baku (east, right) to The Hague (west, left) */
  const span = gx - lx - 120, mid = (gx - 60 + lx + 60) / 2;
  add(`M${f(gx - 60)},${f(yr)} C${f(gx - 60 - span*.25)},${f(yr - 46)} ${f(mid + span*.12)},${f(yr + 52)} ${f(mid)},${f(yr + 10)} S${f(lx + 60 + span*.1)},${f(yr - 40)} ${f(lx + 60)},${f(yr + 6)} Q${f(lx)},${f(yr + 30)} ${f(lx)},${f(yr + 90)}`,
      yr - vh*.72, yr - vh*.36, 'route');
  labels.push({ x: gx - 64, y: yr - 18, txt: 'Baku', anchor: 'end', seg: segs.length - 1, at: .04 });
  labels.push({ x: lx + 70, y: yr - 26, txt: 'The Hague', anchor: 'start', seg: segs.length - 1, at: .9 });
  segs[segs.length - 1].dots = [[gx - 60, yr], [lx + 60, yr + 6]];

  /* 5. Down the left margin, then a needle drop onto the record */
  const rec = visible(floor) ? box(floor) : visible(list) ? box(list) : S;
  const cx = visible(floor) ? (rec.l + rec.r) / 2 : Math.min(W - 70, rec.l + rec.w*.75),
        cy = visible(floor) ? (rec.t + rec.b) / 2 : rec.t + Math.min(rec.h, 300)*.5;
  const Rad = visible(floor) ? Math.min(rec.w, rec.h) * .42 : Math.min(110, W*.25);
  const yd = Math.max(S.t + 40, rec.t + 10);   /* stay in the margin until past the heading */
  add(`M${f(lx)},${f(yr + 90)}` + wavy(lx, yr + 90, yd, 7, 380) + ` C${f(lx)},${f(yd + Rad*.6)} ${f(cx - Rad*1.1)},${f(cy + Rad*.2)} ${f(cx)},${f(cy)}`,
      yr + 90 - vh*.62, cy - vh*.55);
  /* 6. The grooves: spiral outwards from the spindle */
  let d = `M${f(cx)},${f(cy)}`; const turns = 3.25, steps = 150;
  for (let i = 1; i <= steps; i++){
    const k = i / steps, a = k*turns*Math.PI*2 - Math.PI/2, r = 6 + k*(Rad - 6);
    d += ` L${f(cx + Math.cos(a)*r)},${f(cy + Math.sin(a)*r)}`;
  }
  add(d, cy - vh*.55, cy - vh*.2, 'groove');
  const ex = cx + Math.cos(turns*Math.PI*2 - Math.PI/2)*Rad, ey = cy + Math.sin(turns*Math.PI*2 - Math.PI/2)*Rad;

  /* 7. Out of the record and under the coffee */
  if (cta){
    const rs = cta.getClientRects(), last = rs[rs.length - 1];
    const ux0 = last.left + 4, ux1 = last.right - 4, uy = last.bottom + scrollY - mainTop - shiftY(cta) + 6;
    /* Back to the right margin, down to the coffee line, then in from the right underneath it */
    const ue = Math.min(gx - 70, ux1 + 36);
    add(`M${f(ex)},${f(ey)} C${f(ex + 60)},${f(ey + 200)} ${f(gx)},${f(C.t - 120)} ${f(gx)},${f(C.t)}` +
        wavy(gx, C.t, uy - 50, 6, 260) + ` Q${f(gx)},${f(uy)} ${f(gx - 50)},${f(uy)} L${f(ue)},${f(uy)}`,
        ey - vh*.55, uy - vh*.72);
    add(`M${f(ue)},${f(uy)} C${f(ux1 - (ux1 - ux0)*.25)},${f(uy + 9)} ${f(ux0 + (ux1 - ux0)*.35)},${f(uy - 9)} ${f(ux0)},${f(uy + 2)}`,
        uy - vh*.72, uy - vh*.56, 'swash');
  }

  /* Draw: a soft glow underneath, the line on top */
  pinG = document.createElementNS(NS, 'g');
  if (svgPin && st && pinLen > 0){
    /* Same drawing coordinates as the page-wide line, shifted to the holder's corner */
    const hb = box(hold); hb.t -= held;
    svgPin.innerHTML = ''; svgPin.setAttribute('width', W); svgPin.setAttribute('height', 10);
    svgPin.style.left = (-hb.l) + 'px'; svgPin.style.top = (-hb.t) + 'px';
    svgPin.append(pinG);
  } else { if (svgPin) svgPin.innerHTML = ''; svg.append(pinG); }
  segs.forEach(s => {
    const g = document.createElementNS(NS, 'path'); g.setAttribute('d', s.d); g.setAttribute('class', 'jr-glow ' + s.cls);
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', s.d); p.setAttribute('class', 'jr-line ' + s.cls);
    (s.pin ? pinG : svg).append(g, p);
    s.len = p.getTotalLength(); s.el = p; s.glow = g; s.p = -1;
    [p, g].forEach(e => { e.style.strokeDasharray = `${s.len} ${s.len}`; e.style.strokeDashoffset = s.len; });
    (s.dots || []).forEach(([x, y]) => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 4.5); c.setAttribute('class', 'jr-dot'); svg.append(c); s.dotEls = (s.dotEls || []).concat(c); });
  });
  labels.forEach(l => {
    const tx = document.createElementNS(NS, 'text'); tx.setAttribute('x', l.x); tx.setAttribute('y', l.y);
    tx.setAttribute('text-anchor', l.anchor); tx.setAttribute('class', 'jr-label'); tx.textContent = l.txt; svg.append(tx); l.el = tx;
  });
  pen = document.createElementNS(NS, 'circle'); pen.setAttribute('r', 4); pen.setAttribute('class', 'jr-pen'); svg.append(pen);
  penPin = pen.cloneNode(); pinG.append(penPin);

  /* Chapter marks for the room and the blinks */
  marks.roots = R.t + mainTop; marks.side = S.t + mainTop; marks.contact = C.t + mainTop;
  marks.work = D.t + mainTop;
  update(true);
};

/* ---------- Scroll: draw, tint, blink ---------- */
const marks = {};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = k => k*k*(3 - 2*k);
const dk = $('.dk') || $('#deck');
const tints = {
  dark:  { base:[15,15,14], warm:[22,18,13] },
  light: { base:[243,239,230], warm:[244,234,214] }
};
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v)*k));
let night = false, lastBlink = 0;

const setNight = on => {
  if (on === night) return; night = on;
  html.classList.toggle('jr-night', on);
};

/* The ink follows the scroll with a short ease. Scrolling normally it keeps right up;
   dragging the scrollbar or flinging, it sweeps quickly to where you are instead of
   stuttering. Everything else (tint, blinks) still reads the true scroll position. */
let inkY = scrollY, inkRaf = 0, inkT = 0;
const inkStep = now => {
  inkRaf = 0;
  const target = scrollY, dt = Math.min(64, now - (inkT || now - 16)); inkT = now;
  let gap = target - inkY;
  if (Math.abs(gap) > vh*1.5) { inkY = target - Math.sign(gap)*vh*1.5; gap = target - inkY; }   /* a huge jump: start the sweep close by */
  inkY += gap * (1 - Math.pow(1 - .2, dt / 16.7));
  if (Math.abs(target - inkY) < .5) inkY = target;
  draw();
  if (inkY !== target) inkRaf = requestAnimationFrame(inkStep); else inkT = 0;
};
const ink = () => { if (!inkRaf) inkRaf = requestAnimationFrame(inkStep); };

const draw = (force) => {
  const y = reduce ? scrollY : inkY;
  let active = null;
  segs.forEach(s => {
    const p = reduce ? 1 : clamp((y - s.a) / Math.max(1, s.b - s.a));
    if (!force && Math.abs(p - s.p) < .0005) return;
    s.p = p;
    const off = s.len * (1 - p);
    s.el.style.strokeDashoffset = off; s.glow.style.strokeDashoffset = off;
    (s.dotEls || []).forEach((c, i) => c.classList.toggle('on', p > (i ? .97 : .02)));
  });
  segs.forEach(s => { if (s.p > 0 && s.p < 1) active = s; });
  labels.forEach(l => l.el.classList.toggle('on', segs[l.seg] && segs[l.seg].p >= l.at));
  if (pen){
    const inPin = active && active.pin && active.el.parentNode === pinG && pinG.parentNode === svgPin;
    const use = inPin ? penPin : pen, other = inPin ? pen : penPin;
    other.classList.remove('on');
    if (active && !reduce){ const pt = active.el.getPointAtLength(active.len*active.p), oy = active.pin && !inPin ? clamp(y - pinFrom, 0, pinLen) : 0; use.setAttribute('cx', pt.x); use.setAttribute('cy', pt.y + oy); use.classList.add('on'); }
    else use.classList.remove('on');
  }
  /* Without a holder (rare), the frame group is moved along by hand as before */
  if (pinG && pinG.parentNode === svg) pinG.setAttribute('transform', `translate(0 ${clamp(y - pinFrom, 0, pinLen).toFixed(1)})`);
};

const update = (force) => {
  const y = scrollY, mid = y + vh*.5;
  if (force){ inkY = y; draw(true); } else ink();

  /* The deck opens like eyelids parting */
  if (dk && marks.work && !reduce){
    const k = ease(clamp((y + vh*.92 - marks.work) / (vh*.55)));
    if (k >= 1) dk.classList.remove('jr-eye'), dk.style.removeProperty('--jr-o');
    else { dk.classList.add('jr-eye'); dk.style.setProperty('--jr-o', k.toFixed(3)); }
  }

  /* The room: warm for Roots */
  const theme = html.dataset.theme === 'light' ? 'light' : 'dark', tt = tints[theme];
  const warm = clamp((mid - marks.roots + vh*.2) / (vh*.5)) * (1 - clamp((mid - marks.side + vh*.25) / (vh*.3)));
  room.style.backgroundColor = `rgb(${mix(tt.base, tt.warm, ease(warm))})`;

  /* Blinks at the edges of After hours */
  const blinkAt = [marks.side - vh*.5, marks.contact - vh*.3];   /* the second blink waits until the records have played */
  let c = 0, which = -1;
  blinkAt.forEach((cAt, i) => {
    const h = vh*.24, dd = Math.abs(y - cAt), k = clamp((h - dd) / (h*.72));
    if (k > c){ c = k; which = i; }
  });
  if (!reduce){
    /* Dragging the scrollbar or flinging fast: skip the blink instead of flashing black */
    const now = performance.now(), dt = Math.max(1, now - (update.t || now - 16)), v = Math.abs(y - (update.y ?? y)) / dt;
    update.t = now; update.y = y;
    if (v > 3) update.fastUntil = now + 300;
    const e = now < (update.fastUntil || 0) ? 0 : ease(c);
    lidUp.style.transform = `scaleY(${e.toFixed(3)})`; lidLo.style.transform = `scaleY(${e.toFixed(3)})`;
    lids.classList.toggle('on', e > 0.001);
    if (e > .96 && performance.now() - lastBlink > 600){ lastBlink = performance.now(); dispatchEvent(new CustomEvent('eyeblink')); }
    /* Only switch the lights while the eye is shut, or when well clear of the edges */
    setNight(y > blinkAt[0] && y < blinkAt[1]);
  } else {
    setNight(y > blinkAt[0] && y < blinkAt[1]);
  }
};

let ticking = false;
addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; update(); }); }, { passive:true });
let rt;
/* Rebuild on the next frame whenever the layout moves (notes opening, photos expanding), so the line never lags behind */
const rebuild = () => { if (rt) return; rt = requestAnimationFrame(() => { rt = 0; build(); }); };
addEventListener('resize', rebuild);
addEventListener('guide:pin', rebuild);
if ('ResizeObserver' in window) new ResizeObserver(rebuild).observe(main);
document.fonts && document.fonts.ready.then(rebuild);
addEventListener('load', rebuild);
new MutationObserver(() => update(true)).observe(html, { attributes:true, attributeFilter:['data-theme'] });
build();

/* Contact cards: pop up one by one when they come into view */
const look = document.querySelector('.bounce .looking');
if (look){
  if (reduce || !('IntersectionObserver' in window)) look.classList.add('in');
  else new IntersectionObserver(([e], o) => { if (e.isIntersecting){ look.classList.add('in'); o.disconnect(); } }, { threshold:.5 }).observe(look);
}
})();
