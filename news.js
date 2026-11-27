const grid=document.querySelector('#news .news-grid');
async function loadNews(){
 try{
  const res=await fetch('news.json',{cache:'no-store'});if(!res.ok)throw Error();
  const list=await res.json();if(!Array.isArray(list))throw Error();
  const cards=list.map(n=>{
   const article=document.createElement('article');
   if(typeof n.image==='string'&&/^(?:news-images\/)?[a-zA-Z0-9_-]+\.(?:png|jpg|jpeg|webp)$/.test(n.image)){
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

