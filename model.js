export const DAYS=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma'];
export function seed(){return {version:1,students:[{id:'hamza',name:'Hamza C',initials:'HC',group:'Başlangıç grubu',parent:'Hamza’nın ailesi'}],weeks:{},messages:[]};}
export function weekOf(date){const d=new Date(date+'T12:00:00');const day=d.getDay();d.setDate(d.getDate()-(day===0?6:day-1));return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
export function record(state,week,id){state.weeks[week]??={};state.weeks[week][id]??={days:[],assignment:'Kur’an-ı Kerim',workRange:'Fâtiha suresi · 7 ayet',note:'👂 Dinle · 🔂 Tekrar et · Yardımsız dene',evaluation:''};const r=state.weeks[week][id];if(r.workRange==='Fâtiha suresi · 1. ayet')r.workRange='Fâtiha suresi · 7 ayet';if(r.assignment==='Fâtiha suresi · İlk 3 ayet'&&r.workRange===undefined){r.assignment='Kur’an-ı Kerim';r.workRange='Sayfa 12 · 1–3. satırlar (örnek)';}if(r.workRange==='Sayfa 12 · 1–3. satırlar (örnek)'){r.workRange='Fâtiha suresi · 1. ayet';}if(r.note==='Önce birlikte okuyun, ardından çocuğunuzun tekrar etmesini dinleyin. Günde 5 dakika yeterli.'){r.note='Önce dinle, ardından üç kez tekrar et.';}if(r.note==='Önce dinle, ardından üç kez tekrar et.'){r.note='👂 Dinle · 🔂 Tekrar et · Yardımsız dene';}return r;}
export function complete(state,date,id){const weekday=new Date(date+'T12:00:00').getDay();if(weekday===0||weekday===6)return false;const r=record(state,weekOf(date),id);if(r.days.includes(date))return false;r.days.push(date);return true;}
export function percent(r){return Math.min(100,r.days.length*20);}

// A deadline keeps the timer accurate when the browser suspends a background tab.
export const PRACTICE_MS = 5 * 60 * 1000;
export function timerRemaining(timer, now = Date.now()) {
 if (!timer) return PRACTICE_MS;
 return Math.max(0, Math.min(PRACTICE_MS, timer.deadline === null ? timer.remaining : timer.deadline - now));
}
export function resumeTimer(timer, now = Date.now()) {
 const remaining = timerRemaining(timer, now);
 return { remaining, deadline: remaining > 0 ? now + remaining : null };
}
export function pauseTimer(timer, now = Date.now()) {
 return { remaining: timerRemaining(timer, now), deadline: null };
}

// Keep earlier demo practice and messages when switching to the requested pupil.
export function useHamzaProfile(state){
 state.students=seed().students;
 for(const records of Object.values(state.weeks)){if(records.elif&&!records.hamza)records.hamza=records.elif;}
 state.messages=state.messages.map(message=>message.studentId==='elif'?{...message,studentId:'hamza'}:message);
 return state;
}

// Teacher decisions are separate from daily family practice. No inferred mastery.
export function currentLesson(state,id){return state.lessons?.[id]||null;}
export function lessonRange(lesson){return `Fâtiha suresi · ${lesson.from===lesson.to?`${lesson.from}. ayet`:`${lesson.from}–${lesson.to}. ayetler`}`;}
export function assignLesson(state,id,{from,to,reached,note},at){
 if(!state.students.some(s=>s.id===id))throw new Error('Öğrenci bulunamadı.');
 if(![from,to,reached].every(n=>Number.isInteger(n)&&n>=1&&n<=7)||from>to)throw new Error('Ayet aralığı 1–7 arasında olmalı; başlangıç bitişten büyük olamaz.');
 if(typeof note!=='string'||note.length>1500)throw new Error('Hoca notu en fazla 1500 karakter olabilir.');
 state.lessons??={};state.lessonHistory??=[];
 const previous=currentLesson(state,id);
 const lesson={surah:1,from,to,reached,note:note.trim(),status:'assigned',revision:(previous?.revision||0)+1,assignedAt:at};
 state.lessonHistory.push({studentId:id,action:'assigned',at,lesson:{...lesson},previous:previous?{...previous}:null});
 state.lessons[id]=lesson;return lesson;
}
export function reviewLesson(state,id,status,at){
 if(!['passed','repeat'].includes(status))throw new Error('Geçersiz değerlendirme.');
 const lesson=currentLesson(state,id);if(!lesson)throw new Error('Önce bir ders verin.');
 if(lesson.status===status)return false;
 lesson.status=status;lesson.reviewedAt=at;
 state.lessonHistory??=[];state.lessonHistory.push({studentId:id,action:status,at,lesson:{...lesson}});return true;
}
// Only a draft: the teacher chooses the range and explicitly assigns it.
export function suggestedLesson(lesson){
 if(!lesson||lesson.status!=='passed'||lesson.to===7)return null;
 return {from:lesson.to+1,to:Math.min(7,lesson.to+(lesson.to-lesson.from+1)),reached:lesson.reached,note:lesson.note};
}
