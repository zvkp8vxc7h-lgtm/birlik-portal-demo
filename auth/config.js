// Public configuration only. NEVER place service_role, sb_secret_, SMTP or database passwords here.
// Keep disabled until hosting, mail delivery, RLS and account provisioning are verified.
export const authConfig = Object.freeze({
 enabled: false,
 supabaseUrl: '',
 publishableKey: '',
 siteOrigin: ''
});
