// Fâtiha 1:1, besmelenin yazılı harf sırası. Şedde ikinci bir yazılı harf sayılmaz.
export const LETTERS = [
 {id:'be',glyph:'ب',name:'Be'}, {id:'sin',glyph:'س',name:'Sîn'},
 {id:'mim',glyph:'م',name:'Mîm'}, {id:'elif',glyph:'ا',name:'Elif'},
 {id:'lam',glyph:'ل',name:'Lâm'}, {id:'he',glyph:'ه',name:'He'},
 {id:'ra',glyph:'ر',name:'Râ'}, {id:'ha',glyph:'ح',name:'Hâ'},
 {id:'nun',glyph:'ن',name:'Nûn'}, {id:'ya',glyph:'ي',name:'Yâ'}
];
const sequence=['be','sin','mim','elif','lam','lam','he','elif','lam','ra','ha','mim','nun','elif','lam','ra','ha','ya','mim'];
export const LETTER_ROUND=sequence.map((id,index)=>{
 const letter=LETTERS.find(l=>l.id===id);
 return {...letter,position:index+1,prompt:`Hangisi ${letter.name.toLocaleLowerCase('tr')} harfi?`,audio:`letter-${id}`};
});
// Harekesiz vasıl elifleri / lâmlar ve med yâ'sı ilk turdadır.
// Bu tur yalnızca ayette açıkça hareke veya işaret taşıyan 12 konumu sorar.
const marks=[
 ['be','ِ','Esreli',1],['sin','ْ','Cezimli',2],['mim','ِ','Esreli',3],
 ['lam','َّ','Şeddeli ve üstünlü',6],['he','ِ','Esreli',7],
 ['ra','َّ','Şeddeli ve üstünlü',10],['ha','ْ','Cezimli',11],
 ['mim','َٰ','Üstünlü ve uzatma işaretli',12],['nun','ِ','Esreli',13],
 ['ra','َّ','Şeddeli ve üstünlü',16],['ha','ِ','Esreli',17],['mim','ِ','Esreli',19]
];
export const MARK_ROUND=marks.map(([id,mark,label,position])=>{
 const letter=LETTERS.find(l=>l.id===id);
 return {...letter,glyph:letter.glyph+mark,base:letter.glyph,mark,label,position,
 prompt:`Hangisi ${label.toLocaleLowerCase('tr')} ${letter.name.toLocaleLowerCase('tr')}?`,
 audio:`mark-${id}-${mark==='ِ'?'esre':mark==='ْ'?'cezim':mark==='َّ'?'sedde':'uzatma'}`};
});
export function newQuiz(){return {phase:'intro',index:0,correct:false};}
export function restoreQuiz(value){
 if(!value||!['intro','letters','bridge','marks','ready'].includes(value.phase))return newQuiz();
 const size=value.phase==='marks'?MARK_ROUND.length:LETTER_ROUND.length;
 if(!Number.isInteger(value.index)||value.index<0||value.index>=size)return newQuiz();
 return {phase:value.phase,index:value.index,correct:false};
}
export function questionFor(state){return (state.phase==='letters'?LETTER_ROUND:MARK_ROUND)[state.index];}
export function choicesFor(state,random=Math.random){
 const q=questionFor(state);
 const pool=state.phase==='letters'?LETTERS.map(l=>l.glyph):['َ','ِ','ُ','ْ','َّ','َٰ'].map(mark=>q.base+mark);
 const shuffled=values=>{const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 return shuffled([q.glyph,...shuffled(pool.filter(g=>g!==q.glyph)).slice(0,3)]);
}
export function answerQuiz(state,glyph){
 if(!['letters','marks'].includes(state.phase)||state.correct)return false;
 state.correct=glyph===questionFor(state).glyph;return state.correct;
}
export function advanceQuiz(state){
 if(state.phase==='intro'){Object.assign(state,{phase:'letters',index:0,correct:false});return true;}
 if(state.phase==='bridge'){Object.assign(state,{phase:'marks',index:0,correct:false});return true;}
 if(!['letters','marks'].includes(state.phase)||!state.correct)return false;
 const length=state.phase==='letters'?LETTER_ROUND.length:MARK_ROUND.length;
 if(state.index+1===length)Object.assign(state,{phase:state.phase==='letters'?'bridge':'ready',index:0,correct:false});
 else {state.index++;state.correct=false;}
 return true;
}
