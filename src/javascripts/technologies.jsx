import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import './menu'
import '../stylesheets/foundation.css'
import '../stylesheets/components.css'
import '../stylesheets/technologies.css'
import Ship from './Ship.jsx'
import '../stylesheets/technology-page.css'
import '../stylesheets/choice-tabs.css'
import data from './technology-data.json'
import {Picture,Fold,Contact,number} from './CaseBlocks.jsx'

const {sections:s,nodes,tech,industry,faq,full}=data
const cases=['cifrovoj-dokumentooborot','tavrida-electric','powerdot','prian','tuttii','bi-sistema','ai-analitik']
const discuss=<a className="pill solid" href="request.html">Обсудить задачу</a>
function Project({id}){
  return <a className="pill" href={id===2?'powerdot.html':'https://code9.studio/cases/'+cases[id]}>Посмотреть проект</a>
}
function Hero(){
  const [i,set]=useState(0)
  return <section className="wrap">
    <small>{s[1][0]}</small><h1>От устройства до приложения</h1>
    <div className="start"><p>Выберите компонент, чтобы узнать, как он работает в системе.</p><div>{discuss}<a className="pill" href="#solutions">Посмотреть решения</a></div></div>
    <div className="network">
      <div className="links">
        <svg viewBox="0 0 800 260" preserveAspectRatio="none" aria-hidden="true">
          <path d="M100 42V78L152 130H648L700 78V42M100 218V182L152 130M648 130L700 182V218M400 42V218"/>
          <path className="signal" key={i} d={['M100 42V78L152 130H648','M100 218V182L152 130H648','M400 42V130H648','M400 218V130H152','M700 42V78L648 130H152','M700 218V182L648 130H152'][i]}/>
        </svg>
        <div className="ticks">{Array.from({length:23},(_,j)=><i key={j} style={{animationDelay:-j*.085+'s'}}/>)}</div>
        {nodes.map(([name],j)=><button key={name} onClick={()=>set(j)} aria-pressed={i===j}>{name}</button>)}
      </div>
      <div className="explain" aria-live="polite"><div key={i} className="swap"><small>{number(i)}　/　06</small><h3>{nodes[i][0]}</h3><p>{nodes[i][1]}</p></div></div>
    </div>
  </section>
}
function Choices({names,i,set,list}){
  return <div className="choices">{names.map((name,j)=><button key={j} aria-pressed={j===i} onClick={()=>set(j)}>{list&&<small>{number(j)}</small>}{name}{list&&j===i&&<span>→</span>}</button>)}</div>
}
function Sectors(){
  const [i,set]=useState(0),d=industry[i]
  return <section id="solutions" className="wrap">
    <div className="pair"><h2>{s[2][0]}</h2></div>
    <div className="sectors"><Choices names={s[3].slice(0,5).map(t=>t.replace('  →',''))} i={i} set={set}/>
      <div className="swap" key={i}>
        <div className="topic"><h3>{d[0]}</h3><Project id={i}/></div><p>{d[1]}</p>
        <Picture group={3} index={i}/>
        <div className="triplet">{[3,5,7].map(j=><div key={j}><h4>{d[j]}</h4><p>{d[j+1]}</p></div>)}</div>
      </div>
    </div>
  </section>
}
const tasks=[
 'Проектируем экраны, подключаем API и датчики, синхронизируем данные.',
 'Создаём личные кабинеты, панели управления и формы согласования.',
 'Разрабатываем API и настраиваем обмен данными между системами.',
 'Проверяем данные, строим дашборды и автоматизируем отчёты.',
 'Встраиваем в рабочие чаты ИИ-ассистентов с поиском по документам.',
 'Пишем прошивки и проверяем связь устройств с приложением.',
 'Автоматизируем сборку и развёртывание, настраиваем доступ по ролям.',
 'Тестируем API под нагрузкой и проверяем приложения на устройствах.'
]
function Chips({items}){
  return <div className="chips">{items.map((t,i)=><span key={i}>{t}</span>)}</div>
}
const examples=[
  ['Prian','Поиск и избранное связаны с сайтом через API.'],
  ['Таврида Электрик','У веб-панели и приложения общий сервер.'],
  ['Документооборот на флоте','Сервер выбирает шаблоны по виду работ.'],
  ['Аналитика флота','В офисе сравнивают данные судов в BI-отчёте.'],
  ['ИИ-аналитик в Slack','Azure OpenAI готовит ответ по данным компании.'],
  ['Связь с PowerDot','Обновили прошивку для стабильной связи по Bluetooth.'],
  ['ИИ-аналитик в Azure','Роль пользователя определяет доступ к данным.'],
  ['Тестирование PowerDot','Проверили несколько моделей на iOS и Android.']
]
function Stack(){
  const [i,set]=useState(0),names=s[5].slice(0,17).filter(t=>t.length>2)
  const panel=React.useRef(null)
  function select(j){
    set(j)
    const box=panel.current.getBoundingClientRect()
    if(box.top<document.querySelector('header').offsetHeight || box.bottom>innerHeight)
      panel.current.scrollIntoView({block:'start'})
  }
  return <section className="wrap toolkit">
    <div className="toolkit-head">
      <h2>Технологии, на которых строим продукты</h2>
    </div>
    <div className="pair toolkit-grid" ref={panel}>
      <Choices names={names} i={i} set={select} list/>
      <div aria-live="polite">
        <div className="direction-panels">
          {examples.map(([title,body],j)=>
            <div key={title} aria-hidden={i!==j} className={i===j?'swap':''}>
              <p>{tasks[j]}</p>
              <Chips items={tech[j].slice(2,j>=5?7:8)}/>
              <div className="application">
                <Picture group={2} index={j===6?4:j}/>
                <div><h3>{title}</h3><p>{body}</p></div>
              </div>
            </div>
          )}
        </div>
        <Fold key={i} title="Все инструменты"><Chips items={full[i]}/></Fold>
      </div>
    </div>
  </section>
}
const steps=['Изучаем процесс и ограничения','Проверяем гипотезы на прототипе','Выбираем функции первой версии','Проектируем обмен данными','Тестируем в рабочих условиях']
function Process(){
  const diagrams=[
    <><path d="M12 14H61M12 32H61M12 50H61"/><g><circle cx="26" cy="14" r="6"/><circle cx="49" cy="32" r="6"/><circle cx="34" cy="50" r="6"/></g></>,
    <><rect x="10" y="10" width="52" height="44" rx="4"/><path d="M10 21H62M16 16H19M22 16H25"/><g><path d="M31 29L44 37L31 45Z"/></g></>,
    <><path d="M10 32L36 45L62 32M10 42L36 55L62 42"/><g><path d="M10 22L36 9L62 22L36 35Z"/></g></>,
    <><rect x="6" y="16" width="16" height="32" rx="3"/><rect x="50" y="16" width="16" height="32" rx="3"/><g><path fill="none" d="M18 26H54L48 20M54 38H18L24 44"/></g></>,
    <><circle cx="36" cy="32" r="24"/><g><path fill="none" strokeWidth="4" d="M23 32L32 41L50 23"/></g></>
  ]
  return <section className="wrap process">
    <h2>Как мы работаем</h2>
    <ol>{steps.map((step,i)=><li key={step}>
      <svg viewBox="0 0 72 64" aria-hidden="true">{diagrams[i]}</svg>
      <small>{number(i)}</small><h4>{step}</h4>
    </li>)}</ol>
  </section>
}
function Technologies(){
  return <><Hero/><Sectors/><Stack/><Ship/>
    <Process/>
    <section className="wrap pair questions"><h2>Что важно обсудить</h2><div>{faq.map(([answer,title],j)=><Fold key={j} title={title}><p>{answer}</p></Fold>)}</div></section>
    <Contact/></>
}
createRoot(document.getElementById('technologies')).render(<Technologies/>)
