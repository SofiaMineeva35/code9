import React,{useEffect,useRef} from 'react'
import tanker from '../assets/home/media/tanker.webp?texture'

const vertex=`
attribute vec2 point;
varying vec2 uv;
void main(){
  gl_Position=vec4(point,0.,1.);
  uv=vec2(.5+.5*point.x,.5-.5*point.y);
}`
const fragment=`
precision highp float;
varying vec2 uv;
uniform sampler2D photo;
uniform float time;
uniform float aspect;

void main(){
  // Work in the photograph's own coordinates, even on a portrait screen.
  vec2 crop=min(vec2(1.),vec2(aspect/2.,2./aspect));
  vec2 p=(uv-.5)*crop*vec2(480.,240.)+.5*vec2(480.,240.);
  float y=p.y-140.+.134*(p.x-95.);
  float edge=30.-max(0.,p.x-351.)*.48;
  float hull=max(max(91.-p.x,p.x-394.),abs(y)-edge);
  hull=min(hull,length(p-vec2(132.,133.))-35.);
  float water=smoothstep(2.,11.,hull);
  float foam=1.-smoothstep(35.,56.+max(0.,95.-p.x)*.21,abs(y));
  foam*=1.-smoothstep(366.,410.,p.x);
  float phase=time*.29;
  float a=fract(phase), b=fract(phase+.5);
  vec2 current=vec2(-8.,1.1)*(1.+foam*.63);
  vec2 ripple=vec2(sin(p.y*.51+p.x*.18+time*2.4),cos(p.x*.31-p.y*.27+time*1.6));
  ripple+=.45*vec2(cos(y*1.8+time*3.),sin(p.x*1.2+time*3.4));
  vec2 base=p+water*ripple*(.25+.64*foam);
  vec2 size=vec2(480.,240.);
  vec3 c1=texture2D(photo,(base-current*(a-.5)*water)/size).rgb;
  vec3 c2=texture2D(photo,(base-current*(b-.5)*water)/size).rgb;
  vec3 color=mix(c1,c2,smoothstep(0.,.5,abs(a-.5)));
  gl_FragColor=vec4(color*(1.+water*.07*ripple.y),1.);
}`

export default function Sea({reduced}){
  const surface=useRef(null)
  const image=useRef(null)
  useEffect(()=>{
    const canvas=surface.current,source=image.current
    let gl
    try {gl=canvas.getContext('webgl',{alpha:false,antialias:false})}
    catch {return}
    if(!gl)return
    const program=gl.createProgram()
    for(const [kind,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(kind)
      gl.shaderSource(shader,code)
      gl.compileShader(shader)
      gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return}
    gl.useProgram(program)
    const buffer=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
    const point=gl.getAttribLocation(program,'point')
    gl.enableVertexAttribArray(point)
    gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0)
    const texture=gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D,texture)
    for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    const clock=gl.getUniformLocation(program,'time')
    const aspect=gl.getUniformLocation(program,'aspect')
    let ready=false,visible=false,raf=0,previous=0,time=0
    function draw(now){
      raf=requestAnimationFrame(draw)
      if(now-previous<30)return
      time+=Math.min(now-previous,50)/1000
      previous=now
      gl.uniform1f(clock,time)
      gl.drawArrays(gl.TRIANGLES,0,3)
      canvas.style.visibility='visible'
    }
    function sync(){
      cancelAnimationFrame(raf)
      if(!ready||!visible||reduced.matches||document.hidden){
        canvas.style.visibility='hidden'
        return
      }
      const ratio=Math.min(2,devicePixelRatio,2400/canvas.clientWidth)
      canvas.width=Math.round(canvas.clientWidth*ratio)
      canvas.height=Math.round(canvas.clientHeight*ratio)
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.uniform1f(aspect,canvas.width/canvas.height)
      raf=requestAnimationFrame(draw)
    }
    function upload(){
      if(!source.naturalWidth)return
      try {
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source)
        if(gl.getError()!==gl.NO_ERROR)return
      }catch{
        // Keep the underlying photograph when the browser refuses texture access.
        return
      }
      ready=true
      sync()
    }
    function lost(){
      ready=false
      sync()
    }
    canvas.addEventListener('webglcontextlost',lost)
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
    observer.observe(canvas)
    const resize=new ResizeObserver(sync)
    resize.observe(canvas)
    source.addEventListener('load',upload)
    if(source.complete)upload()
    reduced.addEventListener('change',sync)
    document.addEventListener('visibilitychange',sync)
    return ()=>{
      cancelAnimationFrame(raf)
      observer.disconnect()
      resize.disconnect()
      canvas.removeEventListener('webglcontextlost',lost)
      source.removeEventListener('load',upload)
      reduced.removeEventListener('change',sync)
      document.removeEventListener('visibilitychange',sync)
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  },[reduced])
  return <><img ref={image} src={tanker} alt="Танкер в открытом море, вид сверху" loading="lazy"/><canvas ref={surface} aria-hidden="true"/></>
}
