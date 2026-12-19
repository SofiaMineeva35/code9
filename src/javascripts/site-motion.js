import '../stylesheets/site-motion.css'

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const targets='.industries a, a.project, footer .mail a, footer .details a'
const active=new Map()
const marks='▣✺❙❊◈❚®'
function symbol(char){
  if(/[шщжюмmw]/i.test(char))return '▣'
  if(/[АA]/.test(char))return '✺'
  if(/[аеёиоуыэюяaeiou]/i.test(char))return '❙'
  if(/[пбтдкгpbtdkg]/i.test(char))return '❊'
  if(/[фвсзхfvszh]/i.test(char))return '◈'
  if(/[а-яa-z]/i.test(char))return '❚'
  if (/\d/.test(char))return marks[Number(char)%marks.length]
  return '®'
}

function cancel(){
  for(const stop of active.values())stop()
}

// Keep each original character in the layout. Only its ink changes.
function decode(link,intro=false){
  const label=link.querySelector('h3')||link
  const nodes=Array.from(label.childNodes).filter(n=>n.nodeType===3&&n.data.trim())
  const telegram=link.classList.contains('telegram')
  if(!nodes.length&&!telegram)return
  const runs=[]
  let run
  const cells=[]
  if(telegram){
    run=document.createElement('span')
    run.className='code-run'
    run.setAttribute('aria-hidden','true')
    link.append(run)
    link.classList.add('code-icon')
  }else for(const node of nodes){
    run=document.createElement('span')
    run.className='code-run'
    runs.push({run,node})
    for(const char of node.data){
      if(/\s/.test(char)){run.append(char);continue}
      const cell=document.createElement('span')
      cell.className='code-cell'
      cell.textContent=char
      const mark=document.createElement('span')
      mark.className='code-mark'
      mark.setAttribute('aria-hidden','true')
      mark.dataset.sign=symbol(char)
      cell.append(mark)
      run.append(cell)
      cells.push(cell)
    }
    node.replaceWith(run)
  }
  let frame
  const stop=()=>{
    cancelAnimationFrame(frame)
    if(telegram){
      run.remove()
      link.classList.remove('code-icon')
    }else for(const {run,node} of runs)run.replaceWith(node)
    active.delete(link)
  }
  active.set(link,stop)
  // Keep the address and legal text within a short reading pause.
  const step=intro?Math.min(60,1080/cells.length):20
  const duration=intro?400:100
  const start=performance.now()
  function draw(now){
    const t=Math.max(0,now-start)
    if(reduced.matches||!link.isConnected||t>=(telegram?300:duration+step*(cells.length-1))){
      stop()
      return
    }
    if(telegram)run.textContent=marks[Math.floor(t/60)]
    else cells.forEach((cell,i)=>{
      const age=t-i*step
      if(intro)cell.classList.toggle('code-wait',age<0)
      cell.classList.toggle('code-active',age>=(intro?200:0)&&age<duration)
    })
    frame=requestAnimationFrame(draw)
  }
  draw(start)
}

// Reveal each row once, including rows below the fold on narrow screens.
if('IntersectionObserver' in window&&!reduced.matches){
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue
      observer.unobserve(target)
      target.classList.remove('code-pending')
      if(reduced.matches||active.has(target))continue
      if(target.matches('footer > a')){
        target.animate([{opacity:0},{opacity:1}],{duration:420})
      }else decode(target,true)
    }
  },{rootMargin:'0px 0px -'+Math.round(innerHeight*.05)+'px 0px'})
  for(const item of document.querySelectorAll('footer.wrap .mail > *, footer.wrap .details > div > *, footer.wrap > .copyright, footer.wrap > a')){
    item.classList.add('code-pending')
    observer.observe(item)
  }
}

function enter(event){
  const link=event.target.closest?.(targets)
  if(!link||link.contains(event.relatedTarget)||reduced.matches||active.has(link))return
  if(event.type==='pointerover'&&event.pointerType!=='mouse')return
  if(event.type==='focusin'&&!link.matches(':focus-visible'))return
  link.classList.remove('code-pending')
  decode(link)
}
document.addEventListener('pointerover',enter)
document.addEventListener('focusin',enter)
for(const name of ['pagehide','pageswap'])window.addEventListener(name,cancel)

// Native cross-document snapshots require a shared origin. When opening the
// exported HTML from disk, preview only sibling site pages during the wipe.
if(location.protocol==='file:'&&window.top===window){
  let pending=false
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href]')
    if(!a||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||
       a.hasAttribute('download')||a.target||reduced.matches)return
    const url=new URL(a.href)
    if(!/^(index|home|demo|demo-retry|brief|services|cases|technologies|mobile|powerdot|request)\.html$/.test(url.pathname.split('/').pop())||
       new URL('.',url).href!==new URL('.',location.href).href||url.pathname===location.pathname)return
    event.preventDefault()
    if(pending)return
    pending=true
    cancel()
    const preview=document.createElement('iframe')
    preview.className='slide-preview'
    preview.inert=true
    preview.setAttribute('aria-hidden','true')
    let committed=false
    function commit(){
      if(committed)return
      committed=true
      clearTimeout(timer)
      location.assign(url.href)
    }
    const timer=setTimeout(commit,2400)
    function reset(){
      committed=true
      clearTimeout(timer)
      document.documentElement.classList.remove('preview-open')
      document.documentElement.style.removeProperty('--page-offset')
      preview.remove()
      pending=false
    }
    window.addEventListener('pagehide',reset,{once:true})
    preview.onload=()=>{
      if(committed)return
      preview.classList.add('reveal')
      preview.addEventListener('animationend',commit,{once:true})
    }
    preview.onerror=commit
    preview.src=url.href
    document.documentElement.style.setProperty('--page-offset',scrollY+'px')
    document.documentElement.classList.add('preview-open')
    document.documentElement.append(preview)
  })
}
