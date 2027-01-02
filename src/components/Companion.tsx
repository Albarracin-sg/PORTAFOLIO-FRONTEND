import { createPortal } from 'react-dom';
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
    const density=width>340?142:width>180?94:width>95?60:38;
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

const clamp = (n:number, low=0, high=1) => max(low,min(n,high));
const ease = (n:number) => n*n*(3-2*n);
const mix = (a:number,b:number,t:number) => a+(b-a)*t;

export function Companion(){
  const ref=useRef<HTMLButtonElement>(null);
  const stage=useRef<HTMLDivElement>(null);
  const { isDark }=useTheme();
  const { i18n }=useTranslation();
  const accent=useRef(false);

  useEffect(()=>{
    const el=ref.current!;
    const home=stage.current!;
    const dock=document.querySelector<HTMLElement>('.pet-dock');
    const canvas=el.querySelector('canvas')!;
    const ctx=canvas.getContext('2d');
    if(!ctx || !dock) return;
    const paint=createPainter(ctx,isDark);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const trails=Array.from(document.querySelectorAll('.trail'));
    let frame=0, lastPaint=-100, tap=-100, gaze=0;
    let x=0,y=0,size=0,angle=0,mouseX=-1000,mouseY=-1000;
    let drag: {id:number, x:number, y:number, dx:number, dy:number} | null=null;
    let moved=false, dirty=true;

    function position(){
      const box=home.getBoundingClientRect();
      const slot=dock!.getBoundingClientRect();
      const w=document.documentElement.clientWidth;
      const h=innerHeight;
      const wide=w>=1360 && h>=580;
      const progress=clamp(scrollY/max(1,document.documentElement.scrollHeight-h));
      const wave=reduce.matches?0:sin(progress*4*Math.PI);
      const center=box.top+box.width/2;
      const barY=slot.top+slot.height/2;
      const barX=slot.left+slot.width/2;
      const compact=min(54,slot.width || 54);
      // Shrink inside the illustration before leaving its column.
      const shrink=ease(clamp((box.top-70)/min(80,max(1,box.width*.22))));
      size=mix(compact,box.width,shrink);
      x=box.left+box.width/2;
      y=center;
      if(wide){
        const edgeSize=min(92,w*.047);
        const edgeY=h*(.43+.11*wave);
        const exit=ease(clamp((70-box.top)/max(1,box.width*.35)));
        x=mix(x,w-edgeSize/2-2,exit);
        size=mix(size,edgeSize,exit);
        y=mix(center,edgeY,exit);
        // Only leave the margin inside an empty separator.
        if(exit===1 && !reduce.matches){
          for(const trail of trails){
            const r=trail.getBoundingClientRect();
            const delta=r.top+r.height/2-edgeY;
            const visit=ease(clamp(1-abs(delta)/(h*.32)));
            if(!visit) continue;
            y+=delta*visit;
            const cross=ease(clamp(1-abs(delta)/min(125,h*.16)));
            x=mix(x,w/2,cross);
            size=mix(size,min(155,r.height*.9),cross);
            break;
          }
        }
      }else{
        const travel=ease(clamp((center-barY)/max(1,box.width/2)));
        x=mix(barX+(w<768?wave*min(45,w*.1):0),x,travel);
        y=max(barY,center);
        if(box.top>h-compact){
          x=barX;
          y=barY;
          size=compact;
        }else if(y>h-size/2) {
          size=min(size,max(compact,h-box.top));
          y=h-size/2;
        }
      }
      dirty=false;
    }

    function tick(now:number){
      frame=0;
      if(document.hidden) return;
      if(dirty) position();
      const motion=!reduce.matches;
      const distance=Math.hypot(mouseX-x,mouseY-y);
      const pull=motion && !drag && size>60 ? .12*clamp(1-distance/120) : 0;
      const dx=drag?drag.dx:(mouseX-x)*pull;
      const dy=drag?drag.dy:(mouseY-y)*pull;
      const scale=drag && moved ? min(size,105) : size;
      const px=clamp(x+dx,scale/2,document.documentElement.clientWidth-scale/2);
      const py=clamp(y+dy,scale/2,innerHeight-scale/2);
      const tilt=motion?clamp(dx*.12,-16,16)+2*sin(now*.002):0;
      angle=mix(angle,tilt,motion ? .25 : 1);
      el.style.width=scale+'px';
      el.style.transform='translate3d('+(px-scale/2)+'px,'+(py-scale/2)+'px,0) rotate('+angle+'deg)';
      if(now-lastPaint>=55 || !motion){
        paint(motion?now/1000:0,scale,gaze,tap,accent.current);
        lastPaint=now;
      }
      if(motion) frame=requestAnimationFrame(tick);
    }
    function refresh(){
      dirty=true;
      if(!frame) frame=requestAnimationFrame(tick);
    }
    function grab(e:PointerEvent){
      if(!e.isPrimary || e.button!==0) return;
      moved=false;
      el.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};
      el.getAnimations().forEach(a=>a.cancel());
    }
    function move(e:PointerEvent){
      mouseX=e.clientX;
      mouseY=e.clientY;
      if(!reduce.matches) gaze=clamp((mouseX-x)/max(40,size/2),-1,1);
      if(drag && e.pointerId===drag.id){
        drag.dx=mouseX-drag.x;
        drag.dy=mouseY-drag.y;
        if(Math.hypot(drag.dx,drag.dy)>5) moved=true;
        if(moved){
          drag.dx=mouseX-x;
          drag.dy=mouseY-y;
        }
        refresh();
      }
    }
    function release(e:PointerEvent){
      if(!drag || e.pointerId!==drag.id) return;
      const from={transform:el.style.transform,width:el.style.width};
      drag=null;
      mouseX=-1000;
      if(moved && !reduce.matches){
        tap=performance.now()/1000;
        el.animate([from,{}],{duration:420,easing:'cubic-bezier(.2,.85,.28,1.12)'});
      }
      refresh();
    }
    function blink(e:MouseEvent){
      if(moved && e.detail) return;
      accent.current=!accent.current;
      if(!reduce.matches){
        tap=performance.now()/1000;
        canvas.animate([{scale:'1'},{scale:'.86 1.06'},{scale:'1.06 .93'},{scale:'1'}],{duration:430});
      }
      refresh();
    }
    const observer=new ResizeObserver(refresh);
    [home,dock,document.body].forEach(node=>observer.observe(node));
    window.addEventListener('scroll',refresh,{passive:true});
    window.addEventListener('resize',refresh);
    window.addEventListener('pointermove',move,{passive:true});
    document.addEventListener('visibilitychange',refresh);
    reduce.addEventListener('change',refresh);
    el.addEventListener('pointerdown',grab);
    el.addEventListener('lostpointercapture',release);
    el.addEventListener('click',blink);
    refresh();
    return ()=>{
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll',refresh);
      window.removeEventListener('resize',refresh);
      window.removeEventListener('pointermove',move);
      document.removeEventListener('visibilitychange',refresh);
      reduce.removeEventListener('change',refresh);
      el.removeEventListener('pointerdown',grab);
      el.removeEventListener('lostpointercapture',release);
      el.removeEventListener('click',blink);
    };
  },[isDark]);

  return <div ref={stage} className="pet-stage">
    {createPortal(<button ref={ref} type="button" className="companion"
      aria-label={i18n.language.startsWith('es')?'Toca para cambiar el color o arrastra la mascota':'Tap to change color or drag the mascot'}>
      <canvas aria-hidden="true" />
    </button>,document.body)}
  </div>;
}
