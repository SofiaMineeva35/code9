import React,{useEffect,useRef,useState} from 'react'

export function useEntrance(section,index,reduced){
  useEffect(()=>{
    const root=section.current
    const intro=root.previousElementSibling
    const frame=root.querySelector('.sector-frame')
    let raf=0,position=scrollY,last=performance.now()
    const clamp=n=>Math.min(1,Math.max(0,n))
    function render(now){
      raf=0
      const dt=Math.max(1,now-last)
      last=now
      position+=(scrollY-position)*(1-Math.exp(-dt/65))
      const y=reduced.matches?0:position
      const h=innerHeight
      const top=frame.getBoundingClientRect().top+scrollY-position
      // Short landscape artwork reaches full width near the centre on portrait screens.
      const distance=Math.min(.95*h,(h+frame.offsetHeight)/2)
      const p=reduced.matches?1:clamp((h-top)/distance)
      const scale=1-.166*Math.pow(1-p,1.32)
      const shift=Math.min(Math.max(0,y-intro.lastElementChild.offsetHeight-64)*.32,intro.offsetHeight*.33)
      intro.style.transform=shift?'translate3d(0,'+shift+'px,0)':'none'
      root.style.setProperty('--reveal',scale)
      root.style.setProperty('--lift',(1-p)*Math.min(30,innerWidth*.022)+'px')
      if(Math.abs(scrollY-position)>.1)raf=requestAnimationFrame(render)
    }
    function queue(){
      if(!raf){last=performance.now()-16;raf=requestAnimationFrame(render)}
    }
    render(last)
    const resize=new ResizeObserver(queue)
    resize.observe(root)
    resize.observe(intro)
    window.addEventListener('scroll',queue,{passive:true})
    window.addEventListener('resize',queue)
    reduced.addEventListener('change',queue)
    return ()=>{
      cancelAnimationFrame(raf)
      resize.disconnect()
      window.removeEventListener('scroll',queue)
      window.removeEventListener('resize',queue)
      reduced.removeEventListener('change',queue)
    }
  },[section,index,reduced])
}

function Factory(){
  return <>
    <defs>
      <linearGradient id="factory-light" x2="0.3" y2="1">
        <stop stopColor="#239976"/><stop offset="1" stopColor="#005b48"/>
      </linearGradient>
      <linearGradient id="factory-disc" x2=".2" y2="1">
        <stop stopColor="#39cda4"/><stop offset="1" stopColor="#087761"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#factory-light)"/>
    <circle cx="400" cy="522" r="400" fill="url(#factory-disc)"/>
    {[0,1].map(i=><g key={i} transform={i?'translate(800 0) scale(-1 1)':undefined}>
      {['M-10 15C180 -10 114 116 295 155','M-10 105C137 103 199 438 94 475','M-10 255C159 359 106 64 278 204','M-10 326C150 310 126 444 270 433','M10 470Q173 393 282 280'].map((d,j)=>
        <g key={j} stroke="#90ffe1" strokeWidth="3" fill="none">
          <path d={d} opacity=".35"/>
          <path className="wire-current" pathLength="100" d={d} style={{animationDelay:-j*1.3+'s'}}/>
        </g>)}
    </g>)}
  </>
}

function Music(){
  return <>
    <defs><linearGradient id="music-light" x2="0" y2="1">
      <stop stopColor="#532165"/><stop offset=".46" stopColor="#17163e"/><stop offset="1" stopColor="#0d1030"/>
    </linearGradient></defs>
    <rect width="800" height="450" fill="url(#music-light)"/>
    {[0,1].map(i=><g key={i} transform={i?'translate(800 0) scale(-1 1)':undefined}>
      {Array.from({length:32},(_,j)=><path key={j} className="dot-wave" fill="none" stroke="#9690ff" strokeLinecap="round" strokeWidth={2+j*.075} strokeDasharray=".1 9" opacity={.75-j*.016} d={`M-20 ${66+j*13} C95 ${80+j*3} 120 ${358+j*6} 290 ${234+j*6}`} style={{animationDelay:-j*.092-i*.4+'s'}}/>)}
    </g>)}
  </>
}

function Checklist(){
  const labels=[
    [130,'Убедитесь, что журналы загружены'],
    [174,'Убедитесь, что настройки загружены'],
    [216,'Убедитесь, что статус системы','загружен'],
    [272,'Сфотографируйте экран TELARM со статусом','системы. Должны быть видны значения U2','и межфазного напряжения'],
    [415,'Убедитесь, что дата и время','в журналах указаны верно']
  ]
  return <g fontFamily="Arial, sans-serif" fontSize="10.6">
    <rect x="260" y="109" width="282" height="197" fill="white"/>
    <rect x="260" y="399" width="282" height="51" fill="white"/>
    {[151,195,251,441].map(y=><path key={y} d={`M272 ${y}h270`} stroke="#e5e5e5"/>)}
    {labels.map(([y,...lines])=><text x="271" y={y} key={y}>{lines.map((line,i)=>
      <tspan key={line} x="271" dy={i?13:0}>{line}</tspan>)}</text>)}
    {[129.5,173,216.5,419.5].map((y,i)=>
      <g key={y} transform={`translate(490 ${y-13})`} style={{'--delay':i*1.05+'s'}}>
        <rect className="check-track" x="2" y="1" width="38" height="24" rx="12"/>
        <circle className="check-thumb" cx="14" cy="13" r="10.5" fill="white"/>
      </g>)}
  </g>
}

function Device({music,poster}){
  return <>
    {music?<Music/>:<Factory/>}
    <defs><clipPath id="sector-phone"><rect x="245" y={music?37:27} width="312" height="600" rx="64"/><rect x="243" y="126" width="315" height="120" rx="4"/></clipPath></defs>
    <image href={poster} width="800" height="450" clipPath="url(#sector-phone)"/>
    {music?<g>
      <rect x="265" y="169" width="274" height="51" fill="#d28ad4"/>
      <path d="M302 169v51m104-51v51" stroke="#794590" opacity=".8"/>
      <g fontSize="8"><text x="271" y="195">Intro</text><text x="413" y="195">Little Miss Sunshine</text></g>
      <g className="track-clip">
        <rect x="306" y="169" width="99" height="51" rx="4" fill="#ab75bc" stroke="#ffda59" strokeWidth="4"/>
        <text x="314" y="195" fontSize="8">Little Miss Sunshine</text>
      </g>
      {Array.from({length:90},(_,i)=><path key={i} stroke="#69366e" strokeWidth="1.6" d={`M${268+i*3} 215v-${3+9*Math.abs(Math.sin(i*2.7)*Math.sin(i*.32))}`}/>)}
      <path className="track-time" d="M265 158V344" stroke="#ffed95" strokeWidth="1.6"/>
      <circle cx="400" cy="366" r="13" fill="#0c0e33"/><path d="M397 360v12m6-12v12" stroke="white" strokeWidth="2"/>
    </g>:<Checklist/>}
  </>
}

function Realty({poster}){
  return <>
    <image href={poster} width="800" height="450"/>
    <rect x="227" y="177" width="172" height="188" fill="#cff4f8"/>
    <rect x="227" y="177" width="45" height="188" fill="#fff"/>
    <path d="M273 177V365" stroke="#191921" strokeWidth="4"/>
    <g className="filter-pop">
      <rect x="232" y="187" width="162" height="170" fill="white" rx="6" stroke="#bdc3c4"/>
      <text x="240" y="202" fontSize="9">Расположение</text>
      {['У моря','В лесу','В горах','В пригороде','В деревне','У озера','В большом городе','На СПА-курорте','На горнолыжном курорте'].map((name,i)=>
        <g key={name} transform={`translate(241 ${212+i*16})`}>
          <rect width="9" height="9" rx="2" stroke="#999" fill="white"/>
          <text x="14" y="8" fontSize="8">{name}</text>
        </g>)}
      <path className="filter-check" d="M242 216l3 3 6-7" fill="none" stroke="#db772f" strokeWidth="2"/>
    </g>
    <defs><clipPath id="villa"><rect x="461" y="126" width="232" height="207" rx="7"/></clipPath></defs>
    <g clipPath="url(#villa)">
      <g className="villa-slide">
        <svg x="461" y="126" width="232" height="207" viewBox="461 126 232 207"><image width="800" height="450" href={poster}/></svg>
        <svg x="693" y="126" width="232" height="207" viewBox="462 154 178 159"><image width="800" height="450" href={poster}/></svg>
      </g>
    </g>
  </>
}

export function SectorScene({index,poster,reduced}){
  const [playing,set]=useState(!reduced.matches)
  const ref=useRef(null)
  const [visible,show]=useState(false)
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>show(entry.isIntersecting))
    observer.observe(ref.current)
    return ()=>observer.disconnect()
  },[])
  return <>
    <svg ref={ref} className="industry-demo" data-running={playing&&visible} viewBox="0 0 800 450" aria-hidden="true">
      {index===3?<Realty poster={poster}/>:<Device music={index===4} poster={poster}/>}
    </svg>
    <button className="film-toggle" aria-label={playing?'Приостановить анимацию':'Воспроизвести анимацию'} onClick={()=>set(!playing)}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={playing?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 3v18l15-9z'}/></svg>
    </button>
  </>
}
