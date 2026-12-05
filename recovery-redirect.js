// Compatibility with an older Supabase Site URL pointing to the root page.
// Only forward a recovery callback to the fixed, same-origin reset route.
(() => {
 const params=new URLSearchParams(location.hash.slice(1));
 if(params.get('type')!=='recovery')return;
 const token=params.get('access_token');
 if(!token||!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)||token.length>16000)return;
 const recovery=new URL('./reset-password.html',location.href);
 recovery.hash=new URLSearchParams({type:'recovery',access_token:token}).toString();
 history.replaceState(null,'',location.pathname);
 location.replace(recovery.href);
})();
