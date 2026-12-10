import {authConfig} from './config.js?v=28';
import {configurationReady,passwordProblem,authMessage,makeAuthService,makeAuthStorage} from './service.js?v=28';
const view=document.querySelector('#auth-view');
const ready=configurationReady(authConfig,location.origin);
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let mode='login',user=null,service=null,recoveryAllowed=false,busy=false;
const hadCallback=new URL(location.href).searchParams.has('code')||location.hash.includes('error');
function status(message,error=false){const el=document.querySelector('#auth-status');if(el){el.textContent=message;el.classList.toggle('error',error);}}
function setBusy(value){busy=value;view.setAttribute('aria-busy',String(value));view.querySelectorAll('button,input').forEach(el=>{el.disabled=value||(!(ready&&service)&&el.matches('input,[type="submit"]'));});}
function passwordField(name,label,autocomplete){return `<label class="field">${label}<span class="password-wrap"><input type="password" name="${name}" autocomplete="${autocomplete}" required maxlength="128" ${autocomplete==='new-password'?'minlength="12"':''} ${!ready?'disabled':''}><button class="password-toggle" type="button" data-password="${name}" aria-label="${label} göster" aria-pressed="false">Göster</button></span></label>`;}
function render(message='',isError=false){
 if(mode==='account'){
  view.innerHTML=`<h2 id="form-title">Hoş geldin.</h2><p class="form-intro email-label">${esc(user?.email||'Hesabın doğrulandı.')}</p><p class="account-notice">Hesabına bağlı öğrenciler aşağıda gösterilir. Ders portalının hesap bağlantısı henüz tamamlanmadı; öğrenci demosu ayrı çalışır.</p><ul class="account-list" id="account-list" aria-label="Bağlı öğrenciler"></ul><p class="status" id="auth-status" role="status" aria-live="polite"></p><div class="account-actions"><button class="primary" id="load-students">Öğrencileri getir</button><button class="text-button" id="signout">Çıkış yap</button></div>`;
  document.querySelector('#load-students').onclick=async()=>{
   if(busy)return;setBusy(true);status('Öğrenciler kontrol ediliyor…');const list=document.querySelector('#account-list');list.replaceChildren();
   try{const students=await service.students();for(const student of students){const li=document.createElement('li'),name=document.createElement('strong'),relation=document.createElement('small');name.textContent=student.display_name;relation.textContent=student.teacher_id===user.id?'Sorumlu hocası olduğun öğrenci':'Aile hesabına bağlı öğrenci';li.append(name,relation);list.append(li);}status(students.length?'':'Hesabına henüz öğrenci bağlanmamış. Sorumlu hocanla iletişime geç.');}catch{status('Öğrenci bilgileri alınamadı. Yeniden dene.',true);}finally{setBusy(false);}
  };
  document.querySelector('#signout').onclick=async()=>{if(busy)return;setBusy(true);try{await service.signOut();user=null;recoveryAllowed=false;mode='login';render('Çıkış yaptın.');}catch{status('Çıkış tamamlanamadı. Yeniden dene.',true);}finally{setBusy(false);}};
  status(message,isError);return;
 }
 const recovery=mode==='recovery',reset=mode==='reset';
 view.innerHTML=`<h2 id="form-title">${reset?'Yeni şifreni belirle.':recovery?'Şifreni yenileyelim.':'Birlik’e hoş geldin.'}</h2><p class="form-intro">${reset?'Hesabın için yeni bir şifre oluştur.':recovery?'Hesabına kayıtlı e-posta adresini yaz.':'Aile ve hoca hesabınla devam et.'}</p><form id="auth-form">${!reset?`<label class="field">E-posta adresi<input name="email" type="email" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="254" placeholder="ornek@eposta.com" ${!ready?'disabled':''}></label>`:''}${!recovery?passwordField('password',reset?'Yeni şifre':'Şifre',reset?'new-password':'current-password'):''}${reset?`${passwordField('confirmation','Yeni şifreyi tekrar yaz','new-password')}<span class="field-hint">En az 12 karakter. Uzun, kolay hatırlayacağın bir ifade seç.</span>`:''}<p class="status" id="auth-status" role="status" aria-live="polite"></p><button class="primary" type="submit" ${!ready?'disabled':''}>${reset?'Yeni şifreyi kaydet':recovery?'Yenileme bağlantısı gönder':'Giriş yap'}</button></form><button class="text-button switch-link" id="switch-mode">${mode==='login'?'Şifremi unuttum':'Giriş ekranına dön'}</button>${recovery?'<p class="field-hint">Bağlantıyı isteği başlattığın tarayıcıda aç. Gönderim için hesap bağlantısının etkin olması gerekir.</p>':''}`;
 document.querySelector('#switch-mode').onclick=()=>{if(busy)return;mode=mode==='login'?'recovery':'login';render();document.querySelector('#form-title').setAttribute('tabindex','-1');document.querySelector('#form-title').focus();};
 view.querySelectorAll('[data-password]').forEach(button=>button.onclick=()=>{const input=view.querySelector(`[name="${button.dataset.password}"]`),show=input.type==='password';input.type=show?'text':'password';button.textContent=show?'Gizle':'Göster';button.setAttribute('aria-pressed',String(show));button.setAttribute('aria-label',`${button.dataset.password==='confirmation'?'Şifre tekrarını':'Şifreyi'} ${show?'gizle':'göster'}`);});
 document.querySelector('#auth-form').onsubmit=async event=>{
  event.preventDefault();if(!ready||!service||busy)return;
  const form=new FormData(event.currentTarget),password=String(form.get('password')||''),confirmation=String(form.get('confirmation')||'');
  if(mode==='reset'){const problem=passwordProblem(password,confirmation);if(problem){status(problem,true);return;}}
  const operation=mode;setBusy(true);status(operation==='login'?'Giriş yapılıyor…':operation==='recovery'?'İstek gönderiliyor…':'Şifre güncelleniyor…');
  try{
   if(operation==='login'){user=await service.signIn(String(form.get('email')),password);recoveryAllowed=false;mode='account';render();}
   else if(operation==='recovery'){await service.recover(String(form.get('email')));status('Bu adres için uygun bir hesap varsa yenileme bağlantısı gönderilecek. E-postanı ve gereksiz klasörünü kontrol et.');}
   else{await service.newPassword(password,confirmation,recoveryAllowed);recoveryAllowed=false;try{await service.signOut();user=null;mode='login';render('Şifren güncellendi. Yeni şifrenle giriş yapabilirsin.');}catch{mode='account';render('Şifren güncellendi ancak çıkış tamamlanamadı. Çıkış yap düğmesini yeniden dene.',true);}}
  }catch(error){status(authMessage(error),true);}finally{view.querySelectorAll('input[type="password"],input[name="password"],input[name="confirmation"]').forEach(input=>input.value='');setBusy(false);}
 };
 status(message,isError);
}
render();
if(ready){
 document.querySelector('#preview-notice').hidden=true;setBusy(true);
 try{
  const {createClient}=await import('../vendor/supabase.js');
  // Session stays in this tab; app does not store passwords or log credentials.
  const client=createClient(authConfig.supabaseUrl,authConfig.publishableKey,{auth:{flowType:'pkce',persistSession:true,storage:makeAuthStorage(localStorage,sessionStorage),storageKey:'birlik-auth-session',autoRefreshToken:true,detectSessionInUrl:true}});
  service=makeAuthService(client,new URL('auth.html',location.href).href);
  client.auth.onAuthStateChange((event,session)=>{
   if(event==='PASSWORD_RECOVERY'&&session){recoveryAllowed=true;user=session.user;mode='reset';render();}
   if(event==='SIGNED_OUT'){user=null;recoveryAllowed=false;mode='login';render();}
  });
  const {data:{session}}=await client.auth.getSession();
  if(session){user=await service.currentUser();if(!recoveryAllowed)mode='account';render();}
  else if(hadCallback){history.replaceState(null,'',location.pathname);render('Bağlantı geçersiz veya süresi dolmuş olabilir. Yeni bir yenileme bağlantısı iste.',true);}
 }catch{render('Giriş bağlantısı kurulamadı. Yeniden yükleyip dene.',true);}finally{setBusy(false);}
}else if(hadCallback){history.replaceState(null,'',location.pathname);}
