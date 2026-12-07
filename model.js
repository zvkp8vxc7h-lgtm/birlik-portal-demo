export const DAYS=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma'];
export function seed(){return {version:1,students:[{id:'elif',name:'Elif Yılmaz',initials:'EY',group:'Başlangıç grubu',parent:'Ayşe Yılmaz'},{id:'omer',name:'Ömer Demir',initials:'ÖD',group:'Başlangıç grubu',parent:'Fatma Demir'},{id:'zeynep',name:'Zeynep Kaya',initials:'ZK',group:'Başlangıç grubu',parent:'Mehmet Kaya'}],weeks:{},messages:[]};}
export function weekOf(date){const d=new Date(date+'T12:00:00');const day=d.getDay();d.setDate(d.getDate()-(day===0?6:day-1));return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
export function record(state,week,id){state.weeks[week]??={};state.weeks[week][id]??={days:[],assignment:'Kur’an-ı Kerim',workRange:'Sayfa 12 · 1–3. satırlar (örnek)',note:'Önce birlikte okuyun, ardından çocuğunuzun tekrar etmesini dinleyin. Günde 5 dakika yeterli.',evaluation:''};const r=state.weeks[week][id];if(r.assignment==='Fâtiha suresi · İlk 3 ayet'&&r.workRange===undefined){r.assignment='Kur’an-ı Kerim';r.workRange='Sayfa 12 · 1–3. satırlar (örnek)';}return r;}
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
