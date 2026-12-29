'use strict';
// Syndication is only an index of IDs. Never publish text, HTML, URLs or
// counters from a feed. An anonymous request to the publisher is authoritative.
const mid=398586729;
const rss='https://rsshub.rssforever.com/bilibili/user/video/'+mid;
const origin='https://api.bilibili.com/x/web-interface/view?bvid=';
const names={views:'view',coins:'coin',likes:'like',comments:'reply',favorites:'favorite',shares:'share'};
const idOK=id=>typeof id==='string'&&/^BV[0-9a-zA-Z]{10}$/.test(id);
const okInt=v=>Number.isSafeInteger(v)&&v>=0&&v<=1e11;
const day=pub=>new Date((pub+28800)*1000).toISOString().slice(0,10);
const clean=(text,len)=>String(text||'').replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/gu,' ').replace(/\s+/gu,' ').trim().slice(0,len);
const cover=value=>{
 const url=String(value||'').replace(/^http:/,'https:');
 return /^https:\/\/i\d{1,2}\.hdslb\.com\/bfs\/(?:archive|new_dyn)\/[a-zA-Z0-9_./-]{6,195}\.(?:png|jpe?g|webp|avif)$/i.test(url)&&!url.includes('..')?url:'';
};
const sleep=ms=>new Promise(done=>setTimeout(done,ms));
async function take(response,limit){
 if(Number(response.headers.get('content-length'))>limit)throw Error('excess length');
 let size=0,body='';
 const decoder=new TextDecoder();
 for await(const chunk of response.body){
  size+=chunk.length;
  if(size>limit)throw Error('excess response');
  body+=decoder.decode(chunk,{stream:true});
 }
 return body+decoder.decode();
}
function parseFeed(s){
 const head=s.slice(0,s.search(/<item(?:\s|>)/i));
 if(!/<rss[\s>]/i.test(head)||!/<\/rss>\s*$/i.test(s)||!/<link>\s*https:\/\/space\.bilibili\.com\/398586729\/?\s*<\/link>/i.test(head))throw Error('not this account');
 const ids=new Set();
 for(const match of s.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)){
  const body=match[1].replace(/<!\[CDATA\[[\s\S]*?\]\]>/g,'');
  const href=body.match(/<link>\s*https:\/\/www\.bilibili\.com\/video\/(BV[0-9a-zA-Z]{10})\/?\s*<\/link>/);
  if(href)ids.add(href[1]);
 }
 if(!ids.size||ids.size>60)throw Error('incomplete feed');
 return [...ids];
}
async function discover(){
 for(let attempt=0;attempt<2;attempt++){
  try{
   const r=await fetch(rss,{redirect:'error',headers:{Accept:'application/rss+xml, application/xml'},signal:AbortSignal.timeout(attempt?17500:8500)});
   if(!r.ok){if(r.status>=500&&attempt===0){await sleep(500);continue}throw Error('index '+r.status)}
   return parseFeed(await take(r,900000));
  }catch(e){
   if(attempt||!['TypeError','TimeoutError','AbortError'].includes(e.name))throw e;
   await sleep(900);
  }
 }
 throw Error('feed unavailable');
}
function normalize(id,j,checked){
 if(!idOK(id))throw Error('invalid id');
 if(j?.code===-404||j?.code===62002)return null;
 if(j?.code!==0)throw Error('video code '+Number(j?.code));
 const v=j.data;
 if(!v||v.bvid!==id)throw Error('video mismatch');
 if(!Number.isSafeInteger(v.owner?.mid)||!Number.isInteger(v.state))throw Error('incomplete identity');
 if(v.owner.mid!==mid||v.state!==0||v.rights?.pay||v.rights?.ugc_pay||v.is_upower_exclusive||v.rights?.is_preview)return null;
 const pub=v.pubdate,seconds=v.duration,title=clean(v.title,300),section=clean(v.tname||v.tname_v2,28)||'视频投稿';
 if(!okInt(pub)||pub<1230768000||pub>checked/1000+60||!okInt(seconds)||!seconds||seconds>2678400||!title)throw Error('invalid public metadata');
 const row={id,title,section,pub,date:day(pub),seconds,cover:cover(v.pic),checked};
 for(const [k,n] of Object.entries(names)){
  const value=v.stat?.[n];
  if(!okInt(value))throw Error('incomplete video counters');
  row[k]=value;
 }
 return row;
}
async function details(id){
 if(!idOK(id))throw Error('unknown video');
 const r=await fetch(origin+id,{headers:{Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(5700)});
 if(!r.ok)throw Error('video '+r.status);
 const checked=Date.parse(r.headers.get('date')||'');
 if(!Number.isSafeInteger(checked)||Math.abs(checked-Date.now())>10*60*1000)throw Error('source time');
 return normalize(id,JSON.parse(await take(r,1500000)),checked);
}
function valid(data){
 if(data?.mid!==mid||data.version!==2||!Number.isSafeInteger(data.at)||!Number.isSafeInteger(data.listedAt)||
  !Array.isArray(data.removed)||!data.removed.every(idOK)||!Array.isArray(data.rows)||!data.rows.length||data.rows.length>1800)return false;
 const ids=new Set();
 for(const p of data.rows){
  if(!idOK(p?.id)||ids.has(p.id)||data.removed.includes(p.id)||!okInt(p.pub)||p.pub>1e10||p.date!==day(p.pub)||!okInt(p.seconds)||!p.seconds||
   !Number.isSafeInteger(p.checked)||p.cover!==cover(p.cover)||typeof p.title!=='string'||!p.title||typeof p.section!=='string'||!Object.keys(names).every(k=>okInt(p[k])))return false;
  ids.add(p.id)
 }
 return true;
}
module.exports={valid,discover,details,parseFeed,normalize,mid,sleep};
