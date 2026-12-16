// Custom outlines for the three faces. Coordinates are normalized to a 1000-unit cap height.
const outlines = {
  R: 'M0 0H525C852 0 967 108 967 312Q967 512 759 588L1000 1000H599L393 629H367V1000H0Z M367 193V449H427C555 449 595 414 595 316C595 230 553 193 427 193Z',
  H: 'M0 0H358V376H642V0H1000V1000H642V597H358V1000H0Z',
  I: 'M0 0H1000V1000H0Z',
  N: 'M0 0H350L664 477V0H1000V1000H665L336 499V1000H0Z',
  O: 'M500 0C823 0 1000 155 1000 500S823 1000 500 1000S0 845 0 500S177 0 500 0Z M500 195C389 195 358 280 358 500S389 805 500 805S642 720 642 500S611 195 500 195Z',
  U: 'M0 0H360V643Q360 794 500 794T640 643V0H1000V652C1000 878 840 1000 500 1000S0 878 0 652Z',
  S: 'M956 219L648 297C620 218 566 183 473 183C405 183 365 210 365 253C365 387 1000 368 1000 694C1000 888 792 1000 487 1000C222 1000 60 914 0 729L326 658Q367 814 522 814Q647 814 647 735C647 599 17 614 17 289C17 107 206 0 473 0Q869 0 956 219Z',
  E: 'M0 0H987V208H400V384H902V590H400V791H1000V1000H0Z',
  M: 'M0 0H357L503 394L648 0H1000V1000H721V473L560 902H434L276 473V1000H0Z',
  D: 'M0 0H444C816 0 1000 124 1000 498C1000 875 813 1000 444 1000H0Z M355 204V796H419C588 796 627 737 627 497C627 260 588 204 419 204Z',
  A: 'M0 1000L288 0H713L1000 1000H647L610 814H376L338 1000Z M413 622H573L492 248Z'
};
const signs = [
  ['RHINO',[216,214,101,220,222]],
  ['HOUSE',[207,204,205,189,171]],
  ['MEDIA',[254,175,201,96,251]]
];

function signPath(row) {
  const [word,units] = signs[row];
  const path = new Path2D();
  const margin = 13;
  const widths = units.map(width=>width*.946);
  const gap = (1000 - 2 * margin - widths.reduce((a,b)=>a+b,0)) / 4;
  let start = margin;
  for (const [i,letter] of [...word].entries()) {
    const matrix = new DOMMatrix().translate(1.8*start, 6).scale(1.8*widths[i]/1000, .438);
    path.addPath(new Path2D(outlines[letter]), matrix);
    start += widths[i] + gap;
  }
  return path;
}

export function surface(width,height) {
  const canvas = document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  return canvas;
}

export function lettering(atlas,row,edge=false) {
  const canvas = surface(1800,450);
  const ctx = canvas.getContext('2d');
  const path = signPath(row);
  const metal = ctx.createLinearGradient(0,0,75,450);
  const stops = edge
    ? ['#5d514d','#171415','#3b3029','#0b0809','#33231d','#0d0909']
    : ['#fff7eb','#67574b','#e5c7ac','#140e10','#d19978','#251410'];
  stops.forEach((color,i)=>metal.addColorStop(i/(stops.length-1),color));
  ctx.fillStyle=metal;
  ctx.fill(path,'evenodd');
  ctx.lineJoin='round';
  ctx.lineWidth=edge?2:5;
  ctx.strokeStyle=metal;
  ctx.stroke(path);
  if (edge) return canvas;
  ctx.save();
  ctx.clip(path,'evenodd');
  ctx.filter=['saturate(0.56) brightness(1.12)','saturate(0.71) brightness(1.09) contrast(1.12)','saturate(1.2) brightness(1.28)'][row];
  ctx.drawImage(atlas,0,[2,344,685][row],1536,335,0,0,1800,450);
  ctx.restore();
  ctx.save();
  ctx.clip(path,'evenodd');
  const shade = ctx.createLinearGradient(0,0,0,450);
  shade.addColorStop(0,'#ffe3cf44');
  shade.addColorStop(.18,'#ffe8c900');
  shade.addColorStop(.76,'#50080000');
  shade.addColorStop(1,'#28070058');
  ctx.fillStyle=shade;
  ctx.fillRect(0,0,1800,450);
  ctx.strokeStyle='#fff4dc99';
  ctx.lineWidth=2.6;
  ctx.translate(.7,1.2);
  ctx.stroke(path);
  ctx.restore();
  return canvas;
}

function spacedType(ctx,caption,y,height,width) {
  ctx.font='italic 800 '+height+'px Arial, sans-serif';
  ctx.textBaseline='middle';
  const letters=[...caption];
  const total=letters.reduce((w,l)=>w+ctx.measureText(l).width,0);
  const tracking=(width-total)/(letters.length-1);
  let x=-width/2;
  for (const letter of letters) {
    ctx.fillText(letter,x,y);
    x+=ctx.measureText(letter).width+tracking;
  }
}

// Both side faces have their own orientation so the labels always read left-to-right.
export function plaque(contact,left) {
  const canvas=surface(1368,480);
  const ctx=canvas.getContext('2d');
  ctx.translate(684,240);
  ctx.save();
  if (left) ctx.scale(-1,1);
  const path=new Path2D('M-678 -234L410 -234L676 0L410 234L-678 234Z');
  const panel=ctx.createLinearGradient(-550,-340,50,285);
  panel.addColorStop(0,'#3c231c');
  panel.addColorStop(.36,'#221514');
  panel.addColorStop(.68,'#100c0d');
  panel.addColorStop(1,'#241312');
  ctx.fillStyle=panel;
  ctx.fill(path);
  ctx.save();
  ctx.clip(path);
  const bounce=ctx.createRadialGradient(675,0,5,670,0,620);
  bounce.addColorStop(0,'#ff68245c');
  bounce.addColorStop(1,'#cf050000');
  ctx.fillStyle=bounce;
  ctx.fillRect(-684,-240,1368,480);
  ctx.restore();
  ctx.lineJoin='round';
  for (const [color,weight,blur] of [['#ed1206',12,54],['#ff2d0b',7,19],['#ffddb6',3,6]]) {
    ctx.shadowColor='#ff2500';
    ctx.shadowBlur=blur;
    ctx.strokeStyle=color;
    ctx.lineWidth=weight;
    ctx.stroke(path);
  }
  ctx.restore();
  ctx.translate(left?100:-100,0);
  ctx.scale(1.49,.91);
  ctx.shadowColor='#ffbe96';
  ctx.shadowBlur=5;
  ctx.fillStyle='#fff2df';
  if (contact) spacedType(ctx,'CONTACT',-7,58,580);
  else {
    spacedType(ctx,'CREATIVE',-47,58,605);
    spacedType(ctx,'DIRECTION',48,45,521);
  }
  const line=ctx.createLinearGradient(-315,0,315,0);
  line.addColorStop(0,'#ff3d1100');
  line.addColorStop(.5,'#ffcfb5');
  line.addColorStop(1,'#ff3d1100');
  ctx.fillStyle=line;
  ctx.shadowColor='#ff1500';
  ctx.shadowBlur=14;
  ctx.fillRect(-315,contact?46:0,630,5);
  return canvas;
}
