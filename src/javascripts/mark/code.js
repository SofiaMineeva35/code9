// Text occupies a separate sampling scale from the subpixel dust.
// Each run is set on one face, edge or recess of an actual letter.
// rail, distance along rail, offset from centre, depth, tangent,
// type size, ink, alternative strings for the same slot
const runs=[
 [0,32,-3,42,0,1,0,'{ x }','[0x9]','(i++)'],
 [0,118,-3,23,0,2,0,'i+=1;','x < y','0x09;'],
 [0,134,6,23,0,0,1,'||','>=','++'],
 [0,180,-8,18,0,0,0,'{}','*','&&'],
 [0,293,4,19,1,1,0,'[i++]','0,1,0','v.xy'],
 [0,364,-2,32,1,2,0,'return x;','if (u<v)','bits << 1'],
 [0,432,5,-7,0,0,0,'0x1','../','==='],
 [1,85,9,-6,1,0,0,'+=','::','//!'],
 [1,153,-7,41,1,2,1,'v += dt;','x => x*x','vec2(0)'],
 [1,247,-8,20,1,1,0,'1011','float','[k]'],
 [1,265,14,-12,0,0,0,'//','01','?'],
 [2,3,-2,44,1,2,0,'for (i=0;','cos(t);','let i=0;'],
 [2,61,3,19,0,0,0,'[*]','...','&&'],
 [2,112,4,20,0,1,2,'0x09','0101','{}'],
 [2,178,-6,38,0,2,0,'v.xy','if(x)','t++;'],
 [2,193,-4,38,0,0,0,'/**','!=','//'],
 [2,250,-3,-12,1,1,0,'0.001','(0,1)','null'],
 [2,337,4,30,1,2,2,'mix(a,b,t)','fn(a, b)','[0,1,0]'],
 [2,392,-9,37,0,0,0,'<>','[i]','++'],
 [2,465,3,41,0,2,0,'<K9/>','x + y','{};'],
 [2,485,5,43,0,0,0,'/**/','01','::'],
 [2,550,2,3,0,1,0,'[t]','0x0','!='],
 [2,592,-7,43,1,0,0,'//','=>','()'],
 [3,45,1,39,1,2,0,'void main()','if (x > 0)','let z = 9;'],
 [3,83,12,-12,0,0,0,'[]','0x','0/1'],
 [3,162,-6,37,0,1,0,'0x01','{ }','!v'],
 [3,239,2,39,0,2,1,'t++;','[xyz]','x!=0'],
 [3,258,5,38,0,0,0,'&&','//','10'],
 [3,321,0,23,0,1,0,'[9]','0x','>>'],
 [3,420,-1,32,1,2,0,'y = f(x);','vec3(p)','mat4(1)'],
 [3,496,2,1,0,0,0,'{}','0/1','>_'],
 [3,568,-4,28,0,1,0,'<i/>','0.5','end'],
 [3,657,-6,39,1,2,0,'p += v*t;','float(t)','x => x+1'],
 [3,734,4,33,1,0,1,'101','//','*'],
 [4,31,8,27,1,1,0,'0xFF','[0]','==='],
 [4,104,-3,38,1,2,0,'fn(x, y)','n >> 1;','int i=9;'],
 [4,154,-5,17,1,0,0,'/*','+=','::'],
 [4,217,-10,35,0,1,0,'< />','[n]','!x'],
 [4,275,6,38,1,0,0,'&&','{}','?:'],
 [4,323,-5,32,1,2,2,'vec2(u,v)','+ sin(t)','i < n;'],
 [4,364,10,21,1,0,0,'//','v.','++'],
 [4,413,7,30,0,1,0,'x++','{}','[9]'],
 [4,470,-4,37,0,2,0,'[0x9]','x * y','v.z;'],
 [4,489,-2,37,0,0,0,'};','//','01'],
 [0,87,7,5,0,0,0,'01+','=>','09'],
 [0,269,-7,20,1,0,0,'/01/','+1',';;'],
 [0,366,11,32,1,0,0,'100101','++x','0110'],
 [1,153,9,41,1,0,0,'#00FF','if(t)','01001'],
 [2,331,-9,30,1,0,0,'#101','0x0','1.00'],
 [2,539,-9,3,0,0,0,'&=','[x]','0b'],
 [3,38,15,39,1,0,0,'{...}','010','=> x'],
 [3,651,9,39,1,0,0,'+ vec2','1011','01+'],
 [4,100,11,38,1,0,0,'0x00','00++','...'],
 [4,315,-20,32,1,0,0,'// uv','+1;','1101']
]
const symbols=['+','-','/','1','0',';','*','|','<','>','{','}',':','=']
const colours=['#ffffff','#a38bff','#b09aff']
const {min,max,cos,sin,atan2,PI,round,floor}=Math
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
function glyphSheet(size,ink,bright=false){
 const chars=Array.from(new Set(runs.flatMap(r=>r.slice(7)).join('')+symbols.join(''))).join('')
 const c=document.createElement('canvas')
 const pad=Math.ceil(size*.9),cell=pad*2
 c.width=cell*chars.length;c.height=cell
 const g=c.getContext('2d')
 g.font='400 '+size+'px Ingram,monospace'
 g.textAlign='center';g.textBaseline='middle'
 g.strokeStyle=bright?'rgba(0,0,6,.78)':'rgba(0,0,7,.57)'
 g.lineWidth=size*(bright?.157:.103);g.lineJoin='round'
 g.fillStyle=colours[ink]
 const indices={}
 for(let i=0;i<chars.length;i++){
  const x=cell*i+pad
  g.shadowBlur=pad*(bright?.31:.39);g.shadowColor='#040408'
  g.strokeText(chars[i],x,pad)
  g.shadowBlur=0
  g.fillText(chars[i],x,pad)
  g.globalAlpha=.53;g.fillText(chars[i],x,pad);g.globalAlpha=1
  indices[chars[i]]=cell*i
 }
 return {c,pad,cell,indices}
}
export function inscriptions(rails,pivots){
 const cache=new Map()
 const marks=new Float32Array(180*4)
 let used=0,markSize
 let count=0,view
 const lines=runs.map(([k,s,n,z,tangent,size,ink,...words],id)=>{
  const start=count,length=max(...words.map(w=>w.length))
  count+=length
  const jitter=((id+1)*.618033989)%1
  const period=3.9+1.97*jitter+size*.26
  const offset=((id+1)*.381966+size*.19)%1
  const letters=Array.from({length},(_,j)=>({seed:((j+13)*2971+id*1831)%8192,q:.20+.59*((j*.214+id*.128)%1)}))
  return {start,k,s,n,z,tangent,size,ink,words,id,period,offset,letters}
 })
 function place({angles,eye,zoom,dpr,ox,oy,shortMark}){
  view={eye,zoom,dpr,ox,oy}
  markSize=round(max(8.5,min(13,8.2*zoom/dpr))*dpr)
  cache.clear()
  const scale=zoom/dpr
  const tiny=scale<.76
  for(const line of lines){
   const {k,s,n,z,tangent,size,id}=line
   if(shortMark&&(k===2||k===3)){line.hidden=true;continue}
   const rail=rails[k],a=angles[k]
   function at(u){
    const j=min(rail.n-1,max(0,round(u*2)))*4,m=rail.station
    const x=m[j]+rail.offset+n*m[j+2]-pivots[k]
    const y=m[j+1]+n*m[j+3]-124.66
    const xx=a[0]*x+a[1]*y+a[2]*z+a[9]
    const yy=a[3]*x+a[4]*y+a[5]*z+a[10]
    const zz=a[6]*x+a[7]*y+a[8]*z+a[11]
    const lens=eye/(eye-zz)
    return [xx*lens,yy*lens,zz,lens]
   }
   const [x,y,depth,lens]=at(s),[dx,dy]=at(s+1)
   let angle=tangent?atan2(dy-y,dx-x):0
   if(angle>PI*.5)angle-=PI
   if(angle< -PI*.5)angle+=PI
   line.x=x;line.y=y;line.depth=depth
   line.ca=cos(angle);line.sa=sin(angle)
   const px=min([11.5,14,16.5][size],max([7.7,9.2,10][size],[7.9,9.56,11.14][size]*scale*lens))
   line.font=round(px*dpr)
   line.advance=line.font*.617/zoom
   // Stronger edge contrast only for runs over bright, densely filled panels.
   line.bright=(k===0&&(s<66||s>160))||(k===1&&s>204)||
     (k===2&&(s<75||s>375&&s<529||s>210&&s<270))||
     (k===3&&(s>128&&s<205||s>335&&s<547||s>630))||
     (k===4&&(s<60||s>168&&s<256||s>344))
   line.hidden=tiny&&((size===0&&id%5!==0)||(size===1&&id%3===1))
  }
 }
 function spark(sx,sy,seed,t,travel){
  const clock=seed*.031+t*.245
  const phase=clock-floor(clock)
  const bright=smooth((phase-.04)*9)*smooth((.54-phase)*8)
  if(!bright||used>=marks.length)return
  marks[used++]=sx;marks[used++]=sy
  marks[used++]=floor(clock+seed)%symbols.length
  marks[used++]=bright*min(.98,.32+.38*(seed%1)+travel*.031)
 }
 function display(ctx,t,brush,base){
  const {eye,zoom,ox,oy}=view
  ctx.save()
  if(!cache.has('sparks'))cache.set('sparks',glyphSheet(markSize,0))
  const s=cache.get('sparks')
  for(let i=0;i<used;i+=4){
   ctx.globalAlpha=marks[i+3]
   const index=s.indices[symbols[marks[i+2]]]
   ctx.drawImage(s.c,index,0,s.cell,s.cell,marks[i]-s.pad,marks[i+1]-s.pad,s.cell,s.cell)
  }
  used=0
  for(const line of lines){
   if(line.hidden)continue
   const {start,id,words,offset,period,size,ink,letters,font,ca,sa}=line
   const cycle=t/period+offset,step=floor(cycle),phase=cycle-step
   const strength=smooth(phase*7)*smooth(([.53,.68,.84][size]-phase)*7)
   const opacity=strength*[.86,.96,1][size]
   const msg=words[step%words.length]
   const key=font*8+ink+(line.bright?4:0)
   if(!cache.has(key))cache.set(key,glyphSheet(font,ink,line.bright))
   const sheet=cache.get(key)
   for(let j=0;j<letters.length;j++){
    const ix=base+start+j
    const delta=(j-(msg.length-1)*.5)*line.advance
    let x=line.x+delta*ca,y=line.y+delta*sa
    let travel=0
    if(brush){
     const {q,seed}=letters[j]
     travel=brush.apply(ix,x,y,line.z,q,seed)
     if(travel){
      const persp=eye/(eye-line.depth)
      const lens=eye/(eye-line.depth-brush.z[ix])
      x=(x/persp+brush.x[ix])*lens
      y=(y/persp+brush.y[ix])*lens
     }
    }
    if(!opacity||j>=msg.length||msg[j]===' ')continue
    // A short decoding sweep precedes a much longer, stable reading interval.
    const emerging=phase*period-j*.049
    if(emerging<0)continue
    const glyph=emerging<.13?symbols[(floor(emerging*24)+j+id)%symbols.length]:msg[j]
    ctx.globalAlpha=opacity*(.93+.07*sin(j*.85+id*1.35+t*2.88))*(1-.31*smooth(travel/19))
    const sx=ox+x*zoom,sy=oy+y*zoom
    if(sa===0&&travel<.32)ctx.setTransform(1,0,0,1,round(sx),round(sy))
    else ctx.setTransform(ca,sa,-sa,ca,sx,sy)
    ctx.drawImage(sheet.c,sheet.indices[glyph],0,sheet.cell,sheet.cell,-sheet.pad,-sheet.pad,sheet.cell,sheet.cell)
   }
  }
  ctx.restore()
 }
 return {count,place,display,spark,invalidate:()=>cache.clear()}
}
