const titles={all:'Смотреть все',skirts:'Трикотажные и замшевые юбки',silk:'Шёлковые юбки',shorts:'Юбки-шорты',saved:'Избранное',find:'Поиск'}
const heart='<svg viewBox="0 0 24 24"><path d="M12 21 3 12C-3 4 7 0 12 6 17 0 27 4 21 12Z"/></svg>'
const img=(src,alt='',lazy=false)=>'<img width="900" height="1200" '+(lazy?'loading="lazy"':'')+' src="'+src+'" alt="'+alt+'">'
const favorite=m=>'<button class="fav" aria-label="В избранное" data-id="'+m.article+'" aria-pressed="'+false+'">'+heart+'</button>'
function card(m){
 return '<article><a href="'+pageURL(m.article)+'"><div class="photo">'+img(m.cover,'',true)+img(m.photos.find(x=>x!==m.cover)||m.cover,'',true)+'</div>'+m.name+'</a>'+favorite(m)+'</article>'
}
function arrows(){return '<button class="prev" aria-label="Назад">‹</button><button class="next" aria-label="Вперёд">›</button>'}
const campaigns=[
 {key:'silk',desktop:'TATABEL_desktop.jpg',mobile:'TATABEL_mobile.jpg'},
 {key:'skirts',desktop:'skirts-desktop.png',mobile:'skirts-mobile.png'},
 // {key:'new',desktop:'new-desktop.jpg',mobile:'new-mobile.jpg',articles:['АРТИКУЛ']},
]
const arrivals=campaigns.find(c=>c.key==='new')?.articles||[]
if(arrivals.length)titles.new='Новинки'
function carouselMarkup(){
 const slides=campaigns.filter(c=>c.key!=='new'||arrivals.length)
 const images=slides.map(({key,mobile,desktop},i)=>
  `<picture data-collection="${key}" class="${i?'':'visible'}"><source media="(max-width:760px)" srcset="banners/${mobile}"><img src="banners/${desktop}" fetchpriority="${i?'auto':'high'}" width="2400" height="1200" alt="" draggable="false"></picture>`).join('')
 const dots=slides.map(({key})=>`<button aria-label="${titles[key]}"></button>`).join('')
 return `<section class="hero" aria-label="Коллекции TATABEL"><a href="silk-skirts.html" aria-label="Шёлковые юбки" draggable="false">${images}</a>${arrows()}<div class="dots">${dots}</div><button class="play"></button></section>`
}

const pages={home:'index',all:'catalog',silk:'silk-skirts',skirts:'skirts',shorts:'skirt-shorts',looks:'style-guide',size:'size-guide',brand:'about',faq:'faq',saved:'favorites',find:'search',new:'new'}
function pageURL(key){return (pages[key]||'product-'+key)+'.html'}
function links(html){
 return html.replace(/href="#([a-z0-9]+)"/g,(match,k)=>k==='main'?match:'href="'+pageURL(k)+'"')
}
const crumb='<div class="crumb"><a href="#home">Главная</a>　/　<a href="#all">Каталог</a>　/　'
const norm=s=>s.toLowerCase().replaceAll('ё','е').trim()
function matchesQuery(m,query){
 const words=norm(m.name+' '+(m.attrs['Цвет']||[]).join(' ')+' '+titles[m.collection]+' '+m.article).split(/[^а-яa-z0-9]+/u)
 return norm(query).split(/[\s-]+/).every(term=>{
  const root=term.length>4?term.replace(/(ая|ые|ой|ую|ый|ие|яя|ий|и|а)$/,''):term.replace(/^юбк[аи]$/,'юбк')
  return words.some(w=>w.startsWith(root))
 })
}

if(typeof module!=='undefined')module.exports={heart,titles,pages,pageURL,links,card,carouselMarkup,arrows,favorite,img,crumb,campaigns,arrivals}
