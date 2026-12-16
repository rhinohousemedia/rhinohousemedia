const main=document.querySelector('main');
const video=document.querySelector('video');
const play=document.querySelector('#play');
const sound=document.querySelector('#sound');
const progress=document.querySelector('.timeline i');
const canvas=document.querySelector('#spill');
const ctx=canvas.getContext('2d',{alpha:false});
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const poster=new Image();
const frame=document.querySelector('.screen');
let raf, resume=false;
poster.src=video.poster;
poster.onload=paint;

// Stretch only the outer slivers of the image into the surrounding light.
// The film itself always keeps its native aspect ratio.
function paint(){
  const source=video.readyState>=2 && (video.currentTime>0||!video.paused)?video:poster;
  if(source===poster&&!poster.naturalWidth)return;
  const region=frame.getBoundingClientRect();
  const w=canvas.width,h=canvas.height;
  const x=region.left/main.clientWidth*w,y=frame.offsetTop/main.clientHeight*h-region.height/main.clientHeight*h/2;
  const width=region.width/main.clientWidth*w,height=region.height/main.clientHeight*h;
  ctx.drawImage(source,0,0,512,910,x,y,width,height);
  ctx.drawImage(source,0,0,4,910,0,y,x+1,height);
  ctx.drawImage(source,508,0,4,910,x+width-1,y,w-x-width+1,height);
  if(y>0){
    ctx.drawImage(source,0,0,512,14,0,0,w,y+1);
    ctx.drawImage(source,0,896,512,14,0,y+height-1,w,h-y-height+1);
  }
}
function render(){
  paint();
  const t=video.currentTime;
  const amount=video.duration?t/video.duration:0;
  progress.style.transform='scaleX('+amount+')';
  main.classList.toggle('revealed',t>=4.35||video.ended||(!t&&video.paused));
}
function loop(){
  render();
  if(!video.paused&&!video.ended)raf=requestAnimationFrame(loop);
}
function update(){
  const label=video.ended?'Replay':video.paused?'Play':'Pause';
  play.dataset.state=label.toLowerCase();
  play.setAttribute('aria-label',label);
  play.querySelector('span').textContent=label;
  sound.classList.toggle('enabled',!video.muted);
  sound.querySelector('span').textContent=video.muted?'Sound off':'Sound on';
  sound.setAttribute('aria-label',video.muted?'Play from start with sound':'Mute sound');
  cancelAnimationFrame(raf);
  loop();
}
function start(rewind=false){
  if(rewind||video.ended)video.currentTime=0;
  video.play().catch(()=>update());
}
function toggle(){
  if(video.paused||video.ended)start();
  else video.pause();
}
play.addEventListener('click',toggle);
video.addEventListener('click',toggle);
sound.addEventListener('click',()=>{
  video.muted=!video.muted;
  if(!video.muted)start(true);
  update();
});
for(const name of ['play','pause','ended','loadeddata','seeked','volumechange'])video.addEventListener(name,update);
window.addEventListener('resize',paint);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    resume=!video.paused&&!video.ended;
    video.pause();
  }else if(resume){resume=false;start()}
});
reduce.addEventListener('change',()=>{if(reduce.matches)video.pause()});
function navigate(forward){
  document.querySelector(forward?'.next':'.previous').click();
}
document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')navigate(e.key==='ArrowRight');
  if(e.code==='Space'&&e.target===document.body){e.preventDefault();toggle()}
});
let touch;
main.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
main.addEventListener('touchend',e=>{
  if(!touch)return;
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy)){
    if(e.cancelable)e.preventDefault();
    navigate(dx<0);
  }
  touch=null;
},{passive:false});
video.muted=true;
if(reduce.matches)update();
else start();
