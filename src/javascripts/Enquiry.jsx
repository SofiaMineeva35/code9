import React,{useEffect,useRef,useState} from 'react'
import logo from '../assets/logo.svg'
import {fileRules,questions} from './brief-data'
import {validateContact,validateFile} from './brief-validation'
import {demo,available,pageLink,sendApplication} from './enquiry-mode'
import '../stylesheets/enquiry.css'

function problem(key,value){
  const text=value.trim()
  if(key==='name' && !text)return 'Укажите, как к вам обращаться.'
  if(key==='email'){
    if(!text)return 'Укажите почту для ответа.'
    if(validateContact('email',text)||!/^([a-z0-9_%+'-]+\.)*[a-z0-9_%+'-]+@([a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(text))
      return 'Проверьте адрес почты. Например, anna@example.com.'
  }
  return ''
}

export default function Enquiry({compact=false,detailed:initialDetailed=false,suggestion}){
  const [detailed,setDetailed]=useState(initialDetailed)
  const [values,setValues]=useState({})
  const [seen,setSeen]=useState({})
  const [files,setFiles]=useState([])
  const [issue,setIssue]=useState('')
  const [phase,setPhase]=useState('idle')
  const lock=useRef(false),picker=useRef(),result=useRef(),first=useRef()
  const busy=phase==='sending'
  const valueOf=key=>values[key]??(key==='description'?suggestion:'')??''
  useEffect(()=>{
    if(phase==='done'||phase==='failed'||phase==='new'){
      const target=phase==='new'?first.current:result.current
      target?.focus({preventScroll:true})
      target?.scrollIntoView({block:'center',behavior:'instant'})
    }
  },[phase])
  function field(key,label,type='text'){
    const Tag=type==='textarea'?'textarea':'input'
    const id='enquiry-'+key,required=key==='name'||key==='email'
    const value=valueOf(key),error=seen[key]&&problem(key,value)
    return <div className="entry">
      <Tag ref={key==='name'?first:null} id={id} name={key} type={Tag==='input'?type:undefined}
        aria-label={label} autoComplete={required?key:undefined}
        required={required} placeholder={label+(required?' *':'')} value={value} readOnly={busy}
        aria-invalid={!!error} aria-describedby={error?id+'-error':undefined}
        onBlur={e=>{
          if(e.relatedTarget?.type!=='submit')setSeen(old=>({...old,[key]:true}))
        }}
        onChange={e=>{const text=e.target.value;setValues(old=>({...old,[key]:text}))}}/>
      {error&&<span className="field-error" id={id+'-error'} role="alert">{error}</span>}
    </div>
  }
  function missing(id){
    return !values[id]
  }
  function question({id,title,options},index){
    const error=seen[id]&&missing(id)
    return <fieldset key={id} className="brief-question" disabled={busy} aria-describedby={error?id+'-error':undefined}>
      <legend><span>0{index+1}</span> {title} *</legend>
      <div className="brief-choices">
        {options.map(option=><label key={option}>
          <input type="radio" required name={id} value={option} checked={values[id]===option}
            onChange={()=>setValues(old=>({...old,[id]:option}))}/>
          {option}
        </label>)}
      </div>
      {error&&<span className="field-error" id={id+'-error'} role="alert">Выберите один из вариантов.</span>}
    </fieldset>
  }
  function attach(e){
    const incoming=Array.from(e.target.files)
    e.target.value=''
    const error=incoming.map(validateFile).find(Boolean)
    if(error||files.length+incoming.length>fileRules.maxCount){
      setIssue(error||'Можно прикрепить до пяти файлов. Удалите лишние и повторите выбор.')
      return
    }
    setIssue('')
    setFiles(prev=>[...prev,...incoming])
  }
  async function submit(e){
    e.preventDefault()
    if(lock.current)return
    const form=e.currentTarget
    const fields=Array.from(form.elements).filter(el=>el.name)
    const invalid=fields.find(el=>el.type==='radio'?missing(el.name):problem(el.name,el.value))
    setSeen(Object.fromEntries(fields.map(el=>[el.name,true])))
    if(invalid||issue){
      const target=invalid||form.querySelector('.attach')
      requestAnimationFrame(()=>{target.focus({preventScroll:true});target.scrollIntoView({block:'center'})})
      return
    }
    if(!available){setPhase('failed');return}
    lock.current=true
    setPhase('sending')
    try{
      await sendApplication(Object.fromEntries(new FormData(form)),files,phase==='failed')
      setPhase('done')
      setFiles([])
      setValues({})
      setSeen({})
    }catch{
      setPhase('failed')
    }finally{
      lock.current=false
    }
  }
  if(phase==='done')return <div className="enquiry receipt" role="status">
    <img src={logo} alt="КОД9"/>
    <h2 tabIndex="-1" ref={result}>Спасибо! Мы получили вашу заявку</h2>
    <p>Свяжемся с вами по почте, чтобы обсудить задачу и следующие шаги.</p>
    {demo&&<small>Демонстрация завершена. Заявка и файлы не отправлены в студию.</small>}
    <div className="actions">
      <a className="pill primary" href={pageLink('index.html')}>На главную</a>
      <button type="button" className="pill" onClick={()=>{setDetailed(false);setPhase('new')}}>Новая заявка</button>
    </div>
  </div>
  return <>
    {!compact&&<div className="request-modes" role="group" aria-label="Вариант заявки">
      {['Короткая заявка','Подробный бриф'].map((title,i)=>
        <button key={title} type="button" className="pill" disabled={busy} aria-pressed={detailed===!!i}
          onClick={()=>setDetailed(!!i)}>{title}</button>)}
    </div>}
    <form className="enquiry" noValidate onSubmit={submit} method="post" aria-label="Заявка на обсуждение проекта">
    {detailed&&questions.map(question)}
    {detailed&&<h3 className="brief-contacts"><span>03</span> Как с вами связаться?</h3>}
    {field('name','Ваше имя')}
    {field('email','Почта','email')}
    {field('description','Что нужно сделать','textarea')}
    <div className="attachments">
      <input hidden ref={picker} type="file" multiple disabled={busy} accept={fileRules.extensions.map(ext=>'.'+ext).join(',')} onChange={attach}/>
      <button type="button" className="attach" disabled={busy} aria-describedby={issue?'file-error':undefined} onClick={()=>picker.current.click()}>＋ Прикрепить файл</button>
      {files.map((file,i)=><button type="button" key={i} disabled={busy} aria-label={'Удалить '+file.name} onClick={()=>setFiles(files.filter((_,j)=>j!==i))}>{file.name} ×</button>)}
      {issue&&<div className="field-error" id="file-error" role="alert">{issue} Файл не добавлен.
        <button type="button" onClick={()=>setIssue('')}>Продолжить без него</button></div>}
    </div>
    <small>Нажимая «Отправить заявку», вы соглашаетесь с <a href="https://code9.studio/privacy-policy" target="_blank" rel="noreferrer">политикой конфиденциальности</a>.</small>
    {phase==='failed'&&<div className="field-error" role="alert" ref={result} tabIndex="-1">{available?'Не удалось подтвердить отправку. Поля и файлы сохранены. Попробуйте ещё раз.':'Отправка через сайт пока недоступна. Данные не отправлены.'}</div>}
    <div className="actions">
      <button className="pill primary" type="submit" disabled={busy} aria-busy={busy}>
        {busy?'Отправляем…':phase==='failed'&&available?'Повторить отправку':'Отправить заявку'}
      </button>
    </div>
    <span className="sr-message" role="status">{busy?'Отправляем заявку':''}</span>
  </form>
  </>
}
