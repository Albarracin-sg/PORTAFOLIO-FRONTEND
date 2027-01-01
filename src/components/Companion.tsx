import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/features/theme';

const { min, max, sin, cos, abs, sqrt, pow } = Math;

// Adapted from the pond character in Albarracin-sg/jardin, index.html (teatro).
function createPainter(ctx:CanvasRenderingContext2D, dark:boolean) {
  let cols=0,rows=0,unit=0,field=new Float32Array(0),impulse=-10,side=0;
  const ink=' .:;~+=ox*%#@';
  function put(x:number,y:number,v:number){
let i=Math.round((cols-1)/2+x*unit),j=Math.round((rows-1)/2+y*unit/1.65)
if(i>=0&&i<cols&&j>=0&&j<rows)field[i+j*cols]=2+v
}
function curve(x:number,y:number,b:number,c:number,X:number,Y:number,r:number,R:number,light=1){
let n=Math.ceil(unit*2.1*(Math.hypot(x-b,y-c)+Math.hypot(X-b,Y-c)))
for(let i=0;i<=n;i++){
let u=i/n,f=1-u,dx=f*(b-x)+u*(X-b),dy=f*(c-y)+u*(Y-c),d=Math.hypot(dx,dy)||1
let px=f*f*x+2*f*u*b+u*u*X,py=f*f*y+2*f*u*c+u*u*Y,w=r*f+R*u
let k=Math.ceil(w*unit*1.5)
for(let j=-k;j<=k;j++){let v=j/k
put(px-v*w*dy/d,py+v*w*dx/d,light*(.18+.74*sqrt(1-v*v)*(.75+.25*v)+.08*sin(u*22)))}
}}
function eye(time:number,hit:number){
let blink=1-pow(max(0,cos(1.52*time+2)),100)
blink*=1-.97*Math.exp(-100*(time-impulse-.115)**2)
let gaze=.075*sin(time*1.26)+side*.13,phase=.053*sin(time*.83)+hit*.14
for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
let x=(i-(cols-1)/2)/unit,y=(j-(rows-1)/2)*1.65/unit
let a=Math.atan2(y,x)+phase,r=Math.hypot(x,y),b=abs(Math.atan2(sin(a*8),cos(a*8)))/8
let lim=(.944+.029*sin(time*2+3*a))/(cos(b)+2.82*sin(b))
if(r<lim)field[j*cols+i]=.69+.16*cos(17*r+time*2)+.13*sin(43*a+time)+.09*sin(i*24+j*7)
if(abs(x)<.37&&abs(y)<.012+.135*(1-(x/.37)**2)*blink){
let pupil=Math.hypot(x-gaze,y)
field[j*cols+i]=pupil<.095&&Math.hypot(x-gaze+.033,y+.04)>.021?0:3
}}
for(let s of [-1,1]){
let lev=.026*sin(time*1.5)+.065*hit,tilt=.024*sin(time*1.74)
function stroke(points:number[]){
for(let n=2;n<points.length;n+=4){
let [x,y,b,c,X,Y]=points.slice(n-2,n+4)
curve(s*x,y+lev,s*b,c+lev,s*X,Y+lev,.025,.025,1.15)}}
stroke([.88,.12,.98,.44,.81,.51,.64,.63,.45,.43,.36,.33,.19,.283,.157,.187,.35,.21,.56,.24,.526,.061,.49,-.07,.34+tilt,-.44,.34,-.54,.45,-.42,.565,-.29,.644,-.066,.627,-.47,.69,-.5,.762,-.56,.761,-.35,.76,-.129,.777,.084])
stroke([.76,-.18,.82,-.29,.872,-.167,.97,-.162,.93,.028,.95,.14,.788,.105])
stroke([.867,-.18,.84,.04,.87,.107])
if(s<0){
stroke([.61,.185,.715,.27,.783,.39]);stroke([.786,.198,.71,.286,.605,.36])
}else{
for(let k=0;k<290;k++){let a=k*.029,r=.014+.015*a
for(let q=-.011;q<.012;q+=.008)put(.702+(r+q)*cos(a),.297+lev+(r+q)*sin(a),2.9)}
}}
}

  return (time:number, width:number, gaze:number, tap:number, accent:boolean) => {
    side=gaze;
    impulse=tap;
    const density=width>340?142:width>180?94:60;
    if(cols!==density){
      cols=density;
      rows=Math.round(cols/1.65);
      unit=min((cols-2)/2,(rows-2)*1.65/1.96);
      field=new Float32Array(cols*rows);
      ctx.canvas.width=cols*10;
      ctx.canvas.height=rows*17;
      ctx.font='bold 17px monospace';
      ctx.textBaseline='middle';
    }
    field.fill(0);
    eye(time,Math.exp(-4*max(0,time-tap)));
    ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
    const star=accent ? (dark?'#ff977a':'#b93520') : (dark?'#c298ff':'#6829bf');
    const hands=dark?'#fff3d6':'#221334';
    for(let y=0;y<rows;y++){
      let row='',light=false;
      for(let x=0;x<=cols;x++){
        let v=x===cols?0:field[y*cols+x];
        if((v>=2)!==light || x===cols){
          ctx.fillStyle=light?hands:star;
          if(row.trim()) ctx.fillText(row,(x-row.length)*10,y*17+8,row.length*10);
          row='';light=!light;
        }
        if(v>=2) v=.7+.3*(v-2);
        row+=ink[min(ink.length-1,max(0,Math.floor(v*12.5+((x+y)%2)*.7)))];
      }
    }
  };
}

export function Companion(){
  const ref=useRef<HTMLButtonElement>(null);
  const { isDark }=useTheme();
  const { i18n }=useTranslation();
  useEffect(()=>{
    const el=ref.current!;
    const ctx=el.querySelector('canvas')!.getContext('2d');
    if(!ctx) return;
    const paint=createPainter(ctx,isDark);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let visible=false, timer=0, tap=-100, side=0, accent=false;

    function render(){
      window.clearTimeout(timer);
      if(!visible || document.hidden) return;
      const rect=el.getBoundingClientRect();
      if(!rect.width) return;
      const progress=max(-1,min(1, (innerHeight/2-rect.top-rect.height/2)/innerHeight));
      const shift=reduce.matches ? 0 : progress*4;
      // Keep all movement inside the layout box, including during resize.
      ctx.canvas.style.transform='translateY('+shift+'%) scale(.92)';
      paint(reduce.matches?0:performance.now()/1000,rect.width,side,tap,accent);
      if(!reduce.matches) timer=window.setTimeout(render,62);
    }
    function point(event:PointerEvent){
      if(!visible || reduce.matches) return;
      const rect=el.getBoundingClientRect();
      side=max(-1,min(1,(event.clientX-rect.left)/rect.width*2-1));
    }
    function blink(){
      tap=reduce.matches?-100:performance.now()/1000;
      accent=!accent;
      render();
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      render();
    });
    observer.observe(el);
    const resize=new ResizeObserver(render);
    resize.observe(el);
    window.addEventListener('pointermove',point,{passive:true});
    document.addEventListener('visibilitychange',render);
    reduce.addEventListener('change',render);
    el.addEventListener('click',blink);
    return ()=>{
      observer.disconnect();
      resize.disconnect();
      clearTimeout(timer);
      window.removeEventListener('pointermove',point);
      document.removeEventListener('visibilitychange',render);
      reduce.removeEventListener('change',render);
      el.removeEventListener('click',blink);
    };
  },[isDark]);
  return <button ref={ref} type="button" className="companion" aria-label={i18n.language.startsWith('es')?'Cambiar color del ojo':'Change eye color'}>
    <canvas aria-hidden="true" />
  </button>
}
