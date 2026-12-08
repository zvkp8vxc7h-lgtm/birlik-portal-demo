import {newQuiz,restoreQuiz,LETTER_ROUND,MARK_ROUND,questionFor,choicesFor,answerQuiz,advanceQuiz} from './quiz-model.js?v=12';
const sessions=new Map();
const skipButton='<button type="button" class="quiz-skip" id="quiz-skip">Testi geç <span aria-hidden="true">→</span></button>';
let player=null;
export function stopQuizAudio(){if(player){player.pause();player.currentTime=0;player=null;}}
function session(key){if(!sessions.has(key)){let saved;try{saved=JSON.parse(sessionStorage.getItem('birlik-quiz-v1:'+key));}catch{}sessions.set(key,restoreQuiz(saved));}return sessions.get(key);}
function save(key){try{sessionStorage.setItem('birlik-quiz-v1:'+key,JSON.stringify(session(key)));}catch{/* In-memory progress still works. */}}
export function restartQuiz(key){sessions.set(key,newQuiz());save(key);}
export function quizReady(key){return session(key).phase==='ready';}
export function quizMarkup(key){
 const state=session(key),intro=state.phase==='intro',bridge=state.phase==='bridge';
 if(intro||bridge)return `<section class="lesson-quiz quiz-welcome"><div class="quiz-path" aria-label="Öğrenme sırası"><span class="${intro?'current':'finished'}">${intro?'1':'✓'} Harfler</span><i>→</i><span class="${bridge?'current':''}">2 Harekeler</span><i>→</i><span>3 Ayet</span></div><div class="quiz-emblem" aria-hidden="true">${intro?'ب':'بِ'}</div><h3 tabindex="-1" id="quiz-heading">${intro?'Önce harfleri bulalım.':'Harfler tamam!'} </h3><p>${intro?'Soruyu dinle, dört karttan doğru harfe dokun.':'Şimdi harflerin üzerindeki ve altındaki işaretlere bakalım.'}</p><div class="quiz-plan"><strong>${intro?'19 harf · Sonra 12 işaretli biçim':'2. tur · 12 işaretli biçim'}</strong><span>${intro?'Tekrar eden harfler de ayetteki sırayla gelir.':'Üstün, esre, cezim, şedde ve uzatma işareti.'}</span></div><button class="primary quiz-start" id="quiz-start">${intro?'Dinle ve başla':'Harekelere geç'} <span aria-hidden="true">→</span></button><small>Yanlış seçimde yeniden deneyebilirsin.</small>${skipButton}</section>`;
 const q=questionFor(state),round=state.phase==='letters'?LETTER_ROUND:MARK_ROUND;
 state.correct=false;
 const options=choicesFor(state);
 return `<section class="lesson-quiz"><div class="quiz-progress-heading"><span>${state.phase==='letters'?'1. tur · Harfleri bul':'2. tur · Harekeleri bul'}</span><strong>${state.index+1}<small> / ${round.length}</small></strong></div><div class="quiz-meter" role="progressbar" aria-label="Bu turda tamamlanan soru" aria-valuemin="0" aria-valuemax="${round.length}" aria-valuenow="${state.index+(state.correct?1:0)}"><span style="width:${100*(state.index+(state.correct?1:0))/round.length}%"></span></div><p class="quiz-instruction">Dinle ve doğru karta dokun.</p><div class="quiz-options" aria-label="Dört cevap seçeneği" dir="rtl">${options.map((glyph,i)=>`<button class="quiz-option" data-quiz-choice="${i}" aria-label="${glyph}" lang="ar"><span>${glyph}</span><b class="answer-symbol" aria-hidden="true"></b></button>`).join('')}</div><div class="quiz-question"><button id="quiz-listen" aria-label="Soruyu yeniden dinle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M11 4 5 9H2v6h3l6 5V4Z"/><path d="M15 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14"/></svg></button><h3 tabindex="-1" id="quiz-heading">${q.prompt}</h3></div><p id="quiz-feedback" class="quiz-feedback" role="status">${state.phase==='marks'?'Harf aynı, işareti farklı. Dikkatle bak.':'Sorudaki harfi dört seçenek arasında bul.'}</p><p id="quiz-audio-status" class="quiz-audio-status" role="status"></p><button class="primary quiz-next" id="quiz-next" disabled>${state.index===round.length-1?(state.phase==='letters'?'Harf turunu tamamla':'Ayet paneline geç'):'Sıradaki harf'} <span aria-hidden="true">→</span></button>${skipButton}<small class="quiz-voice-note">Sorular Türkçe yapay sesle okunur.</small></section>`;
}
export function bindQuiz(dialog,key,refresh){
 if(quizReady(key))return;
 const state=session(key);
 function speak(){
  if(!['letters','marks'].includes(state.phase))return;
  stopQuizAudio();
  const status=dialog.querySelector('#quiz-audio-status');
  const audio=new Audio(`./quiz-audio/${questionFor(state).audio}.m4a`);player=audio;
  status.textContent='Soru okunuyor…';
  audio.onended=()=>{if(player===audio)status.textContent='Tekrar dinlemek için ses düğmesine dokun.';};
  const failed=()=>{if(player===audio)status.textContent='Ses açılamadı. Ses düğmesiyle tekrar dene; soruyu aşağıdan da okuyabilirsin.';};
  audio.onerror=failed;audio.play().catch(failed);
 }
 dialog.querySelector('#quiz-start')?.addEventListener('click',()=>{advanceQuiz(state);save(key);refresh();dialog.querySelector('#quiz-heading')?.focus({preventScroll:true});dialog.scrollTop=0;dialog.querySelector('#quiz-listen')?.click();});
 dialog.querySelector('#quiz-listen')?.addEventListener('click',speak);
 dialog.querySelector('#quiz-skip')?.addEventListener('click',()=>{stopQuizAudio();Object.assign(state,{phase:['intro','letters'].includes(state.phase)?'marks':'ready',index:0,correct:false});save(key);refresh();dialog.querySelector('#quiz-heading')?.focus({preventScroll:true});dialog.scrollTop=0;dialog.querySelector('#quiz-listen')?.click();});
 dialog.querySelectorAll('[data-quiz-choice]').forEach(button=>button.onclick=()=>{
  if(state.correct)return;
  const glyph=button.querySelector('span').textContent;
  const correct=answerQuiz(state,glyph),feedback=dialog.querySelector('#quiz-feedback');
  dialog.querySelectorAll('[data-quiz-choice]').forEach(b=>{b.classList.remove('incorrect');b.querySelector('.answer-symbol').textContent='';});
  button.classList.add(correct?'correct':'incorrect');button.querySelector('.answer-symbol').textContent=correct?'✓':'↻';
  feedback.textContent=correct?'Doğru buldun! Hazırsan devam et.':'Bu değil. Bir daha dinle ve yeniden dene.';
  feedback.classList.toggle('success',correct);
  if(correct){dialog.querySelectorAll('[data-quiz-choice]').forEach(b=>b.disabled=true);dialog.querySelector('#quiz-next').disabled=false;const meter=dialog.querySelector('.quiz-meter');meter.setAttribute('aria-valuenow',state.index+1);meter.firstElementChild.style.width=`${100*(state.index+1)/(state.phase==='letters'?19:12)}%`;}
 });
 dialog.querySelector('#quiz-next')?.addEventListener('click',()=>{if(!advanceQuiz(state))return;stopQuizAudio();save(key);refresh();dialog.querySelector('#quiz-heading')?.focus({preventScroll:true});dialog.scrollTop=0;dialog.querySelector('#quiz-listen')?.click();});
 dialog.addEventListener('close',stopQuizAudio,{once:true});
}
