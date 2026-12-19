import '../stylesheets/foundation.css'
import '../stylesheets/components.css'
import '../stylesheets/cases.css'
import './menu'

const rows = document.querySelector('.rows')
const projects = [...rows.children]
const rail = document.querySelector('.rail')
const title = document.querySelector('.hint a')
const hint = document.querySelector('.hint span')
const mobile = matchMedia('(max-width:740px)')
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const order=[0,5,1,8,11,2,7,4,10,12,6,3,9]
const hero=rail.closest('.hero')
const cards=[]
let active=null, touching=false
function select(card){
  if(card===active)return
  active?.classList.remove('selected')
  active=card
  hint.hidden=!!card
  title.hidden=!card
  if(card){
    card.classList.add('selected')
    title.href=card.href
    const description=document.createElement('small')
    description.textContent=card.firstElementChild.dataset.caption
    title.replaceChildren(card.getAttribute('aria-label'),description)
  }
  resume()
}
function instructions(){
  hint.textContent=mobile.matches?'Коснитесь обложки, чтобы выбрать проект':'Наведите на работу, чтобы посмотреть проект'
}
mobile.onchange=instructions
instructions()

// Both halves share the same clock and meet at the viewport midpoint.
for(const side of [-1,1]){
  order.forEach((id,index)=>{
    const row=projects[id]
    const link=document.createElement('a')
    link.hidden=true
    link.href=row.href
    link.setAttribute('aria-label',row.querySelector('h3').textContent)
    link.append(row.querySelector('img').cloneNode())
    link.firstElementChild.onload=()=>{if(link===active)resume()}
    link.draggable=false
    link.onpointermove=e=>{
      if(e.pointerType==='mouse'&&hero.classList.contains('ready'))select(link)
    }
    link.onfocus=()=>{if(link.matches(':focus-visible'))select(link)}
    rail.append(link)
    cards.push({link,side,slot:(index+(side===1?6:0))%order.length})
  })
}
// Decode each original once. The bundled preview stays visible if the CDN is unavailable.
projects.forEach(row=>{
  const preview=row.querySelector('img')
  const original=new Image()
  original.src=preview.dataset.cover
  original.decode().then(()=>{
    for(const image of [preview,...cards.map(c=>c.link.firstElementChild)]){
      if(image.dataset.cover===original.src)image.src=original.src
    }
  }).catch(()=>{})
})
const intro=720
let speed=1,phase=0
let width,height,elapsed=0,last=0,frame=0,visible=true,loaded=false
const clamp=x=>Math.min(1,Math.max(0,x))
// Round all four corners along the sloping edges of each perspective panel.
function panelClip(w,h,t,side){
  const tilt=h*Math.min(.09,t*.0165)
  const left=side>0?tilt:0, right=tilt-left
  const r=Math.min(w*.08,h*.025,3)
  const dy=(right-left)*r/w
  return `path("M0 ${left+r} Q0 ${left} ${r} ${left+dy}
    L${w-r} ${right-dy} Q${w} ${right} ${w} ${right+r}
    V${h-right-r} Q${w} ${h-right} ${w-r} ${h-right+dy}
    L${r} ${h-left-dy} Q0 ${h-left} 0 ${h-left-r} Z")`.replace(/\n/g,' ')
}
function render(){
  const p=reduced.matches?1:clamp(elapsed/intro)
  const open=1-Math.pow(1-p*p,4)
  const spread=mobile.matches?1.26:1
  const edge=t=>width*spread*(.034*t+.00096*t*t*t)
  // Keep the black lip above and below the emerging covers, never between them.
  if(p<1||render.backingWidth!==width||render.backingHeight!==height){
    const x=width/2,y=height/2
    const half=width*(.42+.08*open)
    const end=height*.13,mid=height*.065+Math.min(2,height*.005)
    const l=x-half,r=x+half,k=3
    const path=`M${l} ${y-end+k} Q${l} ${y-end} ${l+k} ${y-end}
      C${x-half*.6} ${y-mid} ${x-half*.4} ${y-mid} ${x} ${y-mid}
      S${x+half*.6} ${y-mid} ${r-k} ${y-end}
      Q${r} ${y-end} ${r} ${y-end+k} V${y+end-k}
      Q${r} ${y+end} ${r-k} ${y+end}
      C${x+half*.6} ${y+mid} ${x+half*.4} ${y+mid} ${x} ${y+mid}
      S${x-half*.6} ${y+mid} ${l+k} ${y+end}
      Q${l} ${y+end} ${l} ${y+end-k} Z`
    rail.style.setProperty('--backing','path("'+path.replace(/\n/g,' ')+'")')
    render.backingWidth=p===1?width:null
    render.backingHeight=height
  }
  const size=t=>height*(.13+.83*Math.pow(t/6.6,2.7))
  for(const card of cards){
    const {link,slot,side}=card
    const t=(slot+phase)%order.length
    const inner=edge(Math.max(0,t-1))*open
    const outer=edge(t)*open
    const show=t<8 && inner<width/2 && outer>inner
    if(!show){
      link.hidden=true
      continue
    }
    link.hidden=false
    const baseWidth=outer-inner+2
    const baseHeight=size(t)*(.32+.68*open)
    const focus=card.focus||0
    const center=side*(inner+outer)/2
    let w=baseWidth,h=baseHeight,tilt=t
    if(focus && t<3.5){
      // A new cover can be only a sliver wide. Reveal its native aspect
      // ratio over the adjacent panels without changing their positions.
      const image=link.firstElementChild
      const ratio=image.naturalWidth/image.naturalHeight||1
      const fullWidth=Math.min(width*(mobile.matches ? .64 : .23),height*.48*ratio,360)
      w+=(fullWidth-w)*focus
      h+=(fullWidth/ratio-h)*focus
      tilt*=1-focus
    }else{
      const lift=1+focus*Math.min(.6,60/h)
      w*=lift
      h*=lift
    }
    link.style.zIndex=link===active?120:focus>.01?10+Math.round(100*focus):Math.floor(t)+1
    link.style.width=w+'px'
    link.style.height=h+'px'
    link.style.transform='translate3d('+(center-w/2)+'px,'+(-h/2)+'px,0)'
    link.style.clipPath=panelClip(w,h,tilt,side)
    card.inner=inner
    card.x=side*outer
  }
  hero.classList.toggle('ready',p===1)
}
function tick(now){
  frame=0
  if(!loaded||!visible)return
  const dt=last?Math.min(48,now-last):0
  last=now
  elapsed+=dt
  const target=active?0:1
  speed+=(target-speed)*(1-Math.exp(-dt/(active?80:210)))
  if(speed<.002&&active)speed=0
  if(!reduced.matches&&elapsed>=intro){
    // Keep a selected cover at the screen edge from drifting out during braking.
    const selected=active&&cards.find(card=>card.link===active)
    const remaining=selected?Math.max(0,width/2-selected.inner):Infinity
    phase=(phase+speed*dt/3200*Math.min(1,remaining/(width*.012)))%order.length
  }
  let settling=false
  for(const card of cards){
    const goal=Number(card.link===active)
    const value=(card.focus||0)-goal
    card.focus=goal+(reduced.matches||Math.abs(value)<.001?0:value*Math.exp(-dt/115))
    settling ||= card.focus!==goal
  }
  render()
  if(!reduced.matches&&(speed||settling||elapsed<intro))frame=requestAnimationFrame(tick)
}
function resume(){
  if(!frame){last=0;frame=requestAnimationFrame(tick)}
}
new ResizeObserver(()=>{
  width=rail.clientWidth
  height=rail.clientHeight
  resume()
}).observe(rail)
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  resume()
}).observe(rail)
reduced.onchange=resume
Promise.all(projects.map(row=>row.querySelector('img').decode().catch(()=>{}))).then(()=>{
  width=rail.clientWidth
  height=rail.clientHeight
  loaded=true
  hero.classList.add('playing')
  resume()
})
function release(){select(null)}
hero.onpointermove=e=>{
  if(e.pointerType==='mouse'&&active&&!e.target.closest('.rail a,.hint,.steps')&&e.clientY<rail.getBoundingClientRect().top+height/2)release()
}
hero.onpointerleave=e=>{if(e.pointerType==='mouse')release()}
hero.onfocusout=e=>{if(!hero.contains(e.relatedTarget))release()}
function step(delta){
  const shown=cards.filter(c=>!c.link.hidden).sort((a,b)=>a.x-b.x)
  if(!shown.length)return
  const i=shown.findIndex(c=>c.link===active)
  select(shown[(i<0?(delta>0?0:shown.length-1):(i+delta+shown.length)%shown.length)].link)
}
let start=null,swiped=false
rail.onpointerdown=e=>{touching=e.pointerType!=='mouse';swiped=false;start=e.clientX}
rail.onpointerup=e=>{
  if(start!==null&&Math.abs(e.clientX-start)>28){
    swiped=true
    step(e.clientX<start?1:-1)
  }
  start=null
}
rail.onpointercancel=()=>{start=null}
rail.onclick=e=>{
  const card=e.target.closest('a')
  if(swiped&&e.detail){e.preventDefault();swiped=false}
  else if(card&&touching&&e.detail&&card!==active){e.preventDefault();select(card)}
}
rail.onkeydown=e=>{
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault()
    step(e.key==='ArrowRight'?1:-1)
    active?.focus({preventScroll:true})
  }
}
document.querySelectorAll('.steps button').forEach((b,i)=>b.onclick=()=>step(i?1:-1))
const modes=document.querySelector('.filters')
const sub=document.createElement('div')
sub.className='filters sub'
modes.after(sub)
const alphabet=[4,10,11,0,6,7,9,3,8,2,5,1,12]
let highlighted=null, hoverTimer
function highlight(row){
  clearTimeout(hoverTimer)
  if(row===highlighted)return
  highlighted?.classList.remove('show')
  highlighted=row
  row?.classList.add('show')
}
const entrances=new WeakMap()
function display(items){
  highlight(null)
  for(const row of rows.children)entrances.get(row)?.cancel()
  rows.replaceChildren(...items)
  items.forEach((row,i)=>{
    row.querySelector('.num').textContent='('+String(i+1).padStart(2,'0')+')'
    if(!reduced.matches)entrances.set(row,row.animate([{opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0'}],{duration:320,delay:i*20,fill:'backwards'}))
  })
  const n=items.length
  document.querySelector('.heading span').textContent=n+(n===1?' кейс':n<5?' кейса':' кейсов')
}
function mark(group,chosen){
  for(const b of group.children)b.setAttribute('aria-pressed',String(b===chosen))
}
;[...modes.children].forEach((button,i)=>button.onclick=()=>{
  mark(modes,button)
  sub.replaceChildren()
  display(i===1?alphabet.map(id=>projects[id]):projects)
  if(i<2)return
  const field=row=>i===2?row.querySelector('.tag').textContent:row.dataset.sector
  const labels=i===2?[...new Set(projects.map(field))]:["Морские перевозки","Промышленность","Здоровье и фитнес","Финансы","Недвижимость","Музыка","Образование","Ритейл и аренда","Дейтинг"]
  ;[i===2?'Все услуги':'Все индустрии',...labels].forEach((name,j)=>{
    const b=document.createElement('button')
    const items=j?projects.filter(r=>field(r)===name):projects
    b.textContent=name+(j&&i===3?' / '+String(items.length).padStart(2,'0'):'')
    b.setAttribute('aria-pressed',String(!j))
    b.onclick=()=>{mark(sub,b);display(items)}
    sub.append(b)
  })
})
projects.forEach(row=>{
  row.onpointerenter=e=>{
    if(e.pointerType!=='mouse')return
    clearTimeout(hoverTimer)
    hoverTimer=setTimeout(()=>highlight(row),90)
  }
  row.onfocus=()=>{if(row.matches(':focus-visible'))highlight(row)}
  row.onblur=()=>{if(highlighted===row)highlight(null)}
})
rows.onpointerleave=()=>highlight(rows.querySelector('.project:focus-visible'))
// Open the matching catalogue selection from the home page.
const industry=new URLSearchParams(location.search).get('industry')
if(industry&&projects.some(row=>row.dataset.sector===industry)){
  modes.children[3].click()
  Array.from(sub.children).find(button=>button.textContent.startsWith(industry+' / '))?.click()
  requestAnimationFrame(()=>document.getElementById('catalog').scrollIntoView({behavior:'instant'}))
}
