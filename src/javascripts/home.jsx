import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import './menu'
import {SectorScene,useEntrance} from './SectorScene.jsx'
import '../stylesheets/foundation.css'
import '../stylesheets/components.css'
import '../stylesheets/technologies.css'
import '../stylesheets/home.css'
import '../stylesheets/choice-tabs.css'
import {Contact} from './CaseBlocks.jsx'
import {mount} from './mark/scene'
import Sea from './Sea.jsx'
import tankerPhoto from '../assets/home/media/tanker.webp?texture'
import data from './home-data.json'

const {hero,sectors,themes,services,projects,industries,awards:a}=data
const images=require.context('../assets/home',false,/([0-9]\.png|(wda|awwwards|clients|runet)\.svg)$/)
const src=name=>images('./'+name+(/^(clients|wda|awwwards|runet)$/.test(name)?'.svg':'.png'))
const catalogue=name=>'cases.html?industry='+encodeURIComponent(name)+'#catalog'

const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const covers=require.context('../assets/home/media',false,/\.jpg$/)
const films=[new URL('../assets/home/media/powerdot.mp4',import.meta.url).href,
  new URL('../assets/home/media/fleet.mp4',import.meta.url).href]

class VisualBoundary extends React.Component {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?this.props.fallback:this.props.children}
}

function Mark(){
  const canvas=useRef(null)
  useEffect(()=>mount(canvas.current,reducedMotion),[])
  return <div className="mark-scene" role="img" aria-label="КОД9"><canvas ref={canvas} aria-hidden="true"/></div>
}

function Hero(){
  return <div className="night">
    <div className="home-intro">
      <VisualBoundary fallback={<div className="mark-scene" role="img" aria-label="КОД9"/>}><Mark/></VisualBoundary>
      <div className="wrap intro-copy">
        <h1>{hero[0]}</h1>
        <p>{hero[1]}</p>
      </div>
    </div>
    <div className="clients">{Array.from({length:6},(_,i)=>
      <img key={i} src={src('clients')} alt={i?'':'Pure, Renault, Standard Chartered, Techstars'}/>)}</div>
  </div>
}

function Choices({names,index,select}){
  return <div className="choices">{names.map((name,i)=>
    <button key={name} aria-pressed={i===index} onClick={e=>{
      select(i)

    }}>{name}</button>)}</div>
}

const sectorCovers=['1','4','0','realty','3']
function Expertise(){
  const [index,select]=useState(0)
  const start=useRef(null)
  const section=useRef(null)
  useEntrance(section,index,reducedMotion)
  const d=sectors[index]
  const poster=covers('./'+sectorCovers[index]+'.jpg')
  function swipe(e){
    if(!start.current)return
    const dx=e.clientX-start.current.x,dy=e.clientY-start.current.y
    start.current=null
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){
      const next=(index+themes.length-Math.sign(dx))%themes.length
      e.currentTarget.closest('section').querySelectorAll('.choices button')[next].click()
    }
  }
  return <section ref={section} className="expertise" aria-labelledby="expertise-title">
    <div className="wrap sector-nav">
      <h2 id="expertise-title">Технологии для бизнеса</h2>
      <Choices names={themes} index={index} select={select}/>
    </div>
    <div className="sector swap" key={index}>
      <div className="wrap sector-head">
        <h3 aria-live="polite">{d[0]}</h3>
        <div><p>{d[2]}</p>
          <a href={catalogue(index===4?'Музыка':themes[index])}>Проекты в этой сфере</a>
        </div>
      </div>
      <div className="sector-frame"><div className="sector-media" onPointerDown={e=>{start.current={x:e.clientX,y:e.clientY}}}
        onPointerCancel={()=>{start.current=null}} onPointerUp={swipe}>
        {index===0&&<svg width="0" height="0" aria-hidden="true"><filter id="fleet-detail" colorInterpolationFilters="sRGB" x="0%" y="0%" width="100%" height="100%">
          <feConvolveMatrix order="3" kernelMatrix="0 -.32 0 -.32 2.28 -.32 0 -.32 0" preserveAlpha="true"/>
        </filter></svg>}
        {index===0||index===2?<Film url={films[index===0?1:0]} poster={poster} controls/>:
          <SectorScene index={index} poster={poster} reduced={reducedMotion}/>}
      </div></div>
      <div className="wrap features">{[0,1,2,3].map(i=><div key={i}>
        <h4>{d[3+i*2]}</h4>
        <p>{d[4+i*2]}</p>
      </div>)}</div>
    </div>
  </section>
}

const cases=['powerdot.html',...['cifrovoj-dokumentooborot','ai-analitik','tuttii','tavrida-electric'].map(slug=>'https://code9.studio/cases/'+slug)]
const descriptions=['Разработали приложения для iOS и Android, серверную часть, интеграции и часть прошивки мышечного стимулятора.','Электронные судовые документы и сбор данных с бортовых устройств.','Собирает данные из разных систем и отвечает на вопросы команды в Slack.','Музыкальный редактор для создания ремиксов на iPhone.','Чек-листы для сборки оборудования и веб-панель для контроля работ.']

function Film({url,poster,controls=false}){
  const [playing,setPlaying]=useState(false)
  const manual=useRef(null)
  const film=useRef(null)
  useEffect(()=>{
    const video=film.current
    if(!video)return
    let visible=false
    function sync(){
      if(visible&&(manual.current??!reducedMotion.matches)&&!document.hidden)video.play().catch(()=>{})
      else video.pause()
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.intersectionRatio>=.18
      sync()
    },{threshold:[0,.18]})
    observer.observe(video)
    reducedMotion.addEventListener('change',sync)
    document.addEventListener('visibilitychange',sync)
    return ()=>{
      observer.disconnect()
      reducedMotion.removeEventListener('change',sync)
      document.removeEventListener('visibilitychange',sync)
      video.pause()
    }
  },[])
  return <>
    <video ref={film} src={url} poster={poster} muted playsInline loop preload="none" aria-hidden="true"
      onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)}/>
    {controls&&<button className="film-toggle" aria-label={playing?'Приостановить видео':'Воспроизвести видео'}
      onClick={()=>{
        const video=film.current
        manual.current=video.paused
        if(video.paused)video.play().catch(()=>{})
        else video.pause()
      }}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d={playing?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 3v18l15-9z'}/>
      </svg>
    </button>}
  </>
}

const previews=[...films,null,
  new URL('../assets/mobile/tuttii.webm',import.meta.url).href,
  new URL('../assets/mobile/tavrida.webm',import.meta.url).href]

function Satellite({cover}){
  return <svg className="satellite-scene" viewBox="0 0 480 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x2=".3" y2="1"><stop stopColor="#fff8f4"/><stop offset="1" stopColor="#d48997"/></linearGradient>
      <clipPath id="orbit"><path d="M56 77L61 59 82 53 89 46 99 48 121 42 116 62 112 62 111 75 102 81 93 73 81 67Z"/></clipPath>
      <clipPath id="gas-ship"><path d="M53 224L102 203 112 203 113 190 135 190 140 166 144 190 158 193 Q161 156 203 156L236 149Q249 141 279 145L309 140Q321 129 361 133L367 116 390 112 393 81 416 70 447 78 450 95 466 106 469 158 500 153V290H52Z"/></clipPath>
    </defs>
    <rect width="480" height="270" fill="url(#sky)"/>
    <g className="data-waves" stroke="white" fill="none">
      {[0,1,2].map(i=><path key={i} opacity=".58" strokeWidth=".8" d={`M-70 ${126+i*44} Q78 ${-25+i*94} 196 ${70+i*21} T530 ${35+i*42}`}/>)}
    </g>
    <g className="orbiter"><image href={cover} width="480" height="270" clipPath="url(#orbit)"/></g>
    <g className="carrier"><image href={cover} width="480" height="270" clipPath="url(#gas-ship)"/></g>
  </svg>
}

function ProjectMedia({index}){
  const cover=covers('./'+index+'.jpg')
  const film=useRef(null)
  useEffect(()=>{
    const v=film.current
    if(!v)return
    const link=v.closest('a')
    function start(e){
      if(e.pointerType==='touch'||reducedMotion.matches)return
      v.play().catch(()=>{})
    }
    function stop(){v.pause();v.classList.remove('playing')}
    link.addEventListener('pointerenter',start)
    link.addEventListener('pointerleave',stop)
    return ()=>{
      link.removeEventListener('pointerenter',start)
      link.removeEventListener('pointerleave',stop)
      stop()
    }
  },[])
  return <figure>
    {index===2?<Satellite cover={cover}/>:<>
      <img src={cover} alt="" loading="lazy"/>
      <video ref={film} src={previews[index]} muted loop playsInline preload="none" aria-hidden="true"
        onPlaying={e=>{if(!e.currentTarget.paused)e.currentTarget.classList.add('playing')}}/>
    </>}
  </figure>
}

function Gallery(){
  const rail=useRef(null)
  useEffect(()=>{
    const track=rail.current
    const frame=track.parentElement
    const stage=frame.parentElement
    const strip=track.querySelector('.case-strip')
    const cards=Array.from(strip.querySelectorAll('.feature-case'))
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    const clamp=value=>Math.max(0,Math.min(1,value))
    let raf=0,lastTime=0
    const heights=[]
    function update(time){
      raf=0
      const style=getComputedStyle(frame)
      const pinned=style.position==='sticky'
      const width=frame.clientWidth
      const height=frame.offsetHeight
      const distance=pinned?Math.max(0,track.scrollWidth-width):0
      const offset=pinned?parseFloat(style.top)-stage.getBoundingClientRect().top:0
      const x=Math.min(distance,Math.max(0,offset))
      const bounds=pinned?null:strip.getBoundingClientRect()
      // The first project rises as the section enters. Its neighbours rise
      // over one panel width, following the same curve in either direction.
      const progress=cards.map((card,i)=>{
        if(reduced.matches)return 1
        if(pinned)return clamp(i ? (width+x-card.offsetLeft)/card.offsetWidth : 1+offset/(height*.78))
        const vertical=clamp((window.innerHeight-bounds.top)/Math.min(bounds.height,window.innerHeight*.8))
        const horizontal=clamp((bounds.right-card.getBoundingClientRect().left)/card.offsetWidth)
        return Math.min(vertical,horizontal)
      })
      stage.style.height=pinned?height+distance+'px':''
      track.style.transform=pinned?'translate3d(-'+x+'px,0,0)':''
      // Time-based damping smooths mouse-wheel steps without intercepting scroll.
      const blend=1-Math.exp(-Math.min(48,time-lastTime)/90)
      lastTime=time
      cards.forEach((card,i)=>{
        const t=progress[i]
        const target=(1-t)*(1-t)*(1+2*t)*(pinned?height:bounds.height)
        const current=heights[i]??target
        const next=current+(target-current)*blend
        const moving=!reduced.matches&&Math.abs(next-target)>.25
        heights[i]=moving?next:target
        card.style.setProperty('--drop',heights[i]+'px')
        if(moving)schedule()
      })
    }
    function schedule(){if(!raf)raf=requestAnimationFrame(update)}
    update(performance.now())
    strip.addEventListener('scroll',schedule)
    reduced.addEventListener('change',schedule)
    window.addEventListener('scroll',schedule)
    window.addEventListener('resize',schedule)
    return ()=>{
      cancelAnimationFrame(raf)
      strip.removeEventListener('scroll',schedule)
      reduced.removeEventListener('change',schedule)
      window.removeEventListener('scroll',schedule)
      window.removeEventListener('resize',schedule)
    }
  },[])
  return <div className="gallery">
    <div className="gallery-title"><h2>Избранные проекты</h2><a className="pill" href="cases.html">Все кейсы</a><small>Листайте вбок</small></div>
    <div className="gallery-frame">
    <div className="rail" ref={rail} onFocus={e=>{
      if(e.target.matches(':focus-visible')&&getComputedStyle(rail.current.parentElement).position==='sticky'){
        const frame=rail.current.parentElement
        const panel=e.target.closest(".offerings,.feature-case,.all")
        window.scrollBy({top:panel.getBoundingClientRect().left+frame.scrollLeft+frame.parentElement.getBoundingClientRect().top-parseFloat(getComputedStyle(frame).top),behavior:'instant'})
        frame.scrollLeft=0
      }
    }}>
      <div className="case-strip">
      <div className="all"><h2>Избранные проекты</h2><a href="cases.html">Смотреть все кейсы</a></div>
      {projects.map(([name,...tags],i)=><a className="feature-case" key={name} href={cases[i]}>
        <ProjectMedia index={i}/>
        <div>{name}<p>{descriptions[i]}</p><div>{tags.map(tag=><span key={tag}>{tag}</span>)}</div></div>
      </a>)}
      <div className="all"><a href="cases.html">Смотреть все кейсы</a></div>
      </div>
      <Services/>
    </div>
  </div></div>
}

function Services(){
  const [index,select]=useState(0)
  const [name,body,cta]=services[index]
  const move=step=>select((index+step+services.length)%services.length)
  return <section className="wrap offerings">
    <h2>УСЛУГИ</h2>
    <a className="pill" href={index?'services.html#service-'+(index+1):'mobile.html'}>{cta}</a>
    <Choices names={services.map(s=>s[0])} index={index} select={select}/>
    <div className="swap" key={index}><h3>{name}</h3><p>{body}</p><img src={src('service'+index)} loading="lazy" alt=""/></div>
    <div className="steps"><button aria-label="Предыдущая услуга" onClick={()=>move(-1)}/><button aria-label="Следующая услуга" onClick={()=>move(1)}/></div>
  </section>
}

// Mixkit Free Stock Video 42268, Loving couple meets and embraces.
const meeting=new URL('../assets/home/media/meeting.webm',import.meta.url).href

function Fleet(){
  const ref=useRef(null)
  const [active,show]=useState(false)
  useEffect(()=>{
    const panel=ref.current
    const stage=panel.firstElementChild
    const clamp=n=>Math.min(1,Math.max(0,n))
    let pending=0
    function draw(){
      pending=0
      const {top,height}=panel.getBoundingClientRect()
      const pin=parseFloat(getComputedStyle(stage).top)||0
      const progress=clamp((pin-top)/Math.max(1,height-stage.offsetHeight))
      const mix=clamp((progress-.22)/.53)
      const fade=mix*mix*(3-2*mix)
      panel.style.setProperty('--mix',fade)
      panel.style.setProperty('--drift',clamp((innerHeight-top)/(innerHeight+height*.32))-.5)
      show(reducedMotion.matches||mix>0)
    }
    function schedule(){if(!pending)pending=requestAnimationFrame(draw)}
    draw()
    window.addEventListener('scroll',schedule)
    window.addEventListener('resize',schedule)
    reducedMotion.addEventListener('change',schedule)
    return ()=>{
      cancelAnimationFrame(pending)
      window.removeEventListener('scroll',schedule)
      window.removeEventListener('resize',schedule)
      reducedMotion.removeEventListener('change',schedule)
    }
  },[])
  return <div className="stories" ref={ref}><div className="story-stage">
    <figure className="fleet">
      <VisualBoundary fallback={<img src={tankerPhoto} alt="Танкер в открытом море"/>}><Sea reduced={reducedMotion}/></VisualBoundary>
      <figcaption className="wrap">
        <h2>Цифровые процессы<br/>на 70+ судах</h2>
        <p>Экипажи оформляют наряды-допуски на планшетах. Береговая команда видит статус работ и получает отчёты с судов.</p>
      </figcaption>
    </figure>
    <figure className="meeting">
      {active?<Film url={meeting} poster={covers('./meeting.jpg')}/>:<img src={covers('./meeting.jpg')} alt="" loading="lazy"/>}
      <figcaption className="wrap"><h2>{a[0]}</h2><p>человек ежедневно знакомятся и находят пару в дейтинг-сервисах, которые мы разработали.</p></figcaption>
    </figure>
  </div></div>
}

function Awards(){
  return <section className="wrap results" aria-label="Награды">

    <div className="prizes">{['wda','awwwards','runet'].map((logo,i)=>{
      const start=[4,8,11][i]
      return <article key={logo}>
        <img src={src(logo)} alt={['WDA',a[7],'Рейтинг Рунета'][i]}/>
        <div><h3>{a[start]}</h3><p>{a[start+1]}</p></div>
        {i===2&&<p>Топ-10 в аутстаффинге ИИ</p>}
        <small>{a[[6,10,15][i]]}</small>
      </article>
    })}</div>
  </section>
}

function Industries(){
  return <section className="wrap industries"><h2>Индустрии</h2>
    {industries.map(([name,count],i)=><a key={name} href={catalogue(name)}>
      <img src={src('industry'+i)} loading="lazy" alt=""/>{name}<sup>{count}</sup>
    </a>)}
  </section>
}

function Home(){
  useEffect(()=>{
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue
        observer.unobserve(entry.target)
        if(!reducedMotion.matches)entry.target.animate(
          [{opacity:0,translate:'0 42px'},{opacity:1,translate:'0 0'}],
          {duration:900,easing:'cubic-bezier(.16,1,.3,1)'})
      }
    })
    document.querySelectorAll('#home .features>div,#home .results,#home .industries,#home .contact').forEach(el=>observer.observe(el))
    return ()=>observer.disconnect()
  },[])
  return <><Hero/><Expertise/><Gallery/><Fleet/><Awards/><Industries/><Contact/></>
}
createRoot(document.getElementById('home')).render(<Home/>)
