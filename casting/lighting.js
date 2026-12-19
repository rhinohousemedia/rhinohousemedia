(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const motion = byId('motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const heading = byId('question');
  let stopped = reduced.matches;
  let animations = [];
  function finish() {
    for (const effect of animations) effect.cancel();
    animations = [];
    motion.classList.toggle('still', stopped);
    motion.setAttribute('aria-label', stopped ? 'Play motion' : 'Pause motion');
  }
  function typeOn() {
    if (stopped || !heading.animate) return;
    const nodes = heading.querySelectorAll('span,em');
    let delay = 0;
    for (const node of nodes) {
      node.setAttribute('aria-hidden','true');
      for (const child of Array.from(node.childNodes)) {
        if (child.nodeType !== Node.TEXT_NODE) continue;
        const letters = document.createDocumentFragment();
        for (const c of child.textContent) {
          const letter = document.createElement('span');
          letter.textContent = c;
          letters.appendChild(letter);
          animations.push(letter.animate([{opacity:0},{opacity:1}],{duration:12,delay,fill:'backwards'}));
          delay += 15 + Math.random()*10 + (c==='?'?58:c==='’'?15:0);
        }
        child.replaceWith(letters);
      }
    }
    for (const el of document.querySelectorAll('.info p, #apply')) {
      animations.push(el.animate([{opacity:0},{opacity:1}],{duration:205,delay,fill:'backwards'}));
      delay += 68;
    }
    byId('apply').addEventListener('focus',finish,{once:true});
  }
  typeOn();
  if(stopped) finish();
  // Project the cone onto a rough, obliquely lit wall. The wall texture
  // remains fixed while the beam direction and barn-door shadow drift.
  const light = byId('light'), grain = byId('grain');
  const ctx = light.getContext('2d',{alpha:false});
  const stock = grain.getContext('2d');
  if (!ctx || !stock) return;
  let field, texture, timer, elapsed = 0, tick, w, h;
  const rand = () => Math.random() - .5;
  const clamp = x => Math.min(1, Math.max(0,x));
  function smooth(x) { x = clamp(x); return x*x*(3-2*x); }
  function setup() {
    const ratio = light.clientWidth / Math.max(1,light.clientHeight);
    w = light.width = Math.min(380,Math.ceil(light.clientWidth*.4));
    h = light.height = Math.min(360,Math.ceil(w/ratio));
    field = ctx.createImageData(w,h);
    texture = new Float32Array(w*h);
    const cloud = Float32Array.from({length: w*h},rand);
    for (let y=0,i=0;y<h;y++) for(let x=0;x<w;x++,i++) {
      let rough = .13*rand();
      for (const size of [3,9,26,78]) {
        const a = Math.floor(x/size)+Math.floor(y/size)*w;
        const u = smooth(x/size%1), v = smooth(y/size%1);
        rough += .13*((cloud[a]*(1-u)+cloud[a+1]*u)*(1-v)+(cloud[a+w]*(1-u)+cloud[a+w+1]*u)*v);
      }
      const X=x/w,Y=y/h;
      texture[i]=(1+rough)*smooth((.83-X)*2.8)/(1+.6*X+.42*Y*Y);
    }
    grain.width = Math.min(2048,light.clientWidth);
    grain.height = Math.min(1600,light.clientHeight);
    const frames = stock.createImageData(grain.width,grain.height);
    for(let i=0;i<frames.data.length;i+=4){
      const n=Math.max(0,rand()+rand()+.16)*112;
      frames.data[i]=frames.data[i+1]=frames.data[i+2]=n;
      frames.data[i+3]=255;
    }
    stock.putImageData(frames,0,0);
    render();
  }
  function render() {
    const t = elapsed / 1000;
    const pan = .21*Math.sin(.227*t+.35)+.06*Math.sin(.37*t);
    const tilt = .09*Math.sin(.27*t-.7);
    const beamX=.48+pan, beamY=.59+tilt;
    const strength = 1 / Math.hypot(beamX,beamY,1);
    const data=field.data;
    for (let y=0,i=0;y<h;y++) {
      const Y = y/h;
      const vy=Y+.28;
      for(let x=0;x<w;x++,i++) {
        const X=x/w, vx=X*1.55+.24;
        const dot=(vx*beamX+vy*beamY+1)*strength/Math.sqrt(1+vx*vx+vy*vy);
        const blade=smooth((.87+pan*.8-X*1.32-Y*.58)/.56);
        const power=(.35* smooth((dot-.76)/.22)+.65*smooth((dot-.876)/.115))*blade;
        const n=(1.5+power*29)*texture[i];
        const k=4*i;
        data[k]=n*.985; data[k+1]=n; data[k+2]=n*1.03; data[k+3]=255;
      }
    }
    ctx.putImageData(field,0,0);
  }
  function play() {
    clearInterval(timer);
    finish();
    if (stopped || document.hidden) return;
    tick=performance.now();
    timer=setInterval(advance,80);
  }
  function advance(){
    const now=performance.now();
    elapsed+=Math.min(now-tick,160);
    tick=now;render();
  }
  setup();
  motion.hidden=false;
  if (!stopped && !document.hidden) { tick=performance.now();timer=setInterval(advance,80); }
  motion.onclick=()=>{stopped=!stopped;play()};
  reduced.addEventListener('change',()=>{stopped=reduced.matches;play()});
  document.addEventListener('visibilitychange',play);
  let resize;
  window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(setup,160)});
})();
