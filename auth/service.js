export function configurationReady(config,origin){
 if(!config?.enabled)return false;
 try{
  const project=new URL(config.supabaseUrl),site=new URL(origin);
  return project.protocol==='https:'&&/^[a-z0-9-]+\.supabase\.co$/.test(project.hostname)
   &&project.pathname==='/'&&!project.username&&!project.password&&!project.search&&!project.hash
   &&/^sb_publishable_[A-Za-z0-9_-]+$/.test(config.publishableKey)
   &&config.siteOrigin===site.origin&&!site.hostname.endsWith('.github.io')
   &&(site.protocol==='https:'||['localhost','127.0.0.1'].includes(site.hostname));
 }catch{return false;}
}
export function passwordProblem(password,confirmation){
 if(password.length<12)return 'En az 12 karakterli bir şifre belirle.';
 if(password.length>128)return 'Şifre en fazla 128 karakter olabilir.';
 if(password!==confirmation)return 'İki şifre aynı olmalı.';
 return '';
}
export function authMessage(error){
 if(error?.status===429||['over_request_rate_limit','over_email_send_rate_limit'].includes(error?.code))return 'Çok fazla deneme yapıldı. Biraz bekleyip yeniden dene.';
 if(error?.code==='invalid_credentials')return 'E-posta veya şifre doğru değil. Yeniden dene.';
 if(error?.code==='email_not_confirmed')return 'E-postandaki hesap doğrulama bağlantısını açıp yeniden dene.';
 if(error?.code==='weak_password')return 'Daha güçlü bir şifre belirle. En az 12 karakter kullan.';
 if(error?.code==='same_password')return 'Öncekinden farklı bir şifre belirle.';
 return 'İşlem tamamlanamadı. Bağlantını kontrol edip yeniden dene.';
}
export function makeAuthService(client,returnUrl){
 return {
  async signIn(email,password){
   const {error}=await client.auth.signInWithPassword({email:email.trim(),password});if(error)throw error;
   const {data,error:verifyError}=await client.auth.getUser();if(verifyError)throw verifyError;
   if(!data?.user)throw new Error('No verified user');return data.user;
  },
  async currentUser(){const {data,error}=await client.auth.getUser();if(error)throw error;return data?.user||null;},
  async recover(email){const {error}=await client.auth.resetPasswordForEmail(email.trim(),{redirectTo:returnUrl});if(error)throw error;},
  async newPassword(password,confirmation,recoveryAllowed){
   if(!recoveryAllowed)throw new Error('Recovery session required');
   const problem=passwordProblem(password,confirmation);if(problem)throw new Error(problem);
   const {data,error:verifyError}=await client.auth.getUser();if(verifyError||!data?.user)throw verifyError||new Error('Session expired');
   const {error}=await client.auth.updateUser({password});if(error)throw error;
  },
  async signOut(){const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;},
  async students(){const {data,error}=await client.from('portal_students').select('id,display_name,teacher_id').order('display_name');if(error)throw error;return data||[];}
 };
}
// A recovery email may open a new tab: share only its short-lived PKCE verifier.
// Session tokens stay in sessionStorage; no password is stored in either store.
export function makeAuthStorage(local,session){
 const target=key=>key.endsWith('-code-verifier')?local:session;
 return {getItem:key=>target(key).getItem(key),setItem:(key,value)=>target(key).setItem(key,value),removeItem:key=>target(key).removeItem(key)};
}
