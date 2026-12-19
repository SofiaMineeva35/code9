import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import './menu'
import '../stylesheets/foundation.css'
import '../stylesheets/components.css'
import '../stylesheets/technologies.css'
import '../stylesheets/mobile.css'
import '../stylesheets/choice-tabs.css'
import {Contact,Fold,number} from './CaseBlocks.jsx'
import data from './mobile-data.json'

const links=['powerdot.html','https://code9.studio/cases/tuttii','https://code9.studio/cases/tavrida-electric']
import WorkDiagram from './WorkDiagram.jsx'
import devices from '../assets/services/image-2.jpg'
import dot from '../assets/cases/0.jpg'
import tuttii from '../assets/cases/11.jpg'
import tavrida from '../assets/home/media/4.jpg'
const {tasks,projects,stages,platforms,faq}=data

function AudioTrack({right}){
  const origin=right?750:0
  return <g transform={`translate(${origin} 0)`}>
    <g fill="#eae6df" opacity=".48">
      {Array.from({length:57},(_,i)=><rect key={i} x={i*8} y="85" width="1" height={i%8?4:12}/>)}
    </g>
    {Array.from({length:90},(_,i)=>{
      const x=i*5
      const phase=i+(right?27:0)
      const peak=Math.pow(Math.abs(Math.cos(phase*.071)),3)
      const h=7+(36+114*peak)*(.36+.64*Math.abs(Math.sin(phase*7.37)*Math.cos(phase*.33)))
      return <rect className="sound-bar" key={i} x={x} y={196-h/2} width="3" height={h} rx="1.5"
        style={{animationDelay:-9+(origin+x)/1200*9+'s'}}/>
    })}
    {right?<g className="mix-bank" transform="translate(40 306)">
      {[0,1,2].map(i=><g key={i} transform={`translate(0 ${i*22})`}>
        <path d="M0 0H280" stroke="#797977" strokeWidth="1.5"/>
        <g className="mix-knob" style={{animationDelay:-i*3+'s'}}>
          <rect x="-7" y="-8" width="14" height="16" rx="3" fill={i===1?'#c3afff':'#e7e5df'}/>
          <path d="M0 -5V5" stroke="#303030"/>
        </g>
      </g>)}
    </g>:<g className="pad-bank" transform="translate(124 302)">
      {Array.from({length:8},(_,i)=><g key={i} transform={`translate(${i*37} 0)`}>
        <rect className="beat-pad" style={{animationDelay:i*9/16-4.5+'s'}} width="30" height="46" rx="5"/>
        <path d="M10 36H20" stroke="#eeeae5" strokeWidth="2"/>
      </g>)}
    </g>}
  </g>
}

function Player(){
  const [playing,set]=useState(()=>!reducedMotion.matches)
  return <button className="reel" aria-label="Анимация трека Tuttii" aria-pressed={playing} onClick={()=>set(!playing)}>
    <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <AudioTrack/><AudioTrack right/>
    </svg>
    <svg className="tuttii-phone" viewBox="0 0 190 245" aria-hidden="true">
      <clipPath id="phone-mask"><rect x="2.5" y="1.5" width="185" height="360" rx="33"/></clipPath>
      <image href={tuttii} x="-145" y="-21" width="480" height="270" clipPath="url(#phone-mask)"/>
      <path className="playhead" d="M13 80V185" stroke="#ffe59e" strokeWidth="1"/>
      <rect x="85" y="188" width="20" height="20" rx="6" fill="#100f34"/>
      <path fill="#d2bdff" d={playing?'M91 194h2v9h-2zM97 194h2v9h-2z':'M92 193l8 5-8 5z'}/>
    </svg>
  </button>
}
function Hero(){
  return <div className="night"><section className="wrap mobile-hero">
    <small><a href="services.html">УСЛУГИ</a> / МОБИЛЬНАЯ РАЗРАБОТКА</small>
    <div className="pair">
      <h1>Мобильные приложения<br/>для iOS и Android</h1>
      <div><p>Разрабатываем приложения для клиентов и сотрудников. Подключаем системы компании.</p>
      <div className="rates"><span>От 2 млн ₽</span><span>От 3 месяцев</span></div>
      <a className="pill" href="#enquiry">Обсудить приложение</a></div>
    </div>
    <Player/>
  </section></div>
}
function Selector({items,current,select}){
  const task=items===tasks
  const [,body,caption]=items[current]
  const picture=task?<img src={[tuttii,devices,dot][current]} alt=""/>:<WorkDiagram index={current} label={caption}/>
  return <section className={'wrap chooser '+(task?'tasks':'stages')}>
    <h2>{task?'С какой задачей можно прийти':'Как проходит разработка'}</h2>
    <div className="pair">
      <div className="menu-column"><div className="choices">{items.map(([name],i)=>
        <button key={name} aria-pressed={current===i} onClick={e=>{
          select(i)

        }}><small>{number(i)}</small>{name}</button>)}</div>
      {task&&<a className="pill" href="#enquiry">Обсудить эту задачу</a>}</div>
      <div aria-live="polite"><div key={current} className="swap"><p>{body}</p>
        {task?<a href={links[current===0?1:0]}>{picture}<small className="sweep">{caption}</small></a>:picture}
      </div></div>
    </div>
  </section>
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const videos=[
  new URL('../assets/home/media/powerdot.mp4',import.meta.url).href,
  new URL('../assets/mobile/tuttii.webm',import.meta.url).href,
  new URL('../assets/mobile/tavrida.webm',import.meta.url).href
]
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

function Projects(){
  return <section className="wrap mobile-projects"><h2>Примеры приложений</h2>
    <div className="app-grid">{projects.map(([name,body,note],i)=><article key={name}>
      <div className="app-film"><Film url={videos[i]} poster={[dot,tuttii,tavrida][i]} controls/></div>
      <div className="app-copy"><small>{note}</small><h3><a href={links[i]}>{name} ↗</a></h3><p>{body}</p></div>
    </article>)}</div>
  </section>
}
function CodePaths({shared}){
  const tracks=[-1,1]
  return <svg className="code-paths" viewBox="0 0 540 190" aria-hidden="true">
    {shared&&<text x="0" y="101">Общий код</text>}
    {tracks.map((side,i)=>{
      const y=95+side*52
      const start=shared?95:y
      return <g key={side}>
        {!shared&&<text x="0" y={y+6}>{i?'Kotlin':'Swift'}</text>}
        <text x="540" y={y+6} textAnchor="end">{i?'Android':'iOS'}</text>
        {Array.from({length:17},(_,j)=>{
          const n=j-8
          const d=shared
            ?`M110 ${start+n} C275 ${start-n*5} 260 ${y+n*7} 435 ${y+n}`
            :`M86 ${y+n} C200 ${y+n*8} 325 ${y-n*8} 435 ${y+n}`
          return <g key={j} fill="none" stroke={i?'#ad96ff':'#eeeae3'}>
            <path d={d} strokeOpacity=".48" strokeWidth=".85"/>
            {j%4===0&&<path className="signal" d={d} pathLength="100" strokeWidth="1.7" style={{animationDelay:-(j*.37+i*.6)+'s'}}/>}
          </g>
        })}
      </g>
    })}
  </svg>
}
function Platform({index}){
  const [title,heading,body,...tools]=platforms[index]
  return <article className="platform">
    <small>{title}</small>
    <CodePaths shared={index===1}/>
    <h3>{heading}</h3>
    <p>{body}</p><div className="chips">{tools.map(tool=><span key={tool}>{tool}</span>)}</div>
  </article>
}
function Mobile(){
  const [task,setTask]=useState(0),[step,setStep]=useState(0)
  return <><Hero/><Selector items={tasks} current={task} select={setTask}/><Projects/>
    <div className="night"><section className="wrap approaches">
      <div className="approach-title"><h2>Как выбираем технологии</h2>
        <a className="sweep" href="technologies.html">Технологии КОД9</a>
      </div>
      <div className="pair"><Platform index={0}/><Platform index={1}/></div>
    </section></div>
    <Selector items={stages} current={step} select={setStep}/>
    <section className="wrap pair questions"><h2>Что важно обсудить</h2>
      <div>{faq.map(([title,text])=><Fold key={title} title={title}><p>{text}</p></Fold>)}</div>
    </section>
    <div id="enquiry"><Contact suggestion={tasks[task][0]}/></div>
  </>
}
createRoot(document.getElementById('mobile')).render(<Mobile/>)
