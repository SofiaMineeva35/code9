import React,{useState} from 'react'
import data from './technology-data.json'

function Vessel(){
  return <svg viewBox="0 0 1200 330" fill="none" stroke="#cbc8be" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
    <defs>
      <pattern id="rails" width="13" height="12" patternUnits="userSpaceOnUse"><path d="M0 0V12M0 5H13" strokeWidth=".8"/></pattern>
      <pattern id="port" width="13" height="8" patternUnits="userSpaceOnUse"><path d="M2 4H9" strokeWidth="4"/></pattern>
      <pattern id="rib" width="45" height="60" patternUnits="userSpaceOnUse"><path d="M0 0V60" opacity=".35"/></pattern>
    </defs>
    <path opacity=".3" strokeDasharray="5 6" d="M15 292H1185M45 155V322M1150 142V322M45 312H1150M24 216H1176"/>
    <path d="M40 316l10-8m1095 8 10-8M45 204H1055v-24h108" />
    <path fill="url(#rails)" d="M45 204H1055V180H1163V192H1066V216H45Z"/>
    <path fill="#393735" d="M38 216H1057L1070 192H1167Q1132 241 1135 261Q1160 265 1148 282L1110 292H145Q133 259 90 253L48 247Z"/>
    <path fill="url(#rib)" d="M152 226H1090L1074 282H152Z"/>
    <path d="M45 236H1100L1128 219H1150M100 253H73V283H88L91 254M103 269H133M105 250Q91 263 104 269Q116 276 104 288ZM141 284H1128M50 227H121M1106 209h18l-9 9Z"/>
    <path strokeWidth="4" d="M22 273H1178" opacity=".65"/>
    <path fill="#403e3b" d="M120 216V107H235V216ZM129 107L119 83H251L243 107ZM113 83V78H254V83ZM82 196L70 128H107L117 196Z"/>
    <path fill="url(#port)" d="M130 87H240V96H130ZM135 115H222V123H135ZM135 139H222V147H135ZM135 163H222V171H135ZM135 187H222V195H135Z"/>
    <path d="M76 143H109M77 150H110M184 78V13M165 37H203M151 57H217M163 78L184 18L204 78M140 78V64M225 78V53M105 216V179H61V216M241 211L285 168H256V214"/>
    <circle cx="140" cy="59" r="7" fill="#cbc8be"/>
    {[107,131,155,179,203].map(y=><path key={y} d={'M113 '+y+'h130v-4h-130Z'}/>)}
    <path fill="#96928b" d="M140 180L154 170H185L201 183L194 193H145L135 183Z"/>
    {[303,489,675,861].map(x=><g key={x} transform={'translate('+x+' 0)'}>
      <path fill="#363431" d="M0 214V196A80 80 0 0 1 160 196V214Z"/>
      <path d="M24 196Q24 124 80 116Q136 124 136 196M80 116V196M6 167H154M57 120V108H103V120M66 108V98H94V108M0 182H160"/>
      <path fill="url(#rails)" d="M53 108V96H107V108Z"/>
    </g>)}
    <path fill="#292624" d="M268 198H1050V214H268Z"/>
    <path d="M267 204H1050M267 210H1050M456 198V147H478V198M467 147V120L570 142L478 158M478 152L570 142V164M1066 183V95M1050 114H1082M1034 199L1066 104L1100 179M1114 180V169H1132V180"/>
    {Array.from({length:24},(_,i)=><path key={i} d={'M'+(279+32*i)+' 193v23h5v-23Z'}/>)}
  </svg>
}

const places=[[34,58],[61,64],[16,28],[89,36]]
export default function Ship(){
  const [mode,setMode]=useState(0),[point,choose]=useState(null)
  const chart=React.useRef(null)
  React.useLayoutEffect(()=>{
    if(point===null)return
    const tip=chart.current.querySelector('aside')
    function place(){
      const top=tip.parentElement.getBoundingClientRect().top
      const margin=document.querySelector('header').offsetHeight+8
      const bounds=chart.current.getBoundingClientRect()
      tip.style.visibility=top<margin || top>innerHeight || bounds.bottom<margin+tip.offsetHeight?'hidden':'visible'
      const limit=innerHeight-tip.offsetHeight-10
      const mobile=matchMedia('(max-width:800px)').matches
      const target=mobile?chart.current.querySelector('.pos1 span').getBoundingClientRect().bottom+14:top+22
      const preferred=!mobile && target>limit?top-tip.offsetHeight-20:target
      tip.style.top=Math.round(Math.max(margin,Math.min(limit,preferred))-top)+'px'
    }
    place()
    window.addEventListener('scroll',place,{passive:true})
    window.addEventListener('resize',place)
    return ()=>{
      window.removeEventListener('scroll',place)
      window.removeEventListener('resize',place)
    }
  },[mode,point])
  function reveal(j){
    choose(j)
    const box=chart.current.getBoundingClientRect()
    if(box.bottom>innerHeight || box.top<110)chart.current.parentElement.querySelector('.switch').scrollIntoView({block:'start'})
  }
  return <div className="night"><section className="wrap vessel" onKeyDown={e=>{if(e.key==='Escape')choose(null)}}>
    <h2>Как устроена работа на судне</h2>
    <div className="switch">{['Работа людей','Устройство системы'].map((t,j)=><button key={t} aria-pressed={mode===j} onClick={()=>{setMode(j);reveal(point??0)}}>{t}</button>)}</div>
    <div ref={chart} className="chart" onMouseLeave={()=>choose(null)} onClick={e=>{if(!e.target.closest('button,aside'))choose(null)}}>
      <div className="elevation">
        <Vessel/>
        {places.map(([x,y],j)=>{
          const d=data.fleet[mode*4+j],active=point===j
          return <div className={'station pos'+j} style={{left:x+'%',top:y+'%'}} key={j}>
            <button aria-expanded={active} aria-describedby={active?'station-info':undefined}
              onPointerEnter={e=>{if(e.pointerType==='mouse')choose(j)}}
              onFocus={e=>{if(e.target.matches(':focus-visible'))choose(j)}}
              onBlur={()=>choose(null)}
              onClick={e=>active&&e.nativeEvent.pointerType==='touch'?choose(null):reveal(j)}>
              <span>{mode?d[0]:d[1]}</span>
            </button>
            {active&&<aside key={mode} className="swap" id="station-info" role="status">
              <strong>{mode?d[4]+' → '+d[10]:d[0]}</strong><p>{d[2]}</p>
            </aside>}
          </div>
        })}
      </div>
    </div>
  </section></div>
}
