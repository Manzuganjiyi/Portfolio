(() => {
  'use strict';

  const music = document.querySelector('#music');
  const reader = document.querySelector('#project-reader');
  const tracks = window.portfolioTracks51;
  if (!music || !reader || !tracks?.length) return;

  const cover = music.querySelector('.music-cover img');
  const oldCopy = music.querySelector('.music-copy');
  const deck = document.createElement('div');
  deck.className = 'player51';
  const formatTime = (value) => {
    const seconds = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  };
  deck.innerHTML = `
    <header class="player-title51">
      <p>AI 音乐</p>
      <h2>${tracks[0].title}</h2>
    </header>
    <div class="wave51">
      <div class="wave-bars51" aria-hidden="true"></div>
      <div class="wave-position51" aria-hidden="true"></div>
      <input type="range" min="0" max="1000" step="1" value="0" aria-label="播放进度">
    </div>
    <div class="time51"><span>0:00</span><div class="reconnect" role="status"><output></output><button type="button" hidden>重新加载</button></div><span>${formatTime(Math.round(tracks[0].duration))}</span></div>
    <div class="transport51">
      <div class="transport-main51">
        <button type="button" data-control="previous" aria-label="上一首"><i></i></button>
        <button type="button" data-control="play" aria-label="播放"><i></i></button>
        <button type="button" data-control="next" aria-label="下一首"><i></i></button>
      </div>
      <label class="volume51">音量 <input type="range" min="0" max="100" value="100" aria-label="音量"></label>
    </div>
    <p class="error51" role="status" hidden>暂时无法播放。<a>打开音频文件 ↗</a></p>
    <ol class="playlist51" aria-label="曲目">
      ${tracks.map((track, index) => `<li><button type="button" ${index === 0 ? 'aria-current="true"' : ''}>
        <span class="track-position51">${String(index + 1).padStart(2, '0')}</span>
        <span>${track.title}</span>
        <span class="track-length51">${formatTime(Math.round(track.duration))}</span>
      </button></li>`).join('')}
    </ol>
    <audio preload="none" src="assets/${tracks[0].audio}"></audio>`;

  const notes = document.createElement('button');
  notes.className = 'liner-link desk-link';
  notes.type = 'button';
  notes.setAttribute('data-notes','');
  notes.innerHTML = '制作手记'+window.Folio.icon('more');
  const description = oldCopy.querySelector(':scope > p:not(.annotation)');
  window.Folio.notes.music=['潮信 · Tidings','<section><h3>两个主唱</h3>'+(description?.outerHTML||'')+'</section><section><h3>其他曲目</h3><p>'+tracks.slice(1).map((t,i)=>'<a href="#project/music?track='+(i+2)+'" class="line-link">'+t.title+window.Folio.icon('arrow')+'</a>').join(' ')+'</p></section>','AI 音乐　/　创作手记'];
  oldCopy.hidden = true;
  oldCopy.after(deck);
  music.querySelector('.lp-name').append(notes);

  const audio = deck.querySelector('audio');
  const seek = deck.querySelector('.wave51 input');
  const waveform = deck.querySelector('.wave-bars51');
  const times = deck.querySelectorAll('.time51 span');
  const play = deck.querySelector('[data-control=play]');
  const next = deck.querySelector('[data-control=next]');
  const previous = deck.querySelector('[data-control=previous]');
  const buttons = [...deck.querySelectorAll('.playlist51 button')];
  const error = deck.querySelector('.error51');
  window.Folio.bufferState(audio,play);
  const reduced = window.Folio.quiet;
  let active = 0;
  let frame = 0;
  const feedback=deck.querySelector('.reconnect output'),retry=deck.querySelector('.reconnect button');
  let delayed=0,stalled=0;
  function clearDelay() {
    clearTimeout(delayed);clearTimeout(stalled);delayed=stalled=0;
    feedback.textContent='';retry.hidden=true;
  }
  function checkDelay() {
    if(delayed||audio.paused||audio.ended||audio.error)return;
    delayed=setTimeout(()=>{
      if(audio.paused||audio.readyState>=3||audio.error)return clearDelay();
      feedback.textContent='正在缓冲';
      stalled=setTimeout(()=>{
        if(audio.paused||audio.readyState>=3||audio.error)return clearDelay();
        retry.hidden=false
      },4300)
    },1150)
  }
  for(const event of ['waiting','stalled','play','seeking','loadstart'])audio.addEventListener(event,checkDelay);
  for(const event of ['playing','pause','canplay','ended','emptied'])audio.addEventListener(event,clearDelay);
  retry.onclick=()=>{
    const at=Number.isFinite(audio.currentTime)?audio.currentTime:0;
    clearDelay();audio.load();
    if(at>0)audio.currentTime=at;
    startPlayback()
  };

  const pocket=music.querySelector('.record-pocket'),platter=music.querySelector('.platter');
  const sleeve=music.querySelector('.music-cover');
  sleeve.tabIndex=0;sleeve.setAttribute('role','button');
  sleeve.addEventListener('click',()=>play.click());
  sleeve.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play.click()}};
  window.Folio.vinyl=()=>({
    index:active, t:audio.currentTime||0, playing:!audio.paused&&!audio.ended,
    progress:(audio.currentTime||0)/(audio.duration||tracks[active].duration)
  });
  let previewAt=null;
  let lastPulse=0;
  function paintProgress() {
    const now=performance.now();
    if(window.Folio.id==='music'&&(now-lastPulse>42||audio.paused)){
      lastPulse=now;
      document.dispatchEvent(new Event('sleeve-progress'));
    }
    const duration = Number.isFinite(audio.duration) ? audio.duration : tracks[active].duration;
    const cursor=previewAt??audio.currentTime;
    const fraction = Math.min(1, Math.max(0, cursor / duration));
    seek.value = String(Math.round(fraction * 1000));
    seek.setAttribute('aria-valuetext', formatTime(cursor) + ' / ' + formatTime(Math.round(tracks[active].duration)));
    deck.style.setProperty('--played51', (fraction * 100) + '%');
    times[0].textContent = formatTime(cursor);
    times[1].textContent = formatTime(Math.round(tracks[active].duration));
  }

  function animateProgress() {
    paintProgress();
    if (!audio.paused && !audio.ended && !reduced()) {
      frame = requestAnimationFrame(animateProgress);
    }
  }

  function syncPlayback() {
    const playing = !audio.paused && !audio.ended;
    deck.classList.toggle('playing51', playing);
    pocket.classList.toggle('rotating',playing&&audio.readyState>=3);
    sleeve.setAttribute('aria-label',(playing?'暂停':'播放')+'《'+tracks[active].title+'》');
    play.setAttribute('aria-label', playing ? '暂停' : '播放');
    cancelAnimationFrame(frame);
    animateProgress();
  }

  function showError() {
    clearDelay();retry.hidden=false;
    error.querySelector('a').href = audio.src;
    error.hidden = false;
  }

  function startPlayback() {
    error.hidden = true;
    audio.play().catch((failure) => {
      if (failure.name !== 'AbortError' && reader.open && reader.dataset.case39 === 'music') showError();
    });
  }

  function renderTrack() {
    const track = tracks[active];
    const master='assets/'+track.cover, jacket=window.Folio.leaf(master);
    // The small sleeves, vinyl label and the insert in the last envelope
    // all reuse one cover. Leave the full resolution on the larger jacket.
    cover.src = window.matchMedia('(max-width: 720px)').matches||navigator.connection?.saveData ? jacket : master;
    cover.alt = track.title + ' 封面';
    sleeve.setAttribute('aria-label','播放《'+track.title+'》');
    platter.style.setProperty('--sleeve','url("'+new URL(jacket,document.baseURI).href+'")');
    pocket.dataset.active=active;
    const heading = deck.querySelector('h2');
    const [mainTitle, subtitle] = track.title.split(' · ');
    heading.textContent = mainTitle;
    if (subtitle) {
      const translation = document.createElement('small');
      translation.textContent = subtitle;
      heading.append(' ', translation);
    }
    waveform.innerHTML = track.peaks.map((peak) => `<i style="--height51:${peak * 100}%"></i>`).join('');
    buttons.forEach((button, index) => {
      if (index === active) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    notes.hidden = active !== 0;
    previous.disabled = active === 0 && audio.currentTime < 3;
    next.disabled = active === tracks.length - 1;
    music.setTrack?.(active);
    paintProgress();
  }

  function selectTrack(index, autoplay) {
    if (index < 0 || index >= tracks.length) return;
    if (active !== index) {
      clearDelay();
      previewAt=null;
      active = index;
      audio.src = 'assets/' + tracks[active].audio;
      error.hidden = true;
      renderTrack();
      if (!reduced()) cover.animate([{ opacity:.55, transform:'rotate(-5deg) translate(-8%,-10%)' }, { opacity:1, transform:'none' }], {
        duration:505, easing:'cubic-bezier(.19,.77,.18,1)'
      });
    }
    if (window.Folio.id==='music')window.Folio.query({track:active+1});
    if (autoplay) startPlayback();
  }

  play.onclick = () => audio.paused ? startPlayback() : audio.pause();
  previous.onclick = () => {
    if (audio.currentTime >= 3) audio.currentTime = 0;
    else selectTrack(active - 1, !audio.paused);
  };
  next.onclick = () => selectTrack(active + 1, !audio.paused);
  buttons.forEach((button, index) => { button.onclick = () => active===index&&!audio.paused?audio.pause():selectTrack(index,true); });
  // Range input updates the readout continuously. Commit a single byte-range seek on release.
  seek.oninput=()=>{
    previewAt=(Number.isFinite(audio.duration)?audio.duration:tracks[active].duration)*Number(seek.value)/1000;
    paintProgress();
  };
  seek.onchange=()=>{
    if(previewAt===null)return;
    const t=previewAt;previewAt=null;
    if(audio.readyState===0&&audio.preload==='none'){audio.preload='metadata';audio.load()}
    audio.currentTime=t;paintProgress();
  };
  seek.addEventListener('pointercancel',()=>{previewAt=null;paintProgress()});
  seek.addEventListener('blur',()=>{previewAt=null;paintProgress()});
  deck.querySelector('.volume51 input').oninput = (event) => {
    audio.volume = Number(event.currentTarget.value) / 100;
  };
  for (const event of ['play', 'pause', 'waiting','playing','ended','error']) audio.addEventListener(event, syncPlayback);
  for (const event of ['loadedmetadata', 'timeupdate', 'seeked']) {
    audio.addEventListener(event, () => {
      previous.disabled = active === 0 && audio.currentTime < 3;
      paintProgress();
    });
  }
  audio.addEventListener('error', showError);
  audio.addEventListener('ended', () => {
    if (active < tracks.length - 1) selectTrack(active + 1, true);
    else syncPlayback();
  });
  reader.addEventListener('close', () => audio.pause());
  document.addEventListener('project-opened', () => {
    if (reader.dataset.case39 !== 'music') audio.pause();
    else reader.querySelector('#reader-title').textContent = '音乐作品';
  });

  if (reader.dataset.case39 === 'music') reader.querySelector('#reader-title').textContent = '音乐作品';
  document.addEventListener('motion-changed',syncPlayback);
  window.Folio.routes.music=()=>{
    const t=Number(window.Folio.params.get('track'));
    if(Number.isInteger(t)&&t>0&&t<=tracks.length&&t-1!==active)selectTrack(t-1,false);
  };
  window.Folio.enter.music=()=>{
    if(audio.preload==='none')audio.preload='metadata'
  };
  music.chooseSide=(i,play=true)=>i===active&&play?buttons[i].click():selectTrack(i,play);
  renderTrack();
})();
