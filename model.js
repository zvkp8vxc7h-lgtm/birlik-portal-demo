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
