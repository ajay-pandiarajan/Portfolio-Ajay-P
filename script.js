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

/* ---------- BUILD LISTS ---------- */
const plist=$('.plist');
projects.forEach((p,i)=>plist.insertAdjacentHTML('beforeend',`<div class="proj fade" data-i="${i}"><span>${p.cat}</span><h3>${p.t}</h3><span class="go">Show report</span></div>`));
const grid=$('.grid');
certs.forEach(([img,pdf,t,s],i)=>grid.insertAdjacentHTML('beforeend',`<div class="cert fade" data-i="${i}"><div class="ph reveal-img"><img src="${enc(img)}" alt="${t}" loading="lazy"></div><h4>${t}</h4><p>${s}</p></div>`));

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
const revealSplit=(el,delay=0)=>gsap.from($$('.w',el),{yPercent:110,rotate:4,duration:1.1,ease:'power4.out',stagger:.05,delay,scrollTrigger:el.closest('.hero')?undefined:{trigger:el,start:'top 85%'}});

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
  $$('a,button,.proj,.cert').forEach(el=>{
    el.addEventListener('mouseenter',()=>gsap.to('.cursor',{scale:3.2,duration:.3}));
    el.addEventListener('mouseleave',()=>gsap.to('.cursor',{scale:1,duration:.3}));
  });
  $$('.mag').forEach(b=>{
    b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();
      gsap.to(b,{x:(e.clientX-r.left-r.width/2)*.3,y:(e.clientY-r.top-r.height/2)*.4,duration:.4})});
    b.addEventListener('mouseleave',()=>gsap.to(b,{x:0,y:0,duration:.8,ease:'elastic.out(1,.4)'}));
  });
}

/* ---------- PROJECT PAGE (full-screen panel transition) ---------- */
const panel=$('.panel'),body=$('.panel-body');
const openPanel=i=>{const p=projects[i],u=enc(p.pdf);
  body.className='panel-body rep';
  body.innerHTML=`<h2>${p.t}</h2><div class="meta"><span>Technical report · ${p.tags}</span><a href="${u}" target="_blank">Open in new tab</a></div><iframe src="${u}" title="${p.t} report"></iframe>`;
  lenis.stop();gsap.set(panel,{visibility:'visible'});
  gsap.fromTo(panel,{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)',duration:1,ease:'power4.inOut'});
  gsap.from([$('h2',body),$('.meta',body)],{y:50,opacity:0,duration:1,stagger:.1,delay:.6,ease:'power3.out'});
  gsap.from($('iframe',body),{y:80,opacity:0,duration:1.1,delay:.75,ease:'power3.out'})};
$$('.proj').forEach(p=>p.onclick=()=>openPanel(p.dataset.i));
$('.panel .close').onclick=()=>gsap.to(panel,{clipPath:'inset(0 0 100% 0)',duration:.9,ease:'power4.inOut',onComplete:()=>{gsap.set(panel,{visibility:'hidden'});lenis.start()}});

/* ---------- CERTIFICATE LIGHTBOX ---------- */
const lb=$('.lightbox'),lbi=$('img',lb),lba=$('a',lb);
$$('.cert').forEach(el=>el.onclick=()=>{const [img,pdf,t]=certs[el.dataset.i];
  lbi.src=enc(img);lbi.alt=t;lba.href=enc(pdf||img);lba.textContent=pdf?'Open PDF':'Open full image';
  lenis.stop();gsap.set(lb,{visibility:'visible'});
  gsap.fromTo(lb,{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)',duration:.8,ease:'power4.inOut'});
  gsap.from([lbi,lba],{y:40,opacity:0,scale:.94,duration:.9,stagger:.1,delay:.35,ease:'power3.out'})});
$('.lightbox .close').onclick=()=>gsap.to(lb,{clipPath:'inset(0 0 100% 0)',duration:.7,ease:'power4.inOut',onComplete:()=>{gsap.set(lb,{visibility:'hidden'});lenis.start()}});
addEventListener('keydown',e=>{if(e.key==='Escape')$$('.close').forEach(b=>b.offsetParent!==null&&getComputedStyle(b.parentNode).visibility==='visible'&&b.click())});

/* ---------- SKILLS: infinite rows (reacts to scroll speed, slows on hover) ---------- */
(()=>{const rows=$$('.skrow');if(!rows.length)return;let vel=0;
  const st=rows.map((r,i)=>{const t=$('.sktrack',r);t.innerHTML=t.innerHTML.repeat(4);
    const dir=+r.dataset.dir,d=34+i*9,
      tw=dir>0?gsap.to(t,{xPercent:-25,duration:d,ease:'none',repeat:-1}):gsap.fromTo(t,{xPercent:-25},{xPercent:0,duration:d,ease:'none',repeat:-1}),
      s={k:1};
    r.addEventListener('mouseenter',()=>gsap.to(s,{k:.12,duration:.6}));
    r.addEventListener('mouseleave',()=>gsap.to(s,{k:1,duration:.8}));
    return{tw,s}});
  ScrollTrigger.create({onUpdate:s=>vel=s.getVelocity()/220});
  gsap.ticker.add(()=>{vel*=.93;const b=1+Math.min(Math.abs(vel),12),sg=Math.abs(vel)>1&&vel<0?-1:1;
    st.forEach(o=>o.tw.timeScale(b*sg*o.s.k))});
  if(reduce)st.forEach(o=>o.tw.pause())})();
