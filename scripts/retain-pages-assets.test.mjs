import {test,afterEach} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {retainPagesAssets} from './retain-pages-assets.mjs';
const work=[];
function dir(){const d=fs.mkdtempSync(path.join(os.tmpdir(),'ra-assets-test-'));work.push(d);return d;}
afterEach(()=>{for(const d of work.splice(0))fs.rmSync(d,{recursive:true,force:true})});
function file(root,name,value){const target=path.join(root,name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,value)}
const now=Date.parse('2026-12-22T12:00:00Z');
const gen=(id,files,date=now)=>({id,createdAt:new Date(date).toISOString(),files});
function manifest(p,gens){file(p,'asset-retention.json',JSON.stringify({version:1,generations:gens}))}
function build(root,html,asset){file(root,'index.html',html);file(root,'assets/'+asset,'new payload')}
test('first retention-aware release includes old hashed assets but never old HTML',()=>{
 const current=dir(),previous=dir();build(current,'NEW','new-abc.js');build(previous,'OLD','old-abc.js');file(previous,'assets/old-xyz.css','css');file(previous,'assets/font-old.woff2','font');file(previous,'stale.html','not retained');
 const r=retainPagesAssets(current,previous,{now});assert.equal(r.addedFiles,3);assert.equal(r.generations,2);
 assert.equal(fs.readFileSync(path.join(current,'index.html'),'utf8'),'NEW');assert.ok(!fs.existsSync(path.join(current,'stale.html')));assert.ok(fs.existsSync(path.join(current,'assets/old-abc.js')));
});
test('identical asset paths are never overwritten',()=>{
 const current=dir(),previous=dir();build(current,'NEW','shared.js');file(previous,'index.html','OLD');file(previous,'assets/shared.js','old payload');file(previous,'assets/old.css','old');
 manifest(previous,[gen('old',['assets/shared.js','assets/old.css'])]);
 assert.equal(retainPagesAssets(current,previous,{now}).addedFiles,1);
 assert.equal(fs.readFileSync(path.join(current,'assets/shared.js'),'utf8'),'new payload');
});
test('expired, incomplete and unsafe historical generations are not published',()=>{
 const current=dir(),previous=dir();build(current,'NEW','new.js');build(previous,'OLD','expired.js');file(previous,'assets/safe.js','safe');file(previous,'assets/broken.js','partial');file(previous,'secret.txt','not an asset');
 manifest(previous,[
 gen('valid',['assets/safe.js']),
 gen('partial',['assets/broken.js','assets/missing.css']),
 gen('unsafe',['assets/../secret.txt']),
 gen('expired',['assets/expired.js'],now-8*24*3600*1000)]);
 const r=retainPagesAssets(current,previous,{now});assert.equal(r.addedFiles,1);assert.equal(r.generations,2);
 for(const k of ['assets/expired.js','assets/broken.js','secret.txt'])assert.ok(!fs.existsSync(path.join(current,k)),k);
});
test('retention budget and generation limits apply to entire generations',()=>{
 const current=dir(),previous=dir();build(current,'NEW','new.js');build(previous,'OLD','small.js');file(previous,'assets/large.js','x'.repeat(100));file(previous,'assets/other.js','tiny');
 manifest(previous,[gen('large',['assets/large.js','assets/other.js']),gen('small',['assets/small.js']),gen('next',['assets/other.js'],now-1)]);
 const r=retainPagesAssets(current,previous,{now,maxGenerations:2,maxHistoricalBytes:20});assert.equal(r.generations,2);assert.equal(r.addedFiles,1);
 assert.ok(fs.existsSync(path.join(current,'assets/small.js')));assert.ok(!fs.existsSync(path.join(current,'assets/other.js')));
});
test('subsequent release carries forward multiple previous generations',()=>{
 const a=dir(),b=dir(),c=dir();build(a,'A','a.js');build(b,'B','b.js');build(c,'C','c.js');
 retainPagesAssets(b,a,{now});const r=retainPagesAssets(c,b,{now:now+1000});assert.equal(r.generations,3);assert.equal(r.addedFiles,2);
 for(const k of ['a.js','b.js','c.js'])assert.ok(fs.existsSync(path.join(c,'assets',k)));
});

