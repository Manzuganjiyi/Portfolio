// Read-only, on demand. IDs, publisher and origin are fixed in this deployment.
'use strict';
const published = require('../folio/bili.json');
const publisher = 398586729;
const names = { views:'view', coins:'coin', likes:'like', comments:'reply', favorites:'favorite', shares:'share' };
const period = 15*60*1000;
const root='https://api.bilibili.com/x/web-interface/view?bvid=';
let holding=null;
let good=null, next=0;
const delay=ms=>new Promise(ok=>setTimeout(ok,ms));
async function update(){
 const start=Date.now();
 const fresh=[];
 let stamp=0;
 // Check the most active release before requesting the rest. One request at a time.
 const order=published.rows.slice().sort((a,b)=>b.date.localeCompare(a.date));
 for(const p of order){
  if(Date.now()-start>40500) throw Error('timed out');
  if(fresh.length) await delay(700);
  const res=await fetch(root+p.id,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(4500),redirect:'error'});
  if(!res.ok) throw Error('upstream '+res.status);
  const body=await res.json();
  if(body.code!==0) throw Error('upstream code '+String(Number(body.code)));
  const d=body.data;
  if(!d||d.bvid!==p.id||d.owner?.mid!==publisher) throw Error('source mismatch');
  const row={id:p.id,date:p.date};
  for(const [label,key] of Object.entries(names)){
   const n=d.stat?.[key];
   if(!Number.isSafeInteger(n)||n<0) throw Error('incomplete data');
   row[label]=n;
  }
  const time=Date.parse(res.headers.get('date')||'');
  if(!Number.isFinite(time)||Math.abs(Date.now()-time)>1000*60*10) throw Error('upstream time');
  stamp=Math.max(stamp,time);
  fresh.push(row);
 }
 if(stamp<=published.at || (good&&stamp<=good.at))throw Error('older snapshot');
 const entries=new Map(fresh.map(r=>[r.id,r]));
 if(entries.size!==published.rows.length)throw Error('missing post');
 return {version:1,at:stamp,rows:published.rows.map(row=>entries.get(row.id))};
}
async function payload(){
 if(Date.now()<next)return good||published;
 if(!holding)holding=update().then(data=>{
    good=data;next=Date.now()+period;return data;
  }).catch(error=>{
    console.warn('[portfolio] Showing last verified set:',String(error.message).slice(0,60));
    next=Date.now()+5*60*1000;return good||published;
  }).finally(()=>holding=null);
 return holding;
}
module.exports=async(req,res)=>{
 res.setHeader('Access-Control-Allow-Origin','*');
 res.setHeader('Access-Control-Allow-Methods','GET, HEAD, OPTIONS');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method==='OPTIONS'){res.statusCode=204;return res.end()}
 if(!['GET','HEAD'].includes(req.method)){res.statusCode=405;return res.end()}
 if(req.url.includes('?')){res.statusCode=400;return res.end()}
 const data=await payload();
 const ttl=data===published?300:900;
 res.setHeader('Content-Type','application/json; charset=utf-8');
 res.setHeader('Cache-Control','public, max-age=60, s-maxage='+ttl+', stale-while-revalidate=300');
 res.setHeader('X-Portfolio-Stats',data===published?'published':'refreshed');
 res.setHeader('Access-Control-Expose-Headers','X-Portfolio-Stats');
 res.statusCode=200;
 res.end(req.method==='HEAD'?undefined:JSON.stringify(data));
};
