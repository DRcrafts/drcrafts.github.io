'use strict';

const input=document.getElementById('invite-code');
const copy=document.getElementById('copy-invite');
const status=document.getElementById('invite-status');
const code=location.hash.slice(1);
if(/^DRW1-[a-f0-9]{32}-[a-f0-9]{48}$/.test(code)){
  input.value=code;
  copy.disabled=false;
  copy.addEventListener('click',async()=>{
    try{
      await navigator.clipboard.writeText(code);
      status.textContent='Код скопирован.';
    }catch{
      input.focus();
      input.select();
      status.textContent='Код выделен. Нажми Ctrl+C.';
    }
  });
}else status.textContent='В ссылке нет кода. Попроси друга отправить приглашение ещё раз.';
