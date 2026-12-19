gsap.registerPlugin(ScrollTrigger);
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const enc=f=>encodeURI(f);

/* ---------- DATA (file names exactly as in your GitHub repo) ---------- */
const projects=[
 {img:'img.png',pdf:'Design of Electronic Voting Machine.pdf',cat:'Basic IoT hardware',t:'Basic Electronic Voting Machine',d:'A basic EVM built using CD4026 decade counters that count votes triggered by clock pulses and display the running tally on 7-segment LED displays in real time.',tags:'CD4026 · 7-segment display · IoT'},
 {img:'img3.png',pdf:'Fingerprint based Electronic Voting Machine.pdf',cat:'Fingerprint based EVM',t:'Biometric Voting System',d:'A fingerprint-based EVM using an Arduino, an RM307 fingerprint sensor for voter authentication, and an LCD showing real-time vote counts and voter status after each cast.',tags:'Arduino · RM307 · Embedded systems'},
 {img:'imag3.png',pdf:'reportt.pdf',cat:'BLE proximity tracking',t:'TrackoVex',d:'A compact BLE proximity tracker built on the nRF52832 SoC, using Bluetooth Low Energy beacons to locate and track everyday items with minimal power consumption.',tags:'nRF52832 · BLE · Web design'}];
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

/* ---------- GALLERY: infinite, draggable image wall + "view all" overlay (projects + certificates) ---------- */
const pad2=n=>String(n).padStart(2,'0'),pad3=n=>String(n).padStart(3,'0');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const RATIO=.75; /* every frame is 4:3; images are cropped (object-fit:cover) so all look the same size */

/* full-screen grid of everything, opens with a circular wipe from the button */
function makeAll(items,label){
 const el=document.createElement('div');el.className='all';el.setAttribute('role','dialog');el.setAttribute('aria-label','All '+label);el.setAttribute('data-lenis-prevent','');
 el.innerHTML=`<div class="all-head"><div><h3>All ${label}</h3><span>${items.length} items</span></div><button type="button" class="all-x" aria-label="Close"><i></i><i></i></button></div>`+
  `<div class="all-grid">${items.map((it,i)=>`<a class="ac" href="${enc(it.href)}" target="_blank" rel="noopener"><span class="ac-img"><img src="${enc(it.img)}" alt="" loading="lazy" draggable="false"></span><span class="ac-meta"><em>${pad2(i+1)}</em><b>${esc(it.t)}</b><small>${esc(it.s)}</small></span></a>`).join('')}</div>`;
 document.body.append(el);
 let isOpen=false,tl=null,ox=0,oy=0,from=null;
 const cards=$$('.ac',el),head=$('.all-head',el),xb=$('.all-x',el);
 const open=(x,y,trigger)=>{if(isOpen)return;isOpen=true;ox=x;oy=y;from=trigger;
  lenis.stop();el.scrollTop=0;if(tl)tl.kill();
  const R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+40;
  gsap.set(el,{visibility:'visible',clipPath:`circle(0px at ${x}px ${y}px)`});
  gsap.set(cards,{y:60,opacity:0});gsap.set(head,{y:-20,opacity:0});
  tl=gsap.timeline()
   .to(el,{clipPath:`circle(${R}px at ${x}px ${y}px)`,duration:reduce?.01:.95,ease:'power4.inOut'})
   .to(head,{y:0,opacity:1,duration:.6,ease:'power3.out'},'-=.55')
   .to(cards,{y:0,opacity:1,duration:.8,stagger:.05,ease:'power3.out',clearProps:'transform,opacity'},'-=.5');
  xb.focus({preventScroll:true})};
 const close=()=>{if(!isOpen)return;isOpen=false;if(tl)tl.kill();
  tl=gsap.timeline({onComplete:()=>{gsap.set(el,{visibility:'hidden'});lenis.start();if(from)from.focus({preventScroll:true})}})
   .to(cards,{y:30,opacity:0,duration:.3,stagger:{each:.012,from:'end'},ease:'power2.in'})
   .to(el,{clipPath:`circle(0px at ${ox}px ${oy}px)`,duration:reduce?.01:.8,ease:'power4.inOut'},'-=.1')};
 xb.addEventListener('click',close);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen)close()});
 return{open,close};
}

function makeGallery(root,items,label){
 if(!root||!items.length)return;
 const n=items.length,fine=matchMedia('(pointer:fine)').matches;
 const reps=Math.max(1,Math.ceil(3600/(n*264))),N=n*reps;
 root.classList.add('gal');
 const cells=Array.from({length:N},(_,k)=>{const it=items[k%n];
  return `<a class="gi" href="${enc(it.href)}" target="_blank" rel="noopener" aria-label="${esc(it.t)}"><img src="${enc(it.img)}" alt="" draggable="false" loading="lazy"></a>`}).join('');
 root.innerHTML=`<div class="gal-stage"><div class="gal-track">${cells}</div></div>`+
  `<div class="gal-ui"><span class="gal-count"><b>001</b><small>${pad3(n)}</small></span>`+
  `<button type="button" class="gal-all"><span>View all ${n} ${label}</span><i aria-hidden="true">↗</i></button>`+
  `<div class="gal-meta"><span class="gal-sub"></span><h3 class="gal-title"></h3></div></div>`+
  `<span class="gal-view" aria-hidden="true"><span>View</span></span>`;
 const stage=$('.gal-stage',root),els=$$('.gi',root),imgs=els.map(a=>$('img',a)),cEl=$('.gal-count b',root),sub=$('.gal-sub',root),ttl=$('.gal-title',root),view=$('.gal-view',root),allBtn=$('.gal-all',root);
 const all=makeAll(items,label);
 allBtn.addEventListener('click',()=>{const r=allBtn.getBoundingClientRect();all.open(r.left+r.width/2,r.top+r.height/2,allBtn)});
 let W=0,iw=0,step=0,total=0,tx=0,x=0,vx=0,sk=0,sv=0,down=false,hov=false,vis=true,cur=-1,actK=-1,moved=0,lx=0;
 const gap=22;
 /* responsive frame size: big on phones, smaller share of the width on large screens */
 const measure=()=>{W=root.clientWidth;const share=W<560?.74:W<900?.5:.34;iw=Math.max(200,Math.min(580,W*share));step=iw+gap;total=step*N;
  root.style.setProperty('--iw',iw+'px');root.style.setProperty('--ih',(iw*RATIO)+'px')};
 measure();addEventListener('resize',measure);
 new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(root);
 ScrollTrigger.create({trigger:root,onUpdate:s=>sv=s.getVelocity()});
 /* the whole wall opens up (inset frame -> full bleed) as it scrolls into view */
 if(!reduce)gsap.fromTo(root,{clipPath:'inset(7% 5% 7% 5% round 28px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',ease:'none',scrollTrigger:{trigger:root,start:'top 92%',end:'top 38%',scrub:.7}});
 const setActive=i=>{cur=i;const it=items[i];cEl.textContent=pad3(i+1);sub.textContent=it.s;ttl.textContent=it.t;
  if(!reduce)gsap.fromTo([sub,ttl],{y:16,opacity:0},{y:0,opacity:1,duration:.5,stagger:.05,ease:'power3.out',overwrite:true})};
 let last=performance.now();
 const frame=now=>{requestAnimationFrame(frame);
  const dt=Math.min(now-last,50)/1000;last=now;if(!vis)return;
  if(!down){tx+=vx;vx*=.94;if(Math.abs(vx)<.02)vx=0;if(!reduce)tx+=(hov?10:44)*dt}
  const x0=x;x+=(tx-x)*(1-Math.exp(-dt*(down?18:7)));      /* eased follow = smooth motion */
  const spd=(x-x0)/Math.max(dt,.001)+sv*.04;sv*=.9;
  sk+=((reduce?0:Math.max(-8,Math.min(8,-spd/80)))-sk)*.12;
  let best=0,bd=1e9;
  for(let k=0;k<N;k++){
   const px=((k*step-x+step*2)%total+total)%total-step*2,cx=px+iw/2,rel=(cx-W/2)/(W/2),ar=Math.min(1,Math.abs(rel)),d=Math.abs(cx-W/2);
   if(d<bd){bd=d;best=k}
   els[k].style.transform=`perspective(1100px) translate3d(${px.toFixed(1)}px,0,0) rotateY(${(-rel*10).toFixed(2)}deg) skewX(${sk.toFixed(2)}deg) scale(${(1.05-ar*.08).toFixed(3)})`;
   imgs[k].style.transform=`translate3d(${(-Math.max(-1.3,Math.min(1.3,rel))*iw*.08).toFixed(1)}px,0,0)`;   /* parallax inside the frame */
  }
  if(best!==actK){if(els[actK])els[actK].classList.remove('act');els[best].classList.add('act');actK=best;if(best%n!==cur)setActive(best%n)}
 };
 requestAnimationFrame(frame);
 stage.addEventListener('dragstart',e=>e.preventDefault());
 stage.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;down=true;moved=0;lx=e.clientX;vx=0;root.classList.add('drag');view.classList.remove('show')});
 addEventListener('pointermove',e=>{if(!down)return;const d=e.clientX-lx;lx=e.clientX;moved+=Math.abs(d);tx-=d;vx=-d});
 const up=()=>{if(!down)return;down=false;root.classList.remove('drag')};
 addEventListener('pointerup',up);addEventListener('pointercancel',up);
 stage.addEventListener('click',e=>{if(moved>6){e.preventDefault();e.stopPropagation()}},true);
 stage.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();tx+=e.deltaX}},{passive:false});
 root.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hov=true});
 root.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')hov=false});
 if(fine){const qx=gsap.quickTo(view,'x',{duration:.35,ease:'power3'}),qy=gsap.quickTo(view,'y',{duration:.35,ease:'power3'});
  gsap.set(view,{xPercent:-50,yPercent:-50});
  root.addEventListener('pointermove',e=>{const r=root.getBoundingClientRect();qx(e.clientX-r.left);qy(e.clientY-r.top)});
  stage.addEventListener('pointerover',e=>view.classList.toggle('show',!!e.target.closest('.gi')&&!down));
  stage.addEventListener('pointerleave',()=>view.classList.remove('show'))}
}
makeGallery($('#projGal'),projects.map(p=>({img:p.img,href:p.pdf,t:p.t,s:p.cat})),'projects');
makeGallery($('#certGal'),certs.map(([img,pdf,t,s])=>({img,href:pdf||img,t,s})),'certificates');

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
  $$('.reveal-img').forEach(w=>{
    const im=$('img',w);
    gsap.to(w,{clipPath:'inset(0 0 0% 0)',duration:1.3,ease:'power4.inOut',scrollTrigger:{trigger:w,start:'top 88%'}});
    gsap.fromTo(im,{scale:1.35},{scale:1,duration:1.6,ease:'power3.out',scrollTrigger:{trigger:w,start:'top 88%'}});
    gsap.fromTo(im,{yPercent:-6},{yPercent:6,ease:'none',scrollTrigger:{trigger:w,scrub:true}}); // parallax
  });
  $$('.fade').forEach(el=>gsap.from(el,{y:50,opacity:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 90%'}}));
  $$('.split').forEach(el=>{if(!el.closest('.hero'))revealSplit(el)});
  $$('.title').forEach(t=>gsap.from(t,{clipPath:'inset(0 0 100% 0)',y:40,duration:1,ease:'power4.out',scrollTrigger:{trigger:t,start:'top 88%'}}));
  $$('[data-count]').forEach(n=>{const v=+n.dataset.count,o={x:0};
    gsap.to(o,{x:v,duration:2,ease:'power2.out',scrollTrigger:{trigger:n,start:'top 95%'},onUpdate:()=>n.textContent=v%1?o.x.toFixed(2):Math.round(o.x)})});
  gsap.to('.marquee div',{x:()=>0,scrollTrigger:{trigger:'.marquee',scrub:.5,onUpdate:s=>gsap.to('.marquee',{skewX:gsap.utils.clamp(-6,6,s.getVelocity()/-400),duration:.3,overwrite:true})}});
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
  $$('a:not(.gi),button,.cert,.vm-in').forEach(el=>{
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
 const cols=[0,1,2].map(i=>{const items=S.filter((_,k)=>k%3===i).map(([n,l])=>`<div class="skc"><span>${l}</span><b>${n}</b></div>`).join('');
   const c=document.createElement('div');c.className='skcol';c.innerHTML=`<div class="skin">${items.repeat(3)}</div>`;wrap.append(c);
   const o={el:$('.skin',c),dir:i%2?-1:1,pos:0,h:1,k:1,t:1};
   c.onmouseenter=()=>o.t=.12;c.onmouseleave=()=>o.t=1;return o});
 const measure=()=>cols.forEach(o=>{o.h=o.el.offsetHeight/3;if(!o.pos)o.pos=o.dir<0?o.h-1:0});
 measure();addEventListener('resize',measure);addEventListener('load',measure);document.fonts&&document.fonts.ready.then(measure);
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

/* ---------- HERO: Multilingual Greeting Card (responsive + interactive) ---------- */
(() => {
  const btn = $('#greetBtn'); if (!btn) return;
  const word = $('#greetWord'), script = $('#greetScript'), sub = $('#greetSub'),
        idx = $('#gIndex'), bar = $('#gBar'), clock = $('#gClock'), hint = $('#gHint');
  const list = [
    ['Vanakkam',   'வணக்கம்',     'Tamil · Madurai'],
    ['Hello',      'Welcome',     'English · Global'],
    ['Namaste',    'नमस्ते',       'Hindi · India'],
    ['Konnichiwa', 'こんにちは',    'Japanese · Japan'],
    ['Bonjour',    'Bienvenue',   'French · France'],
    ['Hola',       'Bienvenido',  'Spanish · Spain'],
    ['Annyeong',   '안녕하세요',    'Korean · Korea'],
    ['Namaskaram', 'നമസ്കാരം',     'Malayalam · Kerala']
  ];
  const fine = matchMedia('(pointer:fine)').matches;
  const DELAY = 3200;                       // keep in sync with gFill in CSS
  let i = 0, timer = null, busy = false, hovering = false;

  hint.textContent = fine ? 'Click to cycle →' : 'Tap to cycle →';

  const pad = n => String(n).padStart(2, '0');
  const paint = () => {
    word.textContent = list[i][0]; script.textContent = list[i][1]; sub.textContent = list[i][2];
    idx.textContent = `${pad(i + 1)} / ${pad(list.length)}`;
    script.lang = ['ta','en','hi','ja','fr','es','ko','ml'][i];
  };
  const restartBar = () => {
    bar.classList.remove('run', 'paused'); void bar.offsetWidth;
    if (!reduce) { bar.classList.add('run'); if (hovering) bar.classList.add('paused'); }
  };
  const schedule = () => {
    clearTimeout(timer);
    if (reduce || hovering || document.hidden) return;
    timer = setTimeout(() => go(1), DELAY);
  };
  const go = (step = 1) => {
    if (busy) return; busy = true;
    word.classList.add('out'); script.classList.add('out');
    setTimeout(() => {
      i = (i + step + list.length) % list.length; paint();
      word.classList.remove('out'); script.classList.remove('out');
      restartBar(); schedule(); busy = false;
    }, reduce ? 0 : 220);
  };

  /* ripple from the exact click / tap point */
  btn.addEventListener('click', e => {
    if (!reduce) {
      const r = btn.getBoundingClientRect(), d = document.createElement('span');
      d.className = 'g-ripple';
      const x = e.clientX ? e.clientX - r.left : r.width / 2, y = e.clientY ? e.clientY - r.top : r.height / 2;
      d.style.cssText = `left:${x}px;top:${y}px;width:20px;height:20px`;
      btn.append(d); setTimeout(() => d.remove(), 700);
    }
    go(1);
  });
  btn.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); go(-1); }
  });

  /* glow follows pointer; 3D tilt on mouse only */
  btn.addEventListener('pointermove', e => {
    const r = btn.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    btn.style.setProperty('--mx', x + 'px'); btn.style.setProperty('--my', y + 'px');
    if (fine && !reduce && e.pointerType === 'mouse') {
      btn.style.setProperty('--ry', ((x / r.width - .5) * 10).toFixed(2) + 'deg');
      btn.style.setProperty('--rx', (-(y / r.height - .5) * 10).toFixed(2) + 'deg');
    }
  });
  const pause = () => { hovering = true; clearTimeout(timer); bar.classList.add('paused'); btn.classList.add('paused-ui'); };
  const resume = () => {
    hovering = false; bar.classList.remove('paused'); btn.classList.remove('paused-ui');
    btn.style.setProperty('--rx', '0deg'); btn.style.setProperty('--ry', '0deg');
    restartBar(); schedule();
  };
  btn.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pause(); });
  btn.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') resume(); });
  btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) pause(); });
  btn.addEventListener('blur', resume);
  document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(timer) : (restartBar(), schedule()));

  /* live IST clock */
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true });
    const tick = () => clock.textContent = fmt.format(new Date()).toUpperCase() + ' IST';
    tick(); setInterval(tick, 15000);
  }

  paint(); restartBar(); schedule();
})();

/* ---------- HERO: Local Views Counter (replace with API if needed) ---------- */
(() => {
  const el = $('#viewCount');
  if (!el) return;
  const base = 1248;
  const stored = Number(localStorage.getItem('pf_views') || base) + 1;
  localStorage.setItem('pf_views', stored);
  el.textContent = stored.toLocaleString('en-IN');
})();

/* ---------- FOOTER: Live IST Clock & One-Click Copy Email ---------- */
(() => {
  const clk = $('#istClock');
  if (clk) {
    const tick = () => {
      clk.textContent = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true
      }).format(new Date()) + ' IST';
    };
    tick();
    setInterval(tick, 30000);
  }
  const cBtn = $('#copyMailBtn'), cState = $('#copyState');
  if (cBtn) {
    cBtn.addEventListener('click', async () => {
      await navigator.clipboard.writeText('ajaypandiyarajann@gmail.com');
      cState.textContent = 'Copied!';
      setTimeout(() => (cState.textContent = 'Copy'), 1800);
    });
  }
})();
/* ---------- HERO: Interactive Photo Stack Reveal ---------- */
(() => {
  const stack = $('#pfStack');
  if (!stack) return;
  const cards = $$('.pf-card', stack).reverse(); // top card first (slot 3 -> 0)
  let peeledCount = 0;

  stack.addEventListener('click', () => {
    if (peeledCount < cards.length) {
      cards[peeledCount].classList.add('peeled');
      peeledCount++;
    } else {
      // All peeled -> reset stack on next click
      cards.forEach(c => c.classList.remove('peeled'));
      peeledCount = 0;
    }
  });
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
 const links=$$('a',menu),hl=$('.menu-hl',menu);let isOpen=false;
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
  ScrollTrigger.create({trigger:s,start:'top 55%',end:'bottom 55%',onToggle:t=>l.classList.toggle('cur',t.isActive)})});
})();
