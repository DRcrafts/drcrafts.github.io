const grid=document.querySelector('#news .news-grid');
async function loadNews(){
 try{
  const res=await fetch('news.json',{cache:'no-store'});if(!res.ok)throw Error();
  const list=await res.json();if(!Array.isArray(list))throw Error();
  try{const remote=await fetch('https://zxxdhxgeslsyzgyoeprm.supabase.co/rest/v1/rpc/site_news_list',{method:'POST',headers:{apikey:'sb_publishable_cLgCasdVh3EOIh4ShhCh_A_7iI-QBiX','Content-Type':'application/json'},body:'{}'});if(remote.ok){const rows=await remote.json();if(Array.isArray(rows))list.unshift(...rows.map(n=>({...n,date:new Date(n.created_at).toLocaleDateString('ru-RU'),category:'Новости'})))}}catch{}
  const cards=list.map(n=>{
   const article=document.createElement('article');
   if(typeof n.image==='string'&&(/^(?:news-images\/)?[a-zA-Z0-9_-]+\.(?:png|jpg|jpeg|webp)$/.test(n.image)||/^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(n.image))){
    const img=document.createElement('img');img.src=n.image;img.alt='';img.loading='lazy';img.className='news-cover';article.append(img);
   }
   const body=document.createElement('div');body.className='news-body';
   const meta=document.createElement('span');meta.className='eyebrow';meta.textContent=[n.date,n.category].filter(Boolean).join(' · ');
   const h=document.createElement('h3');h.textContent=n.title;
   const p=document.createElement('p');p.textContent=n.body;body.append(meta,h,p);article.append(body);return article;
  });grid.replaceChildren(...cards);
 }catch{}
}
if(grid)loadNews();
document.addEventListener('drcraft-news-updated',loadNews);
