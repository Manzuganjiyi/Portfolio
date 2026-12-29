// One verified public data set for the player, archive, story, notes and bio.
(()=>{
'use strict';
const seed={"version":1,"at":1798570333000,"rows":[{"id":"BV1CK421h7iW","date":"2024-04-03","views":152543,"coins":1653,"likes":2422,"comments":595,"favorites":471,"shares":989},{"id":"BV16t421K7ZB","date":"2024-05-19","views":91997,"coins":2394,"likes":2641,"comments":187,"favorites":499,"shares":900},{"id":"BV1UH4y1r75b","date":"2023-10-29","views":40069,"coins":544,"likes":1088,"comments":84,"favorites":79,"shares":145},{"id":"BV1G1b26FEh6","date":"2026-08-15","views":28171,"coins":141,"likes":271,"comments":353,"favorites":118,"shares":79},{"id":"BV1Vx4y1a7SE","date":"2024-04-13","views":28483,"coins":790,"likes":1058,"comments":150,"favorites":180,"shares":186},{"id":"BV1dr421T7vF","date":"2024-07-05","views":26051,"coins":22,"likes":940,"comments":19,"favorites":189,"shares":300},{"id":"BV1euY36rEfp","date":"2026-09-11","views":455,"coins":0,"likes":3,"comments":3,"favorites":0,"shares":0},{"id":"BV1zTr6YREsm","date":"2025-01-09","views":276,"coins":6,"likes":7,"comments":1,"favorites":1,"shares":3},{"id":"BV1vd19YPEGo","date":"2024-10-05","views":715,"coins":8,"likes":24,"comments":3,"favorites":3,"shares":4},{"id":"BV1EMH5enEBk","date":"2024-08-30","views":8608,"coins":12,"likes":92,"comments":23,"favorites":19,"shares":42},{"id":"BV1BRYneaEji","date":"2024-08-11","views":15386,"coins":231,"likes":453,"comments":74,"favorites":51,"shares":233},{"id":"BV1pJ4m1T7r3","date":"2024-06-15","views":12168,"coins":192,"likes":303,"comments":55,"favorites":45,"shares":87},{"id":"BV1PU411f7m5","date":"2024-05-13","views":24763,"coins":221,"likes":423,"comments":250,"favorites":49,"shares":72},{"id":"BV1aZ421J712","date":"2024-05-01","views":6531,"coins":228,"likes":299,"comments":46,"favorites":51,"shares":50},{"id":"BV1NC41137id","date":"2024-04-17","views":9763,"coins":80,"likes":149,"comments":49,"favorites":26,"shares":11},{"id":"BV1Tx421D78R","date":"2024-04-05","views":2610,"coins":105,"likes":128,"comments":16,"favorites":17,"shares":8},{"id":"BV1N84y1X7bV","date":"2023-11-07","views":7933,"coins":55,"likes":104,"comments":11,"favorites":17,"shares":24},{"id":"BV1cGkizFEWf","date":"2026-12-02","views":219,"coins":0,"likes":3,"comments":2,"favorites":1,"shares":1},{"id":"BV1uy1BzdE2q","date":"2026-12-02","views":111,"coins":0,"likes":1,"comments":0,"favorites":0,"shares":0},{"id":"BV1s32HzMEy2","date":"2026-12-28","views":29717,"coins":669,"likes":1037,"comments":225,"favorites":379,"shares":1157},{"id":"BV1LtS7zQExQ","date":"2026-12-26","views":6328,"coins":49,"likes":85,"comments":116,"favorites":25,"shares":33},{"id":"BV1EKSnzYEzC","date":"2026-12-26","views":2763,"coins":16,"likes":41,"comments":24,"favorites":13,"shares":0}]};
const fields=['views','coins','likes','comments','favorites','shares'];
const rows=window.postSnapshot57=seed.rows.map(r=>({...r}));
window.sixPosts=rows.slice(0,6);
const summary=window.selection62={};
const order=seed.rows.map(r=>r.id);
const remote='https://ren-haotian-portfolio.vercel.app/api/bili';
const endpoint=location.hostname==='ren-haotian-portfolio.vercel.app'?'/api/bili':remote;
const stored='rht.bili.64.'+order.length;
const online=location.protocol==='https:'||location.protocol==='http:';
const interval=15*60*1000;
function stamp(t){
 const text=new Date(t+8*3600000).toISOString();
 return [text.slice(0,10).replaceAll('-','.'),text.slice(11,16)];
}
function valid(data){
 return data?.version===1&&Array.isArray(data.rows)&&data.rows.length===rows.length&&
   Number.isSafeInteger(data.at)&&data.at>=seed.at&&data.at<=Date.now()+600000&&
   data.rows.every((p,i)=>p?.id===order[i]&&p?.date===seed.rows[i].date&&
     fields.every(k=>Number.isSafeInteger(p[k])&&p[k]>=0&&p[k]<=10000000000));
}
function commit(data,initial=false){
 if(!initial&&(!valid(data)||data.at<=summary.at))return false;
 rows.forEach((row,i)=>{for(const key of fields)row[key]=data.rows[i][key]});
 const sums=Object.fromEntries(fields.map(k=>[k,rows.reduce((n,p)=>n+p[k],0)]));
 const [day,clock]=stamp(data.at);
 Object.assign(summary,{count:rows.length,total:sums.views,wan:(sums.views/1e4).toFixed(2),sums,
   day,clock,at:data.at,stamp:day+' '+clock,short:day.slice(5)+' '+clock});
 if(!initial){
   const channel=window.Folio?.channel;
   const index=new Map(rows.map(p=>[p.id,p]));
   if(channel)for(const group of [channel.posts,channel.picks,channel.mv]){
     for(const post of group)Object.assign(post,index.get(post.id));
   }
   document.dispatchEvent(new Event('bili-stats'));
 }
 return true;
}
commit(seed,true);
if(online){
 try{const last=JSON.parse(localStorage.getItem(stored));if(valid(last)&&last.at>seed.at)commit(last,true)}catch{}
}
const watching=new Set(['bili','story','mv','about']);
let running=null,checked=0;
function paint(){
 document.querySelectorAll('[data-bili-time]').forEach(el=>{
   el.textContent=summary.short;
   el.dateTime=new Date(summary.at).toISOString();
   el.title='统计截至 '+summary.stamp+' 北京时间';
   el.setAttribute('aria-label',el.title);
 });
 document.querySelectorAll('[data-bili-total]').forEach(el=>el.textContent=summary.total.toLocaleString('en-US'));
 document.querySelectorAll('[data-bili-sum]').forEach(el=>el.textContent=summary.sums[el.dataset.biliSum]?.toLocaleString('en-US')||'');
 document.querySelectorAll('[data-bili-pair]').forEach(el=>el.textContent=(rows[0].views+rows[1].views).toLocaleString('en-US'));
 document.querySelectorAll('[data-bili-full]').forEach(el=>el.textContent=summary.stamp);
}
async function get(){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),48000);
 try{
   const response=await fetch(endpoint,{method:'GET',credentials:'omit',mode:'cors',referrerPolicy:'no-referrer',signal:controller.signal});
   if(!response.ok)return false;
   const data=await response.json();
   if(!commit(data))return false;
   try{localStorage.setItem(stored,JSON.stringify(data))}catch{}
   return true;
 }catch{return false}finally{clearTimeout(timer)}
}
function refresh(){
 // File copies always use their own known-good snapshot and make no requests.
 if(!online||!navigator.onLine||document.hidden||running)return;
 if((summary.at>seed.at&&Date.now()-summary.at<interval)||Date.now()-checked<120000)return;
 checked=Date.now();
 running=get().finally(()=>{running=null});
}
document.addEventListener('bili-stats',()=>{
 paint();
 for(const id of ['bili','story'])document.getElementById(id)?.updateStats?.();
 const menu=document.querySelector('#detail[open] .post-list');
 if(menu?.updateStats){
   const body=menu.closest('.detail-body'),top=body.scrollTop;
   const active=menu.contains(document.activeElement)?document.activeElement.getAttribute('href'):null;
   menu.updateStats();
   if(active)Array.from(menu.querySelectorAll('a')).find(n=>n.getAttribute('href')===active)?.focus({preventScroll:true});
   body.scrollTop=top;
 }
});
document.addEventListener('project-opened',ev=>{
 if(watching.has(ev.detail)){paint();refresh()}
});
if(online){
 window.addEventListener('pageshow',()=>{paint();if(!navigator.connection?.saveData||watching.has(window.Folio?.id))refresh()});
 window.addEventListener('focus',()=>{if(watching.has(window.Folio?.id))refresh()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&watching.has(window.Folio?.id))refresh()});
 window.addEventListener('online',()=>{checked=0;refresh()});
 window.addEventListener('storage',e=>{if(e.key===stored){try{commit(JSON.parse(e.newValue))}catch{}}});
}
})();
