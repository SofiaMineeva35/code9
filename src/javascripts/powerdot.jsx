import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import './menu'
import '../stylesheets/foundation.css'
import '../stylesheets/components.css'
import '../stylesheets/technologies.css'
import '../stylesheets/powerdot.css'
import {Fold,Contact,number} from './CaseBlocks.jsx'
import tuttii from '../assets/cases/11.jpg'
import tavrida from '../assets/home/media/4.jpg'
import player from '../assets/services/image-2.jpg'
import session from '../assets/services/image-0.jpg'
import moduleCover from '../assets/services/image-1.jpg'
const film=new URL('../assets/home/media/powerdot.mp4',import.meta.url).href
import copy from './powerdot-data.json'

const {hero,about,work,apps,steps,device,status,quality,release,medical,growth,related,nav}=copy
const photos=require.context('../assets/powerdot',false,/\.png$/)
const photo=id=>photos('./'+id+'.png')
const chapters=['about','apps','device','quality','medical','growth'].map((id,i)=>[id,nav[i]])
function Contents(){
  const ref=useRef()
  const [active,set]=useState(-1)
  useEffect(()=>{
    const elements=chapters.map(([id])=>document.getElementById(id))
    const end=document.getElementById('next')
    const dark=document.getElementById('device')
    const links=Array.from(ref.current.querySelectorAll('a'))
    let frame
    function draw(){
      frame=0
      const start=elements[0].getBoundingClientRect().top
      const bottom=end.getBoundingClientRect().top
      const mark=window.innerHeight*.32
      const index=elements.reduce((last,el,i)=>el.getBoundingClientRect().top<=mark?i:last,-1)
      const bounds=dark.getBoundingClientRect()
      const positions=links.map(link=>link.getBoundingClientRect())
      positions.forEach(({top,height},i)=>{
        const center=top+height/2
        links[i].classList.toggle('on-dark',center>=bounds.top&&center<bounds.bottom)
      })
      set(bottom<100?-1:index)
      ref.current.style.setProperty('--read',Math.min(1,Math.max(0,(mark-start)/(bottom-start))))
    }
    const queue=()=>{if(!frame)frame=requestAnimationFrame(draw)}
    const observer=new ResizeObserver(queue)
    observer.observe(document.querySelector('#powerdot'))
    window.addEventListener('scroll',queue,{passive:true})
    window.addEventListener('resize',queue)
    draw()
    return ()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',queue);window.removeEventListener('resize',queue)}
  },[])
  return <nav ref={ref} aria-label="Разделы кейса" className={'reader '+(active<0?'off':'')}>
    {chapters.map(([id,name],i)=><a href={'#'+id} key={id} aria-current={i===active?'location':undefined}>{name}</a>)}
  </nav>
}
function ModuleFilm({active}){
  const [ref,visible]=useVisible(.1)
  useEffect(()=>{
    const video=ref.current
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    function update(){
      if(active&&visible&&!motion.matches)video.play().catch(()=>{})
      else video.pause()
    }
    update()
    motion.addEventListener('change',update)
    return ()=>{motion.removeEventListener('change',update);video.pause()}
  },[active,visible])
  return <video ref={ref} src={film} poster={moduleCover} muted loop playsInline aria-hidden="true"/>
}
const covers=[{src:moduleCover,label:hero[4],movie:true},{src:player,label:hero[5]}]
const frames=steps.map(([label],i)=>({label,src:photo(i?'step'+i:'img2')}))
function Gallery({items,index,select,scenario=false}){
  return <div className={'panes'+(scenario?' sequence':'')} style={{'--count':items.length}}
    onPointerLeave={e=>{if(!scenario&&e.pointerType==='mouse')select(0)}}>
    {items.map(({label,src,movie},i)=><button key={src} aria-label={label} aria-pressed={index===i}
      onPointerEnter={e=>{if(e.pointerType==='mouse')select(i)}} onFocus={()=>select(i)} onClick={()=>select(i)}>
      {movie?<ModuleFilm active={index===i}/>:<img src={src} alt=""/>}
      <span>{scenario?number(i):label}</span>
    </button>)}
  </div>
}
function Opening(){
  const [side,set]=useState(0)
  return <section className="opening">
    <small><a href="cases.html">Кейсы</a> / PowerDot</small>
    <div className="columns"><h1>{hero[1]}</h1><div><h2>{hero[2]}</h2><p>{hero[3]}</p></div></div>
    <Gallery items={covers} index={side} select={set}/>
  </section>
}
function Intro({text}){
  return <div className="chapter-intro"><small>{text[0]}</small><div className="columns"><h2>{text[1]}</h2>
    <div><p>{text[2]}</p>{text[3]&&<p>{text[3]}</p>}</div></div></div>
}
function About(){
  return <section id="about">
    <Intro text={about}/>
    <div className="columns passport"><div><small>{about[4]}</small>
      <dl>{[5,7,9,11,13].map(i=><div key={i}><dt>{about[i]}</dt><dd>{about[i+1]}</dd></div>)}</dl></div>
      <div><small>{about[15]}</small>{work.map(([name,body])=><Fold key={name} title={name}><p>{body}</p></Fold>)}</div>
    </div>
  </section>
}
function Apps(){
  const [index,set]=useState(0)
  const [expanded,toggle]=useState(null)
  return <section id="apps"><Intro text={apps}/>
    <div className="walkthrough">
      <small>{apps[4]}</small>
      <Gallery items={frames} index={index} select={set} scenario/>
      <div className="columns swap" key={index}><h3>{steps[index][0]}</h3><p>{steps[index][1]}</p></div>
    </div>
    <div className="columns scenarios">
      <div className="screens">{steps.map(([name],i)=><img key={i} src={photo(i?'step'+i:'img2')} alt={name} aria-hidden={i!==index}/>)}</div>
      <div><small>{apps[4]}</small>{steps.map(([title,text],i)=>
        <div key={title} className="fold">
          <button onClick={()=>{set(i);toggle(expanded===i?null:i)}} aria-expanded={i===expanded}><small>{number(i)}</small>{title}<span>{i===expanded?'−':'+'}</span></button>
          <div className="drawer" aria-hidden={i!==expanded}><div><p>{text}</p></div></div>
        </div>)}</div>
    </div>
    <div className="integrations"><small>{apps[15]}</small>
      <div className="columns"><h2>{apps[16]}</h2>
        <div><div className="chips">{apps.slice(18).map(t=><span key={t}>{t}</span>)}</div><p>{apps[17]}</p></div>
      </div>
    </div>
  </section>
}
function useVisible(threshold){
  const ref=useRef(null)
  const [visible,setVisible]=useState(false)
  useEffect(()=>{
    let inside=false
    const update=()=>setVisible(inside&&!document.hidden)
    const observer=new IntersectionObserver(([entry])=>{
      inside=entry.isIntersecting&&entry.intersectionRatio>=threshold
      update()
    },{threshold})
    observer.observe(ref.current)
    document.addEventListener('visibilitychange',update)
    return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',update)}
  },[threshold])
  return [ref,visible]
}
const stages=[7,10,13]
function Device(){
  const [stage,set]=useState(0)
  const [cards,visible]=useVisible(.45)
  const [paused,pause]=useState(false)
  useEffect(()=>{
    if(!visible||paused||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const k=stages[stage]
    const words=(device[k+1]+' '+device[k+2]).trim().split(/\s+/).length
    const timer=setTimeout(()=>set((stage+1)%stages.length),Math.max(5000,1200+words*340))
    return ()=>clearTimeout(timer)
  },[visible,paused,stage])
  return <div className="night" id="device"><div className="chapter"><section>
    <Intro text={device}/>
    <div className="connection" data-stage={stage}>
      <img src={photo('img3')} alt="Подключённые устройства в PowerDot"/>
      <div className="swap" key={stage} aria-live="polite">{status[stage][0]}
        <div className="wire">{stage===2?'✓':'×'}</div><small>{status[stage][1]}</small>
      </div>
      <img src={photo('img4')} alt="Модуль PowerDot"/>
    </div>
    <div className="cards" ref={cards}
      onFocus={e=>{if(e.target.matches(':focus-visible'))pause(true)}}
      onBlur={()=>pause(false)}>{stages.map((k,i)=>
      <button key={i} aria-pressed={stage===i} onClick={()=>set(i)}><small>{device[k]}</small>{device[k+1]}<p>{device[k+2]}</p></button>)}</div>
  </section></div></div>
}
function useCounter(from,to,delay){
  const [panel,visible]=useVisible(.45)
  const [value,setValue]=useState(from)
  const complete=value===to
  useEffect(()=>{
    if(!visible||complete)return
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame,start
    function fill(now){
      start??=now
      const t=Math.min(1,(now-start)/1500)
      setValue(from+Math.floor((to-from)*t*t*(3-2*t)))
      if(t<1)frame=requestAnimationFrame(fill)
    }
    const timer=setTimeout(()=>{
      if(reduced)setValue(to)
      else frame=requestAnimationFrame(fill)
    },delay)
    return ()=>{clearTimeout(timer);cancelAnimationFrame(frame)}
  },[visible,complete,from,to,delay])
  useEffect(()=>{if(!visible&&!complete)setValue(from)},[visible,complete,from])
  return [panel,value,complete]
}
function Release(){
  const [panel,percent,complete]=useCounter(1,100,2500)
  return <div className="release" ref={panel}>
    <div><strong>{percent}%</strong>
      <p className="swap" key={String(complete)}>{release[Number(complete)][1]}</p></div>
    <div className="bars" aria-hidden="true">{Array.from({length:100},(_,i)=>
      <i key={i} className={i<percent?'filled':''}/>)}</div>
  </div>
}
function Quality(){
  return <section id="quality"><Intro text={quality}/>
    <img className="wide" loading="lazy" src={session} alt="Сеанс восстановления и выбор тренировки"/>
    <div className="columns checks"><div><h2>{quality[4]}</h2></div>
      <div>{[6,8].map(i=><div key={i}><h4>{quality[i]}</h4><p>{quality[i+1]}</p></div>)}</div></div>
    <Release/>
    <div className="notes">{[15,17].map(i=><div key={i}><h4>{quality[i]}</h4><p>{quality[i+1]}</p></div>)}</div>
  </section>
}
function Medical(){
  return <section id="medical"><Intro text={medical}/>
    <img className="wide" loading="lazy" src={photo('img6')} alt="Станция PowerDot Medical и интерфейс приложения"/>
    <div className="cards">{[4,6,8].map(i=><div key={i}><small>{medical[i]}</small>{medical[i+1]}</div>)}</div>
    <div className="columns privacy"><div><strong>{medical[10]}</strong><small>{medical[11]}</small></div>
      <div><h3>{medical[12]}</h3><p>{medical[13]}</p><p>{medical[14]}</p></div></div>
  </section>
}
function Growth(){
  const [deal,millions]=useCounter(0,34,400)
  return <section id="growth"><Intro text={growth}/>
    <div className="deal" ref={deal}><strong aria-label={growth[4]}>{growth[4].replace("34",String(millions))}</strong><div><h2>{growth[5]}</h2><small>{growth[6]}</small></div><p>{growth[7]}</p></div>
    <div className="columns"><div><h2>{growth[8]}</h2></div>
      <div>{[11,13,15,17,19,21].map(i=><div className="person" key={i}><span>{growth[i]}</span>{growth[i+1]}</div>)}</div>
    </div>
  </section>
}
function PowerDot(){
  useEffect(()=>{
    const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
      if(isIntersecting){target.classList.add('seen');observer.unobserve(target)}
    }))
    document.querySelectorAll('.chapter>section').forEach(el=>observer.observe(el))
    return ()=>observer.disconnect()
  },[])
  return <>
    <Contents/>
    <div className="chapter"><Opening/><About/><Apps/></div>
    <Device/>
    <div className="chapter"><Quality/><Medical/><Growth/>
      <section id="next">
        <div className="topic"><h2>{related[0]}</h2><a className="pill" href="cases.html">{related[1]}</a></div>
        <div className="pair">{[[tuttii,'tuttii'],[tavrida,'tavrida-electric']].map(([img,slug],i)=>
          <a key={slug} href={'https://code9.studio/cases/'+slug}><div><img src={img} loading="lazy" alt=""/></div>{related[2+i*2]}<small>{related[3+i*2]}</small></a>)}</div>
      </section>
    </div>
    <div id="talk"><Contact title="Обсудить похожую задачу"/></div>
  </>
}
createRoot(document.getElementById('powerdot')).render(<PowerDot/>)
