'use strict';
const el = id => document.getElementById(id);
const icons = {
  book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  expand:'<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/>',
  shrink:'<path d="M8 3v5H3m18 0h-5V3M8 21v-5H3m18 0h-5v5"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/>',
  heart:'<path d="M20.6 5.6C18 3 14.5 3.5 12 6.4 9.5 3.5 6 3 3.4 5.6.8 8.4 2 12.3 4.5 15L12 21l7.5-6C22 12.3 23.2 8.4 20.6 5.6Z"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  order:'<path d="M3 6h16M3 12h16M3 18h16m-3-3 3 3-3 3"/>',
  loop:'<path d="M3 11V9a4 4 0 0 1 4-4h13l-3-3m0 6 3-3m1 8v2a4 4 0 0 1-4 4H4l3 3m0-6-3 3M11 11l2-1v5"/>',
  shuffle:'<path d="M3 6c9 0 8 12 17 12m-3-3 3 3-3 3M3 18q4 0 6-3m6-7q2-2 5-2l-3-3m0 6 3-3"/>',
  audio:'<path d="M3 10v4M7 6v12M12 3v18M17 7v10M21 10v4"/>',
  play:'<path d="M7 4v16l13-8Z" fill="currentColor"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  prev:'<path d="M5 5v14m14-14L8 12l11 7Z" fill="currentColor"/>',
  next:'<path d="M19 5v14M5 5l11 7-11 7Z" fill="currentColor"/>',
  volume:'<path d="M3 9v6h4l5 4V5L7 9H3m13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute:'<path d="M3 9v6h4l5 4V5L7 9H3m13 1 5 5m0-5-5 5"/>'
};
const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>';
document.querySelectorAll('[data-i]').forEach(i => i.innerHTML = icon(i.dataset.i));
function label(id, text, glyph) {
  const b=el(id);
  b.title=text;
  b.setAttribute('aria-label',text);
  if(glyph) b.querySelector('i').innerHTML=icon(glyph);
}
const {poems, orders}=window.anthology;
const sound=el('sound'), rail=el('tracks'), scroll=el('verse'), reader=el('reading');
const narrow=matchMedia('(max-width:880px)');
const two=n=>String(n).padStart(2,'0');
const stamp=sec=>two(Math.floor(sec/60))+':'+two(Math.floor(sec%60));
const filename=n=>String(n).padStart(3,'0')+'.mp3';
let store={};
try{store=JSON.parse(localStorage.getItem('tang-listening')||'{}')}catch{}
let seat=orders[store.seat]?store.seat:0;
let current=orders[seat].includes(store.current)?store.current:orders[seat][0];
let voice=Number(store.voice===1), rate=store.rate||1, mode=0, favorites=false;
let likes=new Set(store.likes||[]), active=-1, following=true, lines=[], messageTimer;
const poem=()=>poems[current-1];
const timings=()=>poem().times[voice];
const duration=()=>timings()[0]/1000;
const path=()=> (voice?'诗音/男声/':'诗音/')+filename(current);
function tell(text){
  clearTimeout(messageTimer);
  el('notice').textContent=text;
  messageTimer=setTimeout(()=>el('notice').textContent='',3000);
}
function remember(){
  try{localStorage.setItem('tang-listening',JSON.stringify({seat,current,voice,rate,likes:[...likes]}))}
  catch{tell('浏览器未允许保存，本次选择仅在当前页面有效。')}
}
function setSlider(s,value){
  s.value=value;
  s.style.setProperty('--percent',s.value*100/s.max+'%');
}
function update(time){
  setSlider(el('seek'),time);
  el('time').textContent=stamp(time);
  el('seek').setAttribute('aria-valuetext',stamp(time)+' / '+stamp(duration()));
  const index=timings().findLastIndex((n,i)=>i>0 && n<=time*1000+65)-1;
  if(index===active) return;
  lines[active]?.classList.remove('active');
  active=index;
  if(active>=0){
    lines[active].classList.add('active');
    if(following) centerLine();
  }
}
function centerLine(){
  if(!lines[active] || !reader.classList.contains('overflow')) return;
  const top=lines[active].getBoundingClientRect().top-scroll.getBoundingClientRect().top;
  if(top<scroll.clientHeight*.2 || top>scroll.clientHeight*.62){
    scroll.scrollTo({top:scroll.scrollTop+top-scroll.clientHeight*.36,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  }
}
function follow(flag){
  following=flag;
  el('follow').hidden=flag;
  if(flag) centerLine();
}
['wheel','touchmove'].forEach(type=>scroll.addEventListener(type,()=>{
  if(!sound.paused && reader.classList.contains('overflow')) follow(false);
},{passive:true}));
el('follow').onclick=()=>follow(true);
function start(){
  sound.play().catch(e=>{
    if(e.name!=='AbortError') tell(e.name==='NotAllowedError'?'请点击播放继续。':'朗读加载失败，请检查「诗音」文件夹。');
  });
}
function toggle(){ if(sound.paused) start();else sound.pause() }
sound.onplay=()=>label('play','暂停','pause');
sound.onpause=()=>label('play','播放','play');
sound.onerror=()=>tell('找不到音频，请完整解压后再打开。');
sound.ontimeupdate=()=>update(sound.currentTime);
sound.onended=()=>{if(mode===1){sound.currentTime=0;start()}else advance(1,true)};
el('play').onclick=toggle;
el('seek').oninput=e=>{sound.currentTime=Number(e.target.value);update(sound.currentTime);follow(true)};
function source(autoplay,seconds=0){
  sound.src=path();
  sound.playbackRate=rate;
  if(seconds) sound.currentTime=seconds;
  el('seek').max=duration();
  el('duration').textContent=stamp(duration());
  update(seconds);
  if(autoplay) start();
}
function markLike(){
  el('like').setAttribute('aria-pressed',likes.has(current));
  label('like',likes.has(current)?'取消收藏':'收藏这首诗');
  el('likeCount').textContent=likes.size||'';
}
function layout(){
  reader.classList.toggle('overflow',scroll.scrollHeight>scroll.clientHeight+2);
}
new ResizeObserver(layout).observe(el('lines'));
new ResizeObserver(layout).observe(scroll);
function display(n,autoplay=false){
  current=n;
  const p=poem();
  el('nowTitle').textContent=el('poemTitle').textContent=p.title;
  el('nowTitle').title=p.title;
  el('poemTitle').className=p.title.length>21?'verylong':p.title.length>7?'long':'';
  el('nowAuthor').textContent=p.author;
  el('author').textContent='唐 · '+p.author;
  document.title=p.title+' · '+p.author+'｜唐诗三百首';
  reader.classList.toggle('dense',p.lines.length>4);
  reader.classList.remove('overflow');
  active=-1;
  const frag=document.createDocumentFragment();
  lines=p.lines.map((verse,i)=>{
    if(i===0 || p.lines.length<=4 || i%2===0 || verse.length+p.lines[i-1].length>16){
      const row=document.createElement('div'); row.className='line';frag.append(row);
    }
    const b=document.createElement('button');
    b.textContent=verse;
    b.title='从这句开始听';
    if(verse.length>9) b.className='wide';
    b.onclick=()=>{
      sound.currentTime=timings()[i+1]/1000;
      update(sound.currentTime);follow(true);start();
    };
    frag.lastChild.append(b);return b;
  });
  el('lines').replaceChildren(frag);
  scroll.scrollTop=0;
  requestAnimationFrame(layout);
  follow(true);
  markLike();
  source(autoplay);
  const old=rail.querySelector('[aria-current]');
  if(old){old.removeAttribute('aria-current');old.firstChild.textContent=old.dataset.num}
  const item=el('track'+n);
  if(item){
    item.setAttribute('aria-current','true');
    item.firstChild.innerHTML=icon('audio');
    item.scrollIntoView({block:'nearest'});
  }
  remember();
}
function sequence(){
  return favorites?orders[seat].filter(n=>likes.has(n)):orders[seat];
}
function advance(step,play=!sound.paused){
  let q=sequence();
  if(!q.length) q=orders[seat];
  const at=q.indexOf(current);
  if(mode===2 && q.length>1) step=1+Math.floor(Math.random()*(q.length-1));
  display(q[at<0?0:(at+step+q.length)%q.length],play);
}
el('prev').onclick=()=>advance(-1);
el('next').onclick=()=>advance(1);
el('mode').onclick=()=>{
  mode=(mode+1)%3;
  const name=['顺序播放','单曲循环','随机播放'][mode];
  label('mode',name,['order','loop','shuffle'][mode]);tell(name);
};
el('speed').textContent=rate+'×';
el('speed').onclick=()=>{
  const rates=[.75,.9,1,1.1,1.25,1.5];
  rate=rates[(rates.indexOf(rate)+1)%rates.length];
  sound.playbackRate=rate;el('speed').textContent=rate+'×';remember();
};
function volume(){
  const v=sound.muted?0:sound.volume;
  setSlider(el('vol'),v);
  label('mute',v?'静音':'取消静音',v?'volume':'mute');
}
sound.volume=.85;volume();
el('mute').onclick=()=>{if(!sound.volume){sound.volume=.85;sound.muted=false}else sound.muted=!sound.muted;volume()};
el('vol').oninput=e=>{sound.muted=false;sound.volume=Number(e.target.value);volume()};
el('voice').value=voice;
el('voice').onchange=e=>{
  const wasPlaying=!sound.paused, from=timings(), now=sound.currentTime*1000;
  voice=Number(e.target.value);
  const to=timings();
  const i=Math.max(0,from.findLastIndex((ms,k)=>k>0 && ms<=now));
  const part=(now-(i?from[i]:0))/((from[i+1]??from[0])-(i?from[i]:0));
  const next=(i?to[i]:0)+part*((to[i+1]??to[0])-(i?to[i]:0));
  source(wasPlaying,next/1000);renderList(true);remember();
};
const aliases={233:'静夜思',268:'黄鹤楼送孟浩然之广陵',269:'早发白帝城',319:'凉州词',312:'送元二使安西',248:'乐游原',152:'赋得古原草送别',92:'送杜少府之任蜀州',208:'望月有感',226:'山中送别'};
const normalize=text=>text.replace(/[\s，。；、！？《》,.?!]/g,'');
const searchIndex=poems.map(p=>normalize([p.title,p.author,aliases[p.n]||'',...p.lines].join(' ')));
function renderList(reveal=false){
  const q=normalize(el('query').value), frag=document.createDocumentFragment();
  const ids=sequence().filter(n=>searchIndex[n-1].includes(q));
  el('all').setAttribute('aria-pressed',!favorites);
  el('likes').setAttribute('aria-pressed',favorites);
  el('total').textContent=orders[seat].length;
  el('empty').hidden=ids.length!==0;
  el('empty').textContent=q?'没有找到符合的诗，试试作者或一句诗。':'点播放栏里的爱心，收藏喜欢的诗。';
  ids.forEach(n=>{
    const p=poems[n-1], b=document.createElement('button');
    b.id='track'+n;b.className='track';
    b.dataset.num=String(orders[seat].indexOf(n)+1).padStart(3,'0');
    b.innerHTML='<small></small><span class="details"><strong></strong><span></span></span><time></time>';
    b.title=p.title+' · '+p.author;
    b.firstChild.textContent=b.dataset.num;
    if(n===current){
      b.setAttribute('aria-current','true');
      b.firstChild.innerHTML=icon('audio');
    }
    b.querySelector('strong').textContent=p.title;
    b.querySelector('.details span').textContent=p.author;
    b.lastChild.textContent=stamp(p.times[voice][0]/1000);
    b.onclick=()=>{drawer(false);display(n,true)};
    frag.append(b);
  });
  rail.replaceChildren(frag);
  rail.scrollTop=0;
  if(reveal) el('track'+current)?.scrollIntoView({block:'nearest'});
}
el('like').onclick=()=>{
  if(likes.has(current)) likes.delete(current);else likes.add(current);
  markLike();remember();
  if(favorites) renderList(true);
};
el('query').oninput=()=>renderList();
el('all').onclick=()=>{favorites=false;el('query').value='';renderList(true)};
el('likes').onclick=()=>{favorites=true;el('query').value='';renderList(true)};
function setSeat(index){
  seat=index;
  el('seatName').textContent='第 '+two(seat+1)+' 席';
  favorites=false;el('query').value='';
  renderList();
}
el('edition').onclick=()=>{
  const list=el('seats');
  list.replaceChildren(...orders.map((order,i)=>{
    const b=document.createElement('button'), p=poems[order[0]-1];
    b.setAttribute('aria-pressed',i===seat);
    b.innerHTML='<span>第 '+two(i+1)+' 席</span><div></div><b></b>';
    b.children[1].textContent=p.title;
    b.lastChild.textContent=i===54?'原书顺序':p.author;
    b.onclick=()=>{
      el('editions').close();
      const playing=!sound.paused;
      setSeat(i);display(order[0],playing);
    };
    return b;
  }));
  el('editions').showModal();
  list.children[seat].focus();
};
el('save').onclick=()=>{
  const prefix='第 '+two(seat+1)+' 席', dir='诵本/'+two(seat+1);
  el('mp3').href=path();
  el('mp3').download=poem().title+'-'+poem().author+(voice?'-男声':'-女声')+'.mp3';
  el('mp3').textContent='《'+poem().title+'》 · '+(voice?'男声':'女声')+' MP3';
  el('textFile').href=dir+'.txt';el('textFile').textContent=prefix+' · 全文 TXT';
  el('m3u').href=dir+'.m3u8';el('m3u').textContent=prefix+' · 女声歌单 M3U8';
  if(voice){
    const playlist=orders[seat].map(n=>'../诗音/男声/'+filename(n)).join('\n');
    el('m3u').href='data:audio/x-mpegurl;charset=utf-8,'+encodeURIComponent('#EXTM3U\n'+playlist+'\n');
    el('m3u').download=two(seat+1)+'-男声.m3u8';
    el('m3u').textContent=prefix+' · 男声歌单 M3U8';
  }else el('m3u').download=two(seat+1)+'.m3u8';
  el('downloads').showModal();
};
document.querySelectorAll('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.onclick=e=>{if(e.target===d && !d.matches(':hover')) d.close()};
});
function focusMode(on){
  document.body.classList.toggle('focus',on);
  el('focus').setAttribute('aria-pressed',on);
  el('focus').lastElementChild.textContent=on?'退出专注':'专注';
  label('focus',on?'退出专注':'专注阅读',on?'shrink':'expand');
}
el('focus').onclick=()=>focusMode(!document.body.classList.contains('focus'));
function drawer(open){
  if(!open && !document.body.classList.contains('drawer'))return;
  document.body.classList.toggle('drawer',open);
  el('scrim').hidden=!open;
  el('openList').setAttribute('aria-expanded',open);
  [document.querySelector('header'),document.querySelector('footer'),reader].forEach(x=>x.inert=open);
  if(open){
    el('closeList').focus();el('track'+current)?.scrollIntoView({block:'nearest'});
  }else if(narrow.matches) el('openList').focus();
}
narrow.onchange=()=>{focusMode(false);drawer(false)};
el('openList').onclick=()=>drawer(true);
el('closeList').onclick=el('scrim').onclick=()=>drawer(false);
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return;
  if(e.key==='Escape'){drawer(false);focusMode(false);return}
  if(e.target.closest('button,input,select,a') || e.altKey || e.ctrlKey || e.metaKey || e.repeat)return;
  if(e.code==='Space'){e.preventDefault();toggle()}
  if(e.key==='ArrowRight')advance(1);
  if(e.key==='ArrowLeft')advance(-1);
});
setSeat(seat);display(current);
