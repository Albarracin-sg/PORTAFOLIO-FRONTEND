import { type PointerEvent, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { mapPublicProjectToFeatured } from '@/shared/api/mappers';

type Project = ReturnType<typeof mapPublicProjectToFeatured>;

export function ProjectDeck({ projects }: {projects: Project[]}) {
  const {t, i18n} = useTranslation();
  const es = i18n.language.startsWith('es');
  const [selected,setSelected] = useState(0);
  const deck=useRef<HTMLFieldSetElement>(null);
  const [preview,setPreview]=useState<number | null>(null);
  const frame=useRef(0);
  const suppressClick=useRef(false);
  const gesture=useRef<{id:number; x:number; y:number; width:number; horizontal:boolean; amount:number; direction:number} | null>(null);
  const count=projects.length;
  const active=selected<count ? selected : 0;
  const current=projects[active];
  const from=Math.floor(active/4)*4;
  const number=(n:number)=>String(n).padStart(2,'0');
  const wrap=(n:number)=>(n+count)%count;
  const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);

  // The pointer moves just the front card. Depth changes happen on release.
  function paint(amount:number,direction:number,dy=0){
    const node=deck.current;
    if(!node) return;
    node.style.setProperty('--lift',`${dy+38*Math.sin(Math.PI*amount)}px`);
    node.style.setProperty('--rise','0');
    node.style.setProperty('--progress',String(amount));
    node.style.setProperty('--lean',String(-direction*amount));
  }

  function settle(target:number,direction:number,start=0){
    const node=deck.current;
    if(!node || count<2 || frame.current) return;
    const finish=target===active?0:1;
    if(reduced() || (start===finish && finish===0)){
      setSelected(target);
      setPreview(null);
      paint(0,0);
      return;
    }
    if(finish) setPreview(target);
    const duration=Math.max(100,(finish?550:300)*Math.sqrt(Math.abs(finish-start)));
    let began=0;
    const drift=Number.parseFloat(node.style.getPropertyValue('--lift')||'0')-38*Math.sin(Math.PI*start);
    const initialHeight=node.offsetHeight;
    let finalHeight=initialHeight;
    const step=(now:number)=>{
      if(!began){
        began=now;
        const incoming=node.querySelector<HTMLElement>('[data-incoming=true]');
        const front=node.querySelector<HTMLElement>('[data-depth="0"]');
        if(finish && incoming && front) finalHeight=initialHeight+incoming.offsetHeight-front.offsetHeight;
      }
      const t=Math.min(1,(now-began)/duration);
      const eased=start===0?t*t*(3-2*t):1-(1-t)**3;
      const p=start+(finish-start)*eased;
      paint(p,direction,drift*(1-eased));
      if(finish) node.style.setProperty('--rise',String(eased));
      node.style.height=`${initialHeight+(finalHeight-initialHeight)*eased}px`;
      if(t<1){
        frame.current=requestAnimationFrame(step);
      }else{
        node.style.removeProperty("height");
        frame.current=0;
        setSelected(target);
        setPreview(null);
      }
    };
    frame.current=requestAnimationFrame(step);
  }

  function choose(target:number,direction=target>active?1:-1){
    if(target===active || gesture.current || frame.current) return;
    paint(0,direction);
    settle(target,direction);
  }
  function shift(delta:number){
    choose(wrap(active+delta),delta);
  }

  function begin(e:PointerEvent<HTMLFieldSetElement>){
    suppressClick.current=false;
    if((e.target as HTMLElement).closest("a,button")) return;
    if(count<2 || frame.current || !e.isPrimary || e.button!==0) return;
    gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,width:e.currentTarget.clientWidth,horizontal:false,amount:0,direction:1};
  }
  function move(e:PointerEvent<HTMLFieldSetElement>){
    const g=gesture.current;
    if(!g || e.pointerId!==g.id) return;
    const dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(!g.horizontal){
      if(Math.max(Math.abs(dx),Math.abs(dy))<7) return;
      if(Math.abs(dy)>=Math.abs(dx)){
        gesture.current=null;
        return;
      }
      g.horizontal=true;
      suppressClick.current=true;
      e.currentTarget.setPointerCapture(g.id);
    }
    g.direction=dx<0?1:-1;
    g.amount=Math.min(1,Math.abs(dx)/Math.max(1,g.width*.8));
    if(!reduced()){
      const next=wrap(active+g.direction);
      if(preview!==next) setPreview(next);
      paint(g.amount,g.direction,Math.max(-35,Math.min(35,dy*.5)));
    }
  }
  function end(e:PointerEvent<HTMLFieldSetElement>){
    const g=gesture.current;
    if(!g || e.pointerId!==g.id) return;
    // On touch, transferring implicit capture from a child to the deck
    // bubbles a lostpointercapture from that child before pointerup.
    if(e.type==='lostpointercapture' && e.target!==e.currentTarget) return;
    gesture.current=null;
    const dx=e.clientX-g.x;
    const dy=e.clientY-g.y;
    const commit=e.type==='pointerup' && Math.abs(dx)>=Math.min(48,g.width*.13)
      && (g.horizontal || Math.abs(dx)>Math.abs(dy));
    if(!g.horizontal && !commit) return;
    if(commit) suppressClick.current=true;
    const direction=commit?(dx<0?1:-1):g.direction;
    settle(commit?wrap(active+direction):active,direction,g.amount);
  }
  function card(index:number,depth:number){
    const project=projects[index];
    const description=project.description;
    const front=depth===0;
    const incoming=index===preview;
    return <article key={project.id} data-depth={depth} data-incoming={incoming}>
      {front ? (
        <div className="project-spine"><Github size={17}/><strong>{project.name}</strong><small>{number(index+1)}</small></div>
      ) : (
        <button className="project-spine" type="button" onClick={()=>choose(index,1)}>
          <Github size={17}/><strong>{project.name}</strong><small>{number(index+1)}</small><ArrowUpRight size={16}/>
        </button>
      )}
      <div inert={!front}>
      <div className="work-art">
        <span aria-hidden="true">{project.name.slice(0,2).toUpperCase()}</span>
        {project.image && <img src={project.image} alt="" onError={e=>{e.currentTarget.hidden=true}}/>}
      </div>
      <div className="work-info">
        <div>{Array.from(new Set(project.technologies.map(name=>name.toUpperCase()))).slice(0,4).join('  /  ')}</div>
        <h3>{project.name}</h3>
        <p>{typeof description==='string' ? description :
          (es?description?.es:description?.en)||description?.es||description?.en}</p>
        <div className="work-actions">
          <Link to={`/projects/${project.id}`}>{t('projects.filters.viewDetails')} <ArrowUpRight size={16}/></Link>
          {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={19}/></a>}
          {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">Demo ↗</a>}
        </div>
      </div>
      </div>
    </article>
  }
  return (
    <fieldset aria-roledescription={es?"carrusel":"carousel"} aria-label={t("projects.title")} className="workshop" onKeyDown={event=>{
      if(count<2) return;
      if(event.key==='ArrowRight') shift(1);
      if(event.key==='ArrowLeft') shift(-1);
    }}>
      <div className="work-index">
        <h2>{t('projects.title')}</h2>
        {projects.slice(from,from+4).map((project,i)=>
          <button key={project.id} type="button" aria-pressed={active===from+i} onClick={()=>choose(from+i)}>
            <small>{number(from+i+1)}</small><strong>{project.name}</strong><ArrowUpRight size={20}/>
          </button>
        )}
        <Link to="/projects">{t('projects.allProjects')} <ArrowRight size={16}/></Link>
      </div>
      {current && <div className="work-show">
        <fieldset aria-label={current.name} className="deck-stage" ref={deck} data-swapping={preview!==null}
          onPointerDown={begin} onPointerMove={move}
          onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
          onPointerLeave={e=>{if(e.pointerType==='mouse' && !gesture.current?.horizontal) end(e)}}
          onDragStart={e=>e.preventDefault()}
          onClickCapture={e=>{
            if(suppressClick.current && e.detail){
              e.preventDefault();
              e.stopPropagation();
              suppressClick.current=false;
            }
          }}>
          <div className="work-pile" data-size={Math.min(3,count)}>
            {count>2 && card(wrap(active+2),2)}
            {count>1 && card(wrap(active+1),1)}
            {preview!==null && projects[preview] && preview!==active &&
              preview!==wrap(active+1) && preview!==wrap(active+2) && card(preview,3)}
            {card(active,0)}
          </div>
        </fieldset>
        <div className="work-step">
          <button type="button" disabled={count<2} aria-label={es?'Proyecto anterior':'Previous project'} onClick={()=>shift(-1)}><ArrowLeft size={19}/></button>
          <output aria-live="polite"><span className="sr-only">{current.name}</span>{number(active+1)} / {number(count)}</output>
          <button type="button" disabled={count<2} aria-label={es?'Proyecto siguiente':'Next project'} onClick={()=>shift(1)}><ArrowRight size={19}/></button>
        </div>
      </div>}
    </fieldset>
  );
}
