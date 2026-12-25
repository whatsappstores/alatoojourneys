(()=>{
 const films=[...document.querySelectorAll('.film')].map(box=>({
  box,screen:box.querySelector('.screen'),button:box.querySelector('button'),
  anchor:box.closest('.hero')||box,ratio:0
 }));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const narrow=matchMedia('(max-width:900px)');
 const bg=document.querySelector('.landscape');

 let onScreen=false;
 function syncHero(){

  if(!onScreen||document.hidden||reduced.matches||navigator.connection?.saveData){
   bg.pause();

   return;
  }
  const src=narrow.matches?bg.dataset.mobile:bg.dataset.src;
  if(bg.getAttribute('src')!==src)bg.src=src;
  bg.muted=true;
  bg.play().catch(()=>bg.classList.remove('running'));
 }
 bg.onplaying=()=>bg.classList.add('running');
 bg.onerror=()=>bg.classList.remove('running');
 new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;syncHero()}).observe(bg.parentElement);
 narrow.addEventListener('change',syncHero);
 reduced.addEventListener('change',syncHero);
 document.addEventListener('visibilitychange',syncHero);
 let api,active;
 function load(){
  if(window.YT?.Player)return Promise.resolve();
  if(!api)api=new Promise((resolve,reject)=>{
   window.onYouTubeIframeAPIReady=resolve;
   const script=document.createElement('script');
   script.src='https://www.youtube.com/iframe_api';
   script.onerror=reject;
   document.head.append(script);
   setTimeout(reject,10000);
  });
  return api;
 }
 function label(f,playing){
  clearTimeout(f.startTimer);
  f.playing=playing;
  f.button.textContent=playing?'Pause film':'Play film';
  f.box.classList.toggle('playing',playing);
 }
 function fallback(f){
  clearTimeout(f.timer);
  f.failed=true;
  f.player?.destroy?.();
  f.screen.replaceChildren();
  f.box.classList.remove('active');
  f.button.hidden=true;
  if(active===f)active=null;
 }
 function poster(f){
  watch.unobserve(f.screen);
  f.box.classList.remove('active');
  label(f,false);
  f.wanted=false;
  if(active===f)active=null;
 }
 function pause(f){
  if(!f)return;
  f.wanted=false;
  if(f.ready)f.player.pauseVideo();
  poster(f);
 }
 function play(f){
  if(!f.ready||!f.wanted||f.failed||active!==f||document.hidden)return;
  f.player.mute();
  f.player.playVideo();
  clearTimeout(f.startTimer);
  if(!f.playing)f.startTimer=setTimeout(()=>{
   if(f.wanted&&!f.playing)pause(f);
  },6500);
 }
 async function start(f){
  if(f.failed||document.hidden)return;
  if(active && active!==f)pause(active);
  active=f;
  f.wanted=true;
  if(f.ready){watch.observe(f.screen);return play(f)}
  if(f.loading)return;
  f.loading=true;
  try{
   await load();
   if(!f.wanted){f.loading=false;return}
   const mount=document.createElement('div');
   f.screen.append(mount);
   const id=f.box.dataset.video;
   f.timer=setTimeout(()=>fallback(f),13000);
   f.player=new YT.Player(mount,{
    host:'https://www.youtube-nocookie.com',videoId:id,
    playerVars:{playsinline:1,controls:0,fs:0,disablekb:1,iv_load_policy:3,loop:1,playlist:id,rel:0,origin:location.origin},
    events:{
     onReady:e=>{
      clearTimeout(f.timer);
      f.ready=true;
      e.target.getIframe().title=f.box.dataset.title;
      if(f.wanted && active===f){watch.observe(f.screen);play(f)}
     },
     onStateChange:e=>{
      if(e.data===1){
       if(!f.wanted||active!==f){pause(f);return}
       f.box.classList.add('active');
       active=f;f.wanted=true;label(f,true);
      }else if(e.data===2){poster(f)}else if(e.data===0 && f.wanted){
       f.player.seekTo(0,true);play(f);
      }
     },
     onAutoplayBlocked:()=>{f.resume=false;poster(f)},
     onError:()=>fallback(f)
    }
   });
  }catch{fallback(f)}
 }
 const watch=new IntersectionObserver(entries=>{
  for(const entry of entries){
   const f=films.find(x=>x.anchor===entry.target||x.screen===entry.target);
   if(entry.target===f.screen){
    f.ratio=entry.intersectionRatio;
    if(f.ratio>.5 && f.wanted && !f.playing)play(f);
    else if(f.ratio<=.5 && active===f){f.resume=f.wanted;pause(f)}
    else if(f.ratio>.5 && f.resume && !reduced.matches){f.resume=false;start(f)}
   }else if(entry.intersectionRatio>.5&&f.resume&&!reduced.matches){f.resume=false;start(f)}
   else if(entry.intersectionRatio>.5&&!f.loading&&!f.manual&&!reduced.matches&&!navigator.connection?.saveData)start(f);
  }
 },{threshold:[0,.51,.75,1]});
 for(const f of films){
  watch.observe(f.anchor);
  f.button.onclick=()=>{
   f.manual=true;f.resume=false;
   if(f.playing)pause(f);else start(f);
  };
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)pause(active);
 });
 reduced.onchange=()=>{if(reduced.matches)pause(active)};
})();
