import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { mapPublicProjectToFeatured } from '@/shared/api/mappers';

type Project = ReturnType<typeof mapPublicProjectToFeatured>;

export function ProjectDeck({ projects }: {projects: Project[]}) {
  const {t, i18n} = useTranslation();
  const es = i18n.language.startsWith('es');
  const [selected,setSelected] = useState(0);
  const start = useRef<number | null>(null);
  const count=projects.length;
  const active=selected<count ? selected : 0;
  const current=projects[active];
  const from=Math.floor(active/4)*4;
  const shift=(delta:number)=>setSelected((active+count+delta)%count);
  const number=(n:number)=>String(n).padStart(2,'0');
  const description=current?.description;
  return (
    <div className="workshop" onKeyDown={event=>{
      if(count<2) return;
      if(event.key==='ArrowRight') shift(1);
      if(event.key==='ArrowLeft') shift(-1);
    }}>
      <div className="work-index">
        <h2>{t('projects.title')}</h2>
        {projects.slice(from,from+4).map((project,i)=>
          <button key={project.id} type="button" aria-pressed={active===from+i} onClick={()=>setSelected(from+i)}>
            <small>{number(from+i+1)}</small><strong>{project.name}</strong><ArrowUpRight size={20}/>
          </button>
        )}
        <Link to="/projects">{t('projects.allProjects')} <ArrowRight size={16}/></Link>
      </div>
      {current && <div className="work-show">
        <div className="work-pile" data-count={Math.min(count,3)}
          onTouchStart={e=>{start.current=e.touches[0].clientX}}
          onTouchEnd={e=>{
            if(start.current===null) return;
            const dx=e.changedTouches[0].clientX-start.current;
            if(Math.abs(dx)>48) shift(dx<0?1:-1);
            start.current=null;
          }}>
          {Array.from({length:Math.min(count,3)},(_,depth)=>{
            const project=projects[(active+depth)%count];
            return <article key={project.id} data-depth={depth}>
              {depth>0 && <button className="peek" type="button" onClick={()=>shift(depth)}>
                {project.image && <img alt="" src={project.image} onError={event=>{event.currentTarget.hidden=true}}/>}
                <small>{number((active+depth)%count+1)}</small>
                <strong>{project.name}</strong>
                <ArrowUpRight size={18}/>
              </button>}
              {!depth && <>
              <div className="work-art">
                <span aria-hidden="true">{project.name.slice(0,2).toUpperCase()}</span>
                {project.image && <img src={project.image} alt="" onError={e=>{e.currentTarget.hidden=true}}/>}
              </div>
              <div className="work-info">
                <div>{Array.from(new Set(project.technologies.map(name=>name.toUpperCase()))).slice(0,4).join('  /  ')}</div>
                <h3>{project.name}</h3>
                {!depth && <p>{typeof description==='string' ? description :
                  (es?description?.es:description?.en)||description?.es||description?.en}</p>}
                {!depth && <div className="work-actions">
                  <Link to={'/projects/'+project.id}>{t('projects.filters.viewDetails')} <ArrowUpRight size={16}/></Link>
                  {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={19}/></a>}
                  {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">Demo ↗</a>}
                </div>}
              </div>
              </>}
            </article>
          })}
        </div>
        <div className="work-step">
          <button type="button" disabled={count<2} aria-label={es?'Proyecto anterior':'Previous project'} onClick={()=>shift(-1)}><ArrowLeft size={19}/></button>
          <output aria-live="polite"><span className="sr-only">{current.name}</span>{number(active+1)} / {number(count)}</output>
          <button type="button" disabled={count<2} aria-label={es?'Proyecto siguiente':'Next project'} onClick={()=>shift(1)}><ArrowRight size={19}/></button>
        </div>
      </div>}
    </div>
  );
}
