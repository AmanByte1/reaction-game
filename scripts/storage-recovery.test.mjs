import {test,afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {loadScores,saveScores} from '../src/gameUtils.js';
import {loadBoxCatchBest,saveBoxCatchBest,loadBoxCatchTopScores,saveBoxCatchTopScores} from '../src/boxCatchUtils.js';
function useStorage(values={}){
 globalThis.localStorage={getItem:key=>Object.hasOwn(values,key)?values[key]:null,setItem:(key,value)=>{values[key]=value}};
 return values;
}
afterEach(()=>{delete globalThis.localStorage});
test('valid existing reaction and box score records are unchanged',()=>{
 const reaction={normal:[{time:200,date:'2026-12-22',mode:'normal'}],pro:[]};
 const boxes=[{score:4,timestamp:'2026-12-22T10:00:00.000Z'}];
 const values=useStorage({reactionGameScores:JSON.stringify(reaction),boxCatchBestScore:'4',boxCatchTopScores:JSON.stringify(boxes)});
 assert.deepEqual(loadScores(),reaction);assert.equal(loadBoxCatchBest(),4);assert.deepEqual(loadBoxCatchTopScores(),boxes);
 saveScores(reaction);saveBoxCatchBest(4);saveBoxCatchTopScores(boxes);
 assert.equal(values.reactionGameScores,JSON.stringify(reaction));assert.equal(values.boxCatchBestScore,'4');assert.equal(values.boxCatchTopScores,JSON.stringify(boxes));
});
test('malformed records are ignored at read without deleting storage',()=>{
 const values=useStorage({reactionGameScores:'bad JSON',boxCatchBestScore:'no number',boxCatchTopScores:'bad JSON'});
 assert.deepEqual(loadScores(),{normal:[],pro:[]});assert.equal(loadBoxCatchBest(),0);assert.deepEqual(loadBoxCatchTopScores(),[]);
 assert.equal(values.reactionGameScores,'bad JSON');assert.equal(values.boxCatchTopScores,'bad JSON');
});
test('blocked localStorage does not crash the games',()=>{
 globalThis.localStorage={getItem(){throw new Error('storage unavailable')},setItem(){throw new Error('storage unavailable')}};
 assert.deepEqual(loadScores(),{normal:[],pro:[]});assert.equal(loadBoxCatchBest(),0);assert.deepEqual(loadBoxCatchTopScores(),[]);
 assert.doesNotThrow(()=>saveScores({normal:[],pro:[]}));assert.doesNotThrow(()=>saveBoxCatchBest(5));assert.doesNotThrow(()=>saveBoxCatchTopScores([]));
});

