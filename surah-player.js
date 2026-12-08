export function bindSurahPlayer(root){
 const audio=root.querySelector('#surah-audio');if(!audio)return;
 const play=root.querySelector('#surah-play'),seek=root.querySelector('#surah-seek'),clock=root.querySelector('#surah-clock'),status=root.querySelector('#surah-status');
 const time=value=>`${Math.floor(value/60)}:${String(Math.floor(value%60)).padStart(2,'0')}`;
 function progress(){
  const duration=Number.isFinite(audio.duration)?audio.duration:0;
  seek.disabled=!duration;seek.max=duration||1;seek.value=audio.currentTime;
  seek.setAttribute('aria-valuetext',`${time(audio.currentTime)} / ${duration?time(duration):'—'}`);
  clock.textContent=`${time(audio.currentTime)} / ${duration?time(duration):'—'}`;
 }
 function update(){play.querySelector('.entry-icon').textContent=audio.paused?'▷':'Ⅱ';play.setAttribute('aria-label',audio.paused?'Fâtiha suresinin tamamını dinle':'Fâtiha dinlemeyi duraklat');}
 play.onclick=async()=>{
  if(!audio.paused){audio.pause();return;}
  status.textContent='Ses hazırlanıyor…';
  if(audio.ended)audio.currentTime=0;
  try{await audio.play();}catch{status.textContent='Ses açılamadı. Yeniden dinlemeyi dene.';}
 };
 seek.oninput=()=>{audio.currentTime=Number(seek.value);progress();};
 audio.addEventListener('loadedmetadata',progress);
 audio.addEventListener('timeupdate',progress);
 audio.addEventListener('play',()=>{update();status.textContent='Fâtiha suresi dinleniyor.';});
 audio.addEventListener('pause',()=>{update();status.textContent=audio.ended?'Sure tamamlandı.':'Dinleme duraklatıldı.';});
 audio.addEventListener('ended',()=>{update();status.textContent='Sure tamamlandı. Hazırsan derse başla.';});
 audio.addEventListener('error',()=>{update();status.textContent='Ses yüklenemedi. İnternet bağlantını kontrol et.';});
 progress();
}
