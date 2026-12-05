import {COOLDOWN_SECONDS,createRecoveryApi,parseRecoveryFragment,validatePassword} from './recovery-api.mjs';

const $=id=>document.getElementById(id);
const api=createRecoveryApi();
let callback=parseRecoveryFragment(location.hash);
const callbackKind=callback.kind;
// Remove all callback parameters immediately. Tokens live only in this page's
// memory, are never placed in storage, and vanish when the page is closed.
history.replaceState(null,'',location.pathname);
let recoveryToken=callback.kind==='recovery'?callback.token:'';
callback=null;
let busy=false,cooldownUntil=0,timer;

function status(message,error=false){
 $('status').hidden=!message;$('status').textContent=message;
 $('status').classList.toggle('error',error);
 $('status').setAttribute('role',error?'alert':'status');
}
function requestMode(message=''){
 recoveryToken='';
 $('title').textContent='Восстановление пароля';
 $('description').textContent='Введи почту аккаунта, чтобы получить письмо со ссылкой для восстановления.';
 $('request-form').hidden=false;$('password-form').hidden=true;$('resend').hidden=true;
 status(message,!!message);
}
function tick(){
 const seconds=Math.max(0,Math.ceil((cooldownUntil-Date.now())/1000));
 $('send').disabled=busy||seconds>0;
 $('send').textContent=busy?'Отправляем запрос…':seconds>0?`Повторить через ${seconds} с`:'Отправить ссылку';
 if(!seconds&&timer){clearInterval(timer);timer=undefined;}
}
async function initialize(){
 if(callbackKind!=='recovery'){requestMode(callbackKind==='expired'?'Ссылка больше не действительна. Запроси новое письмо.':'');return}
 try{
  await api.verifyRecovery(recoveryToken);
  $('title').textContent='Придумай новый пароль';
  $('description').textContent='Ссылка подтверждена сервером DRCraft. Теперь можно установить новый пароль.';
  $('password-form').hidden=false;$('resend').hidden=false;
 }catch(error){requestMode(error.message);}
}
$('request-form').addEventListener('submit',async e=>{
 e.preventDefault();if(busy||Date.now()<cooldownUntil)return;
 busy=true;cooldownUntil=Date.now()+COOLDOWN_SECONDS*1000;tick();
 if(!timer)timer=setInterval(tick,1000);
 status('');
 try{
  await api.requestReset($('email').value);
  status('Если аккаунт существует и почтовая доставка доступна, письмо придёт на указанную почту. Проверь «Спам». Если письма нет, попробуй позже или обратись в поддержку.');
 }catch(error){status(error.message,true);}
 finally{busy=false;tick();}
});
$('show').addEventListener('change',()=>{
 const type=$('show').checked?'text':'password';
 $('password').type=type;$('confirmation').type=type;
});
$('password-form').addEventListener('submit',async e=>{
 e.preventDefault();if(busy||!recoveryToken)return;
 let password=$('password').value,confirmation=$('confirmation').value;
 try{validatePassword(password,confirmation);}catch(error){status(error.message,true);return;}
 busy=true;$('save').disabled=true;$('save').textContent='Сохраняем…';status('');
 try{
  await api.updatePassword(recoveryToken,password,confirmation);
  recoveryToken='';$('password-form').reset();$('password-form').hidden=true;$('resend').hidden=true;
  $('title').textContent='Пароль обновлён';
  $('description').textContent='Готово! Теперь можно войти на сайт и в DRCraft Launcher с новым паролем.';
  status('Пароль сохранён.');
 }catch(error){
  if(/устарела|новое письмо/.test(error.message))requestMode(error.message);
  else status(error.message,true);
 }finally{
  password='';confirmation='';$('password').value='';$('confirmation').value='';$('show').checked=false;
  $('password').type='password';$('confirmation').type='password';
  busy=false;$('save').disabled=false;$('save').textContent='Сохранить новый пароль';
 }
});
window.addEventListener('pagehide',()=>{
 recoveryToken='';$('password-form').reset();if(timer)clearInterval(timer);
});
window.addEventListener('pageshow',e=>{if(e.persisted&&!recoveryToken)requestMode('Для безопасности запроси новое письмо восстановления.');});
void initialize();
