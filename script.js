gsap.registerPlugin(ScrollTrigger);
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const enc=f=>encodeURI(f);

/* ---------- DATA (file names exactly as in your GitHub repo) ---------- */
const projects=[
 {img:'bevm.png',pdf:'Design of Electronic Voting Machine.pdf',cat:'Basic IoT hardware',t:'Basic Electronic Voting Machine',d:'A basic EVM built using CD4026 decade counters that count votes triggered by clock pulses and display the running tally on 7-segment LED displays in real time.',tags:'CD4026 · 7-segment display · IoT'},
 {img:'fpevm.png',pdf:'Fingerprint based Electronic Voting Machine.pdf',cat:'Fingerprint based EVM',t:'Biometric Voting System',d:'A fingerprint-based EVM using an Arduino, an RM307 fingerprint sensor for voter authentication, and an LCD showing real-time vote counts and voter status after each cast.',tags:'Arduino · RM307 · Embedded systems'},
 {img:'tas.png',pdf:'reportt.pdf',cat:'BLE proximity tracking',t:'TrackoVex - a simple solution.',d:'A compact BLE proximity tracker built on the nRF52832 SoC, using Bluetooth Low Energy beacons to locate and track everyday items with minimal power consumption.',tags:'nRF52832 · BLE · Web design'},
 {img:'bpwa.png',pdf:'blinkk.pdf',cat:'On-device computer vision',t:'BlinkPulse — Drowsiness Monitoring Web App',d:'A privacy-first, browser-based drowsiness and eye-blink monitor. MediaPipe Face Landmarker tracks 478 facial landmarks, with a 3-second auto-calibrated Eye Aspect Ratio, blink rate, PERCLOS and an alertness index. Drowsiness triggers an audio, vibration and visual alert, plus an optional Arduino/ESP32 buzzer over the Web Serial API. Documented as an IEEE-format paper.',tags:'MediaPipe · EAR · PERCLOS · Web Serial · ESP32',label:'Show IEEE paper',btn:'Open IEEE paper ↗'},
 {img:'bai.png',pdf:'',cat:'Structural computer vision',t:'BridgeGuard AI',d:'An intelligent bridge crack detection and structural surface monitoring system. Designed to analyse concrete surfaces using computer vision and deep learning to identify micro-cracks, surface spalling and structural anomalies early, enabling proactive infrastructure maintenance.',tags:'Computer vision · Deep learning · Python · OpenCV · Structural monitoring',label:'In progress',btn:'Available soon'}
];
// image | pdf (blank = image opens) | title | issuer
const certs=`nptell2.png||Introduction to Industry 4.0 & IIoT|NPTEL — Elite (60%)
nptell1.jpeg||Introduction to Internet of Things|NPTEL — Elite (81%)
tech.png||TechInnovative 2026-27|Second place
erode.jpg||Paper presentation: Cobots in Healthcare|GALAXY26, GCE Erode
C_cert.jpg||C/C++ Programming & DSA|SSI Institutions, Madurai
Python_cert.jpg||Python Programming Language|SSI Institutions, Madurai
Ieee_cert.jpg||English for Technical Professionals|IEEE
hp1_cert.png||Professional Networking for Career Growth|HP LIFE
hp2_cert.png||Critical Thinking in the AI Era|HP LIFE
infosys1.png||Java Fundamentals|Infosys Springboard
pythonnn.png||Python Fundamentals|Infosys Springboard
dbms1.png|db1.pdf|Database Management System Part 1|Infosys Springboard
dbms2.png|db2.pdf|Database Management System Part 2|Infosys Springboard
javaa.png|java.pdf|Programming using Java|Infosys Springboard
dsaa.png|dsa.pdf|Data Structures and Algorithms|Infosys Springboard
nosqll.png|nosql.pdf|Introduction to NoSQL databases|Infosys Springboard
se2.png|se.pdf|Software Engineering and Agile|Infosys Springboard
Iv_cert.jpg||Industrial visit — BSNL|Bharat Sanchar Nigam Limited
cedu.png||C certification|Edupyramids
pythone.png||Python certification|Edupyramids
scilab.png||SciLab certification|Edupyramids`.split('\n').map(l=>l.split('|'));

/* ---------- LISTS: minimal text rows -> hover preview -> click opens the item full-screen ---------- */
const FINE=matchMedia('(pointer:fine)').matches;
const pad2=n=>String(n).padStart(2,'0');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* full-screen viewer: opens with a circular wipe from the click point; arrows / swipe / keys to browse, click image to zoom */
function makeViewer(items,kind){
 const total=items.length,el=document.createElement('div');
 el.className='vw';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',kind);el.setAttribute('data-lenis-prevent','');
 el.innerHTML=`<div class="vw-head"><span class="vw-count"><b>01</b> / ${pad2(total)}</span><button type="button" class="vw-x" aria-label="Close"><i></i><i></i></button></div>`+
  `<div class="vw-body"><div class="vw-fig"><img class="vw-img" alt="" draggable="false"><iframe class="vw-pdf" title="Document"></iframe></div>`+
  `<div class="vw-info"><span class="vw-sub"></span><h3 class="vw-t"></h3><p class="vw-d"></p><p class="vw-tags"></p>`+
  `<div class="vw-act"><a class="btn vw-open" target="_blank" rel="noopener"></a><p class="vw-hint">${FINE?'← → to browse · click image to zoom · Esc to close':'Swipe to browse · tap image to zoom'}</p>`+
  `<div class="vw-nav"><button type="button" class="vw-prev" aria-label="Previous">←</button><button type="button" class="vw-next" aria-label="Next">→</button></div></div></div></div>`;
 document.body.append(el);
 const q=s=>$(s,el),cnt=q('.vw-count b'),fig=q('.vw-fig'),img=q('.vw-img'),pdf=q('.vw-pdf'),sub=q('.vw-sub'),ttl=q('.vw-t'),dsc=q('.vw-d'),tg=q('.vw-tags'),opn=q('.vw-open'),
  xb=q('.vw-x'),pv=q('.vw-prev'),nx=q('.vw-next'),head=q('.vw-head'),info=q('.vw-info');
 let isOpen=false,cur=0,tl=null,ox=0,oy=0,from=null,zoom=false;
 img.addEventListener('error',()=>{if(img.getAttribute('src'))fig.classList.add('noimg')});
 const origin=e=>{const r=fig.getBoundingClientRect();img.style.transformOrigin=`${((e.clientX-r.left)/r.width*100).toFixed(1)}% ${((e.clientY-r.top)/r.height*100).toFixed(1)}%`};
 const setZoom=(v,e)=>{zoom=v;fig.classList.toggle('zoom',v);if(v&&e)origin(e)};
 const show=(i,dir)=>{cur=i;const it=items[i];setZoom(false);
  cnt.textContent=pad2(i+1);sub.textContent=it.s;ttl.textContent=it.t;
  dsc.textContent=it.d||'';dsc.hidden=!it.d;tg.textContent=it.tags||'';tg.hidden=!it.tags;
  if(it.href)opn.href=enc(it.href);else opn.removeAttribute('href');opn.textContent=it.btn||(it.pdf?'Open PDF ↗':'View full image ↗');
  const emb=kind!=='projects'&&!!it.pdf&&FINE&&innerWidth>900;  /* projects show their image; certificate PDFs open inside the viewer */
  fig.classList.toggle('pdf',emb);fig.classList.remove('noimg');img.alt=it.t;
  if(emb){pdf.src=enc(it.href)+'#toolbar=0&navpanes=0';img.removeAttribute('src')}else{pdf.src='about:blank';img.src=enc(it.img)}
  if(!reduce&&dir){
   gsap.fromTo(emb?pdf:img,{x:dir*70,opacity:0},{x:0,opacity:1,duration:.7,ease:'power3.out',overwrite:true});
   gsap.fromTo([sub,ttl,dsc,tg],{y:18,opacity:0},{y:0,opacity:1,duration:.55,stagger:.05,ease:'power3.out',overwrite:true,clearProps:'transform,opacity'})}
  if(!emb)new Image().src=enc(items[(i+1)%total].img)};
 const open=(i,x,y,trigger)=>{if(isOpen)return;isOpen=true;ox=x;oy=y;from=trigger;
  lenis.stop();el.scrollTop=0;show(i,0);if(tl)tl.kill();
  const R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+40;
  gsap.set(el,{visibility:'visible',clipPath:`circle(0px at ${x}px ${y}px)`});
  gsap.set([fig,info],{y:50,opacity:0});gsap.set(head,{y:-20,opacity:0});
  tl=gsap.timeline()
   .to(el,{clipPath:`circle(${R}px at ${x}px ${y}px)`,duration:reduce?.01:.95,ease:'power4.inOut'})
   .to(head,{y:0,opacity:1,duration:.6,ease:'power3.out'},'-=.55')
   .to([fig,info],{y:0,opacity:1,duration:.85,stagger:.1,ease:'power3.out',clearProps:'transform,opacity'},'-=.5');
  xb.focus({preventScroll:true})};
 const close=()=>{if(!isOpen)return;isOpen=false;setZoom(false);if(tl)tl.kill();
  tl=gsap.timeline({onComplete:()=>{gsap.set(el,{visibility:'hidden'});pdf.src='about:blank';lenis.start();if(from)from.focus({preventScroll:true})}})
   .to([fig,info],{y:30,opacity:0,duration:.3,stagger:.04,ease:'power2.in'})
   .to(el,{clipPath:`circle(0px at ${ox}px ${oy}px)`,duration:reduce?.01:.8,ease:'power4.inOut'},'-=.1')};
 const go=d=>{if(isOpen)show((cur+d+total)%total,d)};
 xb.addEventListener('click',close);pv.addEventListener('click',()=>go(-1));nx.addEventListener('click',()=>go(1));
 /* image: tap/click = zoom, swipe = next / previous, zoomed + mouse = pan */
 let sx=0,sy=0,dn=false;
 fig.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;dn=true;sx=e.clientX;sy=e.clientY});
 fig.addEventListener('pointermove',e=>{if(zoom&&e.pointerType==='mouse')origin(e)});
 fig.addEventListener('pointerup',e=>{if(!dn)return;dn=false;const dx=e.clientX-sx,dy=e.clientY-sy;
  if(!zoom&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.4){go(dx<0?1:-1);return}
  if(Math.abs(dx)<8&&Math.abs(dy)<8)setZoom(!zoom,e)});
 fig.addEventListener('pointercancel',()=>dn=false);
 addEventListener('keydown',e=>{if(!isOpen)return;
  if(e.key==='Escape')close();
  else if(e.key==='ArrowRight')go(1);
  else if(e.key==='ArrowLeft')go(-1);
  else if(e.key==='Tab'){const f=[xb,opn,pv,nx].filter(x=>x.tagName==='BUTTON'||x.hasAttribute('href')),i=f.indexOf(document.activeElement);
   if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}
   else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});
 return{open};
}

/* ---------- PROJECTS: stacked cards; image opens the viewer, button opens the report ---------- */
(()=>{const host=$('#projList');if(!host)return;
 const items=projects.map(p=>({img:p.img,href:p.pdf,pdf:!!p.pdf,t:p.t,s:p.cat,d:p.d,tags:p.tags,
  btn:p.pdf?(p.btn||'View report ↗'):'Report coming soon'}));
 host.innerHTML=items.map((it,i)=>`<article class="pj" style="--i:${i}"><div class="pj-in">
  <div class="pj-glass">
   <div class="pj-top"><span class="pj-n">${pad2(i+1)}</span><span class="pj-cat">${esc(it.s)}</span></div>
   <h3>${esc(it.t)}</h3>
   <ul class="pj-tags">${it.tags.split(' · ').map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
   <p>${esc(it.d)}</p>
   ${it.href?`<a class="pj-btn" href="${enc(it.href)}" target="_blank" rel="noopener">${esc(it.btn)}</a>`:'<span class="pj-btn off">In progress · report coming soon</span>'}
  </div>
  <button type="button" class="pj-shot" data-i="${i}" aria-label="Preview ${esc(it.t)}"><span>${esc(it.t)}</span><img src="${enc(it.img)}" alt="${esc(it.t)}" onerror="this.remove()"></button>
 </div></article>`).join('');
 const vw=makeViewer(items,'projects');
 host.addEventListener('click',e=>{const b=e.target.closest('.pj-shot');if(!b)return;
  const r=b.getBoundingClientRect(),kb=!e.clientX&&!e.clientY;
  vw.open(+b.dataset.i,kb?r.left+r.width/2:e.clientX,kb?r.top+r.height/2:e.clientY,b)});
})();
/* ---------- CERTIFICATES: curved 3D gallery driven by scroll, giant word behind ---------- */
(()=>{const host=$('#certList');if(!host)return;
 const items=certs.map(([img,pdf,t,s])=>({img,href:pdf||img,pdf:!!pdf,t,s})),n=items.length;
 host.innerHTML=`<div class="cg"><div class="cg-stage">
  <p class="cg-word" aria-hidden="true">CERTIFIED</p>
  <div class="cg-row">${items.map((it,i)=>`<button type="button" class="cg-item" data-i="${i}" aria-label="View ${esc(it.t)}"><img src="${enc(it.img)}" alt="" loading="lazy"></button>`).join('')}</div>
  <div class="cg-cap"><h3></h3><p></p><small></small></div></div></div>`;
 const vw=makeViewer(items,'certificates'),wrap=$('.cg',host),row=$('.cg-row',host),els=$$('.cg-item',host),
  word=$('.cg-word',host),cap=$('.cg-cap',host);
 let cur=-1,pos=0,st=null;
 const caption=i=>{if(i===cur)return;cur=i;$('h3',cap).textContent=items[i].t;$('p',cap).textContent=items[i].s;
  $('small',cap).textContent=`${pad2(i+1)} / ${pad2(n)}`};
 const draw=()=>{const w=els[0].offsetWidth,gap=w*1.3,half=row.offsetWidth/2||1;
  els.forEach((el,i)=>{const x=(i-pos)*gap,d=clamp(x/half,-1.4,1.4),show=Math.abs(x)<half+w;
   el.style.visibility=show?'visible':'hidden';
   if(show)el.style.transform=`translate(-50%,-50%) translateX(${x}px) perspective(900px) scale(${1+Math.abs(d)*.25}) rotateY(${-d*32}deg)`});
  word.style.transform=`translate(-50%,-50%) translateX(${(.5-pos/(n-1))*30}vw)`;
  caption(clamp(Math.round(pos),0,n-1))};
 host.addEventListener('click',e=>{const b=e.target.closest('.cg-item');if(!b)return;
  const r=b.getBoundingClientRect(),kb=!e.clientX&&!e.clientY;
  vw.open(+b.dataset.i,kb?r.left+r.width/2:e.clientX,kb?r.top+r.height/2:e.clientY,b)});
 if(reduce){wrap.classList.add('flat');caption(0);
  host.addEventListener('focusin',e=>{const b=e.target.closest('.cg-item');if(b)caption(+b.dataset.i)});return}
 wrap.style.setProperty('--n',n);
 st=ScrollTrigger.create({trigger:wrap,start:'top top',end:'bottom bottom',onUpdate:t=>{pos=t.progress*(n-1);draw()},onRefresh:t=>{pos=t.progress*(n-1);draw()}});
 host.addEventListener('focusin',e=>{const b=e.target.closest('.cg-item');
  if(b&&b.matches(':focus-visible')){row.scrollLeft=0;lenis.scrollTo(st.start+(st.end-st.start)*b.dataset.i/(n-1),{immediate:true})}});
 draw();
})();

/* auto-update the Projects / Certificates counters from the lists above */
{const sb=$$('.stats b');if(sb[0])sb[0].dataset.count=projects.length;if(sb[1])sb[1].dataset.count=certs.length}

/* ---------- THEME ---------- */
const root=document.documentElement;
if(localStorage.getItem('theme')==='dark'||(!localStorage.getItem('theme')&&matchMedia('(prefers-color-scheme: dark)').matches))root.classList.add('dark');
$('.theme').onclick=()=>localStorage.setItem('theme',root.classList.toggle('dark')?'dark':'light');

/* ---------- SMOOTH SCROLL ---------- */
const lenis=new Lenis({lerp:.09});
lenis.on('scroll',ScrollTrigger.update);
gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);

/* ---------- SPLIT TEXT (line-by-word mask reveal) ---------- */
$$('.split').forEach(el=>{
  const nodes=[...el.childNodes];el.innerHTML='';
  nodes.forEach(n=>{
    if(n.nodeType===3)n.textContent.split(/(\s+)/).forEach(w=>{
      if(!w.trim()){el.append(w);return}
      const o=document.createElement('span');o.style.cssText='display:inline-block;overflow:hidden;vertical-align:top';
      o.innerHTML=`<span class="w" style="display:inline-block">${w}</span>`;el.append(o)});
    else el.append(n);
  });
});
const revealSplit=(el,delay=0)=>gsap.from($$('.w',el),{yPercent:110,rotate:4,duration:1.1,ease:'power4.out',stagger:.05,delay,onComplete:()=>el.classList.add('ready'),scrollTrigger:el.closest('.hero')?undefined:{trigger:el,start:'top 85%'}});

/* ---------- SCROLL ANIMATIONS ---------- */
function initScroll(){
  $$('.fade').forEach(el=>gsap.from(el,{y:50,opacity:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 90%'}}));
  $$('.split').forEach(el=>{if(!el.closest('.hero'))revealSplit(el)});
  $$('.title').forEach(t=>gsap.from(t,{clipPath:'inset(0 0 100% 0)',y:40,duration:1,ease:'power4.out',scrollTrigger:{trigger:t,start:'top 88%'}}));
  $$('[data-count]').forEach(n=>{const v=+n.dataset.count,o={x:0};
    gsap.to(o,{x:v,duration:2,ease:'power2.out',scrollTrigger:{trigger:n,start:'top 95%'},onUpdate:()=>n.textContent=v%1?o.x.toFixed(2):Math.round(o.x)})});
  ScrollTrigger.create({trigger:'.marquee',scrub:.5,onUpdate:s=>gsap.to('.marquee',{skewX:gsap.utils.clamp(-6,6,s.getVelocity()/-400),duration:.3,overwrite:true})});
}

/* ---------- PRELOADER → HERO INTRO ---------- */
const n=$('.loader-n'),c={v:0};
gsap.timeline({onComplete:()=>{$('.loader').remove();lenis.start()}})
  .add(()=>lenis.stop())
  .to(c,{v:100,duration:reduce?.2:1.8,ease:'power2.inOut',onUpdate:()=>n.textContent=Math.round(c.v)})
  .to('.loader',{yPercent:-100,duration:1,ease:'power4.inOut'},'+=.15')
  .add(()=>{
    revealSplit($('.hero h1'));
    gsap.from('.hero-meta,.hero-bio,.hero-links,.stats',{y:30,opacity:0,duration:1,stagger:.12,delay:.5,ease:'power3.out'});
    gsap.from('.bar',{y:-40,opacity:0,duration:1,delay:.6});
    const pf=$('.pf-in');
    if(pf){gsap.timeline({delay:.7,defaults:{ease:'expo.out'}})
      .from(pf,{y:140,rotate:5,opacity:0,duration:1.5})
      .from($('img',pf),{scale:1.45,duration:1.8},0)
      .to('.pf-shut',{scaleY:0,duration:1.2,ease:'expo.inOut'},.25);
      if(matchMedia('(pointer:fine)').matches){
        const rx=gsap.quickTo(pf,'rotationX',{duration:.7,ease:'power3'}),ry=gsap.quickTo(pf,'rotationY',{duration:.7,ease:'power3'}),box=pf.parentNode;
        box.addEventListener('mousemove',e=>{const r=box.getBoundingClientRect();ry(((e.clientX-r.left)/r.width-.5)*14);rx(-((e.clientY-r.top)/r.height-.5)*14)});
        box.addEventListener('mouseleave',()=>{rx(0);ry(0)})}}
    initScroll();ScrollTrigger.refresh();
  },'-=.6');

/* ---------- PAGE TRANSITION (curtain wipe between sections) ---------- */
$$('[data-go]').forEach(a=>a.addEventListener('click',e=>{
  e.preventDefault();const target=$(a.getAttribute('href'));
  gsap.timeline()
    .set('.curtain',{yPercent:0,y:'100%'})
    .to('.curtain',{y:'0%',duration:.7,ease:'power4.inOut'})
    .add(()=>lenis.scrollTo(target,{immediate:true,offset:0}))
    .to('.curtain',{y:'-100%',duration:.7,ease:'power4.inOut'},'+=.1');
}));

/* ---------- CURSOR + MAGNETIC BUTTONS ---------- */
if(matchMedia('(pointer:fine)').matches){
  const cx=gsap.quickTo('.cursor','x',{duration:.25}),cy=gsap.quickTo('.cursor','y',{duration:.25});
  addEventListener('mousemove',e=>{cx(e.clientX);cy(e.clientY)});
  $$('a:not(.lr),button,.vm-in').forEach(el=>{
    el.addEventListener('mouseenter',()=>gsap.to('.cursor',{scale:3.2,duration:.3}));
    el.addEventListener('mouseleave',()=>gsap.to('.cursor',{scale:1,duration:.3}));
  });
  $$('.mag').forEach(b=>{
    b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();
      gsap.to(b,{x:(e.clientX-r.left-r.width/2)*.3,y:(e.clientY-r.top-r.height/2)*.4,duration:.4})});
    b.addEventListener('mouseleave',()=>gsap.to(b,{x:0,y:0,duration:.8,ease:'elastic.out(1,.4)'}));
  });
}

/* ---------- SKILLS: auto-scrolling infinite columns ---------- */
(()=>{const S=[['ESP32 & STM32','Hardware'],['Arduino','Hardware'],['Raspberry Pi','Hardware'],['nRF52832 SoC','Hardware'],['BLE','Protocol'],['UART & serial buses','Protocol'],
 ['C','Advanced'],['C++','Advanced'],['Python','Advanced'],['Java','Intermediate'],['C++ DSA','Intermediate'],
 ['VLSI design','Focus'],['Verilog','HDL'],['VHDL','HDL'],['IoT','Focus'],['MATLAB','Tool']];
 const wrap=$('.skcols');if(!wrap)return;
 const mq=matchMedia('(max-width:800px)');let cols=[];
 const build=()=>{const n=mq.matches?2:3;wrap.innerHTML='';
  cols=[...Array(n).keys()].map(i=>{const items=S.filter((_,k)=>k%n===i).map(([t,l],k)=>`<div class="skc${k%3===1?' tall':''}"><span>${l}</span><b>${t}</b></div>`).join('');
   const c=document.createElement('div');c.className='skcol';c.innerHTML=`<div class="skin">${items.repeat(3)}</div>`;wrap.append(c);
   const o={el:$('.skin',c),dir:i%2?-1:1,pos:0,h:1,k:1,t:1};
   c.onmouseenter=()=>o.t=.12;c.onmouseleave=()=>o.t=1;return o})};
 build();
 const measure=()=>cols.forEach(o=>{o.h=(o.el.offsetHeight+20)/3;if(!o.pos)o.pos=o.dir<0?o.h-1:0});
 measure();mq.addEventListener('change',()=>{build();measure()});addEventListener('resize',measure);addEventListener('load',measure);document.fonts&&document.fonts.ready.then(measure);
 let vel=0,last=performance.now(),on=true;
 new IntersectionObserver(e=>on=e[0].isIntersecting).observe(wrap);
 ScrollTrigger.create({onUpdate:s=>vel=s.getVelocity()/200});
 const base=reduce?16:48;
 (function tick(now){const dt=Math.min(now-last,50)/1000;last=now;vel*=.93;
   if(on){const boost=1+Math.min(Math.abs(vel),6);
     cols.forEach(o=>{o.k+=(o.t-o.k)*.1;o.pos=((o.pos+o.dir*base*boost*o.k*dt)%o.h+o.h)%o.h;o.el.style.transform=`translate3d(0,${-o.pos}px,0)`})}
   requestAnimationFrame(tick)})(last);
})();

/* ---------- QUOTE: scroll-filled words + cursor-reactive lift ---------- */
(()=>{const q=$('.quote');if(!q)return;
 const cite=$('cite',q).outerHTML,words=q.childNodes[0].textContent.trim().split(/\s+/);
 q.innerHTML=words.map(w=>`<span class="qw">${w}</span>`).join(' ')+cite;
 const ws=$$('.qw',q).map(el=>({el,y:0,s:1,f:0,ty:0,ts:1,tf:0}));
 gsap.to(ws.map(w=>w.el),{opacity:1,stagger:.12,ease:'none',scrollTrigger:{trigger:q,start:'top 80%',end:'bottom 45%',scrub:true}});
 if(!matchMedia('(pointer:fine)').matches)return;
 let run=false;
 const step=()=>{let moving=false;
   ws.forEach(w=>{w.y+=(w.ty-w.y)*.14;w.s+=(w.ts-w.s)*.14;w.f+=(w.tf-w.f)*.14;
     if(Math.abs(w.ty-w.y)>.05||Math.abs(w.tf-w.f)>.01)moving=true;
     w.el.style.transform=`translate3d(0,${w.y.toFixed(2)}px,0) scale(${w.s.toFixed(3)})`;w.el.style.setProperty('--f',w.f.toFixed(3))});
   run=moving;if(moving)requestAnimationFrame(step)};
 const kick=()=>{if(!run){run=true;requestAnimationFrame(step)}};
 q.addEventListener('mousemove',e=>{const r=q.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;
   ws.forEach(w=>{const d=Math.hypot(mx-(w.el.offsetLeft+w.el.offsetWidth/2),my-(w.el.offsetTop+w.el.offsetHeight/2)),f=Math.max(0,1-d/240);
     w.tf=f;w.ty=-f*22;w.ts=1+f*.16});kick()});
 q.addEventListener('mouseleave',()=>{ws.forEach(w=>{w.tf=0;w.ty=0;w.ts=1});kick()});
})();

/* ---------- VISION / MISSION: cursor spotlight + 3D tilt (touch: lights up when in view) ---------- */
(()=>{const cards=$$('.vm-in');if(!cards.length)return;
 const fine=matchMedia('(pointer:fine)').matches;
 cards.forEach(c=>{
  const move=e=>{const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    c.style.setProperty('--mx',x+'px');c.style.setProperty('--my',y+'px');
    if(fine&&!reduce){c.style.setProperty('--ry',((x/r.width-.5)*10).toFixed(2)+'deg');c.style.setProperty('--rx',(-(y/r.height-.5)*10).toFixed(2)+'deg')}};
  c.addEventListener('pointerenter',e=>{c.classList.add('hot');move(e)});
  c.addEventListener('pointermove',move);
  c.addEventListener('pointerleave',()=>{c.classList.remove('hot');c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')});
 });
 if(!fine){const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('on',e.isIntersecting)),{threshold:.55});cards.forEach(c=>io.observe(c))}
})();

/* ---------- HERO HEADING: cursor-reactive words, idle wave, tap ripple ---------- */
(()=>{const h=$('.hero h1');if(!h)return;
 const ws=$$(':scope>span',h).map(el=>({el,f:0,y:0,s:1,b:0}));if(!ws.length)return;
 let px=0,py=0,near=false,vis=true,fs=16;const t0=performance.now();
 new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(h);
 const measure=()=>fs=parseFloat(getComputedStyle(h).fontSize)||16;measure();addEventListener('resize',measure);
 const info=()=>ws.map(w=>{const r=w.el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});
 addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;px=e.clientX;py=e.clientY;
   const r=h.getBoundingClientRect(),m=120;near=px>r.left-m&&px<r.right+m&&py>r.top-m&&py<r.bottom+m});
 document.documentElement.addEventListener('mouseleave',()=>near=false);
 h.addEventListener('pointerdown',e=>{const c=info(),rad=h.getBoundingClientRect().width*.35;
   ws.forEach((w,i)=>{w.b=Math.max(0,1-Math.hypot(e.clientX-c[i][0],e.clientY-c[i][1])/rad)*1.15})});
 (function frame(now){requestAnimationFrame(frame);
   if(!vis||!h.classList.contains('ready'))return;
   const t=(now-t0)/1000,c=near?info():null,rad=Math.max(180,h.getBoundingClientRect().width*.24);
   ws.forEach((w,i)=>{let f=0;
     if(near)f=Math.max(0,1-Math.hypot(px-c[i][0],py-c[i][1])/rad);
     else if(!reduce)f=Math.pow(Math.max(0,Math.sin(t*1.5-i*.95)),3)*.55;
     w.b*=.92;f=Math.max(f,w.b);
     const ty=-f*fs*.09,ts=1+f*.06;
     w.y+=(ty-w.y)*.16;w.s+=(ts-w.s)*.16;
     w.el.style.transform=`translate3d(0,${w.y.toFixed(2)}px,0) scale(${w.s.toFixed(4)})`;
     w.el.style.setProperty('--f',Math.min(1,f).toFixed(3))})})(t0);
})();

/* ---------- MENU: macOS-style frosted list (replaces the top nav) ---------- */
(()=>{const btn=$('.menu-btn'),menu=$('#menu'),scrim=$('.menu-scrim');if(!btn||!menu)return;
 const links=$$('a',menu),dock=$$('.dock-nav a'),hl=$('.menu-hl',menu);let isOpen=false;
 const clearHl=()=>{links.forEach(l=>l.classList.remove('hov'));gsap.to(hl,{opacity:0,duration:.25,overwrite:true})};
 const moveHl=a=>{links.forEach(l=>l.classList.toggle('hov',l===a));
  const y=a.offsetTop,h=a.offsetHeight;
  if(+gsap.getProperty(hl,'opacity')<.05)gsap.set(hl,{y,height:h});
  gsap.to(hl,{y,height:h,opacity:1,duration:reduce?0:.32,ease:'power3.out',overwrite:true})};
 const setOpen=v=>{isOpen=v;btn.setAttribute('aria-expanded',v);btn.setAttribute('aria-label',v?'Close menu':'Open menu');
  menu.classList.toggle('open',v);scrim.classList.toggle('open',v);if(!v)clearHl()};
 btn.addEventListener('click',()=>setOpen(!isOpen));
 scrim.addEventListener('click',()=>setOpen(false));
 links.forEach(a=>{
  a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')moveHl(a)});
  a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))moveHl(a)});
  a.addEventListener('click',()=>setOpen(false));
 });
 menu.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!menu.contains(document.activeElement))clearHl()});
 menu.addEventListener('focusout',e=>{if(!menu.contains(e.relatedTarget))clearHl()});
 addEventListener('keydown',e=>{
  if(e.key==='Escape'&&isOpen){setOpen(false);btn.focus()}
  if(isOpen&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();
   const i=links.indexOf(document.activeElement),d=e.key==='ArrowDown'?1:-1;
   links[(i<0?(d>0?0:links.length-1):(i+d+links.length)%links.length)].focus()}
 });
 /* mark the section currently in view */
 links.forEach(l=>{const s=document.getElementById(l.getAttribute('href').slice(1));if(!s)return;
  ScrollTrigger.create({trigger:s,start:'top 55%',end:'bottom 55%',onToggle:t=>[l,...dock.filter(d=>d.getAttribute('href')===l.getAttribute('href'))].forEach(x=>x.classList.toggle('cur',t.isActive))})});
 const clock=$('.dock-time'),fmt=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'});
 const tick=()=>clock.textContent=fmt.format(new Date());tick();setInterval(tick,10000);
})();

/* ---------- FOOTER: social tiles follow the pointer with a soft glow ---------- */
$$('.soc').forEach(a=>a.addEventListener('pointermove',e=>{const r=a.getBoundingClientRect();
  a.style.setProperty('--mx',(e.clientX-r.left)+'px');a.style.setProperty('--my',(e.clientY-r.top)+'px')}));

/* ---------- EDUCATION: hover spotlight, click / Enter to expand the subjects ---------- */
(()=>{const rows=$$('.edu-row');if(!rows.length)return;
 const set=(r,v)=>{r.classList.toggle('open',v);$('.edu-b',r).setAttribute('aria-expanded',v);setTimeout(()=>ScrollTrigger.refresh(),620)};
 rows.forEach((r,i)=>{const b=$('.edu-b',r);
  $$('.edu-chips li',r).forEach((li,k)=>li.style.setProperty('--k',k));
  if(i===0)r.classList.add('open'),b.setAttribute('aria-expanded','true');
  b.addEventListener('click',()=>set(r,!r.classList.contains('open')));
  b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();b.click()}});
  b.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const q=b.getBoundingClientRect();
   b.style.setProperty('--mx',(e.clientX-q.left)+'px');b.style.setProperty('--my',(e.clientY-q.top)+'px')})});
})();

/* ---------- STACKED CARDS (principles + projects) + scroll progress line ---------- */
(()=>{const stacks=[$$('.pc'),$$('.pj'),$$('.cc')],line=$('.progress');
 const update=()=>{
  if(line)line.style.transform=`scaleX(${clamp(scrollY/(document.documentElement.scrollHeight-innerHeight||1),0,1)})`;
  if(reduce)return;
  stacks.forEach(cards=>{
   /* how far each card has slid over the ones before it */
   const p=cards.map(c=>clamp(1-(c.getBoundingClientRect().top-parseFloat(getComputedStyle(c).top))/c.offsetHeight,0,1));
   cards.forEach((c,i)=>{const depth=p.slice(i+1).reduce((a,b)=>a+b,0);c.firstElementChild.style.transform=`scale(${1-depth*.035})`});
  });
 };
 /* a project card taller than the screen scrolls fully into view before it sticks */
 const fit=()=>{[...stacks[1],...stacks[2]].forEach(c=>{c.style.top='';const t=parseFloat(getComputedStyle(c).top);
  c.style.top=Math.min(t,innerHeight-c.offsetHeight-12)+'px'});update()};
 addEventListener('scroll',update,{passive:true});addEventListener('resize',fit);addEventListener('load',fit);
 document.fonts&&document.fonts.ready.then(fit);fit();
})();

/* ---------- MOTION GRAPHICS: hero circuit, vision radar, mission chip ---------- */
(()=>{
 const svg=(cls,vb,body)=>`<svg class="mg ${cls}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
 const trace=(d,i)=>`<path d="${d}"/><path class="sig" pathLength="100" style="animation-delay:${-i*.8}s" d="${d}"/>`;
 const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="5"/>`;
 const hero=$('.hero');
 if(hero)hero.insertAdjacentHTML('afterbegin',svg('mg-hero','0 0 400 400',
  ['M400 60H290L250 100H150','M400 140H320L280 180V250H200','M400 230H350L310 270V340H230','M360 0V40L320 80H230'].map(trace).join('')+dot(150,100)+dot(200,250)+dot(230,340)+dot(230,80)));
 const[v,m]=$$('.vm-in');
 if(v)v.insertAdjacentHTML('beforeend',svg('mg-vm','0 0 120 120','<circle cx="60" cy="60" r="50"/><circle cx="60" cy="60" r="32"/><circle cx="60" cy="60" r="14"/><path class="spin" d="M60 60V10"/><circle class="blink" cx="88" cy="42" r="4"/>'));
 if(m)m.insertAdjacentHTML('beforeend',svg('mg-vm','0 0 120 120','<rect x="38" y="38" width="44" height="44" rx="8"/>'+['M50 38V8','M70 38V20H100','M82 50H112','M82 70H96V100','M70 82V112','M50 82V100H20','M38 70H8','M38 50H24V20'].map(trace).join('')));
 const wave='M0 30H20V8H44V30H60V8H72V30H104V8H128V30H160';
 $$('#about .title,#education .title,#skills .title,#projects .title,#achievements .title').forEach((t,i)=>
  t.insertAdjacentHTML('beforeend',svg('mg-wave','0 0 160 38',trace(wave,i))));
 $$('.pc-in,.cc-in').forEach((c,i)=>c.insertAdjacentHTML('beforeend',svg('mg-card','0 0 160 38',trace(wave,i))));
 const foot=$('#contact');
 if(foot)foot.insertAdjacentHTML('afterbegin',svg('mg-ping','0 0 200 200','<circle cx="100" cy="100" r="6"/>'+[0,1,2].map(i=>`<circle class="ring" cx="100" cy="100" r="90" style="animation-delay:${i}s"/>`).join('')));
 /* pause when off screen */
 const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('still',!e.isIntersecting)));
 $$('.mg').forEach(x=>io.observe(x));
})();
