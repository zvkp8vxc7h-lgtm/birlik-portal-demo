import {FATIHA,ayahNumber} from './fatiha.js?v=19';
export const VERSE = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
// Quran Foundation chapter_recitations/6/1?segments=true; eşleşen Hüsarî kaydının 0–5220 ms kesiti.
export const WORD_TIMINGS = [[0,540],[540,1350],[1350,2356],[2356,4810]];
export function activeWordAt(seconds,ayah=1){return FATIHA[ayahNumber(ayah)-1].timings.findIndex(([,start,end])=>seconds*1000>=start&&seconds*1000<end);}
// Her kelime tek metin düğümü: harfleri ve harekeleri HTML parçalarına bölmeyin.
export function verseMarkup(colored=false,ayah=1){
 const number=ayahNumber(ayah),text=FATIHA[number-1].text;
 return text.split(' ').map((word,i)=>`<span class="verse-word${colored&&number===1&&i>0?(i===1?' taj-thin':' taj-heavy'):''}">${word}</span>`).join(' ')+ ` <span class="ayah-end">۝${number.toLocaleString('ar-EG')}</span>`;
}

const letters = [
 ['ب','Be','İki dudağın birleştiği yer.'],['س','Sîn','Dil ucu, alt ön dişlerin iç tarafına yaklaşır.'],['م','Mîm','İki dudak birleşir.'],['ا','Elif','Uzatma harfi olduğunda ağız ve boğaz boşluğundan çıkar.'],['ل','Lâm','Dilin ön kenarları ve ucu, üst diş etlerine temas eder.'],['ه','He','Boğazın en dip kısmı.'],['ر','Râ','Dil ucu, üst ön dişlerin arkasındaki diş etine yaklaşır.'],['ح','Hâ','Boğazın orta kısmı; ه (he) ile aynı ses değildir.'],['ن','Nûn','Dil ucu, üst ön dişlerin diş etine temas eder.'],['ي','Yâ','Harf olarak dil ortası ve üst damak; uzatma harfi olduğunda ağız boşluğu.']
];
export function readerMarkup({done,weekend,ayah=1}) {
 const number=ayahNumber(ayah),verse=FATIHA[number-1];
 return `<div class="verse-reader" data-ayah="${number}"><nav class="ayah-picker" aria-label="Fâtiha ayetleri">${FATIHA.map(v=>`<button data-ayah-choice="${v.number}" aria-label="${v.number}. ayeti aç" ${v.number===number?'aria-current="true"':''}>${v.number}</button>`).join('')}</nav><p class="ayah-choice-hint">7 ayetin hepsi açık. İstediğin ayeti seç.</p><div class="reader-intro"><span class="reader-kicker">KUR’AN-I KERİM</span><p>Dinle. Tekrar et. Yardımsız dene.</p></div>
 ${number===1?`<div class="reader-tabs" role="tablist" aria-label="Ayet görünümü">${['Harfler','Tecvid','Normal'].map((name,i)=>`<button role="tab" id="reader-tab-${i}" aria-controls="reader-panel-${i}" aria-selected="${i===2}" tabindex="${i===2?0:-1}" data-reader-tab="${i}"><span>0${i+1}</span>${name}</button>`).join('')}</div>`:''}
 <div class="verse-stage"><span class="verse-number">Fâtiha · ${number}. ayet</span><p class="arabic-verse" dir="rtl" lang="ar" id="plain-verse">${verseMarkup(false,number)}</p><p class="arabic-verse" dir="rtl" lang="ar" id="colored-verse" hidden>${verseMarkup(true,number)}</p></div>
 <div class="reciter-player"><button id="verse-play" class="verse-play" aria-label="Ayeti dinle"><span aria-hidden="true">▶</span></button><div><strong>Mahmud Halil el-Hüsarî</strong><span id="audio-status" role="status">Ayeti dinle</span></div><button id="verse-replay" class="verse-replay" aria-label="Ayeti baştan dinle">↺</button><audio id="verse-audio" preload="none" src="${verse.audio}"></audio></div>
 <p class="reading-follow-hint" id="reading-follow-hint">Dinlerken kelimenin altındaki çizgiyi takip et.</p>
 ${number===1?`<section role="tabpanel" id="reader-panel-0" aria-labelledby="reader-tab-0" hidden><div class="reader-section-title"><h3>Harfleri tanı</h3><span>İsim · Çıkış yeri</span></div><p class="reader-help">Ayetteki harflere dokun. Harfin adını ve çıkış yerini gör.</p><div class="letter-picker" dir="rtl">${letters.map(([glyph,name],i)=>`<button data-letter="${i}" aria-label="${name} harfi" aria-pressed="${i===0}" lang="ar">${glyph}</button>`).join('')}</div><div class="letter-detail" aria-live="polite"><span id="letter-glyph" lang="ar">ب</span><div><h4 id="letter-name">Be</h4><p id="letter-place">${letters[0][2]}</p></div></div><p class="reader-help">Kısa mahreç hatırlatmalarıdır. Sesi hocanı dinleyerek öğren; üstteki oynatıcı ayetin tamamını okur.</p></section>
 <section role="tabpanel" id="reader-panel-1" aria-labelledby="reader-tab-1" hidden><div class="reader-section-title"><h3>Renklerle takip et</h3><span>İki temel kural</span></div><div class="taj-rule"><span class="taj-dot thin"></span><p><strong>Yeşil · İnce lâm</strong>“Bismi” ile bağlayarak okurken Allah lafzının lâmı ince okunur.</p></div><div class="taj-rule"><span class="taj-dot heavy"></span><p><strong>Toprak · Kalın râ</strong>Rahmân ve Rahîm kelimelerindeki üstünlü râ harflerini kalın oku.</p></div><p class="reader-help">Renk, kuralın geçtiği kelimeyi bütün olarak vurgular; kelimenin bütün harflerinin aynı kurala tâbi olduğunu göstermez. Bu görünüm tüm tecvid kurallarını kapsamaz. Uzatmaları ve ayet sonundaki duruşu kayıttan dinle.</p></section>
 <section role="tabpanel" id="reader-panel-2" aria-labelledby="reader-tab-2"><div class="reader-section-title"><h3>Şimdi sen oku</h3><span>Yardımsız dene</span></div><p class="reader-help">Ayeti kendi başına oku. İhtiyaç duyarsan tekrar dinle.</p></section>`: '<p class="reader-help">Önce dinle, ardından tekrar et. Bir kez de yardımsız okumayı dene.</p>'}
 <div class="ayah-navigation">${number>1?`<button class="secondary" data-ayah-choice="${number-1}">Önceki ayet</button>`:''}${number<7?`<button class="primary" data-ayah-choice="${number+1}">Sonraki ayete geç →</button>`:'<p>Son ayettesin. İstediğin ayete dönüp tekrar edebilirsin.</p>'}</div>
 ${number===1?'<button class="practice-link" id="open-practice">Harf ve hareke alıştırması · İsteğe bağlı</button>':''}
 <div class="reader-finish"><button class="primary" id="complete" ${done||weekend?'disabled':''}>${done?'✓ Tekrar kaydedildi':weekend?'Hafta sonu · Ders zamanı':'Bugünlük tamam'}</button>${done?'<button class="reader-undo" id="undo">Kaydı geri al</button>':'<small>Ailenle çalıştıysan günü tamamlayabilirsin.</small>'}</div>
 <details class="reader-sources"><summary>Metin ve ses kaynakları</summary><p>Bu örnekte besmele, Fâtiha’nın 1. ayeti olarak gösterilir. <a href="https://quran.com/1/${number}" target="_blank" rel="noopener">Ayet metni: Quran.com</a> · <a href="https://download.quranicaudio.com/qdc/khalil_al_husary/murattal/1.mp3" target="_blank" rel="noopener">Ses: QuranicAudio / Hüsarî</a> · <a href="https://api.quran.com/api/v4/chapter_recitations/6/1?segments=true" target="_blank" rel="noopener">Kelime zamanları: Quran Foundation</a> · <a href="https://dogm.eba.gov.tr/panel/upload/etkilesimli/pdf/kk09.pdf" target="_blank" rel="noopener">Mahreç: MEB</a> · <a href="https://dogm.eba.gov.tr/panel/upload/etkilesimli/kitap/Kur12/tecvid/files/basic-html/page5.html" target="_blank" rel="noopener">Tecvid: MEB</a></p></details></div>`;
}
export function bindReader(dialog) {
 const audio=dialog.querySelector('#verse-audio');if(!audio)return;
 const number=Number(dialog.querySelector('[data-ayah]').dataset.ayah);
 const play=dialog.querySelector('#verse-play'),status=dialog.querySelector('#audio-status');
 let frame=0;
 function follow(){
  const active=audio.ended?-1:activeWordAt(audio.currentTime,number);
  for(const verse of dialog.querySelectorAll('.arabic-verse'))verse.querySelectorAll('.verse-word').forEach((word,index)=>{
   word.classList.toggle('is-reading',index===active);
   if(index===active)word.setAttribute('aria-current','location');else word.removeAttribute('aria-current');
  });
 }
 function tick(){follow();if(!audio.paused&&!audio.ended&&audio.isConnected)frame=requestAnimationFrame(tick);}
 audio.addEventListener('play',()=>{cancelAnimationFrame(frame);tick();});
 audio.addEventListener('pause',()=>{cancelAnimationFrame(frame);follow();});
 audio.addEventListener('seeked',follow);
 audio.addEventListener('timeupdate',follow);
 audio.addEventListener('ended',()=>{cancelAnimationFrame(frame);follow();});

 const update=()=>{play.firstElementChild.textContent=audio.paused?'▶':'Ⅱ';play.setAttribute('aria-label',audio.paused?'Ayeti dinle':'Sesi duraklat');status.textContent=audio.paused?'Ayeti dinle':'Dinleniyor…';};
 async function start(){status.textContent='Ses yükleniyor…';try{await audio.play();}catch{status.textContent='Ses açılamadı. İnternet bağlantını kontrol edip yeniden dene.';}}
 play.onclick=()=>audio.paused?start():audio.pause();
 dialog.querySelector('#verse-replay').onclick=()=>{audio.currentTime=0;start();};
 audio.addEventListener('play',update);audio.addEventListener('pause',update);audio.addEventListener('ended',()=>{update();status.textContent='Şimdi sen tekrar et.';});
 audio.addEventListener('error',()=>{cancelAnimationFrame(frame);dialog.querySelectorAll('.is-reading').forEach(w=>w.classList.remove('is-reading'));update();status.textContent='Ses yüklenemedi. Yeniden deneyebilirsin.';});
 dialog.addEventListener('close',()=>audio.pause());
 const tabs=[...dialog.querySelectorAll('[data-reader-tab]')];
 function select(index){tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(index===i));tab.tabIndex=index===i?0:-1;dialog.querySelector(`#reader-panel-${i}`).hidden=index!==i;});dialog.querySelector('#plain-verse').hidden=index===1;dialog.querySelector('#colored-verse').hidden=index!==1;}
 tabs.forEach((tab,i)=>{tab.onclick=()=>select(i);tab.onkeydown=e=>{let next;if(e.key==='ArrowRight')next=(i+1)%3;if(e.key==='ArrowLeft')next=(i+2)%3;if(e.key==='Home')next=0;if(e.key==='End')next=2;if(next!==undefined){e.preventDefault();select(next);tabs[next].focus();}};});
 dialog.querySelectorAll('[data-letter]').forEach(button=>button.onclick=()=>{const [glyph,name,place]=letters[Number(button.dataset.letter)];dialog.querySelectorAll('[data-letter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));dialog.querySelector('#letter-glyph').textContent=glyph;dialog.querySelector('#letter-name').textContent=name;dialog.querySelector('#letter-place').textContent=place;});
}
