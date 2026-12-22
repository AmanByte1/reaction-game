// The renderer is deliberately separate from the existing game physics and scoring.
// Coordinates stay in the original 480 × 320 logical game world.
const W=480,H=320,TAU=Math.PI*2;
const COLORS=['#47cbff','#ffd264','#69e7a0','#fa6999','#bba0ff'];
const fxState=new WeakMap();
const rnd=n=>((Math.sin(n*127.1+311.7)*43758.5453)%1+1)%1;
function grad(c,x1,y1,x2,y2,stops){const g=c.createLinearGradient(x1,y1,x2,y2);stops.forEach(([p,v])=>g.addColorStop(p,v));return g}
function radial(c,x,y,r,stops){let g=c.createRadialGradient(x,y,0,x,y,r);stops.forEach(([p,v])=>g.addColorStop(p,v));return g}
function rect(c,x,y,w,h,color){if(w<=0||h<=0)return;c.fillStyle=color;c.fillRect(x,y,w,h)}
function round(c,x,y,w,h,r,fill,stroke=null,lw=1){if(w<=0||h<=0)return;r=Math.min(r,w/2,h/2);c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
function circ(c,x,y,r,fill,stroke=null,lw=1){if(r<=0)return;c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
function ellipse(c,x,y,rx,ry,fill,stroke=null,lw=1){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
function poly(c,points,fill,stroke=null,lw=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
function line(c,x,y,X,Y,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineCap='round';c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function txt(c,t,x,y,color='#fff',sz=11,align='left',weight=800){c.fillStyle=color;c.font=weight+' '+sz+'px system-ui,sans-serif';c.textAlign=align;c.textBaseline='alphabetic';c.fillText(String(t),x,y);c.textAlign='left'}
function panel(c,text,x,y,opt={}){const sz=opt.size||10;c.font='800 '+sz+'px system-ui';const w=c.measureText(text).width+16;round(c,x,y,w,22,6,opt.bg||'#091524e6',opt.border||'#ffffff33');txt(c,text,x+8,y+15,opt.color||'#e9f6ff',sz);}
function stars(c,t=0){for(let i=0;i<53;i++){const x=rnd(i+7)*W,y=(rnd(i+71)*H+t*(8+(i%3)*8))%H;c.globalAlpha=.25+rnd(i+221)*.65;circ(c,x,y,i%10===0?1.6:.65,i%3?'#bfdaff':'#d3b6ff');}c.globalAlpha=1}
function grid(c,step,stroke,x0=0,y0=0,w=W,h=H){c.save();c.beginPath();c.rect(x0,y0,w,h);c.clip();c.strokeStyle=stroke;c.lineWidth=.65;c.beginPath();for(let x=x0;x<=x0+w;x+=step){c.moveTo(x,y0);c.lineTo(x,y0+h)}for(let y=y0;y<=y0+h;y+=step){c.moveTo(x0,y);c.lineTo(x0+w,y)}c.stroke();c.restore()}
function bg(c,a,b){rect(c,0,0,W,H,grad(c,0,0,W,H,[[0,a],[1,b]]))}
function gleam(c,x,y,r,col){const g=radial(c,x,y,r,[[0,col],[1,'#00000000']]);circ(c,x,y,r,g)}
function gem(c,x,y,r,color='#ffd262'){let pts=[[x,y-r],[x+r*.67,y-r*.38],[x+r*.9,y+r*.15],[x,y+r],[x-r*.9,y+r*.15],[x-r*.67,y-r*.38]];gleam(c,x,y,r*2,color+'42');poly(c,pts,color,'#fff5c2',.8);poly(c,[[x,y-r],[x+r*.67,y-r*.38],[x,y+r*.15],[x-r*.67,y-r*.38]],'#fff9db88');poly(c,[[x,y+r*.15],[x+r*.9,y+r*.15],[x,y+r]],'#36184e55');line(c,x-r*.67,y-r*.38,x+r*.67,y-r*.38,'#fff8',1.2)}
function bolt(c,x,y,w,h,color){gleam(c,x,y,13,color+'33');round(c,x-w/2,y-h/2,w,h,w/2,color);round(c,x-w/5,y-h/2+2,Math.max(1,w*.4),Math.max(1,h-4),2,'#ffffffc4')}
function ship(c,p,t,kind='meteor',reduced=false){const x=p.x,y=p.y,trail=reduced?7:8+4*Math.sin(t*24);c.save();c.translate(x,y);
 gleam(c,0,12,19,'#41f4fe30');poly(c,[[-5,9],[0,9+trail],[5,9]],grad(c,0,9,0,9+trail,[[0,'#e9ffff'],[.5,'#64dfff'],[1,'#7f75ff00']]));
 const hull=grad(c,-15,-12,15,14,[[0,'#effffe'],[.32,kind==='meteor'?'#6ee8d6':'#8acfff'],[1,'#265bab']]);
 poly(c,[[0,-16],[6,-7],[15,11],[9,13],[3,7],[-3,7],[-9,13],[-15,11],[-6,-7]],hull,'#c9fff5',.9);
 poly(c,[[0,-12],[4,-3],[0,3],[-4,-3]],'#183456','#e1fff6',.6);line(c,-13,10,-7,5,'#fff7',.8);line(c,13,10,7,5,'#fff7',.8);circ(c,-9,9,1.3,'#a6ffd7');circ(c,9,9,1.3,'#a6ffd7');c.restore();}
function meteor(c,e,t,reduced){const {x,y,r}=e;const ang=e.x*.021+(reduced?0:t*.55);c.save();c.translate(x,y);c.rotate(ang);gleam(c,0,0,r*1.7,'#ffad6b22');const pts=Array.from({length:11},(_,i)=>{const a=i/11*TAU,m=r*(.86+rnd(i+Math.floor(e.x))*.17);return [Math.cos(a)*m,Math.sin(a)*m]});poly(c,pts,grad(c,-r,-r,r,r,[[0,'#f1a273'],[.48,'#a9705c'],[1,'#4d3445']]),'#ffc4a17e',.9);for(let i=0;i<4;i++){const a=i*1.9+ang;const q=r*.43;ellipse(c,Math.cos(a)*q,Math.sin(a)*q,r*(.13+i*.018),r*.13,'#5337478a','#d6976e88',.7)}c.restore()}
function car(c,x,y,player,seed){const col=player?'#55e6c5':['#fb688b','#ffbe6b','#878df8','#f45e61'][Math.floor(rnd(seed)*4)];c.save();c.translate(x,y);if(!player)c.rotate(Math.PI);ellipse(c,1,3,25,34,'#0005');for(let a of [-1,1])for(let b of [-1,1])round(c,a*20-3,b*20-8,7,16,2,'#0b1221','#526177',.7);if(player){poly(c,[[-14,-27],[-35,-82],[0,-53],[35,-82],[14,-27]],'#c2fff816');gleam(c,-12,-27,12,'#baffdb55');gleam(c,12,-27,12,'#baffdb55')}
 round(c,-22,-30,44,60,9,grad(c,-23,-30,22,30,[[0,'#e9fbff'],[.15,col],[.7,col],[1,'#223650']]),'#0b2030',1.3);
 round(c,-17,-15,34,20,6,grad(c,-15,-14,15,4,[[0,'#a0cce5'],[.45,'#31475f'],[1,'#132536']]),'#15283a',1);round(c,-14,12,28,12,4,'#1a3a4f','#436f81',.7);
 line(c,-15,-23,-15,22,'#ffffff75',1.2);line(c,15,-23,15,22,'#ffffff39',1.1);round(c,-15,-28,10,4,2,'#efffe8');round(c,5,-28,10,4,2,'#efffe8');round(c,-16,24,10,5,2,'#ff5470');round(c,6,24,10,5,2,'#ff5470');c.restore();}
function runner(c,p,t,air,reduced){let x=p.x,y=p.y,phase=reduced?0:t*15;ellipse(c,x,259,18,4,'#14192d5c');c.save();c.translate(x,y);const stride=air?5:Math.sin(phase)*5;line(c,-3,8,-8-stride,18,'#283a56',6);line(c,3,8,8+stride,18,'#253650',6);line(c,-9-stride,18,-2-stride,18,'#f7e9c4',3);line(c,8+stride,18,15+stride,18,'#f7e9c4',3);round(c,-10,-7,20,17,5,'#4fd6cb','#253d50',.9);round(c,-8,-7,4,17,2,'#2a8ca2');line(c,9,-2,15,-6-(air?4:stride),'#d79161',4);line(c,-9,-2,-15,3+(air?1:stride),'#d79161',4);circ(c,0,-15,10,'#eeb587','#61414b',.8);round(c,-11,-23,18,7,3,'#443f4c');poly(c,[[1,-22],[11,-20],[10,-16],[2,-17]],'#443f4c');circ(c,5,-15,1.3,'#3a2b38');poly(c,[[-7,-6],[-16,-8],[-24,-4],[-11,0]],'#ffd35a');c.restore()}
function bird(c,p,vy,t,reduced){c.save();c.translate(p.x,p.y);c.rotate(Math.max(-.38,Math.min(.45,vy/450)));gleam(c,0,0,23,'#fff1a655');poly(c,[[-10,2],[-19,-3],[-16,5]],'#ffb84c');ellipse(c,0,0,13,11,grad(c,0,-11,0,11,[[0,'#fff8a9'],[.55,'#ffd159'],[1,'#e8992e']]),'#9a5e2c',.7);ellipse(c,-6,reduced?3:Math.sin(t*24)*3+3,8,5,'#eead46','#f9e4a0',.8);circ(c,6,-3,5.2,'#fff');circ(c,7.3,-2.9,2,'#183c45');poly(c,[[10,-1],[20,2],[10,6]],'#ff814c','#b65b3c',.7);c.restore()}
function basketball(c,x,y,r=11){ellipse(c,x,y+2,r, r*.94,'#0003');circ(c,x,y,r,radial(c,x-r*.3,y-r*.4,r*1.5,[[0,'#ffd083'],[.5,'#ec8b38'],[1,'#884527']]),'#683d30',.9);c.save();c.beginPath();c.arc(x,y,r-.4,0,TAU);c.clip();line(c,x-r,y,x+r,y+1,'#733a24',1.2);line(c,x,y-r,x,y+r,'#733a24',1);c.strokeStyle='#733a24';c.lineWidth=1.1;c.beginPath();c.ellipse(x-r*.3,y,r*.6,r,0,0,TAU);c.stroke();c.restore()}
function football(c,x,y,r){circ(c,x,y,r,radial(c,x-r*.32,y-r*.35,r*1.4,[[0,'#fff'],[.7,'#e8e9db'],[1,'#a2b5c2']]),'#cad0ca',.6);poly(c,Array.from({length:5},(_,i)=>[x+Math.cos(i*TAU/5-.9)*r*.44,y+Math.sin(i*TAU/5-.9)*r*.44]),'#263e55');for(let i=0;i<5;i++){const a=i*TAU/5-.9;line(c,x+Math.cos(a)*r*.45,y+Math.sin(a)*r*.45,x+Math.cos(a)*r*.88,y+Math.sin(a)*r*.88,'#667580',.7);circlePatch(c,x+Math.cos(a)*r*.83,y+Math.sin(a)*r*.83,r*.23)}}
function circlePatch(c,x,y,r){circ(c,x,y,r,'#2f4657')}
function glassBrick(c,x,y,w,h,col){round(c,x,y,w,h,4,grad(c,x,y,x,y+h,[[0,'#fff'],[.16,col],[.65,col],[1,'#15243a']]),'#0008',.8);round(c,x+2,y+2,w-4,Math.max(2,h*.18),2,'#ffffff55');line(c,x+3,y+h-2,x+w-3,y+h-2,'#0004',1)}
function dotted(c,x1,y1,x2,y2,color,w=2){c.save();c.setLineDash([3,5]);line(c,x1,y1,x2,y2,color,w);c.restore()}
function alien(c,e,index,t,reduced){const spr=[['00100100','00011000','01111110','11011011','11111111','10100101','00100100'],['00111100','01111110','11111111','11011011','11111111','01011010','10100101'],['01000010','00100100','01111110','11011011','11111111','01000010','10100101']][Math.floor(index/8)%3];const col=['#88f8bb','#c2a8ff','#ff99b2'][Math.floor(index/8)%3];gleam(c,e.x,e.y,20,col+'22');spr.forEach((r,j)=>[...r].forEach((v,i)=>{if(v==='1')rect(c,e.x-12+i*3,e.y-10+j*3,3.1,3.1,col)}));if(!reduced&&Math.sin(t*5+index)>0){rect(c,e.x-8,e.y+10,3,2,col);rect(c,e.x+5,e.y+10,3,2,col)}}
function ghost(c,x,y,col,dir=1){gleam(c,x,y,16,col+'30');c.beginPath();c.arc(x,y-2,11,Math.PI,TAU);c.lineTo(x+11,y+9);for(let j=0;j<3;j++){c.lineTo(x+7-j*7,y+5);c.lineTo(x+3-j*7,y+9)}c.lineTo(x-11,y+9);c.closePath();c.fillStyle=col;c.fill();for(let dx of [-4,4]){ellipse(c,x+dx,y-2,3.2,4.1,'#fff');circ(c,x+dx+dir*1.1,y-1.5,1.6,'#193959')}}
function paintScene(s,c,reduced){const t=reduced?0:s.t;
 switch(s.id){
 case 'road':{
  bg(c,'#1b3040','#071722');rect(c,25,0,430,H,grad(c,0,0,W,0,[[0,'#41444b'],[.15,'#252f3e'],[.5,'#2d3743'],[.85,'#242f3e'],[1,'#3a4049']]));
  for(let side of [0,1]){let x=side?455:0;rect(c,x,0,25,H,'#163829');for(let j=-55+(t*135)%55;j<H;j+=55){line(c,x+3,j,x+20,j+15,'#235044',3);rect(c,side?457:19,j,4,28,'#f4f1d0');rect(c,side?457:19,j+28,4,27,'#e5596d');ellipse(c,side?471:9,j+12,7,10,'#1d5a45');}line(c,side?453:27,0,side?453:27,H,'#e6e9df',2)}
  for(let x of [170,310])for(let y=-60+(s.t*140)%60;y<H;y+=60)round(c,x-1.5,y,3,30,1.5,'#eaeedda8');
  for(let i=0;i<60;i++){let x=33+rnd(i+41)*414,y=(rnd(i+81)*H+t*100)%H;rect(c,x,y,1,3,'#ffffff0b')}
  for(let e of s.entities)car(c,e.x,e.y,false,e.x);car(c,s.player.x,s.player.y,true,0);break}
 case 'meteor':{
  bg(c,'#17162e','#050d1f');gleam(c,365,80,156,'#6550c855');stars(c,t);const planet=radial(c,64,49,83,[[0,'#b5b9ff'],[.5,'#5353a5'],[1,'#151d43']]);circ(c,80,60,55,planet,'#827fba70',.7);c.save();c.beginPath();c.arc(80,60,55,0,TAU);c.clip();for(let i=0;i<6;i++)ellipse(c,80,34+i*10,56,5,'#8a9ace22');c.restore();for(let e of s.entities)meteor(c,e,t,reduced);ship(c,s.player,t,'meteor',reduced);break}
 case 'runner':{
  bg(c,'#303555','#e17b68');gleam(c,405,82,93,'#ffd28755');circ(c,405,79,39,'#ffce86');
  for(let layer=0;layer<2;layer++){let col=layer?'#34435b':'#675772';for(let i=-1;i<16;i++){let w=35+layer*6,x=(i*w-(t*(layer?28:12))%w),h=(layer?78:54)+rnd(i+layer*23)*80,y=260-h;rect(c,x,y,w-3,h,col);for(let yy=y+10;yy<253;yy+=14)for(let xx=x+7;xx<x+w-7;xx+=10)rect(c,xx,yy,4,6,rnd(xx+yy)>.45?'#ffc27850':'#192c4330')}}
  rect(c,0,260,W,60,grad(c,0,260,0,320,[[0,'#657083'],[1,'#263449']]));rect(c,0,260,W,4,'#d1c1a6');for(let x=-(t*180)%38;x<W;x+=38){line(c,x,268,x,311,'#172a4655',2);round(c,x+4,274,26,7,2,'#9cabb92f')}
  for(let e of s.entities){let x=e.x-e.w/2,y=260-e.h;round(c,x,y,e.w,e.h,3,'#d6605c','#edcb9d',1);c.save();c.beginPath();c.rect(x,y,e.w,e.h);c.clip();for(let k=-e.h;k<e.w;k+=9)line(c,x+k,y,x+k+e.h,y+e.h,'#ffd29a',3);c.restore();rect(c,x-3,256,e.w+6,4,'#3f3a4e')}
  runner(c,s.player,t,s.player.y<239,reduced);break}
 case 'treasure':{
  bg(c,'#283c35','#122b28');grid(c,40,'#63876924');for(let i=0;i<45;i++){let x=rnd(i+11)*W,y=rnd(i+39)*H;round(c,x,y,12+6*rnd(i),6,2,'#badc9522')}for(let side of [0,1])for(let i=0;i<7;i++){let x=side?W-7:7,y=15+i*48;ellipse(c,x,y,13,9,'#39665055');line(c,x,y,x+(side?-10:10),y-11,'#73915c55',1.2)}
  for(let e of s.hazards){c.save();c.translate(e.x,e.y);c.rotate(t*.9+e.x);gleam(c,0,0,23,'#fb535c22');poly(c,Array.from({length:16},(_,i)=>{let a=i*TAU/16,r=i%2?10:14;return[Math.cos(a)*r,Math.sin(a)*r]}),'#c34e5b','#ffb3af',.8);circ(c,0,0,6,'#6d303d','#ffdbb1',.9);c.restore()}gem(c,s.gem.x,s.gem.y,13,'#ffe47a');const p=s.player;ellipse(c,p.x,p.y+9,12,4,'#132c2d55');round(c,p.x-8,p.y-3,16,13,4,'#52c7dc','#c4f7f3',.8);circ(c,p.x,p.y-5,9,'#e9bd83','#785d45',.8);ellipse(c,p.x,p.y-10,11,4,'#d1ad66');round(c,p.x-7,p.y-15,14,6,3,'#d1ad66');line(c,p.x-7,p.y-9,p.x+7,p.y-9,'#675845',1.2);circ(c,p.x+3,p.y-4,1.1,'#263839');panel(c,Math.max(0,Math.ceil(30-s.t))+'s',7,7);break}
 case 'snake':{
  bg(c,'#173b31','#0c201f');for(let y=0;y<16;y++)for(let x=0;x<24;x++)rect(c,x*20,y*20,20,20,(x+y)%2?'#153a2f':'#193f32');grid(c,20,'#9ad6a31d');rect(c,0,0,W,4,'#5ea86766');rect(c,0,316,W,4,'#5ea86766');
  const food=s.food,fx=food.x*20+10,fy=food.y*20+10;gleam(c,fx,fy,13,'#ff7c762d');circ(c,fx-2,fy+1,6.7,'#f25c63','#ffb28a',.7);circ(c,fx+2,fy+1,6.1,'#f25c63');ellipse(c,fx-4,fy-1,1.5,2.5,'#fff0c5');line(c,fx,fy-4,fx+1,fy-8,'#c4af74',1.4);ellipse(c,fx+4,fy-7,4,2,'#b4ee68');
  let g=grad(c,0,0,W,H,[[0,'#bbf179'],[1,'#42b98d']]);for(let i=s.snake.length-1;i>0;i--){const a=s.snake[i],b=s.snake[i-1];line(c,a.x*20+10,a.y*20+10,b.x*20+10,b.y*20+10,'#14362a',18);line(c,a.x*20+10,a.y*20+10,b.x*20+10,b.y*20+10,g,15);circ(c,a.x*20+10,a.y*20+10,6.5,i%2?'#69c889':'#79d68e');line(c,a.x*20+7,a.y*20+6,a.x*20+11,a.y*20+6,'#c4f8b15d',1)}
  const head=s.snake[0];c.save();c.translate(head.x*20+10,head.y*20+10);c.rotate(Math.atan2(s.dir.y,s.dir.x));ellipse(c,0,0,10,8.6,grad(c,-9,-7,8,8,[[0,'#d9ff9f'],[1,'#62ce86']]),'#254a32',.9);for(let a of [-1,1]){circ(c,4,a*4.2,2.6,'#fff9cf');circ(c,5,a*4,1.25,'#19372c');circ(c,8,a*1.8,.6,'#477254')}line(c,-5,-5,-1,-6,'#e9ffb7',1);c.restore();break}
 case 'breakout':{
  bg(c,'#241f4c','#0c1730');grid(c,24,'#917aff14');gleam(c,240,78,230,'#7456c43b');round(c,7,5,W-14,H-10,9,null,'#947cff44',1.5);for(let i=0;i<4;i++){line(c,17+i*6,6,6,17+i*6,'#b39aff66',1);line(c,W-17-i*6,6,W-6,17+i*6,'#b39aff66',1)}
  s.bricks.forEach((e,i)=>{if(e.live){const col=COLORS[Math.floor(i/8)%5];glassBrick(c,e.x-24,e.y-8,48,16,col)}});gleam(c,s.paddle,294,46,'#56f4ce28');glassBrick(c,s.paddle-48,288,96,13,'#63f3d1');const b=s.ball;if(!reduced)for(let i=5;i>0;i--){c.globalAlpha=.1*(6-i);circ(c,b.x-b.vx*.009*i,b.y-b.vy*.009*i,Math.max(1,6-i*.6),'#abe7ff')}c.globalAlpha=1;gleam(c,b.x,b.y,16,'#9be9ff77');circ(c,b.x,b.y,7,radial(c,b.x-2,b.y-2,8,[[0,'#fff'],[.7,'#d0f6ff'],[1,'#6398d6']]));panel(c,'BALLS '+s.lives,7,298,{color:'#cffff0'});break}
 case 'pong':{
  bg(c,'#172236','#0e1828');rect(c,8,8,W-16,H-16,'#173346');for(let i=0;i<8;i++)rect(c,10+i*58,10,29,300,'#163740');round(c,8,8,W-16,H-16,8,null,'#769db6',2);for(let y=12;y<H-12;y+=16)round(c,239,y,2,8,1,'#e6ecf27d');circ(c,240,160,57,null,'#a9ced730',1.5);circ(c,240,160,3,'#b2e6e4');txt(c,'YOU',110,23,'#9cf3de',9,'center');txt(c,'CPU',370,23,'#ffb5c3',9,'center');txt(c,s.score,110,46,'#9cf3de',24,'center');txt(c,s.rival,370,46,'#ffc0ce',24,'center');
  for(let [x,y,col] of [[16,s.paddle,'#7be8c9'],[454,s.ai,'#f87b9f']]){gleam(c,x+5,y,26,col+'35');round(c,x,y-35,10,70,5,grad(c,x,y-35,x+10,y+35,[[0,'#fff'],[.2,col],[1,'#456a9c']]),'#faffe0',.7)}
  const b=s.ball;if(!reduced)for(let i=4;i>0;i--){c.globalAlpha=.12*(5-i);circ(c,b.x-b.vx*.012*i,b.y-b.vy*.012*i,2+i*.5,'#d5f5fc')}c.globalAlpha=1;gleam(c,b.x,b.y,16,'#fff8');circ(c,b.x,b.y,7,'#fff7d9','#d1dffa',.8);break}
 case 'flappy':{
  bg(c,'#48a8e2','#c6ecff');gleam(c,396,62,90,'#fff8c962');circ(c,396,61,27,'#fff3b0');
  for(let i=0;i<6;i++){let x=(rnd(i+11)*W-t*(5+i%2*3)+W*50)%W,y=25+rnd(i+50)*115;ellipse(c,x,y,23,10,'#ffffff9a');circ(c,x-9,y-7,9,'#ffffff9a');circ(c,x+7,y-9,11,'#ffffff9a')}
  for(let i=0;i<5;i++){let x=((i*123-t*9)%600+600)%600-60;ellipse(c,x,320,100,80,'#87c9aa');ellipse(c,x+48,320,63,49,'#6cae9b')}
  for(let e of s.entities){const pipe=(y,h,upper)=>{if(h<=0)return;rect(c,e.x,y,e.w,h,grad(c,e.x,0,e.x+e.w,0,[[0,'#1b8e6d'],[.18,'#8de0a2'],[.35,'#4eba89'],[.85,'#27996e'],[1,'#17674f']]));line(c,e.x,y,e.x,y+h,'#146951',1.2);line(c,e.x+e.w,y,e.x+e.w,y+h,'#146951',1.2);let capY=upper?y+h-8:y;round(c,e.x-3,capY,e.w+6,8,2,grad(c,e.x-3,0,e.x+e.w+3,0,[[0,'#1e9875'],[.24,'#98e9a4'],[.75,'#3fb780'],[1,'#176c58']]),'#18684d',.9)};pipe(0,e.gap-53,true);pipe(e.gap+53,H-e.gap-53,false)}
  bird(c,s.player,s.vy,t,reduced);break}
 case 'invaders':{
  bg(c,'#100d25','#07172f');gleam(c,235,65,190,'#6f3da92b');stars(c,t*.48);for(let i=0;i<9;i++)poly(c,[[i*68-26,H],[i*68+10,301-rnd(i)*22],[i*68+40,H]],'#101f35');line(c,0,302,W,302,'#43b6be55',1.5);
  s.aliens.forEach((e,i)=>{if(e.live)alien(c,e,i,t,reduced)});s.shots.forEach(b=>bolt(c,b.x,b.y,4,14,'#6bffc7'));s.enemyShots.forEach(b=>bolt(c,b.x,b.y,4,12,'#ff677e'));ship(c,s.player,t,'invaders',reduced);panel(c,'LIVES '+s.lives,8,291,{color:'#c2ffdc'});break}
 case 'maze':{
  bg(c,'#172046','#0d1934');const cw=32,ch=32;
  for(let y=0;y<s.rows.length;y++)for(let x=0;x<15;x++){if(s.rows[y][x]==='#'){round(c,x*cw+1,y*ch+1,cw-2,ch-2,5,grad(c,x*cw,y*ch,x*cw+cw,y*ch+ch,[[0,'#383a83'],[1,'#252957']]),'#657bcc',.95);round(c,x*cw+5,y*ch+5,cw-10,ch-10,3,'#272d65','#4b60a0',.6)}else rect(c,x*cw,y*ch,cw,ch,(x+y)%2?'#151e41':'#121a37')}
  for(let i of s.dots){let x=(i%15)*cw+16,y=Math.floor(i/15)*ch+16;circ(c,x,y,3.4,'#fff1a2');circ(c,x-1,y-1,.9,'#fff')}
  s.ghosts.forEach((g,i)=>ghost(c,g.x*cw+16,g.y*ch+16,i?'#76d5fb':'#fc829f',s.player.x>=g.x?1:-1));const p=s.player,ang=Math.atan2(s.dir.y,s.dir.x),mouth=reduced?.32:.2+Math.abs(Math.sin(t*13))*.36;gleam(c,p.x*cw+16,p.y*ch+16,17,'#fff28c33');c.save();c.translate(p.x*cw+16,p.y*ch+16);c.rotate(ang);c.beginPath();c.moveTo(0,0);c.arc(0,0,11,mouth,TAU-mouth);c.closePath();c.fillStyle='#ffd861';c.fill();circ(c,0,-6,1.5,'#3c4169');c.restore();break}
 case 'blocks':{
  bg(c,'#202337','#101425');gleam(c,240,110,200,'#6455b32a');const ox=130,oy=4,size=22;round(c,ox-7,0,234,320,10,'#252c48','#7284bc',1);round(c,ox-2,oy-2,224,312,5,'#121a31','#6279aa',.9);
  for(let y=0;y<14;y++)for(let x=0;x<10;x++){round(c,ox+x*size+1,oy+y*size+1,size-2,size-2,3,(x+y)%2?'#1b2741':'#1e2a45','#ffffff12',.5)}
  s.board.forEach((row,y)=>row.forEach((v,x)=>{if(v)glassBrick(c,ox+x*size+1,oy+y*size+1,size-2,size-2,COLORS[v-1])}));s.shape.forEach((r,y)=>r.forEach((v,x)=>{if(v)glassBrick(c,ox+(s.x+x)*size+1,oy+(s.y+y)*size+1,size-2,size-2,COLORS[s.color-1])}));
  round(c,12,19,100,68,8,'#121b33','#615ea7');txt(c,'SCORE',22,37,'#a8a5df',10);txt(c,s.score,22,68,'#d9edff',23);round(c,367,19,98,96,8,'#121b33','#615ea7');txt(c,'CONTROLS',378,39,'#a8a5df',9);txt(c,'← → Move',378,58,'#e9e9fc',9,undefined,600);txt(c,'↑ Rotate',378,76,'#e9e9fc',9,undefined,600);txt(c,'↓ Drop',378,94,'#e9e9fc',9,undefined,600);break}
 case 'basketball':{
  bg(c,'#202c44','#14223a');for(let y=14;y<71;y+=13){rect(c,0,y,W,9,'#354c66');for(let x=8+(y%9);x<W;x+=15)circ(c,x,y+3,3.1,['#8fb4d5','#e3ba80','#bd9bb9'][(x+y)%3]+'70')}
  rect(c,0,120,W,200,grad(c,0,120,0,H,[[0,'#b97943'],[1,'#8c562f']]));for(let y=120;y<H;y+=15){rect(c,0,y,W,14,y%30===0?'#cb9059':'#ba824f');line(c,0,y,W,y,'#754d31',.7);for(let x=(y%2)*25;x<W;x+=65)line(c,x,y,x,y+14,'#8b613c66',.6)}
  ellipse(c,240,285,104,49,null,'#efdfb0',2);line(c,0,188,W,188,'#f5e9c3a9',1.5);round(c,184,121,112,125,2,null,'#ecdcb0b0',1.7);
  const x=s.hoop.x;line(c,x,3,x,44,'#6786a1',7);round(c,x-37,35,74,51,4,'#a8d9edaa','#e5f4ff',2);round(c,x-15,53,30,24,1,null,'#fcebdd',1.5);
  for(let i=-2;i<=2;i++){line(c,x+i*10,83,x+i*5,107,'#f5f4e5c9',1);line(c,x+i*10,83,x+(i+1)*5,107,'#f5f4e5a9',.8)}ellipse(c,x,82,27,5,'#192d4266','#ee883d',3);line(c,x-13,107,x+13,107,'#fff9',1);const b=s.shot;if(b&&!reduced){dotted(c,b.x,b.y,b.x-b.vx*.05,b.y-b.vy*.07,'#fff2',1.3)}basketball(c,b?.x??240,b?.y??281);panel(c,'SHOTS '+s.attempt+'/8',8,8,{bg:'#21354b'});break}
 case 'penalty':{
  bg(c,'#244c46','#0e272d');rect(c,0,24,W,H-24,'#246f4d');for(let i=0;i<8;i++)rect(c,i*60,24,30,H-24,'#2d8056');for(let y=36;y<H;y+=54)line(c,0,y,W,y,'#7fbf8f15',1);
  const x0=65,y0=48,w=350,h=126;poly(c,[[x0,y0],[x0+14,y0-22],[x0+w+14,y0-22],[x0+w,y0],[x0+w,y0+h],[x0+w+14,y0+h-22],[x0+w+14,y0-22],[x0+w,y0]],'#15373080','#dce9e2ad',1);
  rect(c,x0,y0,w,h,'#144b3c80');for(let x=x0;x<=x0+w;x+=12)line(c,x,y0,x,y0+h,'#e6f4e8a0',.75);for(let y=y0;y<=y0+h;y+=12)line(c,x0,y,x0+w,y,'#d7ebe7a0',.7);line(c,x0,y0,x0+w,y0,'#eaf8ef',5);line(c,x0,y0,x0,y0+h,'#f7fef7',5);line(c,x0+w,y0,x0+w,y0+h,'#f7fef7',5);line(c,x0,y0+h,x0+w,y0+h,'#daeae0',2);
  round(c,47,175,386,100,0,null,'#d1e9c5',1.8);ellipse(c,240,276,70,27,null,'#d1e9c5',1.5);
  for(let i=0;i<3;i++){const x=115+i*125;if(i===s.aim){gleam(c,x,110,36,'#fff5a66b');circ(c,x,110,22,'#ffe4773a','#fff0ab',2);circ(c,x,110,14,null,'#fff2b5',1.1)}else circ(c,x,110,15,'#214e4660','#a0dfbe77',1)}
  let k=s.kick?.keeper??s.keeper,kx=115+k*125;ellipse(c,kx,139,20,4,'#143f3855');line(c,kx-5,125,kx-12,142,'#1a2d4b',7);line(c,kx+5,125,kx+12,142,'#1a2d4b',7);round(c,kx-10,104,20,25,4,'#fd8b59','#fae0a6',.9);line(c,kx-10,108,kx-19,101,'#fd8b59',5);line(c,kx+10,108,kx+19,101,'#fd8b59',5);circ(c,kx-20,101,4,'#fff');circ(c,kx+20,101,4,'#fff');circ(c,kx,97,8,'#d8a17f','#543c3a',.65);ellipse(c,kx,91,7,3,'#4b4650');
  const p=s.kick?.p??0,aim=s.kick?.aim??s.aim,bx=240+(115+aim*125-240)*p,by=270-160*p;if(p&&!reduced)dotted(c,240,270,bx,by,'#efffd870',1);ellipse(c,bx,by+8,11,3,'#111e2850');football(c,bx,by,12);panel(c,'KICKS '+s.attempt+'/8',8,7);break}
 case 'golf':{
  bg(c,'#244b35','#163126');round(c,10,10,460,300,14,grad(c,0,0,W,H,[[0,'#52985c'],[1,'#337548']]),'#8bc17a',2);c.save();c.beginPath();c.roundRect(11,11,458,298,13);c.clip();
  for(let y=0;y<H;y+=28)rect(c,10,y,460,14,'#d8f4bd13');for(let i=0;i<120;i++){let x=12+rnd(i+100)*456,y=12+rnd(i+204)*296;line(c,x,y,x+1.2,y+2.1,'#245f3d50',.8)}
  for(let [x,y] of [[28,28],[448,292],[30,294]]){ellipse(c,x,y,18,17,'#345c32');circ(c,x-6,y,7,'#6eaa52');circ(c,x+5,y-4,9,'#81b75c')}
  c.restore();for(let e of s.walls){round(c,e.x+3,e.y+3,e.w,e.h,4,'#173c2d88');round(c,e.x,e.y,e.w,e.h,4,grad(c,e.x,0,e.x+e.w,0,[[0,'#d4d1ad'],[.35,'#a9ab91'],[1,'#767f70']]),'#546652',1);for(let y=e.y+5;y<e.y+e.h;y+=16)line(c,e.x+1,y,e.x+e.w-1,y,'#747e6a',.8)}
  ellipse(c,s.hole.x,s.hole.y,28,22,'#7cb76c55');ellipse(c,s.hole.x,s.hole.y,11,9,'#122d27','#bed38d',1.2);line(c,s.hole.x,s.hole.y,s.hole.x,s.hole.y-32,'#f6f6d8',2.1);poly(c,[[s.hole.x,s.hole.y-32],[s.hole.x+23,s.hole.y-25],[s.hole.x,s.hole.y-18]],'#f47d65','#ffc5a8',.6);
  let b=s.ball;ellipse(c,b.x+1,b.y+5,8,3,'#16483275');if(Math.hypot(b.vx,b.vy)<5){let X=b.x+Math.cos(s.angle)*(20+s.power),Y=b.y+Math.sin(s.angle)*(20+s.power);dotted(c,b.x,b.y,X,Y,'#fbffb8',2);circ(c,X,Y,2.5,'#fbffac');line(c,b.x-Math.cos(s.angle)*17,b.y-Math.sin(s.angle)*17,b.x-Math.cos(s.angle)*30,b.y-Math.sin(s.angle)*30,'#eee8c0',2);line(c,b.x-Math.cos(s.angle)*13-Math.sin(s.angle)*5,b.y-Math.sin(s.angle)*13+Math.cos(s.angle)*5,b.x-Math.cos(s.angle)*13+Math.sin(s.angle)*5,b.y-Math.sin(s.angle)*13-Math.cos(s.angle)*5,'#c2d3d2',4)}
  circ(c,b.x,b.y,7,radial(c,b.x-2,b.y-2,8,[[0,'#fff'],[.6,'#f2f8f5'],[1,'#a6bbb7']]));for(let i=0;i<3;i++)circ(c,b.x-2+i*2,b.y+1+(i%2),.6,'#d0dedb');panel(c,'STROKES '+s.strokes+'  ·  POWER '+s.power,12,10);break}
 default:bg(c,'#17263b','#112135');
 }}
function feedback(s,c,reduced){if(reduced)return;let f=fxState.get(s);if(!f){f={score:s.score,burst:null};fxState.set(s,f)}const discrete=!['meteor','pong'].includes(s.id);if(s.score>f.score&&discrete){let p=s.ball||s.shot||s.player||{x:240,y:150};if(s.id==='snake')p={x:s.snake[0].x*20+10,y:s.snake[0].y*20+10};if(s.id==='maze')p={x:s.player.x*32+16,y:s.player.y*32+16};f.burst={x:Math.max(32,Math.min(448,p.x)),y:Math.max(30,Math.min(285,p.y)),t:s.t,n:s.score-f.score}}f.score=s.score;
 const b=f.burst;if(!b)return;const age=s.t-b.t;if(age>.7){f.burst=null;return}const opacity=Math.max(0,1-age/.7);c.save();c.globalAlpha=opacity*.72;for(let i=0;i<5;i++){const a=i*TAU/5;circ(c,b.x+Math.cos(a)*age*34,b.y+Math.sin(a)*age*34,1.6-age,'#dcffb2')}txt(c,'+'+b.n,b.x,b.y-12-age*18,'#deffb6',12,'center');c.restore()}
export function drawArcadeScene(s,c,reduced=false){c.save();c.clearRect(0,0,W,H);paintScene(s,c,reduced);feedback(s,c,reduced);c.restore()}

