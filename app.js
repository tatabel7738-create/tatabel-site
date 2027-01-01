const $=s=>document.querySelector(s), main=$('main'), dialog=$('dialog')
let saved=new Set()
try{saved=new Set(JSON.parse(localStorage.tatabelFav||'[]'))}catch{}
const count=()=>$('#saved').innerHTML=heart+(saved.size||'')
function pop(html){
 $('#panel').innerHTML=links(html)
 dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
$('#menu').onclick=()=>pop('<h2>Каталог</h2>'+Object.keys(titles).filter(k=>!['saved','find'].includes(k)).map(k=>'<a href="#'+k+'">'+titles[k]+'</a>').join('')+'<hr><a href="#looks">Образы</a><a href="#size">Размеры</a><a href="#brand">О бренде</a>')
$('#search').onclick=()=>{
 pop('<h2>Поиск</h2><form><input aria-label="Поиск по каталогу" type="search" name="q" placeholder="Название, цвет или артикул…" autocomplete="off"><button class="buy">Найти</button></form>')
 $('form').onsubmit=e=>{e.preventDefault(); location.href=pageURL('find')+'?'+new URLSearchParams(new FormData(e.target));dialog.close()}
 $('input').focus()
}
function slide(el,n,show){
 let i=0,x
 function move(d){i=(i+d+n)%n;show(i)}
 el.querySelector('.prev').onclick=()=>move(-1)
 el.querySelector('.next').onclick=()=>move(1)
 el.ontouchstart=e=>x=e.touches[0].clientX
 el.ontouchend=e=>{let d=x-e.changedTouches[0].clientX;if(Math.abs(d)>55)move(Math.sign(d))}
 move(0)
 return index=>move(index-i)
}
let bannerTimer
function setupCarousel(){
 const hero=$('.hero')
 const link=hero.querySelector('a')
 const frames=[...link.querySelectorAll('picture')]
 const dots=[...hero.querySelectorAll('.dots button')]
 const play=hero.querySelector('.play')
 let current=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
 let start=null,swiped=false
 function schedule(){
  clearTimeout(bannerTimer)
  play.setAttribute('aria-label',paused?'Включить смену баннеров':'Приостановить смену баннеров')
  play.innerHTML=paused?'▶':'Ⅱ'
  if(!paused&&!start)bannerTimer=setTimeout(()=>show(current+1),5000)
 }
 function show(index){
  current=(index+frames.length)%frames.length
  frames.forEach((frame,i)=>{
   frame.classList.toggle('visible',i===current)
   dots[i].setAttribute('aria-current',i===current)
  })
  const key=frames[current].dataset.collection
  link.href=pageURL(key)
  link.setAttribute('aria-label',titles[key])
  schedule()
 }
 play.onclick=()=>{paused=!paused;schedule()}
 hero.querySelector('.prev').onclick=()=>show(current-1)
 hero.querySelector('.next').onclick=()=>show(current+1)
 dots.forEach((dot,i)=>dot.onclick=()=>show(i))
 hero.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault()
   show(current+(e.key==='ArrowLeft'?-1:1))
  }
 }
 link.onpointerdown=e=>{
  swiped=false
  start=[e.clientX,e.clientY]
  link.setPointerCapture(e.pointerId)
  clearTimeout(bannerTimer)
 }
 link.onpointercancel=()=>{start=null;schedule()}
 link.onpointerup=e=>{
  if(!start)return
  const dx=e.clientX-start[0],dy=e.clientY-start[1]
  start=null
  swiped=Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)
  if(swiped)show(current+(dx<0?1:-1))
  else schedule()
 }
 link.onclick=e=>{if(swiped&&e.detail)e.preventDefault();swiped=false}
 show(0)
}
function product(m){
 const photos=[m.cover,...m.photos.filter(p=>p!==m.cover)]
 const thumbs=[...document.querySelectorAll('.thumbs button')]
 const selectPhoto=slide($('.gallery'),photos.length,i=>{
 $('#big').innerHTML=img(photos[i],m.name)+'<small>'+(i+1)+' / '+photos.length+'</small>'
 thumbs.forEach((b,j)=>b.classList.toggle('active',j===i))
 })
 thumbs.forEach((b,j)=>b.onclick=()=>selectPhoto(j))
}
function catalog(k,q){
 const base=models.filter(m=>k==='saved'?saved.has(m.article):k==='find'?matchesQuery(m,q.get('q')||''):k==='new'?arrivals.includes(m.article):k==='all'||k===m.collection)
 const fields={collection:'Коллекция',color:'Цвет',fit:'Посадка'}
 const color=m=>m.attrs['Цвет']?.[0]||''
 const value=(m,f)=>f==='collection'?titles[m.collection]:f==='color'?color(m):norm(String(m.attrs['Тип посадки']||''))
 const filters=Object.keys(fields).map(f=>{
 const choices=[...new Set(base.map(m=>value(m,f)).filter(Boolean))]
 return choices.length<2?'':'<label>'+fields[f]+'<select name="'+f+'"><option value="">Все</option>'+choices.map(v=>'<option '+(v===q.get(f)?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
 }).join('')
 main.innerHTML=links(crumb+titles[k]+'</div><h1>'+titles[k]+'</h1><p id="query"></p><div class="layout"><details class="filter" '+(innerWidth>760?'open':'')+'><summary>Фильтр</summary>'+filters+'<button id="reset">Сбросить фильтры</button></details><div><div class="tools"><span aria-live="polite"></span><select name="sort" aria-label="Сортировка"><option value="">По умолчанию</option><option value="abc">По названию</option></select></div><div class="grid"></div></div></div>')
 if(k==='find')$('#query').textContent='Запрос «'+(q.get('q')||'')+'»'
 const sort=$('.tools select')
 sort.value=q.get('sort')||''
 function refresh(){
 const list=base.filter(m=>Object.keys(fields).every(f=>!q.get(f)||value(m,f)===q.get(f)))
 if(sort.value==='abc')list.sort((a,b)=>a.name.localeCompare(b.name,'ru'))
 $('.tools span').textContent='Моделей — '+list.length
 $('.grid').innerHTML=list.map(card).join('')||'<p class="empty">'+(k==='saved'&&!base.length?'В избранном пока пусто. Нажмите на сердечко рядом с понравившейся моделью.':k==='find'&&!base.length?'Модели не найдены. Попробуйте другой цвет или артикул.':'Нет моделей с такими параметрами. Сбросьте фильтры.')+' <a href="catalog.html">Открыть каталог →</a></p>'
 syncHearts()
 }
 document.querySelectorAll('select').forEach(s=>s.onchange=()=>{
 if(s.value)q.set(s.name,s.value);else q.delete(s.name)
 history.replaceState(null,'','#'+q)
 refresh()
 })
 $('#reset').onclick=()=>{document.querySelectorAll('select').forEach(s=>{s.value='';s.onchange()})}
 refresh()
}
document.addEventListener('click',e=>{
 if(e.target.closest('.skip')){e.preventDefault();main.focus();return}
 if(e.target.closest('a'))dialog.close()
 const b=e.target.closest('.fav')
 if(!b)return
 const id=b.dataset.id
 if(saved.has(id))saved.delete(id);else saved.add(id)
 try{localStorage.tatabelFav=JSON.stringify([...saved])}catch{}
 count();b.setAttribute('aria-pressed',saved.has(id))
 if(key==='saved')initCatalog()
})

function syncHearts(){
 document.querySelectorAll('.fav').forEach(b=>b.setAttribute('aria-pressed',saved.has(b.dataset.id)))
}
const key=document.body.dataset.page
function initCatalog(){
 const q=new URLSearchParams(location.search)
 for(const [k,v] of new URLSearchParams(location.hash.slice(1)))if(k!=='q')q.set(k,v)
 catalog(key,q)
}
const legacy=location.hash.slice(1).split('?')[0]
if(key==='home' && (Object.hasOwn(pages,legacy)||models.some(m=>m.article===legacy))){
 location.replace(pageURL(legacy)+(legacy==='find'?location.hash.slice(5):''))
}else if(key==='home')setupCarousel()
else if(Object.hasOwn(titles,key))initCatalog()
else if($('.gallery'))product(models.find(m=>m.article===key))
count()
syncHearts()
