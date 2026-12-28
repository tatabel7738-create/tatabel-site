const get=id=>document.getElementById(id);
function add(parent,tag,text='',cls=''){
 const el=document.createElement(tag);el.textContent=text;el.className=cls;parent.append(el);return el
}
function field(v){return Array.isArray(v)?v.join(', '):String(v??'')}
function gallery(card,m){
 const photos=m.photos.includes(m.cover)?[m.cover,...m.photos.filter(path=>path!==m.cover)]:m.photos;
 const frame=add(card,'div','','gallery');
 const img=add(frame,'img');img.loading='lazy';img.decoding='async';img.width=900;img.height=1200;
 let i=0;
 const count=add(frame,'span','','counter');count.setAttribute('aria-live','polite');
 function show(delta){
  i=(i+delta+photos.length)%photos.length;
  img.src=photos[i];img.alt=m.name+' · фото '+(i+1);
  count.textContent=(i+1)+' / '+photos.length;
 }
 show(0);
 if(photos.length<2)return;
 for(const d of [-1,1]){
  const btn=add(frame,'button',d===1?'→':'←',d===1?'next':'prev');
  btn.setAttribute('aria-label',(d===1?'Следующее фото · ':'Предыдущее фото · ')+m.name);
  btn.onclick=()=>show(d);
 }
 let start;
 img.ontouchstart=e=>{start=e.touches[0]};
 img.ontouchend=e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start.clientX;
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY))show(dx<0?1:-1);start=null};
}
function render(){
 const box=get('products');
 if(!box)return;
 box.replaceChildren();
 const items=models.filter(m=>m.collection===document.body.dataset.group);
 get('notice').textContent='Моделей в коллекции · '+items.length+'. Наличие размеров и актуальную цену проверяйте на Wildberries.';
 for(const m of items){
  const card=add(box,'div','','card');
  gallery(card,m);
  add(card,'small','WB '+m.article);
  add(card,'h3',m.name);
  const d=add(card,'details');add(d,'summary','Характеристики');
  const dl=add(d,'dl');
  for(const [k,v] of Object.entries(m.attrs)){
   if(!field(v))continue;
   add(dl,'dt',k);add(dl,'dd',field(v));
  }
  const link=add(card,'a','Смотреть на Wildberries ↗','button');link.href=m.url;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label',m.name+' · WB '+m.article+' (новая вкладка)');
 }
}
render();
