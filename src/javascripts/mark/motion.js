// An elastic displacement for each grain, relative to its undisturbed
// position. Only the small patch swept by the pointer gets a new target.
const {min,max,sqrt,exp,sin,cos}=Math
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const clamp=t=>min(1,max(0,t))

export function createBrush(count){
 const field=()=>new Float32Array(count)
 const x=field(),y=field(),z=field()
 const vx=field(),vy=field(),vz=field()
 const destX=field(),destY=field(),destZ=field()
 const age=field(),force=field()
 const rates=Float32Array.from([10.3,9.7,8.8,8.15,7.6,7,6.45,5.8,5.1])
 const decay=new Float32Array(rates.length)
 let lx=0,ly=0,px=0,py=0,over=false,pending=false
 let ux,uy,rr,radius,ax,ay,inv,dt,hit=false,life=0
 function move(mx,my){
  if(!over){lx=mx;ly=my}
  if(over&&px===mx&&py===my)return
  px=mx;py=my;over=pending=true
 }
 function leave(){over=false}
 function reset(){
  life=0;hit=pending=over=false
  for(const a of [x,y,z,vx,vy,vz,age,force])a.fill(0)
 }
 function begin(step,scale,stacked){
  dt=step
  hit=pending&&dt>0
  if(hit){
   ax=px-lx;ay=py-ly
   const distance=ax*ax+ay*ay
   inv=1/(distance+.0001)
   const drag=1/sqrt(distance+225)
   ux=ax*drag;uy=ay*drag
   const speed=sqrt(distance)/max(.012,step)
   // A quick sweep can add only six model units to the radius.
   radius=min((stacked?53:44)+6*clamp(speed/1650),72/scale)
   rr=radius*radius
   life=3.55
  }
  life=max(0,life-step)
  if(life)for(let i=0;i<rates.length;i++)decay[i]=exp(-dt*rates[i])
  return life>0
 }
 function end(){if(hit){lx=px;ly=py;pending=false}}
 function apply(i,rx,ry,depth,q,seed){
  // The swept segment closes gaps between pointer events. Distance is
  // measured in the fixed viewing plane, independent of display DPI.
  if(hit){
   const bx=rx-lx,by=ry-ly
   const u=clamp((bx*ax+by*ay)*inv)
   const ex=bx-u*ax,ey=by-u*ay,d=ex*ex+ey*ey
   if(d<rr){
    const mag=sqrt(d+.75),f=1-mag/radius
    const weight=f*f*(2.05-1.05*f)
    const impact=radius*.81*weight
    if(impact>.28&&impact>force[i]*.81){
     const p=seed*.045
     const loose=clamp((q-.83)/.17)
     const structure=sin(.042*rx-.033*ry+depth*.017)
     const flow=cos(.061*ry+.017*rx+depth*.028)
     const turn=.29+.27*structure+.13*flow
     // A small fraction peels away at oblique angles. The rest bends
     // together, retaining quite different responses front to back.
     const scatter=.105+.2*q*q+loose*1.12
     const reach=impact*(.69+.31*q+.12*flow+.12*structure+.88*loose*loose)
     const awayX=(ex+turn*ey)/mag,awayY=(ey-turn*ex)/mag
     const tx=reach*(awayX+.22*ux+.12*flow+scatter*cos(p))
     const ty=reach*(awayY+.22*uy-.14*structure+scatter*sin(p))
     const tz=reach*(.34+.38*structure+.53*sin(p*1.71)+loose*.75)
     destX[i]=tx;destY[i]=ty;destZ[i]=tz
     force[i]=impact;age[i]=.0001
    }
   }
  }
  if(!age[i])return 0
  const t=age[i]+=dt
  const loose=clamp((q-.83)/.17)
  const pick=(seed*.0071)%1
  const hold=.21+.17*pick+.12*loose
  const release=1-smooth((t-hold)/(1.02+.31*q+loose*.28))
  if(t>2.38+.98*loose){
   age[i]=force[i]=x[i]=y[i]=z[i]=vx[i]=vy[i]=vz[i]=0
   return 0
  }
  if(t>hold)force[i]*=max(0,1-dt*2.5)
  const roll=.31*sin(3.75*t)*(.66+pick*.68)
  const tx=release*(destX[i]+roll*destY[i])
  const ty=release*(destY[i]-roll*destX[i]-.21*t*destZ[i])
  const tz=release*destZ[i]
  // Exact critically damped step. Response starts at rest and stays
  // continuous through direction reversals and repeated mouse passes.
  const j=min(8,(pick*3.6+q*1.67+loose*4)|0)
  const rate=rates[j],damp=decay[j]
  const fx=x[i]-tx,fy=y[i]-ty,fz=z[i]-tz
  const mx=(vx[i]+rate*fx)*dt,my=(vy[i]+rate*fy)*dt,mz=(vz[i]+rate*fz)*dt
  x[i]=tx+(fx+mx)*damp;y[i]=ty+(fy+my)*damp;z[i]=tz+(fz+mz)*damp
  vx[i]=(vx[i]-rate*mx)*damp;vy[i]=(vy[i]-rate*my)*damp;vz[i]=(vz[i]-rate*mz)*damp
  return sqrt(x[i]*x[i]+y[i]*y[i]+z[i]*z[i]*.15)
 }
 return {x,y,z,move,leave,reset,begin,end,apply}
}
