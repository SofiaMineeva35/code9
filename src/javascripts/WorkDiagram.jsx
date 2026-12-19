import React from 'react'

const ink='#262523', accent='#7054ff', pale='#e6e5e0'
const flows=[
  [['Проекты','list','Запись 01','Ремикс','Новый трек'],['Редактор','audio','Сохранить'],['Экспорт','list','WAV','MP3','Готово']],
  [['Компоненты','palette','Кнопка'],['Макет','audio','Слушать'],['Состояния','audio','Пауза']],
  [['Чек-лист','list','Подготовка','Проверка','Монтаж'],['Нет сети','file','На телефоне','Сохранён'],['Отчёт','file','В офисе','Отправлен']],
  [['На объекте','file','Отчёт №12','Передать'],['Сервер','server','Синхронизация'],['В офисе','file','Отчёт №12','Получен']],
  [['Устройство','power','PowerDot'],['Bluetooth','radio','Связь'],['Приложение','power','Заряд 92%']],
  [['Проверка','list','Вход','Связь','Отчёты'],['Исправление','list','Сбой','Правка','Проверено'],['Запуск','release','Версия 1.0','К выпуску']]
]
function Screen({data,pos}){
  const [title,type,...rows]=data
  return <g transform={`translate(${118+194*pos} 114)`}>
    <text y="-30" fontSize="18">{title}</text>
    <rect x="-76" width="152" height="300" rx="19" fill="#fafaf7" stroke={ink} strokeWidth="2"/>
    <rect x="-23" y="10" width="46" height="6" rx="3"/>
    {type==='list'&&rows.map((row,i)=><g key={row} transform={`translate(0 ${55+i*55})`}>
      <rect x="-63" width="126" height="44" rx="6" fill={i===pos?'#dfd7ff':pale}/>
      <text y="27">{row}</text>
    </g>)}
    {type==='palette'&&[ink,accent].map((c,i)=><rect key={c} x={-60+i*65} y="44" width="55" height="55" rx="8" fill={c}/>)}
    {['audio','palette'].includes(type)&&<>
      {(type==='audio'?[72,120,168]:[146]).map(y=><g key={y} transform={`translate(0 ${y})`}>
        {Array.from({length:30},(_,i)=>{
          const h=5+31*Math.abs(Math.sin(i*.65+y)*Math.cos(i*.19))
          return <rect key={i} x={i*4-59} y={-h/2} width="2.8" height={h} rx="1" fill={y===120?accent:ink}/>
        })}
      </g>)}
      <path d="M-58 210H58" stroke={ink}/><circle cx={pos*30-30} cy="210" r="6" fill={accent}/>
    </>}
    {type==='server'&&[58,112,166].map(y=><g key={y}><rect x="-58" y={y} width="116" height="45" rx="7"/><circle cx="37" cy={y+22} r="6" fill="#ad96ff"/></g>)}
    {type==='radio'&&<>
      {[26,42,58].map(r=><circle key={r} cy="136" r={r} stroke={accent} fill="none" strokeOpacity={1.3-r/60} strokeWidth="2"/>)}
      <path d="M-10 125L10 145 0 154V118L10 127 -10 147" stroke={accent} strokeWidth="3" fill="none"/>
    </>}
    {type==='power'&&<g stroke={accent} strokeWidth="6" fill="none" strokeLinecap="round"><path d="M-16 95a43 43 0 1 0 32 0M0 85V132"/></g>}
    {type==='file'&&<g fill="none" stroke={ink} strokeWidth="2"><path d="M-39 54H16L39 77V159H-39ZM16 54V77H39M-22 95H22M-22 110H22M-22 125H6"/><path d="M10 144l12 12 26-31" stroke={accent} strokeWidth="6"/></g>}
    {type==='release'&&<path d="M0 160V65M-38 103L0 65 38 103" stroke={accent} strokeWidth="6" fill="none"/>}
    {rows.length===2&&<text y="207">{rows[0]}</text>}
    <rect x="-65" y="239" width="130" height="38" rx="19" fill={pos===2?accent:ink}/>
    <text y="263" fontSize="14" fill="white">{type==='list'?'Далее':rows.at(-1)}</text>
    {[-1,0,1].map(i=><circle key={i} cx={14*i} cy="329" r="4" fill={i+1===pos?accent:'#c9c7c1'}/>)}
  </g>
}
export default function WorkDiagram({index,label}){
  return <svg className="work-diagram" role="img" aria-label={label} viewBox="0 0 624 512" textAnchor="middle" fill={ink}>
    {flows[index].map((data,pos)=><Screen key={pos} data={data} pos={pos}/>)}
    {[203,397].map(x=><path key={x} transform={`translate(${x} 264)`} d="M0 0H24M16 -8L24 0 16 8" stroke={accent} strokeWidth="2" fill="none"/>)}
  </svg>
}
