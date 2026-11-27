const $=id=>document.getElementById(id);
const pages=['home','news','download','skin','account','forum','support'];
const sections=[...document.querySelectorAll('main>section')];
const titles={home:'Главная',news:'Новости',download:'Лаунчер',skin:'Скин-студия',account:'Аккаунт',forum:'Сообщество',support:'Поддержка'};
function route(){const page=pages.includes(location.hash.slice(1))?location.hash.slice(1):'home';for(const section of sections)section.hidden=!(page==='home'?(section.id==='home'||section.classList.contains('features')||section.id==='news'):section.id===page);for(const a of document.querySelectorAll('header nav a,.portal-sidebar a')){const active=a.hash==='#'+page;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}document.title=titles[page]+' · DRCraft';window.scrollTo(0,0);}
window.addEventListener('hashchange',route);
route();
