import { useEffect, useRef } from 'react';
import { useTheme } from '@/features/theme';
import { createPainter, type Face } from './mascotPainter';

export function MascotStatus({face}:{face:Extract<Face,'waiting'|'lost'|'offline'>}){
  const ref=useRef<HTMLCanvasElement>(null);
  const {isDark}=useTheme();
  useEffect(()=>{
    const canvas=ref.current!;
    const ctx=canvas.getContext('2d');
    if(!ctx) return;
    const paint=createPainter(ctx,isDark);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let timer=0;
    function draw(){
      clearTimeout(timer);
      if(document.hidden) return;
      const time=reduce.matches?0:performance.now()/1000;
      paint(time,canvas.clientWidth,0,-100,false,face);
      const tilt=face==='lost'?12*Math.sin(time*2):3*Math.sin(time*3);
      canvas.style.transform='rotate('+tilt+'deg)';
      if(!reduce.matches) timer=window.setTimeout(draw,75);
    }
    draw();
    document.addEventListener('visibilitychange',draw);
    reduce.addEventListener('change',draw);
    return ()=>{
      clearTimeout(timer);
      document.removeEventListener('visibilitychange',draw);
      reduce.removeEventListener('change',draw);
    };
  },[isDark,face]);
  return <canvas ref={ref} data-face={face} aria-hidden="true"
    className="block mx-auto aspect-square max-w-full"
    style={{width:face==='waiting'?'min(38vw, 150px)':'min(54vw, 240px)'}} />;
}
