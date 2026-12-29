'use strict';
const seed=require('../folio/bili.json');
const catalog=require('../lib/list.js');
const period=15*60000,recovery=2*60000;
const key='portfolio-398586729-uploads-v65'+(process.env.VERCEL_ENV==='preview'?'-test-'+seed.at+'-'+seed.rows.length:'');
const now=()=>Date.now();
let local=null,task=null;
function merge(base,latest){
 if(!latest||!catalog.valid(latest))return base;
 const newer=latest.at>base.at||latest.at===base.at&&latest.listedAt>=base.listedAt;
 const first=newer?base:latest,second=newer?latest:base;
 const removed=new Set(second.removed);
 const rows=new Map(first.rows.map(r=>[r.id,r]));
 for(const r of second.rows){
  if(!rows.has(r.id)||rows.get(r.id).checked<=r.checked)rows.set(r.id,r);
 }
 for(const id of removed)rows.delete(id);
 const all={...second,rows:[...rows.values()],removed:[...removed],listedAt:Math.max(first.listedAt,second.listedAt)};
 return catalog.valid(all)?all:base;
}
async function read(cache){
 const stored=cache?await cache.get(key).catch(()=>null):null;
 return merge(merge(seed,stored),local);
}
async function persist(cache,data){
 if(!catalog.valid(data))throw Error('invalid batch');
 local=data;
 if(cache)await cache.set(key,data,{name:'Public Bilibili archive'}).catch(()=>console.warn('[archive] shared cache unavailable'));
 return data;
}
async function checkIndex(data,provider=catalog){
 const ids=await provider.discover();
 const existing=new Map(data.rows.map(r=>[r.id,r]));
 const missing=ids.filter(id=>!existing.has(id));
 const removed=new Set(data.removed),began=now();
 let complete=true;
 for(const id of missing.slice(0,16)){
  if(now()-began>16000){complete=false;break}
  try{
   const verified=await provider.details(id);
   if(verified){existing.set(id,verified);removed.delete(id)}
  }catch(e){console.warn('[archive] New post unavailable:',String(e.message).slice(0,80));complete=false;break}
  if(id!==missing.at(-1))await provider.sleep(690);
 }
 return {...data,listedAt:complete&&missing.length<=16?now():data.listedAt,rows:[...existing.values()],removed:[...removed]};
}
async function metrics(data,provider=catalog){
 const changed=new Map(),removed=new Set(data.removed);
 const start=now();
 // Older readings are refreshed first. Give new, already verified rows a full
 // interval before asking for them again. A partial reading cannot replace a row.
 const overdue=data.rows.filter(r=>start-r.checked>=period-45000).sort((a,b)=>a.checked-b.checked||b.pub-a.pub);
 let latest=data.at;
 for(const row of overdue){
  if(now()-start>42000)break;
  if(changed.size||removed.size>data.removed.length)await provider.sleep(695);
  const fresh=await provider.details(row.id);
  if(!fresh){removed.add(row.id);continue}
  if(fresh.checked<row.checked)throw Error('older count');
  latest=Math.max(latest,fresh.checked);
  changed.set(row.id,fresh);
 }
 let rows=data.rows.filter(p=>!removed.has(p.id)).map(p=>changed.get(p.id)||p);
 if(!rows.length||data.rows.length-rows.length>Math.max(2,data.rows.length*.15))throw Error('inconsistent status');
 const complete=overdue.every(r=>changed.has(r.id)||removed.has(r.id));
 if(!complete)latest=Math.min(...rows.map(r=>r.checked));
 else latest=Math.max(...rows.map(r=>r.checked),latest);
 return {...data,at:Math.max(data.at,latest),rows,removed:[...removed]};
}
async function refresh(brief){
 let cache=null;
 try{cache=(await import('@vercel/functions')).getCache()}catch{}
 let data=await read(cache);
 if((data.listedAt<=seed.listedAt||now()-data.listedAt>=period)&&now()>=(data.indexRetry||0)){
  try{
   const found=await checkIndex(data);
   data=await persist(cache,{...found,indexRetry:found.listedAt===data.listedAt?now()+recovery:0});
  }catch(e){
   console.warn('[archive] Using previous list:',String(e.message).slice(0,110));
   data=await persist(cache,{...data,indexRetry:now()+recovery});
  }
 }
 if(!brief&&now()-data.at>=period&&now()>=(data.statsRetry||0)){
  try{
   const updated=await metrics(data);
   data=await persist(cache,{...updated,statsRetry:updated.at===data.at?now()+recovery:0});
  }catch(e){
   console.warn('[archive] Using previous statistics:',String(e.message).slice(0,110));
   data=await persist(cache,{...data,statsRetry:now()+recovery});
  }
 }
 return data;
}
async function get(brief){
 if(task){
   const out=await task;
   if(brief||now()-out.at<period||out.statsRetry>now())return out;
 }
 if(!task)task=refresh(brief).finally(()=>{task=null});
 return task;
}
async function handler(req,res){
 res.setHeader('Access-Control-Allow-Origin','*');
 res.setHeader('Access-Control-Allow-Methods','GET, HEAD, OPTIONS');
 res.setHeader('Access-Control-Expose-Headers','X-Portfolio-Stats, X-Portfolio-Catalog');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method==='OPTIONS'){res.statusCode=204;return res.end()}
 if(!['HEAD','GET'].includes(req.method)){res.statusCode=405;return res.end()}
 const query=req.url.includes('?')?req.url.slice(req.url.indexOf('?')+1):'';
 if(!['','catalog=1','stats=1'].includes(query)){res.statusCode=400;return res.end()}
 const brief=query==='catalog=1';
 const d=await get(brief).catch(()=>local||seed);
 const {version,mid,at,listedAt,rows,removed}=d;
 const catalogOK=now()-listedAt<period,countsOK=now()-at<period;
 const ref=brief?listedAt:Math.min(at,listedAt);
 const ttl=Math.max(25,Math.min(900,Math.ceil((ref+period-now())/1000)));
 res.setHeader('Content-Type','application/json; charset=utf-8');
 res.setHeader('Cache-Control','public, max-age=20, s-maxage='+(!catalogOK||!brief&&!countsOK?90:ttl));
 res.setHeader('X-Portfolio-Stats',countsOK?'current':'saved');
 res.setHeader('X-Portfolio-Catalog',catalogOK?'current':'saved');
 // Retain the v64 JSON shape for existing open tabs. The catalogue and
 // statistics requests use v2 and always include newly discovered uploads.
 const compatible=!query&&rows.length===seed.rows.length&&rows.every((row,i)=>seed.rows[i].id===row.id);
 const result={version:compatible?1:version,mid,at,listedAt,rows,removed};
 res.statusCode=200;res.end(req.method==='HEAD'?undefined:JSON.stringify(result));
}
module.exports=handler;
module.exports.testing={merge,checkIndex,metrics};
