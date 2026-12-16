const get = s => document.querySelector(s);
const reel = get('#reel'), strip = get('.film'), reflection = strip.cloneNode(true);
get('.bounce').append(reflection);
const previous = get('#prev'), next = get('#next');
const motion = get('.transport'), scene = get('main');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let still = reduced.matches;
function updateMotion(){
  scene.classList.toggle('still',still);
  motion.classList.toggle('paused',still);
  motion.title = still?'Play motion':'Pause motion';
  motion.setAttribute('aria-label',motion.title);
}
motion.onclick = ()=>{still=!still;updateMotion()};
reduced.addEventListener('change',()=>{still=reduced.matches;updateMotion()});
updateMotion();

let marks=[],step=0,position=0,limit=0,animation,drag=null;
const clamp = n => Math.max(0,Math.min(n,limit));
function draw(x,tilt=0){
  position=x;
  strip.style.transform=reflection.style.transform='translate3d('+(-x)+'px,0,0)';
  reel.style.transform=tilt?'rotateY('+tilt+'deg)':'';
}
function go(n,immediate=false){
  cancelAnimationFrame(animation);
  step=Math.max(0,Math.min(n,marks.length-1));
  previous.disabled=step===0;
  next.disabled=step===marks.length-1;
  const start=position,diff=marks[step]-start;
  if(immediate||reduced.matches||Math.abs(diff)<1){draw(marks[step]);return}
  const time=performance.now(),duration=Math.min(760,350+Math.abs(diff)*.5);
  function ease(now){
    const t=Math.min(1,Math.max(0,(now-time)/duration));
    const progress=t*t*(3-2*t);
    draw(start+diff*progress,still?0:Math.sin(t*Math.PI)*Math.sign(diff)*.86);
    if(t<1)animation=requestAnimationFrame(ease);
    else draw(marks[step]);
  }
  animation=requestAnimationFrame(ease);
}
function layout(){
  const end=marks.length>1 && step===marks.length-1;
  const frames=[...strip.children].map(f=>f.getBoundingClientRect());
  const inset=parseFloat(getComputedStyle(strip).paddingLeft)-innerWidth;
  limit=Math.max(0,frames.at(-1).right-frames[0].left+2*inset-reel.clientWidth);
  marks=[0];
  for(let f of frames.slice(1)){
    const offset=clamp(f.left-frames[0].left);
    if(offset-marks.at(-1)>1)marks.push(offset);
  }
  go(end?marks.length-1:step,true);
}
layout();
new ResizeObserver(layout).observe(reel);
previous.onclick=()=>go(step-1);
next.onclick=()=>go(step+1);
reel.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  cancelAnimationFrame(animation);
  drag={id:e.pointerId,x:e.clientX,from:position};
  reel.setPointerCapture(e.pointerId);
});
reel.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag.x-e.clientX;
  draw(clamp(drag.from+d),still?0:Math.tanh(d/160)*.85);
});
function release(e){
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag.x-e.clientX;
  drag=null;
  if(e.type==='pointercancel'||Math.abs(d)<15){go(step);return}
  const nearest=marks.reduce((best,x,i)=>Math.abs(x-position)<Math.abs(marks[best]-position)?i:best,0);
  go(nearest===step&&Math.abs(d)>30?step+Math.sign(d):nearest);
}
reel.addEventListener('pointerup',release);
reel.addEventListener('pointercancel',release);
let wheelTimer;
reel.addEventListener('wheel',e=>{
  const horizontal=e.shiftKey?e.deltaY:e.deltaX;
  if(!horizontal||(!e.shiftKey&&Math.abs(horizontal)<Math.abs(e.deltaY)))return;
  e.preventDefault();
  if(!wheelTimer)go(step+Math.sign(horizontal));
  clearTimeout(wheelTimer);
  wheelTimer=setTimeout(()=>{wheelTimer=null},180)
},{passive:false});
function navigate(dir){get(dir>0?'.next':'.previous').click()}
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const dir=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
  if(!dir)return;
  e.preventDefault();
  if(!e.shiftKey&&e.target.closest('#reel,.controls'))go(step+dir);
  else navigate(dir);
});
let touch;
scene.addEventListener('touchstart',e=>{
  touch=e.touches.length===1&&!e.target.closest('#reel,button,a')?e.touches[0]:null;
},{passive:true});
scene.addEventListener('touchend',e=>{
  if(!touch)return;
  const x=touch.clientX-e.changedTouches[0].clientX,y=touch.clientY-e.changedTouches[0].clientY;
  touch=null;
  if(Math.abs(x)>65&&Math.abs(x)>Math.abs(y)*2)navigate(Math.sign(x));
},{passive:true});
