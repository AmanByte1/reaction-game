// GitHub Pages may briefly serve a previous index.html after a new deploy.
// Preserve a bounded set of old immutable Vite asset generations, but clean
// obsolete documents and unrelated files normally.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';

const MANIFEST='asset-retention.json';
const DEFAULTS={maxGenerations:12,maxAgeMs:7*24*60*60*1000,maxHistoricalBytes:60*1024*1024};
const safeAsset = value => typeof value==='string'&&value.startsWith('assets/')&&value.length>7&&!value.includes('\\')&&path.posix.normalize(value)===value&&!value.split('/').includes('..');
function listedAssets(root){
 const result=[];
 const visit=(relative)=>{
   const dir=path.join(root,relative);
   if(!fs.existsSync(dir)||!fs.lstatSync(dir).isDirectory())return;
   for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
     const rel=path.posix.join(relative,entry.name);
     if(entry.isDirectory())visit(rel);
     else if(entry.isFile()&&safeAsset(rel))result.push(rel);
   }
 };
 visit('assets');return result.sort();
}
function assetInfo(root,rel){
 if(!safeAsset(rel))return null;
 const file=path.resolve(root,rel);
 try{
  const stat=fs.lstatSync(file);
  if(!stat.isFile())return null;
  const resolved=fs.realpathSync(file),rootReal=fs.realpathSync(root);
  if(!resolved.startsWith(rootReal+path.sep))return null;
  return {file:resolved,size:stat.size};
 }catch{return null}
}
function generationId(root){
 return createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex');
}
function previousGenerations(previous,now){
 if(!previous||!fs.existsSync(path.join(previous,'index.html')))return [];
 try{
  const data=JSON.parse(fs.readFileSync(path.join(previous,MANIFEST),'utf8'));
  if(data.version===1&&Array.isArray(data.generations)){
   return data.generations.filter(g=>g&&typeof g.id==='string'&&Array.isArray(g.files)&&g.files.length>0&&g.files.every(safeAsset)&&Number.isFinite(Date.parse(g.createdAt))).map(g=>({
    id:g.id,createdAt:new Date(Math.min(now,Date.parse(g.createdAt))).toISOString(),files:[...new Set(g.files)].sort()
   })).sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt));
  }
 }catch{/* First retention-aware release, or an unreadable old manifest. */}
 const files=listedAssets(previous);
 return files.length?[{id:generationId(previous),createdAt:new Date(now).toISOString(),files}]:[];
}
export function retainPagesAssets(dist,previous,options={}){
 const {maxGenerations,maxAgeMs,maxHistoricalBytes}= {...DEFAULTS,...options};
 const now=options.now??Date.now(),currentFiles=listedAssets(dist);
 if(!fs.existsSync(path.join(dist,'index.html'))||!currentFiles.length)throw new Error('A complete Vite build is required before asset retention.');
 const current={id:generationId(dist),createdAt:new Date(now).toISOString(),files:currentFiles};
 const generations=[current],included=new Set(currentFiles),seen=new Set([current.id]);
 let addedBytes=0,addedFiles=0;
 for(const generation of previousGenerations(previous,now)){
  if(generations.length>=maxGenerations)break;
  if(seen.has(generation.id)||now-Date.parse(generation.createdAt)>maxAgeMs)continue;
  const missing=[];
  let size=0,complete=true;
  for(const file of generation.files){
    if(included.has(file))continue;
    const source=assetInfo(previous,file);
    if(!source){complete=false;break;}
    size+=source.size;missing.push({rel:file,...source});
  }
  // Keep every dependency of an old HTML generation, or none of it.
  if(!complete||addedBytes+size>maxHistoricalBytes)continue;
  for(const {rel,file} of missing){
   const target=path.resolve(dist,rel);
   fs.mkdirSync(path.dirname(target),{recursive:true});
   fs.copyFileSync(file,target,fs.constants.COPYFILE_EXCL);
   included.add(rel);
  }
  addedBytes+=size;addedFiles+=missing.length;seen.add(generation.id);generations.push(generation);
 }
 fs.writeFileSync(path.join(dist,MANIFEST),JSON.stringify({version:1,generations},null,2)+'\n');
 return {generations:generations.length,addedFiles,addedBytes};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const [dist,previous]=process.argv.slice(2);
 if(!dist)throw new Error('Usage: node scripts/retain-pages-assets.mjs <dist> [previous-pages-checkout]');
 const result=retainPagesAssets(path.resolve(dist),previous?path.resolve(previous):null);
 console.log('Retained',result.addedFiles,'historical asset files across',result.generations,'release generations ('+(result.addedBytes/1024).toFixed(1)+' KiB).');
}

