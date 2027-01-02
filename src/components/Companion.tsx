import { createPortal } from 'react-dom';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/features/theme';

import { createPainter, type Face } from './mascotPainter';

const { min, max, sin, abs } = Math;
const desktopWidth=961;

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
    const canvas=el.querySelector('canvas')!;
    const sun=el.querySelector('img')!;

    const ctx=canvas.getContext('2d');
    if(!ctx) return;
    const paint=createPainter(ctx,isDark);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const trails=Array.from(document.querySelectorAll('.trail'));
    let frame=0, lastPaint=-100, tap=-100, gaze=0;
    let x=0,y=0,size=0,angle=0,mouseX=-1000,mouseY=-1000;
    let drag: {id:number, x:number, y:number, dx:number, dy:number} | null=null;
    let moved=false, dirty=true, resting=false;
    let idleSince=performance.now();
    let face:Face='awake';
    const obstacles=new Set<Element>();
    const visibility=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.isIntersecting) obstacles.add(entry.target);
        else obstacles.delete(entry.target);
      }
      refresh();
    },{rootMargin:'120px'});
    const watch=()=>{
      for(const item of obstacles) if(!item.isConnected) {visibility.unobserve(item);obstacles.delete(item);}
      document.querySelectorAll('main :is(h1,h2,h3,h4,p,button,a,summary,input,textarea,label,li,output,.song-meta,.deck-stage,.intro,.folio,.cover-line,.record-widget),footer :is(a,p,button,span,h2)').forEach(node=>{
        // Treat the deck as a stable obstacle while its cards animate.
        if(!node.parentElement?.closest('.deck-stage')) visibility.observe(node);
      });
    };
    watch();
    const updates=new MutationObserver(()=>{watch();refresh()});
    updates.observe(document.querySelector('main')!,{childList:true,subtree:true});

    // Find a clear spot along the edge, with a preference for the previous side.
    function findSpace(w:number,h:number,target:number,diameter:number){
      const rects=Array.from(obstacles,node=>node.getBoundingClientRect())
        .filter(r=>r.width && r.height && r.bottom>80 && r.top<h);
      // Try smaller desktop sizes before falling back to the phone footprint.
      const sizes=w>=desktopWidth
        ? [diameter,diameter*.85,diameter*.7,60,44,34]
        : [diameter,44,34];
      for(const d of sizes){
        const radius=d/2+5;
        for(const cx of [w-radius,radius]){
          const low=90+radius, high=h-radius-(cx>w/2?96:12);
          if(high<low) continue;
          const spans=rects.filter(r=>r.left<cx+radius && r.right>cx-radius);
          const candidates=[clamp(target,low,high),low,high];
          for(const r of spans) candidates.push(r.top-radius,r.bottom+radius);
          const free=candidates.filter(v=>v>=low && v<=high &&
            spans.every(r=>v<=r.top-radius || v>=r.bottom+radius));
          if(free.length){
            return {cx,cy:free.sort((a,b)=>abs(a-target)-abs(b-target))[0],d};
          }
        }
      }
      return {cx:19,cy:h-24,d:32};
    }

    function position(){
      const box=home.getBoundingClientRect();
      const w=document.documentElement.clientWidth;
      const h=innerHeight;
      const progress=clamp(scrollY/max(1,document.documentElement.scrollHeight-h));
      const wave=reduce.matches?0:sin(progress*5*Math.PI);
      const target=h*(.49+.15*wave);
      const center=box.top+box.width/2;
      const compact=w>=desktopWidth ? clamp(w*.084,94,144) : clamp(w*.055,54,88);
      const start=min(90,box.top+scrollY-1);
      const exit=ease(clamp((start-box.top)/max(1,box.width*.45)));
      const shrink=ease(clamp((box.top-start)/max(1,min(box.top+scrollY-start,box.width*.3))));
      size=mix(compact,box.width,shrink);
      x=box.left+box.width/2;
      y=center;
      resting=exit===1 || box.top>h-compact;
      if(resting || exit>0){
        const spot=findSpace(w,h,target,compact);
        const t=resting?1:exit;
        // Leave the hero horizontally before travelling down the margin.
        x=mix(x,spot.cx,ease(clamp(t*2)));
        y=mix(max(94+compact/2,center),spot.cy,ease(clamp(2*t-1)));
        size=mix(size,spot.d,ease(clamp(t*2)));
        if(resting && !reduce.matches){
          for(const trail of trails){
            const r=trail.getBoundingClientRect();
            const middle=r.top+r.height/2;
            const delta=middle-target;
            const visit=ease(clamp(1-abs(delta)/min(160,h*.22)));
            if(!visit || r.top<86 || r.bottom>h) continue;
            y=mix(y,middle,ease(clamp(visit*2)));
            const cross=ease(clamp((visit-.5)*2));
            x=mix(x,w/2,cross);
            size=mix(size,min(148,r.height*.84),cross);
            break;
          }
        }
      }else if(y>h-size/2){
        size=min(size,max(compact,h-box.top));
        y=h-size/2;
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
      const scale=drag && moved ? min(size,document.documentElement.clientWidth>=desktopWidth?144:105) : size;
      const px=clamp(x+dx,scale/2,document.documentElement.clientWidth-scale/2);
      const bounce=motion && resting && !drag ? 2*sin(now*.003) : 0;
      const py=clamp(y+dy+bounce,86+scale/2,innerHeight-scale/2);
      const tilt=motion?clamp(dx*.12,-16,16)+2*sin(now*.002):0;
      angle=mix(angle,tilt,motion ? .25 : 1);
      el.style.width=`${scale}px`;
      el.style.transform=`translate3d(${px-scale/2}px,${py-scale/2}px,0) rotate(${angle}deg)`;
      const compact=(resting || scale<=156) && sun.complete && sun.naturalWidth>0;
      if(el.dataset.sprite!==(compact?'sun':'ascii')) {
        el.dataset.sprite=compact?'sun':'ascii';
        lastPaint=-100;
      }
      if(now-lastPaint>=55 || !motion){
        const time=motion?now/1000:0;
        face=drag?'surprised':time-tap<1.15?'happy':
          motion && now-idleSince>9000?'waiting':'awake';
        if(el.dataset.face!==face) el.dataset.face=face;
        if(!compact) paint(time,scale,gaze,tap,accent.current,face);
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
      el.getAnimations().forEach(a=>{ a.cancel(); });
      refresh();
    }
    function move(e:PointerEvent){
      idleSince=performance.now();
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
        const sprite=el.dataset.sprite==='sun'?sun:canvas;
        sprite.animate([{scale:'1'},{scale:'.86 1.06'},{scale:'1.06 .93'},{scale:'1'}],{duration:430});
      }
      refresh();
    }
    function scroll(){
      idleSince=performance.now();
      refresh();
    }
    const observer=new ResizeObserver(refresh);
    [home,document.body].forEach(node=>{ observer.observe(node); });
    window.addEventListener('scroll',scroll,{passive:true});
    window.addEventListener('resize',refresh);
    window.addEventListener('pointermove',move,{passive:true});
    document.addEventListener('visibilitychange',refresh);
    reduce.addEventListener('change',refresh);
    sun.addEventListener('load',refresh);
    el.addEventListener('pointerdown',grab);
    el.addEventListener('lostpointercapture',release);
    el.addEventListener('click',blink);
    refresh();
    return ()=>{
      observer.disconnect();
      visibility.disconnect();
      updates.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll',scroll);
      window.removeEventListener('resize',refresh);
      window.removeEventListener('pointermove',move);
      document.removeEventListener('visibilitychange',refresh);
      reduce.removeEventListener('change',refresh);
      sun.removeEventListener('load',refresh);
      el.removeEventListener('pointerdown',grab);
      el.removeEventListener('lostpointercapture',release);
      el.removeEventListener('click',blink);
    };
  },[isDark]);

  return <div ref={stage} className="pet-stage">
    {createPortal(<button ref={ref} type="button" className="companion"
      aria-label={i18n.language.startsWith('es')?'Toca o arrastra la mascota':'Tap or drag the mascot'}>
      <canvas />
      <img src="/sol.png" alt="" width="256" height="256" draggable={false} />
    </button>,document.body)}
  </div>;
}
