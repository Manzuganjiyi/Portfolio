/* cutting */
/* One native player per film. The paper storyboard, the multi-camera view
   and the illustrated strip each use the same clock as the actual footage. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,pad,section,esc,icon,note,animate}=F;
const {aim,pct,clamp,mark,update,ease,mix}=F.desk;
const films=F.filmFiles;
const stamp=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
const cutAt=(id,t)=>Math.max(0,films[id].cuts.findLastIndex(c=>c[0]<=t+.006));
const map={video:[[0,0],[.07,2],[.2,9],[.325,15],[.52,23],[.715,33],[.868,42],[1,49]],mv:[[0,0],[.135,32],[.26,68],[.405,92],[.545,120],[.74,172],[.82,192],[1,216]],film:[[0,0],[.14,30],[.29,81],[.43,105],[.58,162],[.72,188],[.83,249],[1,288]]};
const scale=(id,n,inv=0)=>{
 const pairs=map[id],i=pairs.findIndex(p=>n<=p[inv]);
 if(i<0)return pairs.at(-1)[1-inv];if(i===0)return 0;
 const a=pairs[i-1],b=pairs[i];return mix(a[1-inv],b[1-inv],(n-a[inv])/(b[inv]-a[inv]))
};
const at=(id,n)=>scale(id,n,1);
for(const k of Object.keys(map))F.startView[k]=p=>at(k,Number(p.get('t'))||0);
const record=(id,t)=>{
 if(F.id!==id)return;
 const p={t:Math.round(t*10)/10};if(id==='mv')p.film='best';
 F.query(p)
};
function filmClock(el){
 const id=el.id,f=films[id],box=$('.screen-box',el),movie=$('.moving-picture',el),v=$('video',el),hit=$('.screen-hit',el);
 F.preflight?.(f.file);
 const still=dom('div','read-frame');
 still.hidden=true;still.setAttribute('aria-hidden','true');movie.insertBefore(still,hit);
 const rang=$('.jog input',el);
 let atTime=0,seen=-1,transient=null,lastSlider=-1,liveCut=0,hovering=false;
 const d={el,id,f,v,box,movie,hit,cuts:f.cuts};
 const paint=(t,c=cutAt(id,t),mode='live')=>{
    liveCut=c;atTime=t;
    if(seen!==c){seen=c;el.dataset.cut=c}
    mark(el,'--cursor',pct(t/f.length));d.render?.(t,c,mode)
 };
 const reveal=()=>{
   still.hidden=true;hovering=false;transient=null;
   if(el.isConnected&&F.id===id)paint(v.currentTime)
 };
 const look=(t,mode)=>{
    if(!v.paused||F.id!==id||!Number.isFinite(t))return;
    const frame=clamp(Math.round(t/f.gap)*f.gap,0,Math.floor((f.length-.015)/f.gap)*f.gap);
    if(frame!==transient){transient=frame;F.drawStill(still,id,frame)}
    still.hidden=false;hovering=mode==='look';
    paint(t,cutAt(id,t),mode)
 };
 const seek=(t,write=true,align=true)=>{
   if(!Number.isFinite(t))return;
   const exact=clamp(t,0,f.length-.06);
   transient=null;hovering=false;still.hidden=true;
   if(Math.abs(v.currentTime-exact)>.026||!v.readyState)el.seekFilm(exact);
   paint(exact);if(write)record(id,exact);if(align)F.coast.setLocal(id,at(id,exact))
 };
 d.seek=seek;d.look=t=>look(t,'look');d.off=()=>{if(hovering)reveal()};d.reveal=reveal;
 d.state=()=>({current:atTime,cut:liveCut,temporary:transient!==null});
 d.playAt=t=>{seek(t);el.playCut()};
 const refresh=()=>{if(transient===null)paint(v.currentTime)};
 el.onPlayHead=(t,c)=>{if(transient===null)paint(t,c)};
 v.addEventListener('play',()=>{reveal();el.classList.add('in-play')});
 v.addEventListener('pause',()=>{el.classList.remove('in-play');if(F.id===id&&document.visibilityState==='visible')refresh()});
 v.addEventListener('ended',()=>{el.classList.remove('in-play');refresh()});
 rang.addEventListener('input',()=>{reveal();paint(+rang.value)});
 rang.addEventListener('change',()=>F.coast.setLocal(id,at(id,+rang.value)));
 hit.addEventListener('click',()=>{if(hovering&&transient!=null)seek(atTime)});
 const previous=F.routes[id];
 F.routes[id]=()=>{
    lastSlider=-1;transient=null;hovering=false;still.hidden=true;
    previous();paint(F.params.has('t')?clamp(+F.params.get('t')||0,0,f.length):v.currentTime)
 };
 el.flowAt=(u,o)=>{
    if(!o.hand||o.k!==0||!v.paused||el.dataset.film==='self'||document.fullscreenElement)return;
    const t=scale(id,u);
    if(o.settled){
      if(transient!==null||Math.abs(u-lastSlider)>.0001)seek(t,true,false);
      lastSlider=u
    }else if(Math.abs(u-lastSlider)>.00005){lastSlider=u;look(t,'scroll')}
 };
 const unmount=F.leave[id];
 F.leave[id]=()=>{still.hidden=true;transient=null;hovering=false;unmount?.()};
 el.onShelve=()=>{still.hidden=true;transient=null;hovering=false;d.after?.()};
 d.refresh=refresh;
 return d
}
function compose(el,title,credit,kind){
 const clock=filmClock(el),{box,f}=clock;
 const old=$('.caption',el),nav=$('.mv-pick',el),other=$('.self-screen',el),noteLink=$('[data-notes]',old);
 const workspace=dom('div','film-board '+kind,
  '<header class="film-line"><h1>'+title+'</h1><span class="maker">'+credit+'</span></header>'+
  '<div class="film-main"><div class="projection-field"></div></div>');
 const invisible=dom('div','stored-cues');invisible.hidden=true;
 const work=$('.film-main',workspace),main=$('.projection-field',work),line=$('.film-line',workspace);
 if(kind==='cinemv'){
   line.append(nav);work.append(other);
   clock.other=other;
   const oldH=$('h1',old);oldH.removeAttribute('id');el.setAttribute('aria-labelledby','film-'+el.id)
 }
 for(const child of [...el.children])invisible.append(child);
 el.append(invisible,workspace);main.append(box);
 if(kind==='cinemv'){
   const help=dom('button','desk-link notes-go','创作手记'+icon('more'));
   help.dataset.notes='';line.append(help)
 }else{
   noteLink.className='desk-link notes-go';line.append(noteLink)
 }
 $('h1',line).id='film-'+el.id;el.setAttribute('aria-labelledby','film-'+el.id);
 clock.workspace=workspace;clock.work=work;clock.main=main;clock.line=line;
 return clock
}
// Each face on the opening slate is sampled from its own speaking time.
// Crossing a take advances only that source. Choosing it plays at that time.
F.bindings.video=el=>{
 const d=compose(el,'<em>PICK ME</em> 最终路演','TTC','showcase');
 const {box,f,v,workspace,main,work}=d;
 const groups=f.cuts.slice(1,5),start=[5,15,23,33];
 const cast=dom('div','ensemble',groups.map(([t,n],i)=>
    '<button class="take" data-take="'+i+'" data-chase aria-label="从 '+stamp(t)+' 播放 '+n+'"><i></i><span><time>'+stamp(t)+'</time><b>'+n+'</b></span></button>').join(''));
 const clips=$$('.take',cast);
 const edges=dom('div','wings','<button data-prev aria-label="前一处剪辑"><i></i><span></span></button><button data-next aria-label="下一处剪辑"><i></i><span></span></button>');
 const control=dom('button','start-program',icon('play')+'<span>从头播放</span><time>00:52</time>');
 const foot=dom('div','cut-spread','<nav aria-label="定位路演段落">'+f.cuts.map(([t,name],i)=>'<button data-chapter="'+i+'"><time>'+stamp(t)+'</time><b>'+name+'</b></button>').join('')+'</nav>'+
   '<div class="cut-slip"><strong></strong><p></p><button class="desk-link" data-rewind>四组同看'+icon('list')+'</button></div>');
 main.prepend(edges);main.append(cast,control);work.append(foot);
 const views=$$('button',edges),keys=$$('.cut-spread [data-chapter]',workspace);
 let opening=false,subject=-1,lastTime=-1,peek=-1;
 const cuts=[0,...start,42],extra=$('.cut-slip',foot);
 function setGroup(i,t){
    mark(el,'--hovering',i);
    clips.forEach((b,k)=>{
      b.classList.toggle('solo',i===k);
      const ms=i===k?t:start[k];
      const old=+b.dataset.frame;
      if(ms!==old){F.drawStill($('i',b),'video',ms);b.dataset.frame=ms}
    })
 }
 const intro=(n=-1)=>{
   const c=n+1;
   update($('strong',extra),n<0?'四支团队':f.cuts[c][1]);
   update($('p',extra),n<0?'我从四支团队的路演里各选一段发言，对照录音剪辑，再配上重点字幕。':f.cuts[c][2]);
   keys.forEach((b,i)=>b.setAttribute('aria-pressed',i===c));
 };
 const appear=flag=>{
   if(flag===opening&&el.dataset.slate)return;
   opening=flag;el.dataset.slate=flag?'open':'running';
   cast.inert=control.inert=flag===false;
   box.inert=views[0].inert=views[1].inert=flag;
   if(flag){setGroup(-1);intro()}
 };
 const slide=()=>{
   if(peek<0)return;
   peek=-1;setGroup(-1);if(opening)intro()
 };
 clips.forEach((b,i)=>{
   const left=Math.ceil(f.cuts[i+1][0]),right=Math.ceil(f.cuts[i+2][0])-1;
   aim(b,x=>{
     if(!opening)return;
     const t=Math.round(mix(left,right,x));
     if(peek===i&&lastTime===t)return;
     peek=i;lastTime=t;setGroup(i,t);intro(i)
   });
   b.onfocus=()=>{if(b.matches(':focus-visible')){setGroup(i,start[i]);intro(i);peek=i}};
   b.onblur=slide;
   b.onclick=()=>d.playAt(f.cuts[i+1][0]+.06)
 });
 cast.onpointerleave=slide;
 control.onclick=()=>d.playAt(0);
 $('.cut-slip [data-rewind]',foot).onclick=()=>{v.pause();d.seek(0);appear(true)};
 keys.forEach((b,i)=>{
    const t=f.cuts[i][0];b.onclick=()=>{d.seek(t+.04);if(i===0)d.playAt(0)};
    b.onpointerenter=e=>{if(e.pointerType!=='mouse'||!v.paused)return;
      if(!opening)d.look(cuts[i]);else if(i>0&&i<5){peek=i-1;setGroup(peek,start[peek]);intro(peek)}
    };
    b.onpointerleave=()=>{d.off();slide()}
 });
 views.forEach(b=>b.onclick=()=>d.seek(+b.dataset.t));
 d.render=(t,c,mode)=>{
    const show=t<.02&&v.paused&&mode!=='look';
    appear(show);
    if(show){subject=-1;return}
    if(subject===c)return;subject=c;
    const [s,n,txt]=f.cuts[c];
    update($('strong',extra),n);update($('p',extra),txt);
    keys.forEach((b,i)=>b.setAttribute('aria-pressed',i===c));
    for(const [i,k] of [[0,(c+5)%6],[1,(c+1)%6]]){
       const target=views[i];target.dataset.t=f.cuts[k][0];F.drawStill($('i',target),'video',cuts[k]);
       const label=(i===0?'←　':'')+f.cuts[k][1]+(i===1?'　→':'');update($('span',target),label);
       target.setAttribute('aria-label','定位至'+f.cuts[k][1])
    }
 };
 d.after=slide;setGroup(-1);d.refresh()
};
F.cutting={filmClock,compose,stamp,at,map,cutAt};
})();
/* Roadshow */
/* Match cuts. These are timecodes in the submitted film. A pair opens
   into that very moment and returns to the same comparison. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,icon,animate,pad}=F;
const {clamp,aim,ease,pct,update,mark}=F.desk;
const {compose,stamp,at}=F.cutting;
const pairs=[
 [44,120,'取景框','两个人一起入镜。雨下起来，镜头再切回同一块屏幕，只剩穿黄衣服的女孩。'],
 [20,192,'粉笔画','她们在地上画了一座城。后来只剩一个人握着粉笔，这一次，她把两个人都画了进去。'],
 [32,196,'双人舞','第一次牵手时，脚下还能看见粉笔画的街道。到片尾，我把舞步接回了操场。'],
 [4,200,'校门','开头只有一个人朝校门走去。结尾两个人又站在门前，中间隔着一段画过的路。']
];
const number=p=>clamp((Math.floor(+p.get('pair'))||1)-1,0,3);
F.startView.mv=p=>p.get('film')==='butterfly'?1:p.get('film')==='self'?.8:p.has('t')?at('mv',+p.get('t')||0):number(p)/5;
F.bindings.mv=el=>{
 const d=compose(el,'音乐影像','非官方 MV','cinemv');
 const {v,f,main,work,line,other,box}=d;
 const head=$('.mv-pick',line);
 head.className='album-choice';$('.tabs',head).className='album-titles';$('.mv-original',head).className='track-link';
 const original=$('.track-link',line);original.className='mv-original track-link'; // switchFilm refreshes this link
 const link=$('.self-poster',other);
 // Keep the original outbound film and description, with a two-shot study of
 // the last frame. Self Control has an external video, no local audio source.
 const self=dom('div','window-sequence','<div class="runner"><span>Frank Ocean</span><time>04:12</time></div>'+
   '<div class="windows-crop"><i></i><i></i><i></i></div>'+
   '<p>两个人总在错开时间。我在结尾留下了窗户和房间，声音还在继续，画面里的人已经走了。</p>'+
   '<a class="desk-link" target="_blank" rel="noopener noreferrer" href="'+link.href+'">在 B 站观看'+icon('out')+'</a>');
 $('.self-context',other).replaceWith(self);
 $$('.windows-crop i',self).forEach((node,i)=>{
   const img=$('img',link).cloneNode();img.alt='';img.onerror=()=>{img.hidden=true};node.append(img)
 });
 const paired=dom('div','pair-prints',[0,1].map(i=>'<button data-shot="'+i+'" data-chase><span class="cut-crop"><i></i><b>'+icon('play')+'</b></span><time></time></button>').join(''));
 const headband=dom('div','director-marks','<div class="compare-call"><strong>Blood Orange</strong><button data-full-mv class="desk-link">'+icon('play')+'播放全片　03:46</button></div>'+
   '<div class="pair-info"><div class="pair-select" aria-label="查看前后镜头">'+pairs.map(([, ,n],i)=>'<button data-pair="'+i+'">'+n+'</button>').join('')+'</div>'+
   '<p></p></div>');
 const strip=dom('div','negative','<div class="strips" aria-hidden="true"></div>'+
   '<input type="range" data-interactive min="0" max="'+f.length+'" step=".1" value="0" aria-label="在影片画格上拖动定位">'+
   '<span class="glass-time"></span><i class="tick-now"></i>');
 const names=dom('nav','moment-index',f.cuts.map(([t,n],i)=>'<button data-cue="'+i+'"><time>'+stamp(t)+'</time>'+n+'</button>').join(''));
 const moments=$$('[data-cue]',names),slider=$('input',strip);
 const proof=$('.strips',strip),readout=$('span',strip);
 const slots=36;
 for(let i=0;i<slots;i++){
   const pick=dom('i','','<b></b>');F.drawStill(pick.firstElementChild,'mv',Math.round(i/slots*56)*4);proof.append(pick)
 }
 const tail=dom('div','strip-bed');
 tail.append(strip,names);work.append(paired,headband,tail);
 const picks=$$('[data-pair]',headband),shots=$$('[data-shot]',paired),listen=$('[data-full-mv]',headband);
 const state=$('.pair-info p',headband);
 let current=-1,mode='pair',focused='best',last=-1,comparison=false,peekT;
 const savePair=()=>{if(F.id==='mv')F.query({film:'best',pair:current+1})};
 const show=(on)=>{
   if(el.dataset.compare===String(on))return;
   el.dataset.compare=on;
   mode=on?'pair':'play';
   main.inert=on;paired.inert=!on;box.inert=on;
   listen.innerHTML=on?icon('play')+'播放全片　03:46':'对照镜头'+icon('list');
   if(!on)update(state,f.cuts[+el.dataset.cut||0][2]);
   else update(state,pairs[Math.max(0,current)][3]);
 };
 const select=(k,write=false)=>{
   if(!v.paused)v.pause();
   const p=pairs[k],changed=current!==k&&current>=0;
   current=k;
   show(true);
   for(const [j,b] of shots.entries()){
     const crop=$('i',b);
     delete b.dataset.view;F.drawStill(crop,'mv',p[j]);b.dataset.time=p[j];
     update($('time',b),stamp(p[j]));b.setAttribute('aria-label','从 '+stamp(p[j])+' 播放'+p[2]);
     if(changed){crop.getAnimations().forEach(a=>a.cancel());animate(crop,[{translate:(j?'-1.3%':'1.3%')+' 0',opacity:.91,scale:1.048},{translate:'0 0',opacity:1,scale:1}],{duration:425,delay:j*34,fill:'backwards'})}
   }
   picks.forEach((b,i)=>b.setAttribute('aria-pressed',i===k));
   update(state,p[3]);mark(strip,'--a',pct(p[0]/f.length));mark(strip,'--b',pct(p[1]/f.length));
   if(write){savePair();F.coast.setLocal('mv',k/5)}
 };
 const toFilm=(t,play=false)=>{
   show(false);if(play)d.playAt(t);else d.seek(t);
   picks.forEach(b=>b.setAttribute('aria-pressed','false'))
 };
 shots.forEach((b,i)=>{
   b.onclick=()=>toFilm(+(b.dataset.view||b.dataset.time),true);
   // The nearby frames in each shot are real; leaving the image restores
   // the exact pair. Nothing starts playing on hover.
   const crop=$('i',b);let frame=-1;
   aim(b,(x,y,e)=>{
      if(e.buttons||mode!=='pair')return;
      const t=+b.dataset.time;
      const at=clamp(t+Math.round((x-.5)*1.74)*4,0,224);
      if(at!==frame){frame=at;b.dataset.view=at;F.drawStill(crop,'mv',at);update($('time',b),stamp(at))}
   });
   b.onpointerleave=()=>{frame=-1;delete b.dataset.view;F.drawStill(crop,'mv',+b.dataset.time);update($('time',b),stamp(+b.dataset.time))}
 });
 listen.onclick=()=>mode==='pair'?toFilm(0,true):select(current,true);
 picks.forEach((b,i)=>b.onclick=()=>select(i,true));
 moments.forEach((b,i)=>b.onclick=()=>toFilm(f.cuts[i][0]));
 slider.oninput=()=>{show(false);d.seek(+slider.value,false,false)};
 slider.onchange=()=>toFilm(+slider.value);
 slider.onpointermove=e=>{
   if(e.pointerType!=='mouse'||e.buttons||F.stage.classList.contains('moving'))return;
   const r=slider.getBoundingClientRect(),p=clamp((e.clientX-r.left)/r.width),t=p*f.length;
   mark(strip,'--point',pct(p));update(readout,stamp(t));strip.classList.add('hovering');
   [...proof.children].forEach((b,i)=>{
     const weight=1-ease(Math.abs(i+.5-p*slots),0,4.25);
     mark(b,'--lift',weight.toFixed(3));
   });
   if(mode==='play')d.look(t);
   else if(v.paused){
     const k=Number(p>.5),b=shots[k];
     F.drawStill($('i',b),'mv',Math.round(t/4)*4);
     update($('time',b),stamp(t));
     if(peekT!==k){const q=shots[1-k];F.drawStill($('i',q),'mv',+q.dataset.time);update($('time',q),stamp(+q.dataset.time));peekT=k}
   }
 };
 const restore=()=>{strip.classList.remove('hovering');peekT=null;d.off();if(mode==='pair')shots.forEach(b=>b.onpointerleave())};
 slider.onpointerleave=slider.onpointerdown=slider.onblur=restore;
 select(0);
 d.render=(t,c,how)=>{
    slider.value=t;slider.setAttribute('aria-valuetext',stamp(t));
    moments.forEach((b,i)=>b.setAttribute('aria-pressed',i===c&&mode==='play'));
    if(mode==='play')update(state,f.cuts[c][2])
 };
 const study=F.studyForMV(el,work);
 el.changeTitle=i=>{
   focused=['best','self','butterfly'][i];other.inert=i!==1;
   const seeing=!study.node.hidden;
   study.node.hidden=i!==2;
   if(i===2&&!seeing)animate(study.node,[{opacity:.3,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:420});
   $('.notes-go',line).innerHTML=['创作手记','分镜构思','分镜手记'][i]+icon('more')
 };
 function pickSource(i,save=false){
   el.switchFilm(i);el.changeTitle(i);
   if(i===0){select(current,save);return}
   if(save){
      F.coast.setLocal('mv',i===1?.8:1);
      if(i===1)F.query({film:'self'});else study.frame(study.angle(),true)
   }
 }
 $$('[data-mv]',line).forEach((b,i)=>b.onclick=()=>pickSource(i,true));
 const route=F.routes.mv,slide=el.flowAt;
 el.matching=()=>mode==='pair'||focused!=='best';
 F.routes.mv=()=>{
   route();el.changeTitle(el.dataset.film==='butterfly'?2:el.dataset.film==='self'?1:0);
   if(focused==='butterfly'){study.frame(Number(F.params.get('angle'))-1);return}
   if(focused==='self')return;
   if(F.params.has('t')){show(false);d.refresh()}else select(number(F.params))
 };
 el.flowAt=(u,o)=>{
   if(mode==='play'&&focused==='best'){slide(u,o);return}
   if(!o.hand||o.k!==0||F.id!=='mv')return;
   const n=Math.round(clamp(u)*5);
   if(n<4){
     if(focused!=='best'||current!==n){el.switchFilm(0);select(n);savePair()}
   }else if(n===4&&focused!=='self'){
     pickSource(1);F.query({film:'self'})
   }else if(n===5&&focused!=='butterfly'){
     pickSource(2);study.frame(study.angle(),true)
   }
 };
 d.after=restore;
 d.refresh()
};
})();
/* Matched shots */
/* The story reel is printed on the same white page as its drawings.
   A sketch in the margin points to the corresponding shot in the film. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,dom,pad,icon,animate}=F;
const {update,mark,ease,clamp}=F.desk;
const {compose,stamp,at}=F.cutting;
const points=[
 [20,20,'二十岁','选择变多了，遇到事却还会下意识地等人来拿主意。开头的小人站在一片空白里。'],
 [65,65,'照镜子','我用镜子来讲“探索自己”。片中人一手撑着镜框，一手举起放大镜。'],
 [110,105,'成人初显期','从青春期到成年之间还有一段过渡。我把它画在时间线上，和大学里常见的年龄放到一起。'],
 [160,160,'不确定感','人物站在画面一角。头顶的念头一幅幅冒出来，留白慢慢被填满。'],
 [175,175,'做决定','镜头从头顶落到手边。拿着放大镜，也看不清那条路最后会拐向哪里。'],
 [270,270,'如何适应','最后保留了吃饭、运动这些生活里的小事，给观众一个能马上试试的做法。']
];
F.bindings.film=el=>{
 const d=compose(el,'二十而已，<wbr>我正要长大','心理科普短片　/　脚本、内容设计与剪辑','sketch');
 const {v,box,main,work}=d;
 const left=dom('div','margin-cuts before'),right=dom('div','margin-cuts after');
 const notes=dom('div','script-line','<button data-from-top class="desk-link">'+icon('play')+'从头播放</button><span><time></time><strong></strong></span><p></p>');
 const segments=points.map(([t,frame,label],i)=>{
    const b=dom('button','doodle','<span><i></i></span><div><time>'+stamp(t)+'</time>'+label+'</div>');
    b.dataset.drawing=i;b.dataset.chase='';b.setAttribute('aria-label','从'+stamp(t)+'播放 '+label);
    F.drawStill($('i',b),'film',frame);
    b.onclick=()=>d.playAt(t);
    b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!F.stage.classList.contains('moving'))d.look(frame)};
    b.onfocus=()=>{if(b.matches(':focus-visible'))d.look(frame)};
    b.onblur=b.onpointerleave=d.off;
    (i<3?left:right).append(b);
    return b
 });
 main.prepend(left);main.append(right);
 work.append(notes);
 $('[data-from-top]',notes).onclick=()=>d.playAt(0);
 let index=-2;
 d.render=(t,c,mode)=>{
   const k=points.findLastIndex(([s,f])=>Math.min(f,s)<=t+.001);
   if(k===index)return;
   const first=index===-2;index=k;
   const [s,,label,txt]=points[k]||[0,0,'片头','这支片子是写给同龄人的。已经成年了，为什么做重要决定时，还会觉得自己没长大？'];
   update($('time',notes),stamp(s));update($('strong',notes),label);update($('p',notes),txt);
   segments.forEach((b,i)=>b.setAttribute('aria-pressed',i===k));
   if(!first){const p=$('p',notes);p.getAnimations().forEach(a=>a.cancel());animate(p,[{opacity:.25,translate:'0 .24em'},{opacity:1,translate:'0 0'}],{duration:275})}
 };
 d.refresh()
};
})();
/* Psychological short */
/* The rank is the order of the sleeves. A view, coin, like etc. belongs
   to one submission, never to the unrelated film that follows the account. */
(()=>{
'use strict';
const F=window.Folio,{$,$$,section,dom,esc,pad,animate,note,icon}=F;
const {posts,picks,fields,count,display,watchable,address,extra,mv}=F.channel;
const {update,clamp,pct,mark,roll}=F.desk;
const source=window.selection62;
const short={BV1G1b26FEh6:'fy 和 TI8'};
const lookup=id=>picks.find(p=>p.id===id);
const title=p=>p.short||short[p.id]||p.name||extra[p.id]?.[0]||p.title;
const sorted=k=>picks.slice().sort((p,q)=>count(q[k]??-1)-count(p[k]??-1));
const byKey=p=>Math.max(0,fields.findIndex(([n])=>n===(p.get('sort')||p.get('metric'))));
F.startView.bili=p=>Math.max(0,sorted(fields[byKey(p)][0]).findIndex(v=>v.id===(p.get('clip')||picks[0].id)))/5;
F.views.bili=()=>{
 const band=p=>'<button class="competitor" data-feature="'+p.id+'" data-chase><img referrerpolicy="no-referrer" draggable="false" alt="" src="'+esc(p.image)+'"><b>'+esc(title(p))+'</b><span class="band-v"></span></button>';
 const el=section('bili',
   '<div class="channel-studio">'+
   '<header class="broadcast"><h1><a href="'+address+'" target="_blank" rel="noopener noreferrer">拟态型满足感极意 '+icon('out')+'</a></h1>'+
   '<button class="collection" data-action="archive" aria-label="查看 '+source.count+' 支投稿，共播放 '+display(source.total)+' 次" title="'+source.stamp+' · 共播放 '+display(source.total)+' 次"><span><b data-bili-count>'+source.count+'</b> 支投稿</span><i></i><span><b data-bili-total>'+display(source.total)+'</b> 播放</span>'+icon('list')+'</button>'+
   '<span class="as-of"><span>更新于 </span><time data-bili-time>'+source.short+'</time></span>'+note('制作记录')+'</header>'+
   '<div class="on-air"><div class="season">'+picks.map(band).join('')+
   '<div class="screening"><div class="player-host"></div></div></div></div>'+
   '<div class="broadcast-info"><div class="title-credit"><div><span></span><time></time></div><h2></h2></div>'+
     '<p></p><a target="_blank" rel="noopener noreferrer" class="desk-link">B 站观看'+icon('out')+'</a></div>'+
   '<div class="account-desk">'+
     '<div class="readership" aria-label="按数据重排六支投稿">'+fields.map(([key,s],i)=>'<button data-rank="'+i+'"><strong></strong><span>'+s+'</span><i></i></button>').join('')+'</div>'+
     '<div class="account-menu"><button class="listen-again"></button></div>'+
   '</div></div>');
 const season=$('.season',el),stage=$('.screening',season),info=$('.broadcast-info',el),well=$('.player-host',stage);
 const bands=$$('[data-feature]',el),opts=$$('[data-rank]',el),stat=$('.readership',el);
 const order=()=>fields[metric][0];
 let chosen=null,metric=0,ranking=picks.slice(),last=-1;
 const compare=$('.listen-again',el);
 const pairs=[['BV1CK421h7iW','BV16t421K7ZB'],['BV1UH4y1r75b','BV1Vx4y1a7SE'],['BV1G1b26FEh6','BV1dr421T7vF']];
 const matchIndex=picks.map((p,i)=>{
  const q=pairs.find(ids=>ids.includes(p.id))?.find(id=>id!==p.id);
  const n=picks.findIndex(x=>x.id===q);
  return n<0?(i+1)%picks.length:n
 });
 const duos=['BV1LtS7zQExQ','BV1EKSnzYEzC'].map(id=>posts.find(p=>p.id===id));
 const partner=id=>duos.find(p=>p?.id===id)?duos.find(p=>p&&p.id!==id):null;
 const duet=()=>{if(partner(chosen?.id))update($('.broadcast-info p',el),'两集企鹅短片在同一天发布，合计播放 '+display(duos[0].views+duos[1].views)+' 次。')};
 const units=['次播放','枚投币','个赞','条评论','次收藏','次转发'];
 let contrast=null,peer=null;
 const compareWith=i=>{
   const row=picks.findIndex(p=>p.id===chosen?.id);
   contrast=row>=0&&peer&&peer.id!==chosen?.id?peer:picks[matchIndex[row]]||partner(chosen?.id);
   const key=fields[i][0],v=chosen?.[key],label=fields[i][1];
   for(const b of bands)b.classList.toggle('counterpart',b.dataset.feature===contrast?.id);
   stat.classList.toggle('with-peer',!!contrast);
   if(!contrast||v==null){
     compare.disabled=false;delete compare.dataset.peer;
     compare.setAttribute('aria-label','返回视频投稿列表');update(compare,'返回全部投稿');return
   }
   compare.disabled=false;
   const diff=count(v)-count(contrast[key]),delta=display(Math.abs(diff));
    const caption=diff===0?'与《'+title(contrast)+'》'+label+'相同':'比《'+title(contrast)+'》'+(diff>0?'多':'少')+' '+delta+' '+units[i];
   if(compare.textContent!==caption||compare.dataset.peer!==contrast.id){
       compare.dataset.peer=contrast.id;
      compare.innerHTML='<span>'+esc(caption)+'</span>'+icon('arrow');
      compare.setAttribute('aria-label',caption+'，查看'+title(contrast))
   }
   opts.forEach((b,n)=>{
      const name=fields[n][0],best=Math.max(1,...picks.map(p=>count(p[name])||0));
      mark(b,'--second',pct(clamp(count(contrast[name])/best)))
   })
 };
 const sync=()=>{if(F.id==='bili')F.query({clip:chosen.id,sort:order()})};
 $$('img',season).forEach(i=>i.onerror=()=>{i.hidden=true});
 const setMark=(animateOrder=false)=>{
   if(!chosen)return;
   const key=order(),friendly=fields[metric][1];
   const next=sorted(key);
   const top=count(next[0][key]),real=lookup(chosen.id);
   const swap=animateOrder?roll(season,[stage,...bands],555):null;
   ranking=next;
   season.dataset.ranking=key;
   const index=next.findIndex(p=>p.id===chosen.id);
   stage.style.order=index<0?-2:index;
   season.classList.toggle('more-posts',index<0);
   for(const [i,b] of bands.entries()){
     const p=picks[i],n=next.indexOf(p),selected=chosen.id===p.id;
     b.style.order=n;
     b.hidden=selected;
     update($('.band-v',b),p[key]>=1e4?(p[key]/1e4).toFixed(2)+'万':display(p[key]));
     b.title=friendly+' '+display(p[key]);
     b.setAttribute('aria-label','查看'+p.name+'，'+friendly+' '+display(p[key]));
     mark(b,'--value',pct(count(p[key])/top))
   }
   const now=chosen;
   for(const [i,b] of opts.entries()){
     const [k,label]=fields[i],val=now[k];
     const max=Math.max(1,...picks.map(p=>count(p[k])||0));
     update($('strong',b),display(val));b.setAttribute('aria-pressed',i===metric);
     mark(b,'--level',pct(clamp((count(val)||0)/max)));
     b.setAttribute('aria-label',label+' '+(val==null?'未显示':display(val))+'，按'+label+'排序')
   }
   stat.setAttribute('aria-label',title(now)+'的数据，选择指标比较六支作品');
   compareWith(metric);
   swap?.()
 };
 const describe=p=>{
    const isSingle=!!p.automatic&&!p.decision;
    info.classList.toggle('catalog-title',isSingle);
    const h=$('.title-credit h2',el);
    update($('.title-credit span',el),p.theme||p.kind);update($('.title-credit time',el),p.date.replaceAll('-','.'));
    update(h,p.name);h.title=p.name;h.classList.toggle('wide-title',p.name.length>8);
    update($('.broadcast-info p',el),isSingle?p.date.replaceAll('-','.')+'　·　'+p.duration:p.decision||p.title);
    duet();$('a',info).href=p.url;
 };
 const lookupClip=()=>F.id==='bili'&&F.params.get('clip');
 const pending=dom('div','catalog-wait','<span>正在同步投稿…</span><button class="line-link">查看全部投稿'+icon('arrow')+'</button>');
 pending.hidden=true;el.append(pending);
 let requested='';
 const waitForClip=id=>{
   requested=id||'';pending.hidden=!requested;
   if(requested){
    update($('span',pending),'正在同步投稿…');
    el.querySelector('.channel-studio').inert=true;
    el.classList.add('catalog-loading')
   }else{
    el.querySelector('.channel-studio').inert=false;
    el.classList.remove('catalog-loading')
   }
 };
 const unavailable=()=>{if(requested)update($('span',pending),'暂时没能读取这支投稿。')};
 $('button',pending).onclick=()=>{waitForClip('');F.query({clip:picks[0].id});set(picks[0].id);F.actions.archive()};
 el.catalogReady=unavailable;
 const set=(id,twist=false)=>{
    let p=lookup(id)||posts.find(v=>v.id===id);
    if(!p&&/^BV[0-9a-zA-Z]{10}$/.test(id)){
     waitForClip(id);
     if(location.protocol==='file:'||!navigator.onLine)unavailable();
     else queueMicrotask(()=>document.dispatchEvent(new Event('catalog-request')));
     return;
    }
    if(requested)waitForClip('');
    if(!p)p=picks[0];
    if(mv.some(t=>t.id===p.id)){
       if(F.id==='bili')queueMicrotask(()=>F.go('mv',{film:p.id===mv[1].id?'self':'best'},true));
       return
    }
    if(p.id===chosen?.id)return;
    const was=chosen;
    if(!p.name)p={...p,name:title(p),theme:p.kind,decision:extra[p.id]?.[1]||''};
    peer=null;chosen=p;el.dataset.clip=p.id;
    const position=twist&&was&&stage.offsetWidth?stage.getBoundingClientRect():null;
    if(was)stop();
    watchable(well,p,showPlayer);
    describe(p);
    setMark();
    if(position&&season.clientWidth>650&&!F.quiet()){
       const to=stage.getBoundingClientRect(),delta=position.x-to.x;
       const image=$('.watch-bili',well);
       stage.getAnimations().forEach(a=>a.cancel());
       if(Math.abs(delta)>1)animate(stage,[{translate:delta+'px 0'},{translate:'0px 0'}],{duration:465});
       // Keep the selected image on screen for the whole width change.
       animate(image,[{scale:1.026,opacity:.91},{scale:1,opacity:1}],{duration:425})
    }
    if(was){info.getAnimations().forEach(a=>a.cancel());animate(info,[{opacity:.38,translate:'0 .38em'},{opacity:1,translate:'0 0'}],{duration:340})}
 };
 const anchor=()=>clamp(ranking.findIndex(p=>p.id===chosen.id)/5);
 const jump=()=>{sync();F.coast.setLocal('bili',anchor())};
  compare.onclick=()=>{
    if(!contrast){F.actions.archive(true);return}
    const was=chosen;
    set(contrast.id,true);peer=was;compareWith(metric);jump()
  };
  opts.forEach((b,i)=>{
    b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!F.stage.classList.contains('moving'))compareWith(i)});
    b.addEventListener('pointerleave',()=>compareWith(metric))
  });
 const choose=(n,move=true)=>{
    el.dataset.comparing='true';
    const k=clamp(n,0,5);
    if(k===metric&&move)return;
    metric=k;setMark(move);
    if(move)jump()
 };
 bands.forEach((b,k)=>{
   const pair=()=>{
     if(!chosen||F.stage.classList.contains('moving')||season.classList.contains('more-posts'))return;
     peer=picks[k];compareWith(metric)
   };
   b.addEventListener('pointermove',e=>{
     if(e.pointerType==='mouse'&&!e.buttons&&peer!==picks[k])pair()
   });
   b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))pair()});
   b.onclick=()=>{
     const focused=b.matches(':focus-visible');
     set(b.dataset.feature,true);jump();
     if(focused)$('.watch-bili',well).focus({preventScroll:true})
   }
 });
 opts.forEach((b,i)=>{
    b.onclick=()=>choose(i);
    b.onkeydown=e=>{
      if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
      e.preventDefault();const k=(i+(e.key==='ArrowRight'?1:5))%6;
      choose(k);opts[k].focus({preventScroll:true})
    }
 });
 const help=$('.broadcast [data-notes]',el);
 const closer=dom('button','why line-link stop-stream','收起视频'+icon('close'));
 closer.type='button';closer.hidden=true;help.after(closer);
 const markPlaying=playing=>{
   el.classList.toggle('connected',playing);
   help.hidden=playing;closer.hidden=!playing
 };
 const showPlayer=()=>{
   markPlaying(true);
   closer.focus({preventScroll:true})
 };
 el.updateStats=()=>{
   const button=$('.collection',el);
   button.setAttribute('aria-label','查看 '+source.count+' 支投稿，共播放 '+display(source.total)+' 次');
   button.title=source.stamp+' · 共播放 '+display(source.total)+' 次';
   if(requested&&requested===lookupClip()&&posts.some(p=>p.id===requested)){
     set(requested);return
   }
   if(!chosen)return;
   const item=posts.find(p=>p.id===chosen.id);
   if(!item){
    if($('iframe',well))stop();
    if(chosen.automatic){set(picks[0].id);sync();return}
    for(const [k] of fields)chosen[k]=null;
   }else{
    for(const [k] of fields)chosen[k]=item[k];
    if(chosen.automatic&&!lookup(item.id)){
     const remake=chosen.title!==item.title||chosen.image!==item.image||chosen.seconds!==item.seconds;
     Object.assign(chosen,item,{name:title(item),theme:item.kind});
     describe(chosen);
     if(remake&&!$('iframe',well))watchable(well,chosen,showPlayer);
    }
   }
   setMark();duet()
 };
 el.comparison=()=>({post:chosen,metric});el.measureBy=i=>choose(i);
 el.loadFilm=()=>{if(!chosen)set(picks[0].id)};
 F.routes.bili=()=>{metric=byKey(F.params);el.dataset.comparing=String(metric>0);set(F.params.get('clip')||picks[0].id);setMark()};
 const stop=()=>{
   $('iframe',well)?.remove();const b=$('.watch-bili',well);if(b)b.inert=false;
   markPlaying(false)
 };
 el.closeStream=()=>{
   if(!$('iframe',well))return false;
   stop();$('.watch-bili',well)?.focus({preventScroll:true});return true
 };
 closer.onclick=el.closeStream;
 F.leave.bili=stop;
 el.onShelve=stop;
 el.flowAt=(u,o)=>{
   if(!o.hand||o.k!==0||$('iframe',well))return;
   const k=clamp(Math.round(u*5),0,5);
   if(ranking[k].id!==chosen?.id&&last!==u)set(ranking[k].id,true);
   last=u;
   if(o.settled)sync()
 };
 el.loadFilm();return el
};
})();
/* Account */
