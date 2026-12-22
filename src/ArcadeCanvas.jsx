import {useEffect,useRef} from 'react';
import './Controls.css';
import {drawArcadeScene} from './ArcadeCanvasArt';
const W=480,H=320;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=n=>Math.floor(Math.random()*n),hit=(a,b,r)=>Math.hypot(a.x-b.x,a.y-b.y)<r;
const keysFor={
 road:['Tap a lane or swipe left/right · ← → keys','left','right'],
 meteor:['Drag freely to steer; release to stop · Arrow keys','left','right','up','down'],
 runner:['Tap anywhere to jump · Space or ↑','jump'],
 treasure:['Drag freely to move; release to stop · Arrow keys','left','right','up','down'],
 snake:['Swipe in any direction to turn · Arrow keys','left','right','up','down'],
 breakout:['Drag left/right or tap to position the paddle · ← →','left','right'],
 pong:['Drag up/down or tap to position your paddle · ↑ ↓','up','down'],
 flappy:['Tap the playfield to flap · Space or ↑','jump'],
 invaders:['Drag to steer and hold to fire · ← → and Space','left','right','fire'],
 maze:['Swipe in any direction to steer · Arrow keys','left','right','up','down'],
 blocks:['Swipe sideways to move, down to drop; tap to rotate · Arrows','left','right','rotate','down'],
 basketball:['Tap the court to shoot; time the moving hoop · Space','fire'],
 penalty:['Tap or drag to aim; release to kick · arrows and Space','left','right','up','fire'],
 golf:['Tap to aim, drag from the ball and release to putt · arrows and Space','left','right','up','down','fire']
};
const labels={left:'←',right:'→',up:'↑',down:'↓',jump:'JUMP',fire:'ACTION',rotate:'ROTATE'};
const keymap={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',' ':'fire',a:'left',d:'right',w:'up',s:'down'};
const palette=['#6cdaff','#f7bb65','#aaef95','#f87a9b','#b49df6'];
function init(id){let s={id,t:0,score:0,ended:false,player:{x:240,y:255},entities:[],cool:0,last:0,keys:{},hint:'',lastDraw:0};
 switch(id){
 case 'road':Object.assign(s,{lane:1,player:{x:240,y:264},next:0.6});break;
 case 'meteor':Object.assign(s,{next:0.1});break;
 case 'runner':Object.assign(s,{player:{x:90,y:240},vy:0,next:1});break;
 case 'treasure':Object.assign(s,{player:{x:240,y:160},gem:{x:75,y:60},hazards:[{x:70,y:100,vx:80,vy:70},{x:380,y:230,vx:-90,vy:-50},{x:200,y:50,vx:50,vy:100}]});break;
 case 'snake':Object.assign(s,{snake:[{x:10,y:7},{x:9,y:7},{x:8,y:7}],dir:{x:1,y:0},pending:null,food:{x:18,y:10},next:0.15});break;
 case 'breakout':Object.assign(s,{paddle:240,ball:{x:240,y:245,vx:125,vy:-180},bricks:Array.from({length:32},(_,i)=>({x:32+(i%8)*53,y:30+Math.floor(i/8)*22,live:true})),lives:3});break;
 case 'pong':Object.assign(s,{paddle:160,ai:160,ball:{x:240,y:160,vx:-185,vy:100},rival:0});break;
 case 'flappy':Object.assign(s,{player:{x:110,y:125},vy:0,next:1.1});break;
 case 'invaders':Object.assign(s,{player:{x:240,y:280},aliens:Array.from({length:24},(_,i)=>({x:65+(i%8)*44,y:34+Math.floor(i/8)*34,live:true})),dir:1,shots:[],enemyShots:[],next:1.0,lives:3});break;
 case 'maze':{
 const rows=['###############','#.............#','#.###.#.###.#.#','#.....#.....#.#','#.#.#####.#...#','#.#.......###.#','#.###.#.#.....#','#.....#.#.###.#','#.###...#.....#','###############'];
 s.rows=rows;s.dots=[];rows.forEach((row,y)=>[...row].forEach((c,x)=>{if(c==='.')s.dots.push(y*15+x)}));s.player={x:1,y:1};s.dir={x:0,y:0};s.pending=null;s.ghosts=[{x:13,y:8},{x:13,y:1}];s.next=.12;s.ghostNext=.3;break}
 case 'blocks':Object.assign(s,{board:Array.from({length:14},()=>Array(10).fill(0)),shape:null,x:3,y:0,next:0.45});nextBlock(s);break;
 case 'basketball':Object.assign(s,{shot:null,hoop:{x:240,y:80},attempt:0,next:0});break;
 case 'penalty':Object.assign(s,{aim:1,attempt:0,keeper:1,kick:null,next:0});break;
 case 'golf':Object.assign(s,{ball:{x:65,y:255,vx:0,vy:0},hole:{x:412,y:65},angle:-0.63,power:60,strokes:0,walls:[{x:180,y:80,w:22,h:175},{x:310,y:0,w:22,h:145}]});break;
 }return s}
const SHAPES=[[[1,1,1,1]],[[1,1],[1,1]],[[1,1,1],[0,1,0]],[[1,1,0],[0,1,1]],[[0,1,1],[1,1,0]],[[1,0],[1,0],[1,1]],[[0,1],[0,1],[1,1]]];
function fits(s,shape,x,y){return shape.every((r,dy)=>r.every((v,dx)=>!v||(x+dx>=0&&x+dx<10&&y+dy<14&&(y+dy<0||!s.board[y+dy][x+dx]))))}
function nextBlock(s){s.shape=SHAPES[rand(SHAPES.length)].map(r=>[...r]);s.x=3;s.y=0;s.color=1+rand(5);if(!fits(s,s.shape,s.x,s.y))s.ended='Board is full'}
function blockDown(s){if(fits(s,s.shape,s.x,s.y+1)){s.y++;return}for(let dy=0;dy<s.shape.length;dy++)for(let dx=0;dx<s.shape[dy].length;dx++)if(s.shape[dy][dx])s.board[s.y+dy][s.x+dx]=s.color;let kept=s.board.filter(r=>!r.every(Boolean));let count=14-kept.length;s.score+=count*count*100;s.board=[...Array.from({length:count},()=>Array(10).fill(0)),...kept];nextBlock(s)}
function event(s,key){if(s.ended)return;switch(s.id){
 case 'road':if(key==='left'||key==='right')s.lane=clamp(s.lane+(key==='left'?-1:1),0,2);break;
 case 'runner':if((key==='fire'||key==='up'||key==='jump')&&s.player.y>=239)s.vy=-330;break;
 case 'flappy':if(['fire','up','jump'].includes(key))s.vy=-185;break;
 case 'snake':case 'maze':{const d={left:{x:-1,y:0},right:{x:1,y:0},up:{x:0,y:-1},down:{x:0,y:1}}[key];if(d&&(s.id==='maze'||d.x!==-s.dir.x||d.y!==-s.dir.y))s.pending=d;break}
 case 'invaders':if(key==='fire'&&s.cool<=0){s.shots.push({x:s.player.x,y:265});s.cool=.24}break;
 case 'blocks':{if(key==='up')key='rotate';if(key==='rotate'){let a=s.shape[0].map((_,i)=>s.shape.map(r=>r[i]).reverse());for(let k of [0,-1,1,-2,2])if(fits(s,a,s.x+k,s.y)){s.shape=a;s.x+=k;break}}else if(key==='down')blockDown(s);else if(key==='left'||key==='right'){let x=s.x+(key==='left'?-1:1);if(fits(s,s.shape,x,s.y))s.x=x}break}
 case 'basketball':if(key==='fire'&&!s.shot&&s.t>=s.next){s.shot={x:240,y:282,vx:0,vy:-385,oldy:282};s.attempt++}break;
 case 'penalty':if(!s.kick){if(key==='left')s.aim=0;if(key==='right')s.aim=2;if(key==='up')s.aim=1;if(key==='fire'){s.kick={p:0,aim:s.aim,keeper:s.keeper};s.attempt++}}break;
 case 'golf':if(Math.hypot(s.ball.vx,s.ball.vy)<5){if(key==='left')s.angle-=.12;if(key==='right')s.angle+=.12;if(key==='up')s.power=clamp(s.power+10,10,100);if(key==='down')s.power=clamp(s.power-10,10,100);if(key==='fire'){s.ball.vx=Math.cos(s.angle)*s.power*3.4;s.ball.vy=Math.sin(s.angle)*s.power*3.4;s.strokes++}}break;
}}
function frame(s,dt,pressed){s.t+=dt;s.cool=Math.max(0,s.cool-dt);const x=(pressed.right?1:0)-(pressed.left?1:0),y=(pressed.down?1:0)-(pressed.up?1:0);
 const approach=(value,target,max)=>value+clamp(target-value,-max,max);
 const move=(v=180)=>{if(s.touchTarget&&!x&&!y){const dx=s.touchTarget.x-s.player.x,dy=s.touchTarget.y-s.player.y,d=Math.hypot(dx,dy),step=Math.min(d,v*dt);if(d>0){s.player.x+=dx/d*step;s.player.y+=dy/d*step}}else{const d=Math.hypot(x,y)||1;s.player.x+=x/d*v*dt;s.player.y+=y/d*v*dt} s.player.x=clamp(s.player.x,16,W-16);s.player.y=clamp(s.player.y,16,H-16)};
 switch(s.id){
 case 'road':s.player.x=100+s.lane*140; if(s.t>s.next){s.next=s.t+Math.max(.32,.95-s.t*.015);s.entities.push({x:100+rand(3)*140,y:-30})}for(const e of s.entities){e.y+=(160+s.t*2.6)*dt;if(!e.passed&&e.y>s.player.y+30){e.passed=true;s.score+=10}if(Math.abs(e.x-s.player.x)<27&&Math.abs(e.y-s.player.y)<37)s.ended='Collision!'}s.entities=s.entities.filter(e=>e.y<H+50);break;
 case 'meteor':move();if(s.t>s.next){s.next=s.t+Math.max(.13,.67-s.t*.013);s.entities.push({x:20+rand(440),y:-25,r:10+rand(15),v:80+rand(120)})}for(const e of s.entities){e.y+=e.v*dt;if(hit(e,s.player,e.r+10))s.ended='Meteor impact'}s.entities=s.entities.filter(e=>e.y<H+30);s.score=Math.floor(s.t*10);break;
 case 'runner':s.vy+=740*dt;s.player.y+=s.vy*dt;if(s.player.y>240){s.player.y=240;s.vy=0}if(s.t>s.next){s.next=s.t+1.1+Math.random()*.9;s.entities.push({x:W+20,y:250,w:14+rand(18),h:20+rand(22)})}for(let e of s.entities){e.x-=(175+s.t*2.5)*dt;if(Math.abs(e.x-s.player.x)<e.w/2+12&&s.player.y+15>260-e.h)s.ended='Barrier hit';if(!e.passed&&e.x<65){e.passed=true;s.score+=10}}s.entities=s.entities.filter(e=>e.x>-40);break;
 case 'treasure':move(170);for(let e of s.hazards){e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.x<15||e.x>465){e.vx*=-1;e.x=clamp(e.x,15,465)}if(e.y<15||e.y>305){e.vy*=-1;e.y=clamp(e.y,15,305)}if(hit(e,s.player,22))s.ended='Hazard hit'}if(hit(s.gem,s.player,22)){s.score+=25;s.gem={x:30+rand(420),y:30+rand(260)}}if(s.t>=30)s.ended='Treasure run complete';break;
 case 'snake':if(s.t>s.next){s.next=s.t+Math.max(.075,.17-s.score/1800);if(s.pending){s.dir=s.pending;s.pending=null}const head={x:s.snake[0].x+s.dir.x,y:s.snake[0].y+s.dir.y};const eat=head.x===s.food.x&&head.y===s.food.y,body=eat?s.snake:s.snake.slice(0,-1);if(head.x<0||head.x>=24||head.y<0||head.y>=16||body.some(v=>v.x===head.x&&v.y===head.y)){s.ended='Snake crashed';break}s.snake.unshift(head);if(eat){s.score+=10;let free=[];for(let r=0;r<16;r++)for(let c=0;c<24;c++)if(!s.snake.some(v=>v.x===c&&v.y===r))free.push({x:c,y:r});if(!free.length)s.ended='Perfect board';else s.food=free[rand(free.length)]}else s.snake.pop()}break;
 case 'breakout':{s.paddle=clamp(s.touchTarget&&!x?approach(s.paddle,s.touchTarget.x,450*dt):s.paddle+x*300*dt,45,435);const b=s.ball;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<7||b.x>473){b.vx*=-1;b.x=clamp(b.x,7,473)}if(b.y<7){b.vy=Math.abs(b.vy)}if(b.vy>0&&b.y>282&&b.y<302&&Math.abs(b.x-s.paddle)<52){b.vy=-Math.abs(b.vy);b.vx=(b.x-s.paddle)*4;b.y=281}for(let e of s.bricks){if(e.live&&Math.abs(b.x-e.x)<29&&Math.abs(b.y-e.y)<15){e.live=false;b.vy*=-1;s.score+=20;break}}if(b.y>H+8){if(--s.lives<=0)s.ended='Out of balls';else s.ball={x:s.paddle,y:240,vx:125,vy:-180}}if(s.bricks.every(e=>!e.live))s.ended='All bricks cleared!';break}
 case 'pong':{s.paddle=clamp(s.touchTarget&&!y?approach(s.paddle,s.touchTarget.y,370*dt):s.paddle+y*230*dt,35,285);let b=s.ball;s.ai+=clamp(b.y-s.ai,-145*dt,145*dt);b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y<7||b.y>313){b.vy*=-1;b.y=clamp(b.y,7,313)}if(b.vx<0&&b.x<31&&b.x>12&&Math.abs(b.y-s.paddle)<43){b.vx=Math.min(380,Math.abs(b.vx)+13);b.vy=(b.y-s.paddle)*5;b.x=32}if(b.vx>0&&b.x>449&&b.x<467&&Math.abs(b.y-s.ai)<43){b.vx=-Math.min(380,Math.abs(b.vx)+13);b.vy=(b.y-s.ai)*5;b.x=448}if(b.x<-10||b.x>490){if(b.x<-10)s.rival++;else s.score+=1;if(s.rival>=5||s.score>=5)s.ended=s.score>=5?'You win!':'AI wins';else s.ball={x:240,y:120+rand(80),vx:b.x<0?185:-185,vy:80+rand(60)}}break}
 case 'flappy':s.vy+=420*dt;s.player.y+=s.vy*dt;if(s.t>s.next){s.next=s.t+1.75;s.entities.push({x:W+40,gap:80+rand(155),w:42})}for(let e of s.entities){e.x-=130*dt;if(e.x<s.player.x+12&&e.x+e.w>s.player.x-12&&(s.player.y-12<e.gap-53||s.player.y+12>e.gap+53))s.ended='Pipe hit';if(!e.passed&&e.x+e.w<s.player.x){e.passed=true;s.score+=10}}s.entities=s.entities.filter(e=>e.x>-60);if(s.player.y<10||s.player.y>310)s.ended='Flight ended';break;
 case 'invaders':{s.player.x=clamp(s.touchTarget&&!x?approach(s.player.x,s.touchTarget.x,220*dt):s.player.x+x*220*dt,16,464);if((pressed.fire||s.touchFire)&&s.cool<=0)event(s,'fire');const live=s.aliens.filter(e=>e.live);if(!live.length){s.ended='Alien wave cleared!';break}const vx=s.dir*(28+(24-live.length)*3);if(live.some(v=>v.x+vx*dt<25||v.x+vx*dt>455)){s.dir*=-1;live.forEach(e=>e.y+=12)}else live.forEach(e=>e.x+=vx*dt);if(live.some(e=>e.y>255))s.ended='Invaders reached ground';for(let b of s.shots){b.y-=365*dt;for(let e of live)if(e.live&&!b.hit&&Math.abs(b.x-e.x)<15&&Math.abs(b.y-e.y)<12){e.live=false;b.hit=true;s.score+=25}}s.shots=s.shots.filter(b=>!b.hit&&b.y>0);if(s.t>s.next){s.next=s.t+.65+Math.random()*.8;let e=live[rand(live.length)];s.enemyShots.push({x:e.x,y:e.y})}for(let b of s.enemyShots){b.y+=150*dt;if(!b.hit&&hit(b,s.player,17)){b.hit=true;if(--s.lives<=0)s.ended='Game over'}}s.enemyShots=s.enemyShots.filter(b=>!b.hit&&b.y<H);break}
 case 'maze':{const open=(x,y)=>s.rows[y]?.[x]==='.';if(s.t>s.next){s.next=s.t+.13;if(s.pending&&open(s.player.x+s.pending.x,s.player.y+s.pending.y)){s.dir=s.pending;s.pending=null}if(open(s.player.x+s.dir.x,s.player.y+s.dir.y)){s.player.x+=s.dir.x;s.player.y+=s.dir.y}const pos=s.player.y*15+s.player.x;if(s.dots.includes(pos)){s.dots=s.dots.filter(d=>d!==pos);s.score+=10}if(!s.dots.length)s.ended='Maze cleared!'}if(s.t>s.ghostNext){s.ghostNext=s.t+.31;for(let g of s.ghosts){const options=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:g.x+dx,y:g.y+dy})).filter(v=>open(v.x,v.y));if(options.length){options.sort((a,b)=>Math.abs(a.x-s.player.x)+Math.abs(a.y-s.player.y)-Math.abs(b.x-s.player.x)-Math.abs(b.y-s.player.y));Object.assign(g,Math.random()<.7?options[0]:options[rand(options.length)])}}}if(s.ghosts.some(g=>g.x===s.player.x&&g.y===s.player.y))s.ended='Ghost caught you';break}
 case 'blocks':if(s.t>s.next){s.next=s.t+Math.max(.12,.48-s.score/6500);blockDown(s)}break;
 case 'basketball':s.hoop.x=240+145*Math.sin(s.t*1.6);if(s.shot){const b=s.shot;b.oldy=b.y;b.vy+=280*dt;b.y+=b.vy*dt;if(b.vy>0&&b.oldy<82&&b.y>=82&&Math.abs(b.x-s.hoop.x)<24){s.score+=100;s.shot=null;s.next=s.t+.35;if(s.attempt>=8)s.ended='Eight shots complete'}else if(b.y>340){s.shot=null;s.next=s.t+.3;if(s.attempt>=8)s.ended='Eight shots complete'}}break;
 case 'penalty':if(!s.kick)s.keeper=Math.floor(s.t*2.3)%3;else{s.kick.p+=dt*2.1;if(s.kick.p>=1){if(s.kick.aim!==s.kick.keeper)s.score+=100;s.kick=null;if(s.attempt>=8)s.ended='Shootout complete'}}break;
 case 'golf':{let b=s.ball;let ox=b.x,oy=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;const drag=Math.exp(-1.65*dt);b.vx*=drag;b.vy*=drag;if(b.x<9||b.x>471){b.vx*=-.7;b.x=clamp(b.x,9,471)}if(b.y<9||b.y>311){b.vy*=-.7;b.y=clamp(b.y,9,311)}for(let e of s.walls){if(b.x+7>e.x&&b.x-7<e.x+e.w&&b.y+7>e.y&&b.y-7<e.y+e.h){if(ox+7<=e.x||ox-7>=e.x+e.w)b.vx*=-.75;else b.vy*=-.75;b.x=ox;b.y=oy}}if(hit(b,s.hole,13)&&Math.hypot(b.vx,b.vy)<95){s.score=Math.max(100,1000-s.strokes*60);s.ended=`Holed in ${s.strokes} strokes!`}else if(s.strokes>=18&&Math.hypot(b.vx,b.vy)<5)s.ended='Stroke limit';break}
 }}
// Each game uses its own natural gesture; the pointer is never a teleport for collision games.
const direction=(dx,dy)=>Math.abs(dx)>=Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
const isDirect=['breakout','pong','meteor','treasure','invaders'];
const persistentTarget=['breakout','pong'];
function pointOn(e){const r=e.currentTarget.getBoundingClientRect();return {x:clamp((e.clientX-r.left)/Math.max(1,r.width)*W,0,W),y:clamp((e.clientY-r.top)/Math.max(1,r.height)*H,0,H)}}
export default function CanvasGame({id,update,finish}){
 const ref=useRef(null),state=useRef(null),pressed=useRef({}),keyboard=useRef(new Set()),controls=useRef(new Map()),gesture=useRef(null);
 const callback=useRef({update,finish});callback.current={update,finish};
 const sync=()=>{const next={};keyboard.current.forEach(k=>next[k]=true);controls.current.forEach(v=>next[v.key]=true);pressed.current=next};
 const action=k=>{const s=state.current;if(!s||s.ended)return;if(['left','right','up','down'].includes(k))s.touchTarget=null;event(s,k)};
 function releaseControl(pointerId){const item=controls.current.get(pointerId);if(!item)return;clearTimeout(item.timer);clearInterval(item.repeat);controls.current.delete(pointerId);sync()}
 function clearInputs(){keyboard.current.clear();[...controls.current.keys()].forEach(releaseControl);pressed.current={};gesture.current=null;const s=state.current;if(s){s.touchTarget=null;s.touchFire=false}}
 useEffect(()=>{
  state.current=init(id);let f,prev=performance.now(),lastScore=-1;const canvas=ref.current,c=canvas.getContext('2d');
  const scale=Math.min(3,Math.max(2,(canvas.clientWidth/W)*(window.devicePixelRatio||1)));canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  canvas.focus({preventScroll:true});
  const loop=n=>{let s=state.current,dt=clamp((n-prev)/1000,0,.04);prev=n;frame(s,dt,pressed.current);drawArcadeScene(s,c,reduced);if(s.score!==lastScore){lastScore=s.score;callback.current.update(s.score)}if(s.ended){clearInputs();callback.current.finish(s.ended,s.score);return}f=requestAnimationFrame(loop)};
  f=requestAnimationFrame(loop);
  const translate=e=>{if(id==='runner'||id==='flappy'){if(e.key===' '||e.key==='ArrowUp')return 'jump'}if(id==='blocks'&&e.key==='ArrowUp')return 'rotate';return keymap[e.key.length===1?e.key.toLowerCase():e.key]};
  const keydown=e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.target?.matches?.('input,select,textarea,[contenteditable]'))return;if(e.key===' '&&e.target?.closest?.('button'))return;const k=translate(e);if(!k)return;e.preventDefault();keyboard.current.add(k);sync();if(!e.repeat||['blocks','golf'].includes(id))action(k)};
  const keyup=e=>{const k=translate(e);if(k){keyboard.current.delete(k);sync()}};
  const visibility=()=>{if(document.hidden)clearInputs()};
  window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',clearInputs);document.addEventListener('visibilitychange',visibility);
  return()=>{cancelAnimationFrame(f);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',clearInputs);document.removeEventListener('visibilitychange',visibility);clearInputs()}
 },[id]);
 function aim(s,p){
  if(isDirect.includes(id)){s.touchTarget=p;if(id==='invaders')s.touchFire=true}
  if(id==='penalty'&&!s.kick)s.aim=clamp(Math.round((p.x-115)/125),0,2);
  if(id==='golf'&&Math.hypot(s.ball.vx,s.ball.vy)<5){const dx=p.x-s.ball.x,dy=p.y-s.ball.y;if(Math.hypot(dx,dy)>6){s.angle=Math.atan2(dy,dx);s.power=clamp(Math.round(Math.hypot(dx,dy)/2),10,100)}}
 }
 function pointerDown(e){
  const s=state.current;if(!s||s.ended||gesture.current||e.button!==0)return;e.preventDefault();e.currentTarget.focus({preventScroll:true});e.currentTarget.setPointerCapture(e.pointerId);
  const p=pointOn(e);gesture.current={id:e.pointerId,start:p,last:p,moved:false};
  aim(s,p);
  if(id==='invaders')event(s,'fire');
  if(id==='runner'||id==='flappy')event(s,'jump');
  if(id==='basketball')event(s,'fire');
 }
 function pointerMove(e){
  const g=gesture.current,s=state.current;if(!g||g.id!==e.pointerId||!s||s.ended)return;const p=pointOn(e),dx=p.x-g.last.x,dy=p.y-g.last.y;
  if(Math.hypot(p.x-g.start.x,p.y-g.start.y)>13)g.moved=true;
  if(isDirect.includes(id)||id==='penalty'||id==='golf')aim(s,p);
  else if(['snake','maze','blocks','road'].includes(id)){
   const threshold=id==='road'?48:id==='blocks'?24:18;
   if(Math.max(Math.abs(dx),Math.abs(dy))>=threshold){let d=direction(dx,dy);
    if(id==='road'){if(d==='left'||d==='right'){const steps=Math.min(2,Math.max(1,Math.floor(Math.abs(dx)/threshold)));for(let i=0;i<steps;i++)event(s,d)}}
    else if(id==='blocks'){if(d!=='up'){const steps=Math.min(5,Math.max(1,Math.floor(Math.max(Math.abs(dx),Math.abs(dy))/threshold)));for(let i=0;i<steps;i++)event(s,d)}}
    else event(s,d);
    g.last=p;g.moved=true;
   }
  }
 }
 function pointerEnd(e,cancel=false){
  const g=gesture.current,s=state.current;if(!g||g.id!==e.pointerId)return;
  if(s&&!s.ended){
   if(!cancel){
    pointerMove(e);const p=pointOn(e);
    if(id==='road'&&!g.moved)s.lane=clamp(Math.round((p.x-100)/140),0,2);
    if(id==='blocks'&&!g.moved)event(s,'rotate');
    if(id==='penalty')event(s,'fire');
    if(id==='golf'&&g.moved&&Math.hypot(p.x-s.ball.x,p.y-s.ball.y)>12)event(s,'fire');
   }
   if(cancel||!persistentTarget.includes(id))s.touchTarget=null;s.touchFire=false;
  }
  gesture.current=null;
 }
 function pressControl(e,k){
  if(e.button!==0||controls.current.has(e.pointerId))return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
  const item={key:k,timer:null,repeat:null};controls.current.set(e.pointerId,item);sync();action(k);
  if(['blocks','golf'].includes(id)&&['left','right','up','down'].includes(k))item.timer=setTimeout(()=>{if(controls.current.has(e.pointerId))item.repeat=setInterval(()=>action(k),105)},310);
 }
 return <div className="unique-play canvas-play"><div className="unique-hud control-hint" id="arcade-control-hint"><i className="bi bi-hand-index-thumb" aria-hidden="true"/>{keysFor[id][0]}</div><canvas ref={ref} width={W} height={H} tabIndex={0} aria-label={id+' playfield'} aria-describedby="arcade-control-hint" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={e=>pointerEnd(e)} onPointerCancel={e=>pointerEnd(e,true)} onLostPointerCapture={e=>pointerEnd(e,true)} onContextMenu={e=>e.preventDefault()}/><div className="canvas-controls" aria-label="Alternative game controls">{keysFor[id].slice(1).map(k=><button type="button" key={k} className="unique-control" aria-label={k} onPointerDown={e=>pressControl(e,k)} onPointerUp={e=>releaseControl(e.pointerId)} onPointerCancel={e=>releaseControl(e.pointerId)} onLostPointerCapture={e=>releaseControl(e.pointerId)} onClick={e=>{if(e.detail===0)action(k)}}>{k==='fire'?(id==='basketball'?'SHOOT':id==='golf'?'PUTT':id==='penalty'?'KICK':'FIRE'):labels[k]}</button>)}</div></div>
}
