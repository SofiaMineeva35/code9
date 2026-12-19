// Adapted for КОД9 from kod9-structure.eugeneryuchin.chatgpt.site.
import {createBrush} from './motion.js'
import {inscriptions} from './code.js'
import {fabricate,sinTable as sine} from './structure.js'
const {min,max,abs,sin,cos,exp,sqrt,round,floor}=Math
const clamp=x=>x>1?1:x<0?0:x
const soft=x=>{x=clamp(x);return x*x*(3-2*x)}
const wave=t=>sine[t&8191]

// Neutral splats use a packed lookup so each subpixel is written once.
const neutral=Uint32Array.from({length:256},(_,v)=>{
 const blue=min(255,round(v*1.014+.8))
 return 0xff000000|(blue<<16)|(v<<8)|v
})
function grey(a,i,value){
 a[i]=neutral[min(255,(a[i]&255)+((value+.5)|0))]
}
function tint(a,i,h,value){
 const m=value*.008
 if(h===1){
  a[i]+=value
  a[i+1]=a[i+1]/(1+m*.35)+value*.248
  a[i+2]=a[i+2]/(1+m)+value*.042
 }else{
  a[i]=a[i]/(1+m*.4)+value*.476
  a[i+1]=a[i+1]/(1+m*.82)+value*.17
  a[i+2]+=value*1.38
 }
}

function atlas(width,height){
 const c=document.createElement('canvas')
 c.width=width;c.height=height
 return c.getContext('2d',{alpha:false,willReadFrequently:true})
}

// Accumulate the emitted light on a second, much coarser sampling grid.
// Three scattering distances give a film of light and a wider penumbra.
// All glows are derived from the moving points, including during disassembly.
function atmosphere(w,h){
 const step=w<1150?6:w<2000?7:9,H=Math.ceil(h/step),W=Math.ceil(w/step)
 const base=atlas(W,H),halo=atlas(W,H),tex=base.createImageData(W,H)
 const smoke=new Float32Array(W*H*3)
 const area=49/(step*step)
 function blend(g){
  const pixels=tex.data
  for(let i=0,k=0;i<pixels.length;i+=4,k+=3){
   const white=smoke[k]*.034*area,red=smoke[k+1]*.028*area,blue=smoke[k+2]*.037*area
   const a=white/(1+white/174+red/200+blue/200)
   const r=red/(1+red/142),b=blue/(1+blue/159)
   pixels[i]=a+r+b*.335
   pixels[i+1]=a*.998+r*.246+b*.093
   pixels[i+2]=a*1.014+r*.039+b
   pixels[i+3]=255
  }
  base.putImageData(tex,0,0)
  halo.fillStyle='#000';halo.fillRect(0,0,W,H)
  halo.globalCompositeOperation='lighter'
  halo.globalAlpha=.75;halo.filter='blur(2.22px)'
  halo.drawImage(base.canvas,0,0)
  halo.globalAlpha=.96;halo.filter='blur(7.3px)'
  halo.drawImage(base.canvas,0,0)
  halo.globalAlpha=.48;halo.filter='blur(12.8px)'
  halo.drawImage(base.canvas,0,0)
  halo.globalAlpha=1;halo.filter='none'
  halo.globalCompositeOperation='source-over'
  g.globalCompositeOperation='lighter'
  g.drawImage(halo.canvas,0,0,W*step,H*step)
  g.globalCompositeOperation='source-over'
 }
 return {W,smoke,step,blend}
}

function orient(yaw,pitch,roll,pivot,globalYaw,lift){
 const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll)
 const dx=pivot*cos(globalYaw)
 return [
   cr*cy,cr*sy*sp-sr*cp,cr*sy*cp+sr*sp,
   sr*cy,sr*sy*sp+cr*cp,sr*sy*cp-cr*sp,
   -sy,cy*sp,cy*cp,dx*cr-lift*sr,dx*sr+lift*cr,-pivot*sin(globalYaw)
 ]
}

export function mount(canvas,reduced){
 const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
 if(!ctx||!window.Path2D)return
 const phone=matchMedia('(max-width: 700px)').matches
 const mesh=fabricate(phone)
 const {count:N,body,X,Y,Z,A,seed,drift,power,layer,profile,hue,nx,ny,rails,bands,pivots}=mesh
 const type=inscriptions(rails,pivots)
 const brush=createBrush(N+type.count)
 const bandLight=new Float32Array(N)
 const states=bands.map(()=>new Float32Array(7))
 const mobileLayout=matchMedia('(max-width: 800px)')
 const compact=[-115,-115,0,0,156]
 let w=0,h=0,dpr=1,zoom=1,image,buf,u32,mist,shortMark=false
 let ox=0,oy=0,time=0,raf=0,slow=0,last=0,seen=true
 // Fixed three-quarter view. The camera and all four letterforms keep
 // their transform even while the pointer crosses the entire sculpture.
 const yaw=-.36,pitch=.47,roll=-.032,eye=3570
 const angles=[]

 function moveBands(t){
  for(let r=0;r<bands.length;r++){
   const {from,to,k,period,delay,states:frames}=bands[r]
   const {station:m,n,offset,length}=rails[k]
   const cursor=t/period+delay,phase=floor(cursor),progress=cursor-phase
   const now=frames[phase%frames.length],next=frames[(phase+1)%frames.length]
   const slide=soft((progress-.52)*2.1),state=states[r]
   for(let z=0;z<7;z++)state[z]=now[z]+(next[z]-now[z])*slide
   const ca=cos(state[5]),sa=sin(state[5])
   const bend=4*slide*(1-slide),flow=sin(t*.91+r*1.53)*3.2
   const spin=sin(t*.8+r*.33)*.8
   for(let i=from;i<to;i++){
    const f=seed[i],q=power[i]
    const row=X[i],u=Y[i]*state[4],height=Z[i]
    const breath=wave(998*t+f),trail=wave(570*t+f+2318)
    const s=max(.1,min(length-.15,state[0]+flow+row*state[1]+nx[i]*4.1+breath*1.85+trail*bend*11.3))
    const j=min(n-2,floor(s*2)),index=j*4,frac=2*s-j
    const unfold=bend*wave(3180*row-4600*slide+r*891)
    const across=state[2]+u*ca-height*1.82*sa+ny[i]*1.53+trail*.7+4*unfold
    const normalX=m[index+2]+(m[index+6]-m[index+2])*frac
    const normalY=m[index+3]+(m[index+7]-m[index+3])*frac
    // nx and ny keep the original offsets. Use a separate packed buffer
    // for the current location of the moving inserts.
    const start=3*(i-body)
    tracks[start]=m[index]+(m[index+4]-m[index])*frac+normalX*across+offset
    tracks[start+1]=m[index+1]+(m[index+5]-m[index+1])*frac+normalY*across-124.66
    tracks[start+2]=state[3]+u*sa+height*2.3*ca+spin+breath+unfold*6+q*bend*4
    bandLight[i]=state[6]*(.7+.32*soft((.5-abs(row))/.093))*(1+.115*breath)
   }
  }
 }
 const tracks=new Float32Array((N-body)*3)
 function size(){
  const b=canvas.getBoundingClientRect()
  if(b.width<=0||b.height<=0)return
  const narrow=b.width<=700
  const mobileView=mobileLayout.matches
  canvas.style.touchAction=document.documentElement.scrollHeight<=innerHeight+1?'pinch-zoom':'pan-y pinch-zoom'
  const p=min(narrow?2.7:2.1,max(narrow?(mobileView?2.14:2.4):1.3,devicePixelRatio),sqrt(3180000/(b.width*b.height)))
  const width=round(b.width*p),height=round(b.height*p)
  if(w===width&&h===height&&shortMark===mobileView&&p===dpr)return
  shortMark=mobileView
  dpr=p;w=canvas.width=width;h=canvas.height=height
  image=ctx.createImageData(w,h);buf=image.data;u32=new Uint32Array(buf.buffer)
  mist=atmosphere(w,h)
  zoom=shortMark?min(w*.85/490,h*.79/334):min(w*(narrow?.934:.914)/1058,h/388)
  for(let k=0;k<5;k++){
   angles[k]=orient(yaw,pitch,roll,shortMark?compact[k]:pivots[k],yaw,0)
  }
  ox=w*.5-zoom*(shortMark?1:63)*(-sin(yaw));oy=h*.5+1.5*zoom
  canvas.parentNode.setAttribute('aria-label',shortMark?'K9':'КОД9')
  type.place({angles,eye,zoom,dpr,ox,oy,shortMark})
  brush.reset()
  draw(0)
  canvas.parentNode.classList.add('ready')
 }
 function draw(dt){
  if(!w)return
  time+=dt
  const t=time
  const assembling=!reduced.matches&&t<2.2
  const liveStroke=brush.begin(dt,zoom/dpr,shortMark)
  const tick=t*955
  const {smoke,W:stride,step:bucket}=mist
  const gain=min(4.24,max(.2,zoom**1.82))*(phone?(shortMark?2.18:2.04):1)
  const invBucket=1/bucket
  smoke.fill(0)
  u32.fill(0xff060505)
  moveBands(t*.77)
  // Only grains and luminous bands move within this fixed projection.
  for(let i=0;i<N;i++){
   const k=profile[i],q=power[i],a=seed[i],kind=layer[i]
   if(shortMark&&(k===2||k===3))continue
   const m=angles[k],live=i>=body
   const phase=tick*(.66+q*.86)
   const wobble=wave(phase+a),vibrate=wave(phase*.72+a*2.153)
   let x,y,z,light=A[i]
   if(live){
    const j=(i-body)*3
    x=tracks[j];y=tracks[j+1];z=tracks[j+2];light*=bandLight[i]
   }else{
    const amp=drift[i]*(kind<3?.8:1)
    x=X[i]+wobble*amp;y=Y[i]+vibrate*amp
    z=Z[i]+wave(phase*.58+a+2120)*amp*1.6
    if(kind===2){
     const facing=m[6]*nx[i]+m[7]*ny[i]
     light*=max(.092,.293+facing*1.03)*(.89+.2*z/42)
    }
    if(kind>=3){
     x+=wave(phase*.32+a*.72)*amp*1.28
     y+=wave(phase*.47+7124)*amp*.77
     light*=.62+.39*vibrate
    }
   }
   const local=x-pivots[k]
   let xx=m[0]*local+m[1]*y+m[2]*z+m[9]
   let yy=m[3]*local+m[4]*y+m[5]*z+m[10]
   let zz=m[6]*local+m[7]*y+m[8]*z+m[11]
   let strength=0,travel=0
   if(liveStroke){
    const perspective=eye/(eye-zz)
    travel=brush.apply(i,xx*perspective,yy*perspective,z,q,a)
    if(travel){
     xx+=brush.x[i];yy+=brush.y[i];zz+=brush.z[i]
     const loose=clamp((q-.83)/.17)
     strength=soft((travel-.65)/16)*(.76+.22*wobble)*(1-.95*loose)
     const lift=soft(travel/26)*loose*loose
     light=light*(1-.16*strength+1.6*lift)+lift*2.31
    }
   }
   if(assembling){
    // Stagger the settling by depth and letter, keeping the final projection fixed.
    const loose=1-soft((t-.085*k-.25*q)/1.58)
    xx+=loose*wave(a+1900)*125
    yy+=loose*wave(a*1.73+300)*115
    zz+=loose*wave(a*.94)*260
    light*=1-.64*loose
   }
   const projected=zoom*eye/(eye-zz)
   const sx=ox+projected*xx,sy=oy+projected*yy
   if(sx<2||sx>=w-3||sy<2||sy>=h-3)continue
   // Point sprites have a sub-pixel footprint. A bilinear splat conserves
   // their energy through slow camera moves without upscaling text glyphs.
   if(kind===3&&i%46===0)type.spark(sx,sy,a,t,travel)
   const xi=sx|0,yi=sy|0
   const c=hue[i]===2?2:0,dust=kind===4||kind===3
   const shimmer=1+.24*wobble+.135*vibrate
   const I=min(512,light*shimmer*(dust?217:c?64:62)*gain)
   const cell=((sx*invBucket|0)+(sy*invBucket|0)*stride)*3+c
   smoke[cell]+=I
   const ix=sx-xi,iy=sy-yi,idx=(xi+w*yi)*4
   let f=(1-ix)*(1-iy)
   if(c){
    tint(buf,idx,c,I*f)
    tint(buf,idx+4,c,I*ix*(1-iy))
    tint(buf,idx+w*4,c,I*(1-ix)*iy)
    tint(buf,idx+w*4+4,c,I*ix*iy)
    continue
   }
   const index=idx>>2
   grey(u32,index,I*f)
   grey(u32,index+1,I*ix*(1-iy))
   grey(u32,index+w,I*(1-ix)*iy)
   grey(u32,index+w+1,I*ix*iy)
  }
  ctx.putImageData(image,0,0)
  mist.blend(ctx)
  ctx.globalAlpha=assembling?soft((t-.45)/1.28):1
  type.display(ctx,t,liveStroke?brush:null,N)
  ctx.globalAlpha=1
  brush.end()
 }
 function point(e){
  if(reduced.matches||!w)return
  const b=canvas.getBoundingClientRect()
  const x=((e.clientX-b.left)*dpr-ox)/zoom,y=((e.clientY-b.top)*dpr-oy)/zoom
  brush.move(x,y)
 }
 const release=brush.leave
 canvas.addEventListener('pointermove',point,{passive:true})
 canvas.addEventListener('pointerleave',release)
 canvas.addEventListener('pointercancel',release)
 window.addEventListener('blur',release)
 function stop(){
  if(raf)cancelAnimationFrame(raf)
  clearTimeout(slow)
  raf=slow=0
 }
 function schedule(){
  raf=requestAnimationFrame(frame)
  // Keep visible, throttled embedded browsers responsive without continuously
  // rendering inactive tabs. Whichever callback arrives first cancels the other.
  slow=setTimeout(()=>{cancelAnimationFrame(raf);frame(performance.now())},max(7,33-(performance.now()-last)))
 }
 function frame(ms){
  clearTimeout(slow);raf=0
  if(!seen||document.hidden||reduced.matches)return
  if(ms-last>14.7){draw(min(.055,(ms-last)*.001));last=ms}
  schedule()
 }
 function resume(){
  if(reduced.matches||!seen||document.hidden){
   stop();brush.reset()
   if(reduced.matches)draw(0)
  }else if(!raf){last=performance.now()-18;schedule()}
 }
 document.addEventListener('visibilitychange',resume)
 reduced.addEventListener('change',resume)
 const resize=new ResizeObserver(size)
 resize.observe(canvas)
 const visibility=new IntersectionObserver(([e])=>{seen=e.isIntersecting;resume()})
 visibility.observe(canvas)
 size()
 document.fonts.load('12px Ingram','const x=9;').then(()=>{
  type.invalidate()
  if(reduced.matches)draw(0)
 }).catch(()=>{})
 resume()
 return ()=>{
  stop()
  resize.disconnect()
  visibility.disconnect()
  window.removeEventListener('blur',release)
  document.removeEventListener('visibilitychange',resume)
  reduced.removeEventListener('change',resume)
  canvas.removeEventListener('pointermove',point)
  canvas.removeEventListener('pointerleave',release)
  canvas.removeEventListener('pointercancel',release)
 }
}




