import { lettering, plaque, surface } from './art.js';

const sectionLinks = document.querySelectorAll('.index a');
const stage = document.querySelector('#stage');
const transport = document.querySelector('.transport');
const film = new Image();
film.src = new URL('./surfaces.webp', import.meta.url).href;
const camera = new Image();
camera.alt = 'Cinema camera with a short prime lens';
camera.src = new URL('./rig.jpeg', import.meta.url).href;

const height = 300;
const width = 1200;
const depth = 855;
const spacing = 303;
const eye = 784;
const floor = 2*spacing + height;
const front = depth/2;
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motionPreference.matches;
let clock = 0;
let lastTime;
let animationId;


function element(name, className, parent) {
  const node = document.createElement(name);
  node.className = className;
  parent.append(node);
  return node;
}

function attach(block, node, w, h, transform) {
  node.classList.add('face');
  if (node instanceof HTMLCanvasElement) node.setAttribute('aria-hidden','true');
  Object.assign(node.style, {
    width:w+'px', height:h+'px', left:-w/2+'px', top:-h/2+'px', transform
  });
  block.append(node);
  return node;
}

const world = element('div','space',document.querySelector('#assembly'));
const mirror = element('div','space',document.querySelector('#reflection'));
const rows = [];
const places = [0,1,2].map(i=>i*spacing + height/2 - eye);

function createBlock(i, reflected=false) {
  const block = element('div','block',reflected?mirror:world);
  const y = reflected ? 2*(floor-eye)-places[i] : places[i];
  const position = 'translateY('+y+'px)'+(reflected?' scaleY(-1)':'');
  const back = document.createElement('div');
  back.className='panel';
  attach(block,back,width,height,'translateZ('+front+'px)');
  for (const sign of [-1,1]) {
    const cap = document.createElement('div');
    cap.className='cap';
    attach(block,cap,width,depth,'translateY('+sign*height/2+'px) rotateX('+(-sign*90)+'deg)');
  }

  // Several physical returns behind the raised face give the letters a machined edge.
  const bevel = lettering(film,i,true);
  for (let z=2;z<18;z+=3) {
    const layer = surface(1200,300);
    layer.getContext('2d').drawImage(bevel,0,0,1200,300);
    attach(block,layer,width,height,'translateZ('+(front+z)+'px)');
  }
  const letters = lettering(film,i);
  attach(block,letters,width,height,'translateZ('+(front+18)+'px)');
  const ends = [];
  for (const sign of [-1,1]) {
    const transform='translateX('+sign*width/2+'px) rotateY('+sign*90+'deg)';
    if (i===0) {
      const housing=element('div',sign<0?'rig':'rig right',block);
      const frame=element('div','rig-frame',housing);
      frame.append(camera.cloneNode());
      attach(block,housing,depth,height,transform);
      ends.push(housing);
    } else {
      const link=element(reflected?'div':'a',reflected?'':'plate',block);
      const destination=sectionLinks[i===1?1:4];
      if (!reflected) {
        link.href=destination.href;
        link.setAttribute('aria-label',destination.getAttribute('aria-label'));
        link.tabIndex=-1;
        link.addEventListener('pointerdown',event=>{
          link.setPointerCapture(event.pointerId);
        });
      }
      link.style.clipPath=sign<0?'polygon(0 50%,20% 0,100% 0,100% 100%,20% 100%)':'polygon(0 0,80% 0,100% 50%,80% 100%,0 100%)';
      link.append(plaque(i===2,sign<0));
      attach(block,link,depth,height,transform);
      ends.push(link);
    }
  }
  return {block,position,ends};
}

function resize() {
  const {clientWidth:w,clientHeight:h}=stage;
  const portrait=w/h<.8;
  const stretch=portrait?Math.min(1.48,1+.75*(.8-w/h)+.14):1;
  const screenFraction = portrait ? .95 : .84;
  const scale=Math.min(screenFraction*w/1500,(h<520 ? .706 : .761)*h/(1125*stretch));
  const sy=scale*stretch;
  const ground=portrait ? h*.45+sy*534 : Math.min(h*.83,h*.467+sy*536);
  const anchor=ground-(floor-eye)*sy*1.18;
  for(const space of [world,mirror]){
    space.style.transform='translate('+w/2+'px,'+anchor+'px) scale('+scale+','+sy+')';
  }
  stage.parentElement.style.setProperty('--floor',ground+'px');
  stage.style.setProperty('--footprint',scale*1700+'px');
  stage.style.setProperty('--fade-start',ground-sy*74+'px');
  stage.style.setProperty('--fade-out',ground+sy*303+'px');
}

// The three half-periods share a crossing every 54s. The opening pose eases into
// that motion so all side panels are legible on first paint.
const limits = [32.5,-32,29];
const halfPeriods = [18,13.5,10.8];
const firstCrossing=7.4;
function angleAt(i,t) {
  const speed=Math.PI/halfPeriods[i];
  if(t>=firstCrossing) return -limits[i]*Math.sin((t-firstCrossing)*speed);
  const s=t/firstCrossing;
  return limits[i]*(1-s*s*(3-2*s)+speed*firstCrossing*s*s*(1-s));
}

function pose(row,angle) {
  row.block.style.transform=row.position+' rotateY('+angle+'deg)';
  row.ends[0].style.visibility=angle>9.59?'visible':'hidden';
  row.ends[1].style.visibility=angle<-9.59?'visible':'hidden';
}
function render() {
  rows.forEach((row,i)=>pose(row,angleAt(i,clock)));
  pose(reflection,angleAt(2,clock));
}
function tick(now) {
  const elapsed=lastTime===undefined?0:(now-lastTime)/1000;
  clock+=elapsed;
  lastTime=now;
  render();
  animationId=requestAnimationFrame(tick);
}
function syncTransport(){
  cancelAnimationFrame(animationId);
  lastTime=undefined;
  const label=paused?'Play motion':'Pause motion';
  transport.setAttribute('aria-label',label);
  transport.title=label;
  transport.classList.toggle('paused',paused);
  if(!paused&&!document.hidden) animationId=requestAnimationFrame(tick);
}

await Promise.all([film.decode(),camera.decode()]);
for(let i=0;i<3;i++) rows.push(createBlock(i));
const reflection=createBlock(2,true);
sectionLinks[0].addEventListener('click',event=>{
  event.preventDefault();
  clock=0;
  render();
});
resize();
render();
stage.classList.add("ready");
syncTransport();
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',syncTransport);
transport.onclick=()=>{paused=!paused;syncTransport();};
motionPreference.addEventListener('change',event=>{paused=event.matches;syncTransport();});
document.addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey) return;
  if(event.key==='ArrowRight') sectionLinks[1].click();
  if(event.key==='ArrowLeft') sectionLinks[4].click();
});
let touch;
stage.addEventListener('touchstart',event=>{
  touch=event.touches.length===1?event.touches[0]:null;
},{passive:true});
stage.addEventListener('touchend',event=>{
  if(!touch) return;
  const dx=event.changedTouches[0].clientX-touch.clientX;
  const dy=event.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy)){
    event.preventDefault();
    sectionLinks[dx<0?1:4].click();
  }
  touch=null;
},{passive:false});
