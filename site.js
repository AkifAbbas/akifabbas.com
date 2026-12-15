/* =========================================================
   Shared behaviour for every page:
   smooth scroll, playhead cursor, sound, shortcuts,
   count-in loader, reveals, links from config.js
   ========================================================= */
(() => {
const S = window.SITE || {};
const html = document.documentElement;
const body = document.body;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const root = body.dataset.root || '';
const base = body.dataset.base || '';            /* path from this page to the site root, for assets */
const lang = document.documentElement.lang || 'en';
const I18N = window.I18N || {};
const t = str => (I18N[str] !== undefined ? I18N[str] : str);   /* translate a UI string */
const asset = p => (!p || p === '#' || /^(https?:|mailto:|\/|#)/.test(p)) ? p : base + p;
const page = body.dataset.page || 'home';
const hasGsap = !!(window.gsap && window.ScrollTrigger);
html.classList.remove('no-js');
if (reduce || !hasGsap) html.classList.add('no-motion');

const store = {
  get(k){ try { return localStorage.getItem(k); } catch { return null; } },
  set(k,v){ try { localStorage.setItem(k,v); } catch {} }
};
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];

/* ---------- Waveform path generator (used by clips and bands) ---------- */
function wavePath(seed, n=90){
  let s = seed;
  const rnd = () => { s = (s*9301+49297)%233280; return s/233280; };
  const top=[], bot=[];
  for(let i=0;i<=n;i++){
    const x = i/n*100, env = Math.sin(i/n*Math.PI)**0.4, a = (0.25+rnd()*0.75)*env*46;
    top.push(`${x.toFixed(2)},${(50-a).toFixed(1)}`);
    bot.unshift(`${x.toFixed(2)},${(50+a).toFixed(1)}`);
  }
  return 'M'+top.join(' L')+' L'+bot.join(' L')+'Z';
}

/* ---------- Config driven links ---------- */
$$('[data-link]').forEach(a => { const v = S[a.dataset.link]; if (v && v !== '#') a.href = asset(v); else a.hidden = true; });
$$('[data-looking]').forEach(el => {
  el.innerHTML = (S.lookingFor||[]).map(r => `<div><span class="mono">${t(r.label)}</span><b>${t(r.value)}</b></div>`).join('');
});
$$('[data-quote]').forEach(el => {
  const q = S.quote || {};
  if (!q.text){ el.hidden = true; return; }
  el.innerHTML = `<blockquote>${t(q.text)}</blockquote><p class="q-by"><b>${q.name}</b> <span>${t(q.role)}</span></p>`;
});
$$('[data-email-text]').forEach(e => e.textContent = S.email || '');
$$('a[data-mailto]').forEach(a => a.href = 'mailto:' + (S.email || ''));

/* ---------- Toast ---------- */
let toastEl = null, toastT = 0;
function toast(msg){
  if (!toastEl){ toastEl = document.createElement('div'); toastEl.className='toast'; toastEl.setAttribute('role','status'); body.appendChild(toastEl); }
  toastEl.textContent = msg; toastEl.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(()=>toastEl.classList.remove('show'), 2200);
}
$$('[data-copy-email]').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(S.email); toast(t('Email copied')); }
  catch { toast(S.email); }
}));

/* ---------- Clock ---------- */
const clk = $('#clock');
if (clk){ const t=()=>{ try{ clk.textContent=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Amsterdam'}).format(new Date()); }catch{} }; t(); setInterval(t,30000); }

/* ---------- Sound: Akif's own track, "Can't Stay Away" ----------
   A 24-bar (45 s) loop from the main groove at 128 BPM, cut so it repeats
   without a seam. It only downloads when someone presses play, fades in over
   two seconds and stays quiet: a groove in the background, not a concert.
   The file carries half a second of the loop on each side, so the loop points
   stay seamless whatever padding the browser's MP3 decoder adds. */
const sound = (() => {
  let ac=null, master=null, analyser=null, playing=false, startT=0, level=0, buf=null, loading=null, cur=null;
  const BEAT = 60/128, PAD = .5, LOOP = 45, VOL = .3;
  const fft = new Uint8Array(128);
  const buttons = () => $$('[data-sound]').forEach(b=>{ b.classList.toggle('on',playing); b.setAttribute('aria-pressed',playing); });
  function init(){
    ac = new (window.AudioContext||window.webkitAudioContext)();
    analyser = ac.createAnalyser(); analyser.fftSize = 256;
    master = ac.createGain(); master.gain.value = VOL;           /* the listening level: quiet on purpose */
    analyser.connect(master); master.connect(ac.destination);    /* visuals read the track before the volume */
  }
  function load(){
    if (!loading) loading = fetch(asset('assets/audio/groove.mp3'))
      .then(r => { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); })
      .then(data => new Promise((ok, no) => ac.decodeAudioData(data, ok, no)))
      .then(b => { buf = b; })
      .catch(e => { loading = null; throw e; });
    return loading;
  }
  function start(){
    if (!playing || !buf || cur) return;
    const src = ac.createBufferSource(), g = ac.createGain();
    const extra = buf.duration - (LOOP + 2*PAD), lead = extra > .01 ? Math.min(extra, 1105/buf.sampleRate) : 0;
    src.buffer = buf; src.loop = true; src.loopStart = PAD + lead; src.loopEnd = src.loopStart + LOOP;
    src.connect(g); g.connect(analyser);
    const t = ac.currentTime + .05;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 2);
    src.start(t, src.loopStart); startT = t; cur = { src, g };
  }
  function stop(){
    if (!cur) return; const { src, g } = cur; cur = null;
    const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .8);
    try { src.stop(t + .85); } catch {}
  }
  function toggle(){
    try{
      if(!ac) init();
      playing = !playing;
      if(playing){ ac.resume(); load().then(start).catch(() => { playing = false; buttons(); toast('The track could not load'); }); }
      else stop();
    }catch{ playing=false; toast('Audio is not available here'); }
    buttons();
    return playing;
  }
  function read(){
    if(analyser && playing && cur){ analyser.getByteFrequencyData(fft); let s=0; for(let i=0;i<24;i++) s+=fft[i]; level += ((s/(24*255))-level)*.3; }
    else level += (0-level)*.05;
    return level;
  }
  /* Current beat phase 0..1, used to lock visuals to the groove */
  function beat(){ if(!ac||!playing||!cur) return (performance.now()/1000/BEAT)%1; const x=(ac.currentTime-startT)/BEAT; return ((x%1)+1)%1; }
  return { toggle, read, beat, get playing(){ return playing; } };
})();
$$('[data-sound]').forEach(b => b.addEventListener('click', sound.toggle));

/* ---------- Smooth scroll ---------- */
let lenis = null;
if (hasGsap){
  gsap.registerPlugin(ScrollTrigger); if (window.SplitText) gsap.registerPlugin(SplitText);
  if (!reduce && window.Lenis){
    /* Home is a guided journey: a slower, heavier scroll with a speed limit,
       so each moment plays out instead of flying past. Other pages stay lighter. */
    const home = document.body.dataset.page === 'home';
    lenis = new Lenis(home ? {
      lerp:.05, wheelMultiplier:.55, touchMultiplier:.8, syncTouch:true, syncTouchLerp:.055, touchInertiaExponent:1.5,
      virtualScroll: d => {
        if (!lenis) return true;
        const ahead = lenis.targetScroll - lenis.animatedScroll, cap = innerHeight*.36;
        if ((d.deltaY > 0 && ahead > cap) || (d.deltaY < 0 && ahead < -cap)) d.deltaY = d.deltaY > 0 ? .01 : -.01;
        else d.deltaY = Math.max(-140, Math.min(140, d.deltaY));
        return true;
      }
    } : { lerp:.09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t*1000));
    gsap.ticker.lagSmoothing(0);
  }
}
function scrollToEl(el){
  if (lenis) lenis.scrollTo(el, { duration:1.4, offset: el===0 ? 0 : -60 });
  else if (el===0) scrollTo({ top:0, behavior: reduce?'auto':'smooth' });
  else el.scrollIntoView({ behavior: reduce?'auto':'smooth' });
}
$$('a[data-scroll]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href'); const el = id==='#top' ? 0 : $(id);
  if (el===null) return; e.preventDefault(); scrollToEl(el);
}));

/* ---------- Scroll eye ----------
   Replaces the old bar counter. A small eye in the header reads the page
   with you: it says where you are in handwriting, blinks when you reach a
   new part, looks the way you scroll, gets sleepy when you stop, and a
   thin line underneath fills up as you go. */
const pos = $('#pos');
if (pos){
  const box = pos.parentElement; box.classList.add('scout'); box.removeAttribute('aria-hidden');
  box.setAttribute('role','status'); box.setAttribute('aria-live','polite');
  box.innerHTML = `<svg class="sc-eye" viewBox="0 0 32 20" width="32" height="20" aria-hidden="true">
      <defs><clipPath id="scClip"><path class="sc-clip" d=""/></clipPath></defs>
      <path class="sc-white" d=""/>
      <g clip-path="url(#scClip)"><g class="sc-iris"><circle cx="16" cy="10" r="5.4" class="sc-or"/><circle cx="16" cy="10" r="2.5" class="sc-pu"/><circle cx="17.7" cy="8.2" r="1" class="sc-hi"/></g></g>
      <path class="sc-lid" d=""/>
    </svg><span class="sc-l"></span><i class="sc-bar" aria-hidden="true"></i>`;
  const clip = box.querySelector('.sc-clip'), white = box.querySelector('.sc-white'), lidEl = box.querySelector('.sc-lid'),
        iris = box.querySelector('.sc-iris'), lab = box.querySelector('.sc-l'), bar = box.querySelector('.sc-bar');
  const shape = o => { const up = 10 - 9.5*o, lo = 10 + 8.5*o; return `M1,10 C8,${up} 24,${up} 31,10 C24,${lo} 8,${lo} 1,10 Z`; };
  const upper = o => { const up = 10 - 9.5*o; return `M1,10 C8,${up} 24,${up} 31,10`; };
  /* Where am I: named parts on the home page, a reading note elsewhere */
  const named = [['.hero','hello'],['#work','the work'],['#kit','the kit'],['#about','about me'],['#roots','where I started'],['#side-work','after hours'],['#contact','say hi']];
  let parts = named.map(([sel,txt]) => [$(sel), txt]).filter(p => p[0]);
  if (parts.length < 3){
    parts = [[document.body,'reading']];
    const nx = $('.next-track'); if (nx) parts.push([nx,'up next']);
  }
  let cur = '', open = 1, px = 0, py = 0, lastY = scrollY, lastMove = performance.now(), blinkUntil = 0, ended = false;
  const setLabel = txt => {
    if (txt === cur) return; const first = !cur; cur = txt;
    if (first || reduce){ lab.textContent = t(txt); return; }
    lab.classList.add('swap'); blinkUntil = performance.now() + 190;
    setTimeout(() => { lab.textContent = t(txt); lab.classList.remove('swap'); }, 180);
  };
  const where = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight), p = Math.min(1, scrollY / max);
    bar.style.transform = `scaleX(${p.toFixed(4)})`;
    let txt = parts[0][1];
    parts.forEach(([el,label]) => { if (el === document.body || el.getBoundingClientRect().top < innerHeight*.45) txt = label; });
    if (p > .985 && parts.length < 6) txt = 'the end';
    setLabel(txt);
    if (p > .985 && !ended){ ended = true; blinkUntil = performance.now() + 520; } else if (p < .95) ended = false;
  };
  addEventListener('scroll', () => { lastMove = performance.now(); where(); }, { passive:true });
  addEventListener('resize', where); where();
  addEventListener('eyeblink', () => { blinkUntil = performance.now() + 220; });
  const frame = now => {
    const vy = scrollY - lastY; lastY = scrollY;
    const tx = Math.max(-4, Math.min(4, (scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))*8 - 4));
    const ty = Math.max(-3, Math.min(3, vy * .25));
    px += (tx - px) * .12; py += (ty - py) * .15;
    let target = 1;
    if (now - lastMove > 3500) target = .45;                 /* sleepy when you stop */
    if (now < blinkUntil){ const k = (blinkUntil - now); target = (k > 340 && k < 420) ? 1 : .06; }  /* a blink, or a double blink at the end */
    open += (target - open) * (target < open ? .5 : .2);
    const d = shape(open); clip.setAttribute('d', d); white.setAttribute('d', d); lidEl.setAttribute('d', upper(open));
    iris.setAttribute('transform', `translate(${px.toFixed(2)} ${(py + (1-open)*2).toFixed(2)})`);
    requestAnimationFrame(frame);
  };
  if (reduce){ const d = shape(1); clip.setAttribute('d', d); white.setAttribute('d', d); lidEl.setAttribute('d', upper(1)); }
  else requestAnimationFrame(frame);
}

/* ---------- Eye cursor ----------
   An eye replaces the pointer. Its centre is the click point.
   The lids open and close: wide when you move fast or hover something
   clickable, half shut when you stop for a while, and a quick blink now
   and then and on every click. The pupil looks where you are heading. */
if (fine && !reduce){
  const pc = document.createElement('div');
  pc.className = 'pc'; pc.setAttribute('aria-hidden','true');
  pc.innerHTML = `<svg class="pc-svg" viewBox="0 0 44 28" width="44" height="28">
      <defs><clipPath id="pcLid"><path class="pc-clip" d=""/></clipPath></defs>
      <path class="pc-shape" d=""/>
      <g clip-path="url(#pcLid)">
        <rect x="0" y="0" width="44" height="28" class="pc-white"/>
        <g class="pc-iris"><circle cx="22" cy="14" r="6.6" class="pc-or"/><circle cx="22" cy="14" r="3" class="pc-pu"/><circle cx="24" cy="11.8" r="1.2" class="pc-hi"/></g>
      </g>
      <path class="pc-lid" d=""/>
    </svg><div class="pc-label"></div>`;
  body.appendChild(pc); html.classList.add('has-cursor');
  const lab = pc.querySelector('.pc-label'), clip = pc.querySelector('.pc-clip'),
        shape = pc.querySelector('.pc-shape'), lid = pc.querySelector('.pc-lid'), iris = pc.querySelector('.pc-iris');
  let x=-100, y=-100, cx=-100, cy=-100, px=0, py=0, open=0, last=performance.now(), blinkUntil=0, hover=false, nextBlink=performance.now()+2500;
  const eye = o => {
    const up = 14 - 13*o, lo = 14 + 11*o;                 /* lid control points */
    return `M2,14 C11,${up} 33,${up} 42,14 C33,${lo} 11,${lo} 2,14 Z`;
  };
  const loop = now => {
    const dx = x-cx, dy = y-cy;
    cx += dx*.6; cy += dy*.6;
    const sp = Math.hypot(dx,dy);
    if (sp > .5) last = now;
    const idle = now-last;
    if (now > nextBlink){ blinkUntil = now+130; nextBlink = now + 3000 + Math.random()*3500; }
    let target = hover ? 1.08 : Math.min(1, .78 + sp*.02);
    if (idle > 2600 && !hover) target = .38;               /* gets sleepy when you stop */
    if (now < blinkUntil) target = 0;
    open += (target-open) * (now < blinkUntil ? .55 : .16);
    const d = sp || 1, k = Math.min(1, sp/30);
    px += ((dx/d)*5*k - px)*.2; py += ((dy/d)*3.2*k*open - py)*.2;
    if (sp < .5){ px *= .94; py *= .94; }
    const path = eye(Math.max(0,open));
    clip.setAttribute('d', path); shape.setAttribute('d', path);
    lid.setAttribute('d', `M2,14 C11,${14-13*Math.max(0,open)} 33,${14-13*Math.max(0,open)} 42,14`);
    iris.setAttribute('transform', `translate(${px.toFixed(2)} ${py.toFixed(2)}) scale(${hover?1.12:1})`);
    iris.style.transformOrigin = '22px 14px';
    pc.style.transform = `translate3d(${cx-22}px,${cy-14}px,0)`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    x=e.clientX; y=e.clientY; pc.classList.add('show');
    const el = e.target.closest && e.target.closest('[data-cursor],a,button'), tr = t;
    const label = el ? tr(el.dataset.cursor || (el.tagName==='A' ? 'Open' : 'Press')) : '';
    if (lab.textContent !== label && label) lab.textContent = label;
    hover = !!label; pc.classList.toggle('lbl', hover);
  }, { passive:true });
  addEventListener('pointerdown', () => { blinkUntil = performance.now()+140; });
  document.addEventListener('mouseleave', () => pc.classList.remove('show'));
  addEventListener('blur', () => { pc.classList.remove('show'); html.classList.remove('has-cursor'); });
  addEventListener('focus', () => html.classList.add('has-cursor'));
}

/* ---------- Shortcuts overlay ---------- */
const keys = document.createElement('div');
keys.className = 'keys'; keys.setAttribute('role','dialog'); keys.setAttribute('aria-modal','true'); keys.setAttribute('aria-label','Keyboard shortcuts');
keys.innerHTML = `<div class="keys-card"><h3>${t('Shortcuts')}</h3><ul>
  <li>${t('Play or stop the loop')} <kbd>Space</kbd></li>
  <li>${t('Open project 1 to 4')} <span><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd></span></li>
  <li>${page==='project' ? t('Previous or next project') : t('Jump between sections')} <span><kbd>←</kbd> <kbd>→</kbd></span></li>
  <li>${t('In short or extended')} <kbd>R</kbd></li>
  <li>${t('Show this list')} <kbd>?</kbd></li>
  <li>${t('Close')} <kbd>Esc</kbd></li></ul></div>`;
body.appendChild(keys);
keys.addEventListener('click', e => { if (e.target===keys) closeKeys(); });
function openKeys(){ keys.classList.add('open'); }
function closeKeys(){ keys.classList.remove('open'); }
const hintBtn = $('#keyHint');
if (hintBtn){ hintBtn.addEventListener('click', openKeys);
  const hk=()=>hintBtn.classList.toggle('away', scrollY > innerHeight*.4); addEventListener('scroll',hk,{passive:true}); hk(); }

const sections = () => $$('main > section[id], main > [data-sec]');
addEventListener('keydown', e => {
  if (e.metaKey||e.ctrlKey||e.altKey) return;
  const tag = (e.target.tagName||'').toLowerCase();
  if (['input','textarea','select'].includes(tag)) return;
  if (e.key === 'Escape'){ closeKeys(); document.dispatchEvent(new CustomEvent('app:escape')); return; }
  if (e.key === '?' ){ keys.classList.contains('open') ? closeKeys() : openKeys(); return; }
  if (e.code === 'Space' && !['button','a'].includes(tag)){ e.preventDefault(); sound.toggle(); return; }
  if (/^[1-4]$/.test(e.key)){ const p=(S.projects||[])[+e.key-1]; if(p) location.href = root+'work/'+p.slug+'.html'; return; }
  if (e.key === 'r' || e.key === 'R'){ location.href = page==='radio' ? root+'index.html' : root+'radio.html'; return; }
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){
    const dir = e.key==='ArrowRight' ? 1 : -1;
    if (page === 'project'){
      const i = (S.projects||[]).findIndex(p => p.slug===body.dataset.slug);
      const n = S.projects.length; const p = S.projects[(i+dir+n)%n];
      location.href = root+'work/'+p.slug+'.html'; return;
    }
    const list = sections(); if (!list.length) return;
    const y = scrollY + 80;
    let idx = list.findIndex(s => s.offsetTop > y);
    idx = dir>0 ? (idx===-1 ? list.length-1 : idx) : Math.max(0,(idx===-1?list.length:idx)-2);
    e.preventDefault(); scrollToEl(list[idx]);
  }
});

/* ---------- View transition hand-off: name the clicked clip ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[data-track]');
  if (!a) return;
  $$('[style*="view-transition-name"]').forEach(el => el.style.viewTransitionName='');
  const target = a.querySelector('[data-vt]') || (a.dataset.vtFor && document.getElementById(a.dataset.vtFor)) || a;
  target.style.viewTransitionName = 'track';
});
addEventListener('pageshow', () => $$('[data-track], [data-track] [data-vt]').forEach(el => el.style.viewTransitionName=''));

/* ---------- Count-in loader (home, first visit in this browser only, one beat) ---------- */
function countIn(){
  return new Promise(resolve => {
    if (page!=='home' || reduce || store.get('counted')) return resolve();
    store.set('counted','1');
    const el = document.createElement('div');
    el.className = 'countin'; el.setAttribute('aria-hidden','true');
    el.innerHTML = `<div class="ci"><div class="ci-label">${window.BRAND ? BRAND.label() : ''}</div></div>`;
    body.appendChild(el);
    const disc = el.querySelector('.ci-label');
    let done = false;
    const finish = () => {
      if (done) return; done = true; clearTimeout(t);
      if (hasGsap) gsap.to(el,{ yPercent:-100, duration:.7, ease:'power4.inOut', onComplete:()=>el.remove() });
      else el.remove();
      resolve();
    };
    if (hasGsap) gsap.fromTo(disc,{ scale:.9, opacity:0 },{ scale:1, opacity:1, duration:.35, ease:'power3.out' });
    const t = setTimeout(finish, 600);   /* one quick beat */
    el.addEventListener('click', finish);
  });
}

/* ---------- Reveals ---------- */
function reveals(){
  if (reduce || !hasGsap) return;
  $$('.rv').forEach(el => {
    if (el.closest('[data-intro]')) return;
    gsap.to(el, { opacity:1, y:0, duration:.9, ease:'power3.out', scrollTrigger:{ trigger:el, start:'top 90%' } });
  });
}

/* ---------- Hover type: wrap headline words so each can squeeze ---------- */
function stretchWords(el){
  if (!el || el.dataset.sx) return; el.dataset.sx='1';
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes=[]; while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n => {
    if (!n.textContent.trim() || n.parentElement.closest('.sx')) return;
    const frag = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
      else { const s=document.createElement('span'); s.className='sx'; s.textContent=part; frag.appendChild(s); }
    });
    n.replaceWith(frag);
  });
}
if (fine && !reduce){
  html.classList.add('hover-type');
  document.addEventListener('DOMContentLoaded', () => {
    $$('.sec-head h2, .notes h2, .bounce h2, .p-title h1, .next-track h2, .outcome h2, .chapter h2, .radio h1').forEach(stretchWords);
  });
}

/* ---------- Theme toggle (light / dark) ----------
   The choice is applied before the page draws by a tiny script in <head>.
   Here we only handle the button and remember the choice. */
const metaTheme = document.querySelector('meta[name="theme-color"]');
const paintMeta = () => { if (metaTheme) { const L = html.dataset.theme==='light', c = document.body.classList; metaTheme.content = c.contains('ser') ? (L ? '#F1EEFC' : '#14102A') : c.contains('dmn') ? (L ? '#EEF2FB' : '#0A1633') : c.contains('mls') ? (L ? '#EEF5F0' : '#0C1B15') : c.contains('cln') ? (L ? '#EDE6D3' : '#1C2A1E') : L ? '#F3EFE6' : '#0F0F0E'; } };
paintMeta();
$$('[data-theme-toggle]').forEach(btn => {
  const label = () => btn.setAttribute('aria-label', html.dataset.theme==='light' ? t('Switch to dark mode') : t('Switch to light mode'));
  label();
  btn.addEventListener('click', () => {
    const next = html.dataset.theme==='light' ? 'dark' : 'light';
    const apply = () => { html.dataset.theme = next; paintMeta(); label(); document.dispatchEvent(new CustomEvent('app:theme')); };
    try { localStorage.setItem('theme', next); } catch {}
    if (document.startViewTransition && !reduce) document.startViewTransition(apply); else apply();
  });
});

/* ---------- Language menu ----------
   Every page knows its own path (data-path). Each language lives in its own
   folder (English at the root), so the menu links to the same page in that folder. */
const LANGS = [['en','English'],['nl','Nederlands'],['az','Azərbaycanca'],['ru','Русский']];
$$('[data-lang-menu]').forEach(wrap => {
  const btn = wrap.querySelector('.lang-btn'), menu = wrap.querySelector('.lang-menu');
  const path = body.dataset.path || 'index.html';
  menu.innerHTML = LANGS.map(([code,name]) =>
    `<li><a href="${base}${code==='en' ? '' : code+'/'}${path}" hreflang="${code}" lang="${code}"${code===lang ? ' aria-current="true"' : ''}>${name}<span>${code.toUpperCase()}</span></a></li>`).join('');
  const set = on => { menu.hidden = !on; btn.setAttribute('aria-expanded', on); };
  btn.addEventListener('click', e => { e.stopPropagation(); set(menu.hidden); });
  document.addEventListener('click', e => { if (!wrap.contains(e.target)) set(false); });
  document.addEventListener('app:escape', () => set(false));
  menu.addEventListener('click', e => { const a = e.target.closest('a'); if (a) { try { localStorage.setItem('lang', a.hreflang); } catch {} } });
});

window.APP = { t, asset, base, lang, stretchWords, S, reduce, fine, root, page, hasGsap, lenis, sound, toast, wavePath, countIn, reveals, scrollToEl, $, $$, store };
})();

/* Remember which case study was open, so Back to work returns to it in the deck */
try { const m = location.pathname.match(/project-(\d+)\.html/); if (m) sessionStorage.setItem('lastProject', m[1] - 1); } catch (e) {}
