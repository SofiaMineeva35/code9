import React,{useState} from 'react'
import data from './technology-data.json'
import Enquiry from './Enquiry.jsx'
const {sections:s}=data
const covers=require.context('../assets/tech',false,/\.png$/)
const number=i=>String(i+1).padStart(2,'0')
function Picture({group,index}){
  return <img className="picture" src={covers('./g'+group+'-'+index+'.png')} alt=""/>
}
function Intro({id}){
  const [label,title,body]=s[id]
  return <div className="intro"><small>{label}</small><h2>{title}</h2><p>{body}</p></div>
}
function Fold({title,children,initial=false}){
  const [open,set]=useState(initial)
  return <div className="fold">
    <button aria-expanded={open} onClick={()=>set(!open)}>{title}<span aria-hidden="true">{open?'−':'+'}</span></button>
    <div className="drawer" aria-hidden={!open}><div>{children}</div></div>
  </div>
}
function Contact({title=s[11][0],suggestion}){
  return <div className="night"><section className="wrap pair contact">
    <div><h2>{title}</h2><p>{s[11][1]}</p></div>
    <Enquiry compact suggestion={suggestion}/>
  </section></div>
}

export {Picture,Intro,Fold,Contact,number}
