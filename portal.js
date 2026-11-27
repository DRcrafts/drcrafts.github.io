const $=id=>document.getElementById(id);
const pages=['home','news','download','skin','account','forum','support'];
const sections=[...document.querySelectorAll('main>section')];
const titles={home:'Главная',news:'Новости',download:'Лаунчер',skin:'Скин-студия',account:'Аккаунт',forum:'Сообщество',support:'Поддержка'};
function route(){const page=pages.includes(location.hash.slice(1))?location.hash.slice(1):'home';for(const section of sections)section.hidden=!(page==='home'?(section.id==='home'||section.classList.contains('features')||section.id==='news'):section.id===page);for(const a of document.querySelectorAll('header nav a,.portal-sidebar a')){const active=a.hash==='#'+page;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}document.title=titles[page]+' · DRCraft';window.scrollTo(0,0);}
window.addEventListener('hashchange',route);
route();
async function downloads(){const node=$('download-count');if(!node)return;try{let total=0;for(let page=1;page<=10;page++){const response=await fetch('https://api.github.com/repos/DRcrafts/drcrafts.github.io/releases?per_page=100&page='+page,{headers:{Accept:'application/vnd.github+json'}});if(!response.ok)throw Error();const releases=await response.json();for(const release of releases)for(const asset of release.assets||[])if(/^DRCraft.*\.(exe|AppImage|tar\.gz)$/i.test(asset.name))total+=asset.download_count;if(releases.length<100)break}node.textContent=new Intl.NumberFormat('ru-RU').format(total)}catch{node.textContent='Недоступно'}}
downloads();
