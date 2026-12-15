/* =========================================================
   Home page: oscilloscope hero, easter egg, side work
   ========================================================= */
(() => {
const { S, t: tr, asset, reduce, fine, hasGsap, sound, toast, wavePath, countIn, reveals, $, $$ } = window.APP;
/* Config values pass through the translator (t) and asset paths get the right prefix for language folders */
const side = { ...S.sideTrack, title:tr(S.sideTrack.title), body:tr(S.sideTrack.body) };
const crate = (S.crate || []).map(c => ({ ...c, kind:tr(c.kind), title:tr(c.title), note:tr(c.note), cover:asset(c.cover) }));

/* ---------- Headline split ---------- */
const h1 = $('#headline');
h1.innerHTML = h1.innerHTML.trim()
  .replace(/(<em>)?([^\s<]+)(<\/em>)?/g, (m,a,w,b) => `<span class="w"><span><span class="sx">${a||''}${w}${b||''}</span></span></span>`)
  .replace(/<\/span><\/span><\/span>\s*/g, '</span></span></span> ');

/* Work section: see live.js (Live index) */

/* ---------- The crate ---------- */
const floor = $('#crateFloor'), list = $('#crateList'), panel = $('#sleevePanel');
function sleeveHTML(c){
  return `<div class="cover">${c.cover?`<img src="${c.cover}" alt="" draggable="false">`:''}<span class="k">${c.kind}</span><span class="t">${c.title}</span></div><div class="disc" aria-hidden="true"></div>`;
}
function openSleeve(c){
  const card = panel.querySelector('.sp-card');
  card.style.setProperty('--c', c.colour);
  card.innerHTML = `<div class="cover">${c.cover?`<img src="${c.cover}" alt="" draggable="false">`:''}</div>
    <div><span class="mono">${c.kind}</span><h3>${c.title}</h3><p>${c.note}</p>
    <div class="row"><a class="pill solid" href="${c.href}" target="_blank" rel="noopener">${tr('Open')}</a><button class="pill" type="button" data-close>${tr('Back')}</button></div></div>`;
  panel.classList.add('open'); panel.querySelector('[data-close]').focus();
}
function closeSleeve(){ panel.classList.remove('open'); }
panel.addEventListener('click', e => { if (e.target===panel || e.target.closest('[data-close]')) closeSleeve(); });
document.addEventListener('app:escape', closeSleeve);

const spots = [[.06,.10,-8],[.28,.40,6],[.50,.08,-3],[.70,.36,9],[.14,.58,4],[.80,.05,-6]];
let z = 10;
crate.forEach((c,i) => {
  /* Floor version: draggable */
  const s = document.createElement('div');
  s.className='sleeve'; s.style.setProperty('--c',c.colour); s.tabIndex=0; s.setAttribute('role','button');
  s.setAttribute('aria-label',`${c.kind}: ${c.title}`); s.dataset.cursor='Drag';
  s.innerHTML = sleeveHTML(c);
  const [lx,ly,rot] = spots[i%spots.length];
  s.style.left = (lx*100)+'%'; s.style.top = (ly*100)+'%'; s.style.transform = `rotate(${rot}deg)`;
  floor.appendChild(s);
  let sx=0, sy=0, ox=0, oy=0, moved=false, id=null;
  s.addEventListener('pointerdown', e => {
    id=e.pointerId; s.setPointerCapture(id); moved=false;
    sx=e.clientX; sy=e.clientY; ox=s.offsetLeft; oy=s.offsetTop;
    s.style.zIndex=++z; s.classList.add('dragging');
  });
  s.addEventListener('pointermove', e => {
    if (id!==e.pointerId) return;
    const dx=e.clientX-sx, dy=e.clientY-sy;
    if (Math.abs(dx)+Math.abs(dy)>4) moved=true;
    const maxX=floor.clientWidth-s.offsetWidth, maxY=floor.clientHeight-s.offsetHeight;
    s.style.left=Math.max(0,Math.min(maxX,ox+dx))+'px'; s.style.top=Math.max(0,Math.min(maxY,oy+dy))+'px';
    s.style.transform=`rotate(${Math.max(-12,Math.min(12,dx*.05))}deg)`;
  });
  const end = e => { if (id!==e.pointerId) return; id=null; s.classList.remove('dragging'); if(!moved) openSleeve(c); };
  s.addEventListener('pointerup', end); s.addEventListener('pointercancel', () => { id=null; s.classList.remove('dragging'); });
  s.addEventListener('keydown', e => { if (e.key==='Enter'||e.key===' '){ e.preventDefault(); openSleeve(c); } });
  /* Touch version: a swipeable row */
  const m = document.createElement('button');
  m.className='sleeve'; m.type='button'; m.style.setProperty('--c',c.colour); m.style.border='0'; m.style.background='none'; m.style.textAlign='left';
  m.innerHTML = sleeveHTML(c); m.addEventListener('click', () => openSleeve(c));
  list.appendChild(m);
});
/* ---------- Crate motion ---------- */
(() => {
  const sec = floor.closest('.crate') || floor.parentElement;
  const all = [...$$('.sleeve', floor), ...$$('.sleeve', list)];
  [$$('.sleeve', floor), $$('.sleeve', list)].forEach(g => g.forEach((s,i) => s.style.setProperty('--i', i)));
  if (reduce) return;
  /* deal in once, when the crate comes into view */
  sec.classList.add('pre');
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    sec.classList.add('dealing');
    requestAnimationFrame(() => requestAnimationFrame(() => sec.classList.remove('pre')));
    setTimeout(() => sec.classList.remove('dealing'), 1900);
  }, { threshold:.25 }).observe(sec);
  /* drift: each record moves at its own depth while the floor scrolls past */
  const fl = $$('.sleeve', floor), depth = fl.map((_,i) => [.55,1,.75,.9,.6,1.1][i%6] * (i%2 ? 1 : -1));
  let vis = false, raf = 0;
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { rootMargin:'100px' }).observe(floor);
  const drift = () => {
    raf = 0; if (!vis || sec.classList.contains('dealing') || sec.classList.contains('pre')) return;
    const r = floor.getBoundingClientRect(), off = (r.top + r.height/2 - innerHeight/2) / innerHeight;
    fl.forEach((s,i) => {
      if (s.classList.contains('dragging')) return;
      s.style.setProperty('--py', (off * 70 * Math.abs(depth[i])).toFixed(1) + 'px');
      s.style.setProperty('--pr', (off * 6 * depth[i]).toFixed(2) + 'deg');
    });
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(drift); }, { passive:true });
  /* tilt toward the cursor, with a sheen that follows it */
  if (!fine) return;
  all.forEach(s => {
    const c = $('.cover', s);
    s.addEventListener('pointermove', e => {
      if (s.classList.contains('dragging')) { s.classList.remove('tilting'); return; }
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left)/r.width, y = (e.clientY - r.top)/r.height;
      s.classList.add('tilting');
      c.style.setProperty('--ry', ((x - .5) * 22).toFixed(1) + 'deg');
      c.style.setProperty('--rx', ((.5 - y) * 22).toFixed(1) + 'deg');
      c.style.setProperty('--mx', (x*100).toFixed(0) + '%'); c.style.setProperty('--my', (y*100).toFixed(0) + '%');
    });
    const reset = () => { s.classList.remove('tilting'); c.style.setProperty('--rx','0deg'); c.style.setProperty('--ry','0deg'); };
    s.addEventListener('pointerleave', reset);
    s.addEventListener('pointerdown', reset);
  });
})();
$('#shuffle').addEventListener('click', () => {
  const ss = $$('.sleeve', floor);
  ss.forEach(s => {
    const x = Math.random()*(floor.clientWidth-s.offsetWidth), y = Math.random()*(floor.clientHeight-s.offsetHeight), r=(Math.random()-.5)*20;
    if (hasGsap && !reduce) gsap.to(s,{ left:x, top:y, rotation:r, duration:.8, ease:'power3.inOut' });
    else { s.style.left=x+'px'; s.style.top=y+'px'; s.style.transform=`rotate(${r}deg)`; }
  });
});

/* ---------- WebGL2 oscilloscope with groove lock ---------- */
const cv = $('#scope');
const gl = cv.getContext('webgl2', { antialias:false });
let ready=false, uR,uT,uM,uA,uD,uL,uB,uLight,uS,scV=0,lightV=document.documentElement.dataset.theme==='light'?1:0, mouse=[.68,.62], target=[.68,.62], lock=0, lockTarget=0;
if (gl){
  const vs = `#version 300 es
  in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;
  const fs = `#version 300 es
  precision highp float;
  uniform vec2 r; uniform float t; uniform vec2 m; uniform float a; uniform float dpr; uniform float lock; uniform float beat; uniform float light; uniform float sc;
  out vec4 o;
  float h(float x){ return fract(sin(x*127.1)*43758.5453); }
  float n(float x){ float i=floor(x), f=fract(x); return mix(h(i),h(i+1.),f*f*(3.-2.*f)); }
  void main(){
    vec2 uv=gl_FragCoord.xy/r; float asp=r.x/r.y;
    vec2 p=vec2(uv.x*asp,uv.y); vec2 mm=vec2(m.x*asp,m.y);
    float px=1.2*dpr/r.y;
    vec3 bg=mix(vec3(.059,.059,.055),vec3(.953,.937,.902),light);
    vec3 col=bg;
    float kick=exp(-beat*7.)*lock;
    for(int i=0;i<18;i++){
      float fi=float(i); float k=fi/17.;
      float e=sc*sc*(3.-2.*sc);
      float y=mix(.40+k*.50,.045+k*.012,e);
      float dx=p.x-mm.x; float dy=y-mm.y;
      float near=exp(-(dx*dx*5.+dy*dy*30.))*(1.-lock)*(1.-e);
      float amp=(.006+.03*near+a*.05*(.4+.6*h(fi)))*(1.-e*.85)+e*(1.-e)*.06;
      float w=sin(p.x*(4.+k*5.)+t*(.6+k*.8)+fi*.7)*amp*.8
            +(n(p.x*3.+t*.4+fi*3.1)-.5)*(.02+a*.05)
            +near*sin(p.x*48.-t*9.+fi)*(.018+a*.03);
      float grid=sin(p.x*12.+fi*1.3)*kick*.035*(.5+.5*h(fi));
      w=mix(w,grid,lock);
      float d=abs(uv.y-(y+w));
      float line=smoothstep(px*1.6,0.,d);
      float halo=exp(-d/(px*9.))*.18;
      vec3 base=mix(mix(vec3(.33,.32,.30),vec3(.93,.91,.87),k),mix(vec3(.62,.60,.56),vec3(.08,.08,.07),k),light);
      vec3 hot=mix(vec3(1.,.36,.21),vec3(.72,.94,.35),step(.5,h(fi*3.)));
      vec3 lc=mix(base,hot,clamp(near*1.4+a*.6,0.,1.));
      lc=mix(lc,vec3(.72,.94,.35),lock*(.35+.65*kick));
      lc=mix(lc,vec3(1.,.36,.21),e*.75);
      float a=(line+halo)*(.35+.65*k)*(1.+e*1.2);
      col=mix(col+lc*a,mix(col,lc,clamp(a*1.4,0.,1.)),light);
    }
    float vig=smoothstep(1.25,.25,length(uv-vec2(.55,.6)));
    col=mix(col*(.55+.45*vig),mix(bg,col,.55+.45*vig),light);
    col+=vec3(1.,.36,.21)*exp(-length(p-mm)*7.)*.05*(1.-lock)*(1.-light);
    col+=(h(uv.x*913.+uv.y*7121.+t)-.5)*mix(.035,.02,light);
    o=vec4(col,1.);
  }`;
  const sh=(type,src)=>{ const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  try{
    const prog=gl.createProgram(); gl.attachShader(prog,sh(gl.VERTEX_SHADER,vs)); gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fs)); gl.linkProgram(prog); gl.useProgram(prog);
    const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(prog,'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    const U=n=>gl.getUniformLocation(prog,n);
    uR=U('r'); uT=U('t'); uM=U('m'); uA=U('a'); uD=U('dpr'); uL=U('lock'); uB=U('beat'); uLight=U('light'); uS=U('sc');
    ready=true;
  }catch(e){ console.warn('Shader failed', e); }
}
const dpr = Math.min(devicePixelRatio||1, innerWidth<900 ? 1.25 : 1.75);
function resize(){ cv.width=cv.clientWidth*dpr; cv.height=cv.clientHeight*dpr; if(ready) gl.viewport(0,0,cv.width,cv.height); }
addEventListener('resize', resize); resize();

/* Easter egg: rest the cursor in the hero for 3 seconds */
const hero = $('.hero');
let inside=false, dwell=0, last=performance.now(), found=false;
hero.addEventListener('pointermove', e => {
  const r=cv.getBoundingClientRect(); target=[(e.clientX-r.left)/r.width, 1-(e.clientY-r.top)/r.height]; inside=true;
});
hero.addEventListener('pointerleave', () => { inside=false; dwell=0; target=[.68,.62]; lockTarget=0; });
let heroVisible = true;
new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe(hero);

const t0=performance.now();
function frame(now){
  const dt = Math.min(64, now-last); last = now;
  if (inside && fine && !reduce){ dwell += dt; if (dwell>3000 && lockTarget===0){ lockTarget=1; found=true; } }
  lock += (lockTarget-lock)*.06;
  const lv = sound.read();
  if (ready && heroVisible){
    mouse[0]+=(target[0]-mouse[0])*.08; mouse[1]+=(target[1]-mouse[1])*.08;
    gl.uniform2f(uR,cv.width,cv.height); gl.uniform1f(uT,reduce?0:(now-t0)/1000); gl.uniform2f(uM,mouse[0],mouse[1]);
    gl.uniform1f(uA,lv); gl.uniform1f(uD,dpr); gl.uniform1f(uL,lock); gl.uniform1f(uB,sound.beat());
    const lt=document.documentElement.dataset.theme==='light'?1:0; lightV = reduce ? lt : lightV+(lt-lightV)*.12; gl.uniform1f(uLight,lightV);
    const scT=Math.max(0,Math.min(1,scrollY/(hero.offsetHeight*.55))); scV = reduce ? scT : scV+(scT-scV)*(1-Math.exp(-dt/70)); gl.uniform1f(uS,scV);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  if (!reduce || sound.playing) requestAnimationFrame(frame);
}
if (reduce) addEventListener('scroll', () => requestAnimationFrame(frame), { passive:true });
requestAnimationFrame(frame);
if (reduce){ $$('[data-sound]').forEach(b=>b.addEventListener('click',()=>requestAnimationFrame(frame))); document.addEventListener('app:theme',()=>requestAnimationFrame(frame)); }

/* ---------- Motion ---------- */
if (!hasGsap || reduce){
  return;
}
gsap.set('#headline .w>span',{ yPercent:110 });
countIn().then(() => {
  gsap.timeline({ defaults:{ ease:'power4.out' } })
    .to('#headline .w>span',{ yPercent:0, duration:1.1, stagger:.07 })
    .to('[data-intro] .rv',{ opacity:1, y:0, duration:.8, stagger:.1 },'-=.6')
    .from('#scope',{ opacity:0, duration:1.4 },0);
});
gsap.to('.hero-copy',{ yPercent:-18, opacity:.2, ease:'none', scrollTrigger:{ trigger:'.hero', start:'top top', end:'bottom top', scrub:true } });

/* Ticker follows scroll velocity */
const track = $('#ticker'); let tx=0, vel=0;
gsap.ticker.add(() => {
  const v = window.APP.lenis ? window.APP.lenis.velocity : 0; vel += (v-vel)*.1;
  tx -= (0.6+Math.abs(vel)*.35)*(vel<-0.5?-1:1);
  const w = track.scrollWidth/2; if (tx<-w) tx+=w; if (tx>0) tx-=w;
  track.style.transform = `translateX(${tx}px)`;
});


reveals();
gsap.from('.bounce h2',{ yPercent:30, opacity:0, duration:1.1, ease:'power4.out', scrollTrigger:{ trigger:'.bounce', start:'top 75%' } });
addEventListener('load', () => ScrollTrigger.refresh());
})();
