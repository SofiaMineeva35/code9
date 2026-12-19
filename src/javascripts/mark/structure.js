import {contours} from './assets/paths.js'
const TAU=Math.PI*2
export const sinTable = Float32Array.from({length:8192},(_,i)=>Math.sin(i*TAU/8192))
const {sin,cos,floor,max,min,abs,sqrt}=Math
export function random(seed){
 return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}

// Each spine defines distance along the stroke and a local normal.
// The visible outlines are cut with the unmodified artwork in paths.js.
const spines=[
 'M22.125 0V205Q22.125 227.17 44.28 227.17H248.914',
 'M22.13 227.17L230.108 18.84',
 'M383.33 22.16A102.33 102.5 0 1 1 383.33 227.17A102.33 102.5 0 1 1 383.33 22.16',
 'M563.103 22.16H692.56Q714.67 22.16 714.67 44.33V205Q714.67 227.17 692.56 227.17H562.52A22.16 22.16 0 0 1 546.88 189.33L702.06 34.56',
 'M1020 22.16H873.16A36.9 36.9 0 0 0 859.78 93.39L983.79 141.87A22.16 22.16 0 0 1 997.87 162.53V249.33'
]
// [end station, type of infill, luminance, front depth, rear depth].
// Large apertures carry just a few rails and internal cross members.
const solid=0, slat=1, air=2, ledge=3, inset=4
const modules=[
 [[67,solid,1.05,39,31],[105,ledge,.9,39,32],[157,air,.52,36,32],[216,solid,.8,32,33],[278,solid,.92,32,33],[331,slat,.92,41,38],[369,air,.68,41,37],[480,solid,.71,39,27]],
 [[77,inset,.71,29,32],[142,ledge,.96,34,39],[195,air,.66,34,39],[249,solid,.85,42,35],[310,solid,1.16,42,35]],
 [[80,solid,1.13,40,26],[146,air,.4,40,33],[199,ledge,.79,39,36],[275,solid,.7,33,36],[317,slat,.84,33,34],[365,air,.65,34,35],[436,solid,.98,44,34],[523,solid,1.09,44,30],[568,inset,.66,35,34],[598,air,.6,35,34],[665,solid,1.13,40,26]],
 [[74,ledge,.95,36,30],[157,solid,.96,36,32],[210,solid,1.08,36,32],[279,air,.61,37,34],[338,slat,.78,37,34],[424,solid,.8,39,36],[476,inset,.7,28,37],[537,solid,.9,40,34],[597,air,.4,40,34],[651,ledge,.94,39,34],[810,solid,1.03,37,33]],
 [[62,solid,1.12,40,35],[117,slat,.86,40,36],[164,air,.61,38,33],[236,solid,1,37,32],[289,ledge,.79,37,32],[342,air,.5,39,37],[409,solid,.99,37,35],[442,inset,.84,32,34],[540,solid,.9,42,34]]
]

function path(d){
 const p=document.createElementNS('http://www.w3.org/2000/svg','path')
 p.setAttribute('d',d)
 return p
}
const offsets=[-542,-542,-496,-450,-482]
const centres=[-418,-418,-113,177,435]
function getRail(d,k){
 const p=path(d),length=p.getTotalLength(),n=Math.ceil(length*2)+1
 const station=new Float32Array(n*4)
 for(let i=0;i<n;i++){
  const s=min(i*.5,length),v=p.getPointAtLength(s)
  const a=p.getPointAtLength(max(0,s-.65)),b=p.getPointAtLength(min(s+.65,length))
  const scale=1/Math.hypot(b.x-a.x,b.y-a.y)
  station[i*4]=v.x;station[i*4+1]=v.y
  station[i*4+2]=(a.y-b.y)*scale;station[i*4+3]=(b.x-a.x)*scale
 }
 return {station,length,n,offset:offsets[k],pivot:centres[k]}
}
function design(rails){
 const W=1024,H=254
 const art=document.createElement('canvas');art.width=W;art.height=H
 const c=art.getContext('2d',{willReadFrequently:true})
 for(const [offset,outline] of contours){
  c.setTransform(1,0,0,1,offset+2,2);c.fill(new Path2D(outline),'evenodd')
 }
 const mask=c.getImageData(0,0,W,H).data
 const nearest=new Float32Array(W*H).fill(1e5)
 const dist=new Float32Array(W*H),across=new Float32Array(W*H),track=new Uint8Array(W*H)
 // Rasterize curve coordinates into the original silhouette, resolving joints
 // by the nearest station. Contour seams are shared by both depth planes.
 rails.forEach(({station:p,n},k)=>{
  for(let j=0;j<n;j+=4){
   const x=p[j*4]+1.5,y=p[j*4+1]+1.5,u=p[j*4+2],v=p[j*4+3]
   for(let iy=max(0,floor(y)-35);iy<=min(H-1,floor(y)+35);iy++){
    for(let ix=max(0,floor(x)-35);ix<=min(W-1,floor(x)+35);ix++){
     const idx=iy*W+ix
     if(!mask[4*idx+3])continue
     const dx=ix-x,dy=iy-y,delta=dx*dx+dy*dy
     if(delta>=nearest[idx])continue
     nearest[idx]=delta;dist[idx]=j*.5+dx*v-dy*u
     across[idx]=dx*u+dy*v;track[idx]=k
    }
   }
  }
 })
 return {mask,W,H,dist,across,track}
}
function part(k,s){
 const a=modules[k]
 for(let i=0;i<a.length;i++)if(s<a[i][0])return a[i]
 return a[a.length-1]
}

export function fabricate(phone){
 const rand=random(47331)
 const rails=spines.map(getRail)
 const {mask,W,dist,across,track}=design(rails)
 const cap=phone?150000:340000
 const floats=()=>new Float32Array(cap)
 const X=floats(),Y=floats(),Z=floats(),A=floats(),seed=floats(),drift=floats(),power=floats()
 const layer=new Uint8Array(cap),profile=new Uint8Array(cap),hue=new Uint8Array(cap)
 const nx=floats(),ny=floats()
 let count=0
 const put=(x,y,z,a,k,type,motion=.46,normalX=0,normalY=0,paint=0)=>{
  let i=count++
  X[i]=x+offsets[k];Y[i]=y-124.66;Z[i]=z
  A[i]=a;seed[i]=rand()*8192;drift[i]=motion;power[i]=rand()
  layer[i]=type;profile[i]=k;nx[i]=normalX;ny[i]=normalY;hue[i]=paint
  return i
 }
 const wet=()=>.138+2.36*rand()**3.78
 const fill=phone?.39:1
 const smallOffset=()=>rand()+rand()-1
 const normalOffset=()=>smallOffset()*smallOffset()*4.25

 // Scattered particles on individual shell panels. Every aperture is geometric;
 // no transparent texture, static letter or masking layer remains under it.
 for(let idx=0;idx<dist.length;idx++){
  if(mask[idx*4+3]<95)continue
  const k=track[idx],s=dist[idx],u=across[idx]
  const [end,kind,light,top,bottom]=part(k,s)
  const shoulder=abs(u)>19.7
  let chance=1.24,face=1,zz=top
  if(kind===air){
   chance=shoulder?.28:.015;face=.47
  }else if(kind===slat){
   chance=(abs(u+12)<4.5||abs(u-4)<1||abs(u-16)<1.25)?1.61:.068
  }else if(kind===ledge){
   chance=(u< -5||u>15)?1.26:.047
   if(u>15)zz-=16
  }else if(kind===inset){
   face=.69;zz=-7;chance=1.05
  }
  if(end-s<1.75)chance*=.12
  const slope=1+sin(s*.031+k)*.12+u*.009
  const x=idx%W-2,y=floor(idx/W)-2
  for(let n=chance*fill;n>rand();n-=1){
   const scatter=normalOffset()
   put(x+rand()+scatter*.45,y+rand()+normalOffset()*.4,zz+scatter*1.35,face*light*slope*wet(),k,0,.32+.83*rand()**2)
  }
  if(rand()<fill*(kind===air?.023:kind===solid?.215:.115)){
   put(x+rand(),y+rand(),-bottom+normalOffset(),(.23+.17*rand())*light*wet(),k,1,.57)
  }
 }
 const lookup=(x,y)=>{
  let i=floor(y+2)*W+floor(x+2)
  if(mask[4*i+3])return i
  for(const j of [i+1,i-1,i+W,i-W,i-W-1,i+W+1,i-W+1,i+W-1])if(mask[4*j+3])return j
  return i
 }
 // Follow both inner and outer outlines to build walls and fine edge strips.
 for(const [offset,d] of contours){
  for(const section of d.split('M').filter(Boolean)){
   const curve=path('M'+section),len=curve.getTotalLength()
   for(let step=0;step<len;step+=phone?1.04:.64){
    const v=curve.getPointAtLength(step)
    const u=curve.getPointAtLength(min(len,step+.4))
    const x=v.x+offset,y=v.y,hyp=Math.hypot(v.y-u.y,u.x-v.x)||1
    let dx=(v.y-u.y)/hyp,dy=(u.x-v.x)/hyp
    if(mask[4*(floor(x+2+dx*1.6)+W*floor(y+2+dy*1.6))+3]>110){dx=-dx;dy=-dy}
    const idx=lookup(x-dx*.75,y-dy*.75),k=track[idx]
    const s=dist[idx]
    const [end,kind,light,front,rear]=part(k,s)
    let density=kind===air?.18:kind===ledge?2.15:kind===inset?4.2:5.8
    if(kind===slat)density=1.4
    const outside=dx*.66+dy*.47
    const flake=kind===air?.31:kind===inset?.67:.99
    for(let j=density*(phone?.66:1);j>rand();j--){
     const q=rand()
     if(q>.31&&q<.67&&kind===ledge)continue
     const z=front-q*(front+rear),displace=normalOffset()*.84
     put(x+dx*displace+smallOffset(),y+dy*displace+smallOffset(),z,(.72+.38*(1-q))*light*wet(),k,2,.39+rand()*.55,dx,dy)
    }
    if(rand()<.88)put(x+smallOffset()*.65,y+smallOffset()*.65,front+smallOffset(),flake*(.44+rand()*.76),k,0,.32)
    if(rand()<(kind===air?.34:.77))put(x+smallOffset(),y+smallOffset(),-rear+smallOffset(),.12+.43*rand(),k,1,.41)
    if(rand()<.49&&kind!==air)put(x+smallOffset(),y+smallOffset(),front-6+smallOffset(),.23+rand()*.61,k,2,.48,dx,dy)
    if(rand()<.41&&outside>0&&kind!==solid)put(x+smallOffset(),y+smallOffset(),-rear*.39+smallOffset(),.3*wet(),k,2,.32,dx,dy)
   }
  }
 }


 // Transverse planes cap the cut ends of load-bearing panels. Thin front
 // and rear beams can run across an otherwise open bay.
 const local=(k,s,n,z,intensity,layer=0,jitter=.4)=>{
  const {n:N,station:m}=rails[k]
  const h=min(N-1,max(0,Math.round(s*2)))*4
  let x=m[h]+n*m[h+2],y=m[h+1]+n*m[h+3]
  if(!mask[(floor(y+2)*W+floor(x+2))*4+3])return
  put(x+smallOffset()*jitter,y+smallOffset()*jitter,z+normalOffset()*.4,intensity,k,layer,jitter)
 }
 modules.forEach((parts,k)=>{
  for(let j=0;j<parts.length;j++){
   const [stop,kind,intensity,top,bottom]=parts[j]
   const start=j===0?0:parts[j-1][0]
   const last=min(stop,rails[k].length)
   if(kind===solid||kind===inset||kind===slat){
    for(let end=0;end<=1;end++){
     const s=end?last-.7:start+.7
     let howMany=kind===solid?440:140
     if(j>0&&parts[j-1][1]===solid&&!end)howMany=80
     for(let i=0;i<howMany*fill;i++){
      local(k,s,rand()*43-21.5,-bottom+rand()*(top+bottom),(.33+.23*end)*wet(),1)
     }
    }
   }
   if(kind!==solid){
    const t=kind===air?2:1
    for(let r=0;r<t;r++){
     const side=r===0?1:-1
     const edge=side*(r===0?14:20)
     for(let s=start;s<last;s+=phone?.75:.34){
      local(k,s,edge+smallOffset()*.87,(r===0?top:-bottom)+.26,.48+rand()*.4,0,.22)
      if(r===1&&rand()>.32)local(k,s,-11+smallOffset()*.42,-5,.28+.18*rand(),1,.36)
     }
    }
   }
  }
 })
 const fixed=count
 // Peripheral grains float loose at different depths. Most of them remain
 // near a rim. A wider field drifts through the air above and below the type.
 for(let n=0;n<(phone?2600:6100);n++){
  const i=floor(rand()*fixed),k=profile[i]
  const phi=rand()*TAU,r=8+rand()**2.9*85
  const a=.03+.94*rand()**3.3
  put(X[i]-offsets[k]+cos(phi)*r,Y[i]+124.66+sin(phi)*r,Z[i]+(rand()-.5)*183,a,k,3,3.6+rand()*19)
 }
 for(let n=0;n<(phone?730:1840);n++){
  const x=(rand()-.5)*1310,y=(rand()-.5)*(phone?1180:617)
  const k=x<-268?0:x<0?2:x<263?3:4
  put(x-offsets[k],y+124.66,(rand()-.5)*460,.085+rand()**3.6*1.03,k,4,10+rand()*32)
 }
 const body=count

 // Each band is one continuous group of grains. Stations and cross sections
 // move together, like an insert travelling around the edge of a hollow beam.
 const bands=[]
 function railBand(k,col,density,period,delay,states){
  const from=count
  for(let j=0;j<density*(phone?.48:1);j++){
   const i=put(0,0,0,(.18+1.68*rand()**2.45),k,5,.7,0,0,col)
   X[i]=rand()-.5
   Y[i]=rand()-.5
   Z[i]=rand()+rand()-1
   nx[i]=smallOffset()
   ny[i]=smallOffset()
  }
  bands.push({from,to:count,period,delay,states,k})
 }
 // Each keyframe gives the longitudinal centre, span, transverse position,
 // front offset, width, rotation of the section and apparent brightness.
 railBand(1,1,4750,6.75,.12,[
  [147,145,6,34,10,.04,1.08],[227,111,-17,19,24,1.36,1.06],
  [169,160,-9,41,6,0,.96],[98,101,11,17,22,1.2,.87]
 ])
 railBand(0,1,1700,6.35,1.5,[
  [119,92,-14,3,8,1.45,.8],[130,70,-8,41,6,0,.86],
  [352,110,-11,26,6,.3,.82],[298,75,4,-17,13,1.44,.85]
 ])
 railBand(2,2,7300,7.05,.34,[
  [142,171,-11,32,13,.08,1.23],[319,145,12,28,18,.43,1.23],
  [498,173,20,12,19,1.53,1.31],[557,129,-17,40,9,0,1.08]
 ])
 railBand(3,1,5500,6.3,.37,[
  [315,165,-16,29,14,1.08,1.08],[435,163,7,39,8,.02,1.1],
  [601,145,-7,33,11,.03,.94],[177,142,-15,28,12,.8,.95]
 ])
 railBand(4,2,3960,6.94,1.66,[
  [135,132,11,38,7,.04,1.18],[298,145,-9,38,12,.03,1.2],
  [421,108,15,20,24,1.33,1.19],[346,177,2,30,8,.04,1.22]
 ])
 if(count>=cap)throw new RangeError('Particle budget exceeded')
 return {count,fixed,body,X,Y,Z,A,seed,drift,power,layer,profile,hue,nx,ny,rails,bands,pivots:centres}
}

