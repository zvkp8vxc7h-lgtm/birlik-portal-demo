import {FATIHA,ayahNumber} from './fatiha.js?v=19';
// Kısa mahreç hatırlatmaları: MEB ElifBa_2020 ve Kur'an-ı Kerim 5. sınıf tabloları.
const LETTER_INFO={
 'ا':['Elif','Uzatma harfi olduğunda ağız ve boğaz boşluğundan çıkar.'],
 'ء':['Hemze','Boğazın en dip kısmından çıkar. Elif üzerinde de yazılabilir.'],
 'ب':['Be','İki dudak birleşir.'],
 'ت':['Te','Dil ucu, üst ön dişlerin diplerine temas eder.'],
 'ح':['Hâ','Boğazın orta kısmı; ه (he) ile aynı ses değildir.'],
 'د':['Dâl','Dil ucu, üst ön dişlerin diplerine temas eder.'],
 'ذ':['Zâl','Dil ucu, ön dişlerin uçlarına yaklaşır.'],
 'ر':['Râ','Dil ucu, üst ön dişlerin arkasındaki diş etine yaklaşır.'],
 'س':['Sîn','Dil ucu, alt ön dişlerin iç tarafına yaklaşır.'],
 'ص':['Sâd','Dil ucu, alt ön dişlerin iç tarafına yaklaşır. Kalın bir harftir.'],
 'ض':['Dâd','Dilin yan kenarı, üst azı dişlerine temas eder.'],
 'ط':['Tâ','Dil ucu, üst ön dişlerin diplerine temas eder. Kalın bir harftir.'],
 'ع':['Ayn','Boğazın orta kısmından çıkar.'],
 'غ':['Gayn','Boğazın ağza en yakın kısmından çıkar.'],
 'ق':['Kāf','Dil kökü, üst damağa temas eder.'],
 'ك':['Kef','Dil kökünün kāf harfine göre biraz ön kısmı, üst damağa temas eder.'],
 'ل':['Lâm','Dilin ön kenarları ve ucu, üst diş etlerine temas eder.'],
 'م':['Mîm','İki dudak birleşir.'],
 'ن':['Nûn','Dil ucu, üst ön dişlerin diş etine temas eder.'],
 'ه':['He','Boğazın en dip kısmından çıkar.'],
 'و':['Vav','Dudaklar yuvarlanır. Med harfi olduğunda ağız boşluğundan uzatılır.'],
 'ي':['Yâ','Harf olarak dil ortası ve üst damak; med harfi olduğunda ağız boşluğu.']
};
export function lettersFor(ayah){
 // Only the teaching picker normalizes letter shapes. The verse text is never changed.
 const base=FATIHA[ayahNumber(ayah)-1].text.replace(/[أإ]/g,'ء').replace(/ٱ/g,'ا').replace(/[ـ\p{M}\s]/gu,'');
 return [...new Set(base)].map(glyph=>{if(!LETTER_INFO[glyph])throw new Error(`Missing letter guidance: ${glyph}`);return [glyph,...LETTER_INFO[glyph]];});
}
const thin={tone:'thin',label:'Yeşil · İnce lâm'};
const heavy={tone:'heavy',label:'Toprak · Kalın râ'};
const shadda={tone:'accent',label:'Mavi · Şedde'};
const solar={tone:'accent',label:'Mavi · Şemsî lâm'};
// Word positions are zero-based. Whole words are colored to preserve Arabic shaping.
export const TAJWID_LESSONS={
 1:[{...thin,words:[1],text:'“Bismi” ile bağlayarak okurken Allah lafzının lâmı ince okunur.'},{...heavy,words:[2,3],text:'Rahmân ve Rahîm kelimelerindeki üstünlü râ harflerini kalın oku.'}],
 2:[{...thin,words:[1],text:'“Lillâhi” kelimesinde Allah lafzının lâmı, öncesindeki esre sebebiyle ince okunur.'},{...heavy,words:[2],text:'“Rabbi” kelimesindeki üstünlü râ harfini kalın oku.'}],
 3:[{...heavy,words:[0,1],text:'Rahmân ve Rahîm kelimelerindeki üstünlü râ harfleri kalın okunur.'}],
 4:[{...solar,words:[2],text:'“Ed-dîn” kelimesinde baştaki lâm ayrı okunmaz; dâl şeddeli okunur.'}],
 5:[{...shadda,words:[0,2],text:'“İyyâke” ve “ve iyyâke” kelimelerindeki yâ şeddelidir. Şeddeli harf, ilki cezimli, ikincisi harekeli iki aynı harf gibi birleşik okunur.'}],
 6:[{...solar,words:[1],text:'“Es-sırât” kelimesinde baştaki lâm ayrı okunmaz; sâd şeddeli okunur.'}],
 7:[{...shadda,words:[1,8],text:'“Ellezîne” kelimesindeki lâmı, son kelimedeki şeddeli dâd ve lâmı kayıttan dinleyerek tekrar et. Şedde, ilki cezimli, ikincisi harekeli iki aynı harfi birleştirir.'}]
};
