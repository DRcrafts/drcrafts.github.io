// Only the project's public, browser-safe Supabase key is used here.
const AUTH_ORIGIN = 'https://zxxdhxgeslsyzgyoeprm.supabase.co';
const PUBLISHABLE_KEY = 'sb_publishable_cLgCasdVh3EOIh4ShhCh_A_7iI-QBiX';
export const RECOVERY_REDIRECT = 'https://drcrafts.github.io/reset-password.html';
export const COOLDOWN_SECONDS = 60;

export function normalizeEmail(value) {
 const email=typeof value==='string'?value.trim():'';
 if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('Введи корректный адрес электронной почты.');
 return email;
}

export function validatePassword(password,confirmation) {
 if(typeof password!=='string'||Array.from(password).length<12||!password.trim())throw Error('Придумай пароль из 12 или более символов.');
 if(new TextEncoder().encode(password).length>72)throw Error('Пароль слишком длинный. Используй до 72 байт.');
 if(password!==confirmation)throw Error('Пароли не совпадают.');
 return password;
}

/**
 * Supabase sends a recovery session in the URL fragment. Extract only its
 * access token; the refresh token is deliberately ignored and never persisted.
 * The server still validates the access token on every call.
 */
export function parseRecoveryFragment(hash='') {
 const fields=new URLSearchParams(hash.startsWith('#')?hash.slice(1):hash);
 if(fields.has('error')||fields.has('error_code'))return {kind:'expired'};
 if(fields.get('type')!=='recovery')return {kind:'request'};
 const token=fields.get('access_token')||'';
 if(!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)||token.length>16000)return {kind:'expired'};
 return {kind:'recovery',token};
}

function authError(status,data) {
 const code=data?.error_code||data?.code;
 if(status===401||status===403||['bad_jwt','session_not_found','session_expired','otp_expired','refresh_token_not_found'].includes(code))return Error('Ссылка устарела. Запроси новое письмо.');
 if(code==='same_password')return Error('Выбери пароль, отличающийся от предыдущего.');
 if(code==='weak_password')return Error('Пароль недостаточно надёжен. Придумай более длинный уникальный пароль.');
 if(code==='reauthentication_needed'||code==='reauthentication_not_valid')return Error('Для подтверждения нужно новое письмо восстановления.');
 if(status===429)return Error('Слишком много попыток. Попробуй немного позже.');
 return Error('Не удалось выполнить запрос. Попробуй позже.');
}

export function createRecoveryApi(fetcher=globalThis.fetch) {
 async function request(path,method,body,accessToken){
  try{
   return await fetcher(AUTH_ORIGIN+path,{
    method,redirect:'error',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',
    headers:{apikey:PUBLISHABLE_KEY,...(body===undefined?{}:{'Content-Type':'application/json'}),...(accessToken?{Authorization:'Bearer '+accessToken}:{})},
    ...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(15000)
   });
  }catch(error){throw Error(error?.name==='TimeoutError'?'Сервер долго отвечает. Попробуй позже.':'Не удалось подключиться к DRCraft. Проверь интернет.');}
 }
 return {
  async requestReset(value) {
   const email=normalizeEmail(value);
   await request('/auth/v1/recover?redirect_to='+encodeURIComponent(RECOVERY_REDIRECT),'POST',{email});
   // Match the desktop UI: never reveal account existence, confirmation
   // state, or email-specific delivery errors to an unauthenticated caller.
  },
  async verifyRecovery(token) {
   if(!token)throw Error('Ссылка устарела. Запроси новое письмо.');
   const response=await request('/auth/v1/user','GET',undefined,token);
   const data=await response.json().catch(()=>null);
   if(!response.ok)throw authError(response.status,data);
   if(typeof data?.id!=='string')throw Error('Ссылка устарела. Запроси новое письмо.');
   return true;
  },
  async updatePassword(token,password,confirmation) {
   if(!token)throw Error('Ссылка устарела. Запроси новое письмо.');
   const value=validatePassword(password,confirmation);
   const response=await request('/auth/v1/user','PUT',{password:value},token);
   if(!response.ok)throw authError(response.status,await response.json().catch(()=>null));
   // Supabase's normal global sign-out invalidates refresh sessions. It is
   // best effort: the password is already changed, so do not prompt another
   // password write if logout itself fails.
   await request('/auth/v1/logout?scope=global','POST',undefined,token).catch(()=>null);
  }
 };
}
