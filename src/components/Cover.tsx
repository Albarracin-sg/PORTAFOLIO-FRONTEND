import { ArrowDown, ArrowUpRight, CodeXml, Download, Github } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/features/theme';
import cvPdf from '@/assets/cv/JUAN_ALBARRACIN_CV.pdf';
import './edition.css';

// Preserve paper highlights when converting the engraving to type.
function AsciiPortrait({ src, dark, active, onReady }: { src: string; dark: boolean; active: boolean; onReady: (src: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const image = new Image();
    image.onload = () => {
      const cols = 136;
      const rows = Math.max(1, Math.round(cols * image.height / image.width * 0.625));
      const sample = document.createElement('canvas');
      sample.width = cols;
      sample.height = rows;
      const grid = sample.getContext('2d');
      const ink = canvas.getContext('2d');
      if (!grid || !ink) return;
      grid.drawImage(image, 0, 0, cols, rows);
      const pixels = grid.getImageData(0, 0, cols, rows).data;
      canvas.width = cols * 10;
      canvas.height = rows * 16;
      ink.font = 'bold 16px monospace';
      ink.textBaseline = 'middle';
      const ramp = '.:-=+*#%@';
      for (let i = 0; i < pixels.length; i += 4) {
        const alpha = pixels[i + 3] / 255;
        if (alpha < 0.1) continue;
        const light = (pixels[i] * 0.3 + pixels[i + 1] * 0.59 + pixels[i + 2] * 0.11) / 255;
        if (light > 0.935) continue;
        const density = 1 - light;
        ink.fillStyle = dark
          ? (density > 0.65 ? '#ede9fe' : '#a78bfa')
          : (density > 0.65 ? '#4c1d95' : '#7c3aed');
        ink.globalAlpha = alpha * (0.45 + 0.55 * density);
        const cell = i / 4;
        ink.fillText(ramp[Math.round(density * 8)], (cell % cols) * 10, Math.floor(cell / cols) * 16 + 8);
      }
      onReady(src);
    };
    image.src = src;
    return () => {
      image.onload = null;
    };
  }, [src, dark, onReady]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 size-full object-cover motion-safe:transition-opacity duration-500 ${active ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}


export function Cover() {
  const { t, i18n } = useTranslation();
  const es = i18n.language.startsWith('es');
  const { isDark } = useTheme();
  const [ready, setReady] = useState('');
  const [ascii, setAscii] = useState(false);
  const src = '/wave.jpg';
  const show = ascii && ready === src;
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
            <a href="#projects">{t('hero.viewProjects')} <ArrowUpRight size={19}/></a>
            <a href={cvPdf} download="Juan_Albarracin_CV.pdf"><Download size={16}/> {t('nav.downloadCV')}</a>
            <a href="https://github.com/Albarracin-sg" aria-label="GitHub"><Github size={20}/></a>
          </div>
        </div>
        <figure className="plate">
        <button type="button" className="engraving" aria-pressed={ascii}
          aria-label={es ? 'Alternar ilustración y arte ASCII' : 'Toggle illustration and ASCII art'}
          onClick={() => setAscii(v => !v)}>
          <span className="print">
            <img src={src} alt="" fetchPriority="high" width="1000" height="690" style={{ opacity: show ? 0.08 : 1 }} />
            <AsciiPortrait src={src} dark={isDark} active={show} onReady={setReady} />
          </span>
          <span className="switch-ink"><span>{show ? '✦' : '</>'}</span> {show ? (es ? 'Ver original' : 'View original') : (es ? 'Ver ASCII' : 'View ASCII')}</span>
        </button>
        <figcaption><span>Fig. 01 &nbsp; / &nbsp; Hokusai</span><a href="https://www.metmuseum.org/art/collection/search/45434">The Met ↗</a></figcaption>
        </figure>
      </div>
      <div className="cover-line">
        <a href="#about"><ArrowDown size={16}/> {t('nav.about')}</a>
        <span>✳ &nbsp; Bogotá, Colombia</span>
        <span>Backend &nbsp; / &nbsp; Full stack &nbsp; / &nbsp; {es ? 'IA' : 'AI'}</span>
      </div>
    </div>
  );
}
