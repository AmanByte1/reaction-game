import {ThemeToggle} from './Theme';
import {useState,useEffect,useRef,useMemo,useCallback} from 'react';
import {GameLogo,getGameName,getGameLogoStyle} from './ArcadeGame';
import './UniqueGames.css';
import './Controls.css';
import './ModernPlay.css';
import CanvasGame from './ArcadeCanvas';
import {PuzzleGame} from './ArcadePuzzles';
import {MultiplayerBoard} from './ArcadeMultiplayer';
import {MusicGame} from './ArcadeMusic';
const shuffle = a => {const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const rand = n => Math.floor(Math.random()*n);
const colors=['#fc546c','#5be5af','#60a8ff','#f9d35e'];
const colorNames=['Red','Green','Blue','Yellow'];
const choice = a=>a[rand(a.length)];
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const storeRead=k=>{try{return Math.max(0,Number(localStorage.getItem(k))||0)}catch{return 0}};
const storeWrite=(k,v)=>{try{localStorage.setItem(k,String(v))}catch{}};
const OPTIONS={
 stroop:['Choose the ink color, not the word.','20 seconds · 10 points per correct answer'],
 'number-hunt':['Tap the numbers from 1 to 16 in order.','45 seconds · 10 points per number'],
 'moving-target':['Tap the moving target. A miss costs 1 point.','20 seconds · 5 points per target'],
 'stop-meter':['Stop the moving marker inside the green target.','8 attempts · up to 100 points each'],
 'go-no-go':['Tap only when the signal is GO. Do not tap WAIT.','12 signals · +10 correct / −5 false start'],
 math:['Answer as many arithmetic questions as you can.','45 seconds · 10 points per correct answer'],
 sequence:['Pick the number that completes each sequence.','10 rounds · 10 points per answer'],
 logic:['Determine whether the circuit output is 0 or 1.','10 rounds · 10 points per answer'],
 trivia:['Choose the correct answer.','10 questions · 10 points per answer'],
 'flash-grid':['Remember the highlighted cells, then reproduce the pattern.','5 patterns · 100 points each'],
};
const controlTips={
 road:'Tap a traffic lane or swipe left and right.',
 meteor:'Drag your finger anywhere on the playfield to steer. Lift to stop.',
 runner:'Tap anywhere on the track to jump.',
 treasure:'Drag your finger to steer around hazards. Lift to stop.',
 snake:'Swipe up, down, left or right inside the board to turn.',
 breakout:'Drag your finger sideways to move your paddle.',
 pong:'Drag vertically or tap to position your paddle.',
 flappy:'Tap the playfield to flap; each tap gives a lift.',
 invaders:'Touch and hold the playfield to fire; drag left or right to move.',
 maze:'Swipe inside the maze to choose the next direction.',
 blocks:'Tap to rotate, swipe left/right to move, swipe down to drop.',
 basketball:'Tap anywhere on the court to shoot when the moving hoop lines up.',
 penalty:'Tap a corner or drag to aim; release to kick.',
 golf:'Tap to aim, or drag from the ball toward the target and release to putt.',
 slider:'Tap or slide an adjacent numbered tile toward the empty square.',
 'match-three':'Tap two adjacent gems, or drag a gem in the desired direction.',
 merge:'Swipe the board in one of four directions to merge equal tiles.',
 mines:'Tap to reveal; long press to flag; flag mode is also available.',
 sudoku:'Tap a blank cell, then tap or type a digit from 1–4.',
 rhythm:'Tap a falling-note lane or its pad as the note crosses the line.',
 melody:'Listen, then tap the piano keys in the same order.',
 pitch:'Tap the mystery tone and reference notes, then choose the matching pitch.'
};
const canvasSet=new Set(['road','meteor','runner','treasure','snake','breakout','pong','flappy','invaders','maze','blocks','basketball','penalty','golf']);
const puzzlesSet=new Set(['slider','match-three','lights-out','sudoku','scramble','merge','mines','pipes','pairs','code']);
const multiSet=new Set(['tic','connect','nim','reversi']);
const musicSet=new Set(['rhythm','melody','pitch']);
export default function UniqueGames({game,onBack}){
 const id=game.mechanic;
 const key='reaction-arcade:v3:best:'+game.id;
 const [run,setRun]=useState(0),[started,setStarted]=useState(false),[score,setScore]=useState(0),[done,setDone]=useState(null),[best,setBest]=useState(()=>storeRead(key));
 const scoreRef=useRef(0),doneRef=useRef(false);
 const update=useCallback(v=>{let n=Math.max(0,Math.round(Number(v)||0));scoreRef.current=n;setScore(n)},[]);
 const finish=useCallback((text,points)=>{if(doneRef.current)return;doneRef.current=true;const n=points===undefined?scoreRef.current:Math.max(0,Math.round(Number(points)||0));update(n);setDone(text||'Round complete');setBest(old=>{const next=Math.max(old,n);storeWrite(key,next);return next});},[key,update]);
 function reset(){scoreRef.current=0;doneRef.current=false;setDone(null);setScore(0);setStarted(true);setRun(n=>n+1)}
 const local=multiSet.has(id);
 const props={id,game,score,update,finish,key:run};
 return <main className="unique-game arcade-game" data-category={game.category} data-mechanic={id} data-phase={done?"complete":started?"playing":"intro"}>
  <header className="unique-top arcade-topbar"><button className="arcade-back" onClick={onBack}>← Arcade</button><div className="unique-title"><GameLogo game={game} className="arcade-logo" style={getGameLogoStyle(game)}/><div><small>{game.category} / {local?'Local multiplayer':'Solo challenge'}</small><h1>{getGameName(game)}</h1></div></div>{!local&&<div className="unique-score"><span>Score <b>{score}</b></span><span>Best <b>{best}</b></span></div>}<ThemeToggle/></header>
  <section className="unique-stage">
  {!started?<div className="unique-intro modern-start">
   <div className="modern-cover" aria-hidden="true"><div className="cover-orbit cover-orbit-a"/><div className="cover-orbit cover-orbit-b"/><span className="cover-badge">{game.category}</span><GameLogo game={game} className="game-play-emblem" style={getGameLogoStyle(game)}/><span className="cover-caption">REACTION ARCADE <i className="bi bi-arrow-up-right"/></span></div>
   <div className="modern-intro-copy"><span className="unique-tag"><span className="modern-dot"/> READY TO PLAY</span><h2>{getGameName(game)}</h2><p className="modern-description">{game.description}</p>
   <div className="modern-info"><div><i className="bi bi-controller"/><div><b>How to play</b><p>{OPTIONS[id]?.[0]||(local?'Pass the device between players.':controlTips[id]||'Tap or click the play controls. Keyboard activation is also supported.')}</p></div></div>{OPTIONS[id]&&<div><i className="bi bi-stopwatch"/><div><b>Challenge</b><p>{OPTIONS[id][1]}</p></div></div>}{canvasSet.has(id)&&<div><i className="bi bi-hand-index-thumb"/><div><b>Controls</b><p>Touch gestures, keyboard and on-screen control buttons.</p></div></div>}</div>
   <button className="unique-primary" onClick={reset}><i aria-hidden="true" className="bi bi-play-fill"/> Start game <i aria-hidden="true" className="bi bi-arrow-right"/></button></div>
  </div>:
   done?<div className="unique-result modern-end" role="status"><GameLogo game={game} className="game-play-emblem" style={getGameLogoStyle(game)}/><span><span className="modern-dot"/> GAME COMPLETE</span><h2>{done}</h2>{!local&&<div className="modern-result-stats"><div><small>YOUR SCORE</small><strong>{score}</strong><small>POINTS</small></div><div><small>PERSONAL BEST</small><strong>{best}</strong><small>POINTS</small></div></div>}<button className="unique-primary" onClick={reset}><i aria-hidden="true" className="bi bi-arrow-repeat"/> {local?'Rematch':'Play again'}</button><button className="unique-secondary" onClick={onBack}>Browse games</button></div>:
   canvasSet.has(id)?<CanvasGame {...props}/>:puzzlesSet.has(id)?<PuzzleGame {...props}/>:multiSet.has(id)?<MultiplayerBoard {...props}/>:musicSet.has(id)?<MusicGame {...props}/>:<QuickGame {...props}/>}
  </section>
 </main>
}
function useClock(seconds,finish){const [left,setLeft]=useState(seconds);const latest=useRef(finish);latest.current=finish;useEffect(()=>{if(!seconds)return;const start=performance.now();const t=setInterval(()=>{const remain=Math.max(0,seconds-(performance.now()-start)/1000);setLeft(Math.ceil(remain));if(!remain){clearInterval(t);latest.current()}},50);return()=>clearInterval(t)},[seconds]);return left}
function QuickGame(p){switch(p.id){case 'stroop':return <Stroop {...p}/>;case 'number-hunt':return <NumberHunt {...p}/>;case 'moving-target':return <Target {...p}/>;case 'stop-meter':return <Meter {...p}/>;case 'go-no-go':return <GoNoGo {...p}/>;case 'flash-grid':return <FlashGrid {...p}/>;default:return <Quiz {...p}/>}}
function Stroop({score,update,finish}){const newQuestion=()=>({word:rand(4),ink:rand(4)});const [question,setQ]=useState(newQuestion),[msg,setMsg]=useState('');const left=useClock(20,()=>finish('Time up!'));return <div className="unique-play"><div className="unique-hud">TIME <b>{left}s</b> · {msg||'Match the ink'}</div><h2 className="stroop-word" style={{color:colors[question.ink]}}>{colorNames[question.word]}</h2><div className="choice-row">{colorNames.map((c,i)=><button style={{borderColor:colors[i]}} onClick={()=>{const correct=i===question.ink;update(score+(correct?10:-3));setMsg(correct?'Correct!':'Read the ink, not the letters');setQ(newQuestion())}} key={c}>{c}</button>)}</div></div>}
function NumberHunt({score,update,finish}){const [nums]=useState(()=>shuffle(Array.from({length:16},(_,i)=>i+1))),[next,setNext]=useState(1);const left=useClock(45,()=>finish('Time expired'));return <div className="unique-play"><div className="unique-hud">Find <b>{next}</b> · {left}s</div><div className="unique-grid" style={{'--cols':4}}>{nums.map(n=><button disabled={n<next} key={n} className={n<next?'solved':''} onClick={()=>{if(n!==next){update(score-2);return}update(score+10);if(n===16)finish('All numbers found!',score+10);else setNext(n+1)}}>{n<next?'✓':n}</button>)}</div></div>}
function Target({score,update,finish}){const [offset,setOffset]=useState(0),[t,setT]=useState(0);const left=useClock(20,()=>finish('Target practice complete'));useEffect(()=>{const start=performance.now();let a;const loop=now=>{setT((now-start)/1000);a=requestAnimationFrame(loop)};a=requestAnimationFrame(loop);return()=>cancelAnimationFrame(a)},[]);const x=50+38*Math.sin(t*1.8+offset),y=50+35*Math.cos(t*2.3+offset*1.2);return <div className="unique-play"><div className="unique-hud">{left}s · Hit the target, not the background</div><div className="moving-board" onPointerDown={e=>{if(e.button===0&&e.isPrimary)update(score-1)}}><button aria-label="Hit moving target" style={{left:x+'%',top:y+'%'}} onPointerDown={e=>{if(e.button===0&&e.isPrimary){e.stopPropagation();update(score+5);setOffset(o=>o+2.1)}}} onClick={e=>{e.stopPropagation();if(e.detail===0){update(score+5);setOffset(o=>o+2.1)}}}>⊙</button></div></div>}
function Meter({score,update,finish}){const [round,setRound]=useState(0),[target,setTarget]=useState(()=>20+rand(61)),[pos,setPos]=useState(0),[msg,setMsg]=useState('Stop at the target');const posRef=useRef(0);useEffect(()=>{let f;const s=performance.now();const tick=n=>{const m=((n-s)/9)%200;posRef.current=m>100?200-m:m;setPos(posRef.current);f=requestAnimationFrame(tick)};f=requestAnimationFrame(tick);return()=>cancelAnimationFrame(f)},[round]);const hit=()=>{const gap=Math.abs(posRef.current-target);const pts=Math.max(0,Math.round(100-gap*9));update(score+pts);setMsg(gap<=6?'Excellent stop!':gap<=15?'Close!':'Missed the zone');if(round===7)finish('Eight stops complete',score+pts);else{setRound(r=>r+1);setTarget(20+rand(61))}};return <div className="unique-play"><div className="unique-hud">Attempt {round+1} / 8 · {msg}</div><div className="meter-track meter-interactive" onPointerDown={e=>{if(e.button===0&&e.isPrimary)hit()}}><span className="meter-goal" style={{left:(target-6)+'%',width:'12%'}}/><span className="meter-mark" style={{left:pos+'%'}}/></div><button className="unique-primary" onPointerDown={e=>{if(e.button===0&&e.isPrimary)hit()}} onClick={e=>{if(e.detail===0)hit()}}>STOP</button></div>}
function GoNoGo({score,update,finish}){const [turn,setTurn]=useState(0),[signal,setSignal]=useState('ready'),[msg,setMsg]=useState('Watch carefully');const [green,setGreen]=useState(true);const resolved=useRef(false),latest=useRef({score,turn});latest.current={score,turn};function settle(tapped,go){if(resolved.current)return;resolved.current=true;const correct=tapped===go;const p=correct?10:-5;const n=Math.max(0,latest.current.score+p);update(n);setMsg(correct?'Correct!':'Wrong response');setSignal('feedback');if(latest.current.turn===11)finish('Signal test complete',n);else setTurn(v=>v+1)}
 useEffect(()=>{resolved.current=false;setSignal('ready');let a,b;const go=Math.random()>.35;setGreen(go);a=setTimeout(()=>{setSignal(go?'go':'no');b=setTimeout(()=>settle(false,go),go?650:1000)},500+rand(850));return()=>{clearTimeout(a);clearTimeout(b)}},[turn]);return <div className="unique-play"><div className="unique-hud">Signal {turn+1} / 12 · {msg}</div><button className={'signal-button '+signal} onPointerDown={e=>{if(e.button!==0||!e.isPrimary)return;if(signal==='go'||signal==='no')settle(true,green);else if(signal==='ready'){update(score-5);setMsg('Too early!')}}} onClick={e=>{if(e.detail!==0)return;if(signal==='go'||signal==='no')settle(true,green);else if(signal==='ready'){update(score-5);setMsg('Too early!')}}}>{signal==='go'?'GO!':signal==='no'?'WAIT':signal==='feedback'?'…':'GET READY'}</button></div>}
const trivia=[
 ['Which planet has the largest ring system?','Saturn','Mars','Earth','Mercury'],['Which gas makes up most of Earth’s atmosphere?','Nitrogen','Oxygen','Carbon dioxide','Hydrogen'],['Which ocean is largest?','Pacific','Indian','Arctic','Atlantic'],['A hexagon has how many sides?','6','5','7','8'],['Which organ pumps blood?','Heart','Liver','Brain','Kidney'],['What is the capital of Japan?','Tokyo','Kyoto','Osaka','Seoul'],['Which element has symbol Fe?','Iron','Fluorine','Francium','Copper'],['Which animal is a mammal?','Dolphin','Tuna','Ostrich','Lizard'],['What is the freezing point of water at standard pressure?','0°C','10°C','−10°C','100°C'],['Which continent contains the Sahara?','Africa','Asia','Europe','Australia'],['What does CPU stand for?','Central Processing Unit','Computer Power Utility','Core Peripheral Unit','Central Pixel Unit'],['Who painted the Mona Lisa?','Leonardo da Vinci','Van Gogh','Monet','Michelangelo'],['Which is a prime number?','17','21','24','27'],['How many bits make a byte?','8','4','12','16'],['Which planet is nearest the Sun?','Mercury','Venus','Earth','Mars'],['Which country has the city Ahmedabad?','India','Nepal','Bangladesh','Sri Lanka']];
function makeQuestion(id,n){if(id==='trivia'){const q=trivia[n%trivia.length];return {question:q[0],answer:q[1],choices:shuffle(q.slice(1))}}if(id==='logic'){const a=rand(2),b=rand(2),op=choice(['AND','OR','XOR','NOT']);return {question:op==='NOT'?'NOT '+a:a+' '+op+' '+b,answer:String(op==='NOT'?1-a:op==='AND'?a&b:op==='OR'?a|b:a^b),choices:['0','1']}}
 let question,answer;if(id==='sequence'){const kind=rand(4),a=2+rand(7),step=2+rand(5);const seq=Array.from({length:5},(_,i)=>kind===0?a+i*step:kind===1?a*(i+1)**2:kind===2?a*2**i:a+i*(i+1));answer=seq.pop();question=seq.join(' · ')+' · ?'}else{const a=1+rand(17),b=1+rand(12),op=rand(3);question=op===0?a+' + '+b:op===1?a+' × '+b:(a+b)+' − '+b;answer=op===0?a+b:op===1?a*b:a}const wrong=new Set([answer]);while(wrong.size<4){wrong.add(answer+(rand(13)-6||7))}return {question,answer:String(answer),choices:shuffle([...wrong].map(String))}}
function Quiz({id,score,update,finish}){const [order]=useState(()=>shuffle(trivia.map((_,i)=>i))),[n,setN]=useState(0),[q,setQ]=useState(()=>makeQuestion(id,order[0])),[msg,setMsg]=useState('');const timed=id==='math',left=useClock(timed?45:0,()=>finish('Time expired'));const answer=v=>{const yes=v===q.answer;const p=yes?10:0;update(score+p);setMsg(yes?'Correct!':`Answer: ${q.answer}`);if(!timed&&n===9)finish('Quiz complete',score+p);else{setN(n+1);setQ(makeQuestion(id,order[(n+1)%order.length]))}};return <div className="unique-play"><div className="unique-hud">{timed?`${left}s`:`Question ${n+1} / 10`} · {msg||'Select an answer'}</div><h2 className="quiz-prompt">{q.question}</h2><div className="choice-row">{q.choices.map(v=><button key={v} onClick={()=>answer(v)}>{v}</button>)}</div></div>}
function FlashGrid({score,update,finish}){const [round,setRound]=useState(0),[pattern,setPattern]=useState(()=>shuffle(Array.from({length:16},(_,i)=>i)).slice(0,3)),[phase,setPhase]=useState('show'),[picked,setPicked]=useState([]),[msg,setMsg]=useState('Memorize');useEffect(()=>{if(phase!=='show')return;const t=setTimeout(()=>{setPhase('pick');setMsg('Repeat the lit cells')},1800);return()=>clearTimeout(t)},[phase,round]);function settle(ok){const n=score+(ok?100:0);update(n);if(round===4){finish(ok?'Pattern complete':'Memory test complete',n);return}setMsg(ok?'Nice memory!':'Try the next pattern');setPicked([]);setRound(round+1);setPattern(shuffle(Array.from({length:16},(_,i)=>i)).slice(0,4+round));setPhase('show')}return <div className="unique-play"><div className="unique-hud">Pattern {round+1}/5 · {msg}</div><div className="unique-grid" style={{'--cols':4}}>{Array.from({length:16},(_,i)=><button aria-label={'Cell '+(i+1)} key={i} disabled={phase==='show'||picked.includes(i)} className={(phase==='show'&&pattern.includes(i)||picked.includes(i))?'lit':''} onClick={()=>{if(!pattern.includes(i)){settle(false);return}const arr=[...picked,i];setPicked(arr);if(arr.length===pattern.length)settle(true)}}>{picked.includes(i)?'✓':''}</button>)}</div></div>}
