import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/features/theme';
import portrait from '@/assets/logo.webp';
import dj from '@/assets/about/skate-day.png';
import { catImages } from '@/assets/stack/cats';

const clamp = (x:number) => Math.min(1, Math.max(0,x));
const smooth = (x:number) => x*x*(3-2*x);
const sources = [portrait,dj,...catImages.map(c=>c.day)];
type Point = { x:number; y:number; glyph:string; color:number };

async function sample(src:string, index:number) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const grid = document.createElement('canvas');
  grid.width=152; grid.height=100;
  const pen=grid.getContext('2d')!;
  const scale=Math.min(146/img.width,146/img.height);
  const w=img.width*scale,h=img.height*scale/1.52;
  pen.drawImage(img,(152-w)/2,(100-h)/2,w,h);
  const pixels=pen.getImageData(0,0,152,100).data;
  const points:Point[]=[];
  const symbols='01{}+*=#@%';
  for(let i=0;i<pixels.length;i+=4){
    const k=i/4, x=k%152, y=Math.floor(k/152);
    const ink=(1-pixels[i]/255)*pixels[i+3]/255;
    if(ink < (index===0 ? .24 : .09)) continue;
    points.push({x:(x+.5)/152,y:(y+.5)/100,
      glyph:symbols[(k*17+Math.floor(k/11))%symbols.length],
      color:ink<.4 ? 2 : ((x+2*y)%63<13 ? 1 : 0)});
  }
  return points;
}

export function Companion(){
  const ref=useRef<HTMLButtonElement>(null);
  const { isDark }=useTheme();
  const { i18n }=useTranslation();
  const es=i18n.language.startsWith('es');
  useEffect(()=>{
    const el=ref.current!;
    const canvas=el.querySelector('canvas')!;
    const ctx=canvas.getContext('2d')!;
    const root=el.closest('main')!;
    const anchors=Array.from(root.querySelectorAll<HTMLElement>('[data-stop]'));
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const colors=isDark ? ['#f2eaff','#ba91ff','#9168e3'] : ['#221335','#6725c9','#a680de'];
    const models: Point[][]=[];
    let frame=0, dead=false, pulse=-5000, pointerX=-2,pointerY=-2;
    let marks:{x:number;y:number;size:number}[]=[];
    let previous='',alternate=false;
    const schedule=()=>{ if(!frame && !dead) frame=requestAnimationFrame(paint); };
    function measure(){
      const parent=el.offsetParent!.getBoundingClientRect();
      marks=anchors.map(node=>{
        const r=node.getBoundingClientRect();
        return {x:r.left+r.width/2-parent.left,y:r.top+r.height/2-parent.top,size:r.width};
      });
      previous=''; schedule();
    }
    function paint(now:number){
      frame=0;
      if(!marks.length || !models[0]) return;
      const parent=el.offsetParent!.getBoundingClientRect();
      const center=innerHeight*.5-parent.top;
      let n=0;
      while(n<marks.length-2 && center>marks[n+1].y) n++;
      const a=marks[n], b=marks[n+1];
      const start=n===0 ? Math.max(a.y,innerHeight*.5) : a.y;
      const t=clamp((center-start)/Math.max(1,b.y-start));
      const u=motion.matches ? +(t>.5) : smooth(clamp((t-.16)/.68));
      const mix=(x:number,y:number)=>x+(y-x)*u;
      const travel=Math.sin(Math.PI*u);
      const margin=Math.min(66,innerWidth*.06);
      const side=n%2 ? margin : parent.width-margin;
      const curve=n===0 ? travel*.62 : Math.min(1,travel*2.7);
      const size=mix(a.size,b.size)*(1-curve)+Math.min(94,margin*1.65)*curve;
      const x=mix(a.x,b.x)*(1-curve)+side*curve;
      const y=mix(a.y,b.y);
      el.style.width=size+'px';
      el.style.transform='translate3d('+(x-size/2)+'px,'+(y-size/2)+'px,0)';
      el.style.pointerEvents=curve>.2 || (n===0 && travel>.25) ? 'none' : 'auto';
      el.style.opacity=curve>.15 && (innerWidth<850 || n===0) ? '.18' : '1';
      if(y+parent.top < -size || y+parent.top > innerHeight+size) return;
      const from=models[n] || models[0], to=models[n+1] || from;
      const phase=motion.matches?1:clamp((now-pulse)/850);
      const key=[n,u.toFixed(3),pointerX,pointerY,phase,alternate].join('/');
      if(previous===key) return;
      previous=key;
      ctx.clearRect(0,0,1000,1000);
      ctx.font='bold 11px monospace'; ctx.textAlign='center';ctx.textBaseline='middle';
      const burst=Math.sin(Math.PI*phase);
      const count=Math.round(mix(from.length,to.length));
      for(let i=0;i<count;i++){
        const p=from[Math.floor(i*from.length/count)], q=to[Math.floor(i*to.length/count)];
        const point=u<.5?p:q;
        const scatter=(travel*.027+burst*.165)*((i*47%101)/101);
        let px=mix(p.x,q.x)+scatter*Math.sin(i*7);
        let py=mix(p.y,q.y)+scatter*Math.cos(i*7);
        const dx=px-pointerX,dy=py-pointerY;
        const force=motion.matches ? 0 : Math.max(0,1-Math.hypot(dx,dy)/.21);
        px+=dx*force*1.6;py+=dy*force*1.6;
        ctx.fillStyle=colors[force>.2?1:point.color];
        ctx.fillText(alternate ? (i%2?'1':'0') : point.glyph,px*1000,py*1000);
      }
      el.dataset.loaded='true';
      if(phase<1) schedule();
    }
    function move(e:PointerEvent){
      const r=el.getBoundingClientRect();
      pointerX=(e.clientX-r.left)/r.width;pointerY=(e.clientY-r.top)/r.height;schedule();
    }
    function reset(){pointerX=pointerY=-2;schedule()}
    function activate(){alternate=!alternate;pulse=performance.now();reset()}
    const observer=new ResizeObserver(measure);
    observer.observe(root);anchors.forEach(a=>observer.observe(a));
    sources.forEach((src,i)=>sample(src,i).then(points=>{
      if(!dead && points.length){models[i]=points;previous='';schedule()}
    }).catch(()=>{}));
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',measure);
    el.addEventListener('pointermove',move);
    el.addEventListener('pointerleave',reset);
    el.addEventListener('click',activate);
    return ()=>{
      dead=true; observer.disconnect(); cancelAnimationFrame(frame);
      window.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',measure);
      el.removeEventListener('pointermove',move);
      el.removeEventListener('pointerleave',reset);
      el.removeEventListener('click',activate);
    };
  },[isDark]);
  return <button ref={ref} type="button" className="companion" aria-label={es?'Cambiar caracteres del retrato':'Switch portrait characters'}>
    <img src={portrait} alt=""/><canvas width="1000" height="1000" aria-hidden="true"/>
  </button>
}
