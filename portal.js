const $=id=>document.getElementById(id);
const pages=['home','news','download','skin','account','forum','support','ranking'];
const sections=[...document.querySelectorAll('main>section')];
const titles={home:'Главная',news:'Новости',download:'Лаунчер',skin:'Скин-студия',account:'Аккаунт',forum:'Сообщество',support:'Поддержка',ranking:'Рейтинг игроков'};
function route(){const page=pages.includes(location.hash.slice(1))?location.hash.slice(1):'home';for(const section of sections)section.hidden=!(page==='home'?(section.id==='home'||section.classList.contains('features')||section.id==='news'):section.id===page);for(const a of document.querySelectorAll('header nav a,.portal-sidebar a')){const active=a.hash==='#'+page;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}document.title=titles[page]+' · DRCraft';window.scrollTo(0,0);}
window.addEventListener('hashchange',route);
route();
// One release manifest drives both the launcher updater and website downloads.
async function updateReleaseLinks(){
 try{
  const response=await fetch('launcher-version.json',{cache:'no-store'});if(!response.ok)return;
  const manifest=await response.json(),version=manifest.latestVersion;
  if(typeof version!=='string'||!/^\d+\.\d+\.\d+$/.test(version))return;
  const names=[`DRCraft-Launcher-Setup-${version}.exe`,`DRCraft-Linux-${version}-x64.tar.gz`];
  if(manifest.assets?.windows?.name!==names[0]||manifest.assets?.linux?.name!==names[1])return;
  const links=document.querySelectorAll('#download .downloads a');
  if(links.length!==2)return;
  links.forEach((link,i)=>{link.href=`https://github.com/DRcrafts/drcrafts.github.io/releases/download/v${version}/${names[i]}`});
  const label=document.querySelector('.portal-version');if(label)label.textContent='DRCraft '+version;
  const detail=document.querySelector('#download > p');if(detail)detail.textContent=`DRCraft ${version} для Windows и Linux x64. Установщик Windows пока без цифровой подписи.`;
 }catch{/* Keep the working release links when offline. */}
}
updateReleaseLinks();
setInterval(()=>{if(!document.hidden)updateReleaseLinks()},60000);
window.addEventListener('focus',updateReleaseLinks);
let lastDownloadCheck=0,checkingDownloads=false;
const countNode=$('download-count');
const countStatus=document.createElement('small');countStatus.className='download-status';countStatus.setAttribute('aria-live','polite');countNode?.parentElement.append(countStatus);
async function downloads(force=false){if(!countNode||checkingDownloads||(!force&&(document.hidden||Date.now()-lastDownloadCheck<55000)))return;checkingDownloads=true;lastDownloadCheck=Date.now();try{let total=0;for(let page=1;page<=10;page++){const response=await fetch('https://api.github.com/repos/DRcrafts/drcrafts.github.io/releases?per_page=100&page='+page+'&_='+Date.now(),{cache:'no-store',headers:{Accept:'application/vnd.github+json'}});if(!response.ok)throw Error();const releases=await response.json();for(const release of releases)for(const asset of release.assets||[])if(/^DRCraft.*\.(exe|AppImage|tar\.gz)$/i.test(asset.name))total+=asset.download_count;if(releases.length<100)break}countNode.textContent=new Intl.NumberFormat('ru-RU').format(total);countStatus.textContent='Обновлено в '+new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})+' · автоматически';}catch{countStatus.textContent='GitHub временно не отвечает. Повторим автоматически.'}finally{checkingDownloads=false}}
downloads();
setInterval(downloads,60000);
window.addEventListener('focus',()=>downloads());
document.addEventListener('visibilitychange',()=>downloads());
document.querySelectorAll('#download .downloads a').forEach(link=>link.addEventListener('click',()=>{countStatus.textContent='Ожидаем обновление статистики GitHub…';setTimeout(()=>downloads(),60000)}));
async function ranking(){const node=$('ranking-list');if(!node)return;try{const r=await fetch('https://zxxdhxgeslsyzgyoeprm.supabase.co/rest/v1/rpc/site_playtime_rank',{method:'POST',headers:{apikey:'sb_publishable_cLgCasdVh3EOIh4ShhCh_A_7iI-QBiX','Content-Type':'application/json'},body:'{}'});if(!r.ok)throw Error();const rows=await r.json();node.replaceChildren();if(!rows.length)node.textContent='Пока нет участников рейтинга.';for(const [i,row] of rows.entries()){const el=document.createElement('div');el.className='ranking-row';for(const val of [i+1,row.nick,Math.floor(row.seconds/3600)+' ч '+Math.floor(row.seconds%3600/60)+' мин']){const cell=document.createElement('span');cell.textContent=val;el.append(cell)}node.append(el)}}catch{node.textContent='Рейтинг пока недоступен.'}}
ranking();

const copyDarslos = $('copy-darslos-address');
copyDarslos?.addEventListener('click',async()=>{
 const node=$('darslos-address');
 if(!node)return;
 try{await navigator.clipboard.writeText(node.textContent.trim());copyDarslos.textContent='Адрес скопирован';}
 catch{const selection=window.getSelection(),range=document.createRange();range.selectNodeContents(node);selection?.removeAllRanges();selection?.addRange(range);copyDarslos.textContent='Адрес выделен';}
 window.setTimeout(()=>{copyDarslos.textContent='Скопировать адрес';},2200);
});
