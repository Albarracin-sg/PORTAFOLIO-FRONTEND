import { Link, useLocation } from 'react-router-dom';
import { Companion } from './Companion';
import { ArrowDown, ArrowUpRight, CodeXml, Download, Github } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import cvPdf from '@/assets/cv/JUAN_ALBARRACIN_CV.pdf';
import './edition.css';

export function Cover() {
  const { t, i18n } = useTranslation();
  const { hash } = useLocation();
  const es = i18n.language.startsWith('es');
  return (
    <div className="cover">
      <div className="cover-spread">
        <div className="cover-copy">
          <div className="folio"><CodeXml size={19}/> {es ? 'Desarrollador de software' : 'Software developer'}</div>
          <h1 aria-label="Juan Camilo Albarracín">
            <svg aria-hidden="true" viewBox="0 0 600 300" className="signature">
              <text x="0" y="132" textLength="279" lengthAdjust="spacingAndGlyphs">JUAN</text>
              <text x="0" y="293" textLength="597" lengthAdjust="spacingAndGlyphs">ALBARRACÍN</text>
              <g transform="translate(320 90) rotate(-9)">
                <text className="script" textLength="215" lengthAdjust="spacingAndGlyphs">Camilo</text>
                <path d="M3 16 Q98 4 216 17 Q137 11 59 24" />
              </g>
            </svg>
          </h1>
          <p>{es ? 'Diseño APIs, conecto sistemas y construyo aplicaciones con inteligencia artificial.' : 'I design APIs, connect systems and build applications with AI.'}</p>
          <div className="cover-links">
            <Link to="/#projects" onClick={event=>{
              if(hash==='#projects' && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey){
                event.preventDefault();
                document.getElementById('projects')?.scrollIntoView({
                  behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
                });
              }
            }}>{t('hero.viewProjects')} <ArrowUpRight size={19}/></Link>
            <a href={cvPdf} download="Juan_Albarracin_CV.pdf"><Download size={16}/> {t('nav.downloadCV')}</a>
            <a href="https://github.com/Albarracin-sg" aria-label="GitHub"><Github size={20}/></a>
          </div>
        </div>
        <div className="portrait-stage">
          <Companion />

        </div>
      </div>
      <div className="cover-line">
        <a href="#about"><ArrowDown size={16}/> {t('nav.about')}</a>
        <span>✳ &nbsp; Bogotá, Colombia</span>
        <span>Backend &nbsp; / &nbsp; Full stack &nbsp; / &nbsp; {es ? 'IA' : 'AI'}</span>
      </div>
    </div>
  );
}
