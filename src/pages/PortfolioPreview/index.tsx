import { ArrowDown, ArrowUpRight, Github, Linkedin, Mail, Menu, Moon, Sun } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { fetchPublicProjects, type PublicProject } from '@/shared/api/public';
import { useLocalStorageSWR } from '@/shared/hooks/useLocalStorageSWR';
import { useTheme } from '@/features/theme';
import { sendContactMessage } from '@/shared/api/public';
import { toast } from 'sonner';
import { usePageSeo } from '@/shared/seo/usePageSeo';
import cvPdf from '@/assets/cv/JUAN_ALBARRACIN_CV.pdf';

const glyphs = ' .,:;+=*#%@01{}[]<>/\\';

function AsciiField({ isDark }: { isDark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: 0, y: 0 };
    let width = 0;
    let height = 0;
    let rotation = 0;
    let frame = 0;
    let lastFrame = 0;
    let visible = true;

    const draw = (timestamp: number) => {
      if (timestamp - lastFrame < 34 && timestamp !== 0) return;
      lastFrame = timestamp;
      if (!motionPreference.matches) rotation += 0.009;

      context.clearRect(0, 0, width, height);
      context.textAlign = 'center';
      context.textBaseline = 'middle';

      const fontSize = width < 520 ? 8 : 10;
      const stepX = fontSize * 1.1;
      const stepY = fontSize * 1.35;
      const radius = Math.min(width, height) * 0.39;
      const centerX = width * 0.5;
      const centerY = height * 0.5;
      const spin = rotation + pointer.x * 0.7;
      const tilt = pointer.y * 0.45;

      context.font = `700 ${fontSize}px 'JetBrains Mono', monospace`;

      for (let y = -radius; y <= radius; y += stepY) {
        for (let x = -radius; x <= radius; x += stepX) {
          const nx = x / radius;
          const ny = y / radius;
          const distance = nx * nx + ny * ny;
          if (distance > 1) continue;

          const nz = Math.sqrt(1 - distance);
          const rotatedX = nx * Math.cos(spin) - nz * Math.sin(spin);
          const rotatedZ = nx * Math.sin(spin) + nz * Math.cos(spin);
          const projectedY = ny * Math.cos(tilt) - rotatedZ * Math.sin(tilt);
          const depth = ny * Math.sin(tilt) + rotatedZ * Math.cos(tilt);
          const light = Math.max(0, Math.min(1, (depth + 1) / 2));
          const glyphIndex = Math.min(glyphs.length - 1, Math.floor(light * (glyphs.length - 1)));
          const glyph = glyphs[glyphIndex];

          context.globalAlpha = 0.3 + light * 0.68;
          context.fillStyle = light > 0.78 ? (isDark ? '#d2fc55' : '#577900') : light > 0.4 ? (isDark ? '#fff0d3' : '#171717') : (isDark ? '#817d72' : '#9a9a90');
          context.fillText(glyph, centerX + rotatedX * radius * 0.86, centerY + projectedY * radius * 0.86);
        }
      }

      context.globalAlpha = 1;
    };

    const animate = (timestamp: number) => {
      if (!visible || motionPreference.matches) return;
      draw(timestamp);
      frame = window.requestAnimationFrame(animate);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * pixelRatio));
      canvas.height = Math.max(1, Math.round(height * pixelRatio));
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      draw(0);
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      if (motionPreference.matches) draw(performance.now());
    };

    const handlePointerLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
      if (motionPreference.matches) draw(performance.now());
    };

    const handleMotionChange = () => {
      window.cancelAnimationFrame(frame);
      if (motionPreference.matches) {
        draw(performance.now());
      } else if (visible) {
        frame = window.requestAnimationFrame(animate);
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      window.cancelAnimationFrame(frame);
      if (visible && !motionPreference.matches) {
        frame = window.requestAnimationFrame(animate);
      }
    }, { threshold: 0.05 });

    resize();
    observer.observe(canvas);
    window.addEventListener('resize', resize);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerleave', handlePointerLeave);
    motionPreference.addEventListener('change', handleMotionChange);

    if (!motionPreference.matches) frame = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      motionPreference.removeEventListener('change', handleMotionChange);
    };
  }, [isDark]);

  return <canvas ref={canvasRef} className='absolute inset-0 h-full w-full' role='img' aria-label='Interactive ASCII rotating system illustration' />;
}

function getProjectDescription(project: PublicProject, language: string) {
  return project.description[language] || project.description.es || project.description.en || '';
}

export function PortfolioPreviewPage() {
  const { i18n, t } = useTranslation();
  const { isDark, toggleTheme } = useTheme();
  const language = i18n.language.startsWith('es') ? 'es' : 'en';
  const isSpanish = language === 'es';
  const { data: projects, isLoading } = useLocalStorageSWR('public-projects-cache', fetchPublicProjects);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [isSending, setIsSending] = useState(false);

  const featuredProjects = useMemo(
    () => (projects ?? []).filter((project) => project.isActive && project.featured).slice(0, 3),
    [projects],
  );

  const skillGroups = useMemo(() => {
    const groups = i18n.getResource(language, 'translation', 'about.technicalSkillGroups') as
      | Array<{ title: string; items: string[] }>
      | undefined;
    return groups ?? [];
  }, [i18n, language]);

  const experience = useMemo(() => {
    return i18n.getResource(language, 'translation', 'about.professionalExperienceItems.0') as
      | { title?: string; company?: string; period?: string; location?: string; highlights?: string[] }
      | undefined;
  }, [i18n, language]);

  usePageSeo({
    title: 'Juan Camilo Albarracín — Backend Engineering & Applied AI',
    description: isSpanish
      ? 'Ingeniero de software enfocado en backend, sistemas distribuidos y aplicaciones de IA. Explora proyectos, decisiones de arquitectura y soluciones reales.'
      : 'Software engineer focused on backend systems, distributed architecture and applied AI. Explore selected projects, engineering decisions and practical solutions.',
    path: '/',
    type: 'profile',
    keywords: [
      'Juan Camilo Albarracín',
      'Backend Engineer',
      'NestJS',
      'TypeScript',
      'Distributed Systems',
      'Applied AI',
      'Software Architecture',
      'Colombia',
    ],
  });

  useEffect(() => {
    document.documentElement.lang = isSpanish ? 'es' : 'en';
  }, [isSpanish]);

  const toggleLanguage = () => {
    void i18n.changeLanguage(isSpanish ? 'en' : 'es');
  };

  const handleContactSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSending) return;

    setIsSending(true);
    try {
      await sendContactMessage({
        ...contactForm,
        subject: isSpanish ? 'Consulta desde el portafolio' : 'Portfolio inquiry',
      });
      toast.success(t('contact.form.successMessage'));
      setContactForm({ name: '', email: '', message: '' });
    } catch {
      toast.error(t('contact.form.errorMessage'));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
    <a href='#main-content' className='sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[var(--portfolio-accent)] focus:px-4 focus:py-2 focus:text-[var(--portfolio-bg)]'>Skip to content</a>
    <main
      id='main-content'
      data-portfolio-theme={isDark ? 'dark' : 'light'}
      style={{
        '--portfolio-bg': isDark ? '#050505' : '#f7f6f0',
        '--portfolio-fg': isDark ? '#fff0d3' : '#171717',
        '--portfolio-surface': isDark ? '#0c0c0b' : '#fffef9',
        '--portfolio-muted': isDark ? '#aaa498' : '#55564f',
        '--portfolio-soft': isDark ? '#8c887e' : '#73746c',
        '--portfolio-border': isDark ? 'rgba(255,240,211,.16)' : 'rgba(23,23,23,.16)',
        '--portfolio-accent': isDark ? '#d2fc55' : '#577900',
        '--portfolio-red': isDark ? '#ff5037' : '#d8432e',
      } as CSSProperties}
      className='min-h-screen overflow-hidden bg-[var(--portfolio-bg)] text-[var(--portfolio-fg)] selection:bg-[var(--portfolio-accent)] selection:text-[var(--portfolio-bg)] transition-colors duration-500'
    >
      <style>{`
        @keyframes preview-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @keyframes preview-rise {
          from { opacity: 0; transform: translateY(28px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .preview-rise { animation: preview-rise .8s cubic-bezier(.2,.7,.2,1) both; }
        .preview-marquee { animation: preview-marquee 28s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .preview-rise, .preview-marquee { animation: none !important; }
        }
      `}</style>

      <header id='top' className='relative z-20 mx-auto flex w-full max-w-[1600px] items-center justify-between px-5 py-6 sm:px-9 lg:px-14'>
        <a href='#top' className='font-mono text-xs font-bold tracking-[.18em] text-[var(--portfolio-fg)]'>
          JCA<span className='ml-2 text-[var(--portfolio-accent)]'>/ 27</span>
        </a>
        <nav aria-label={isSpanish ? 'Navegación principal' : 'Main navigation'} className='hidden items-center gap-8 font-mono text-[10px] uppercase tracking-[.16em] text-[var(--portfolio-muted)] md:flex'>
          <a href='#work' className='transition-colors hover:text-[var(--portfolio-accent)]'>{isSpanish ? 'Proyectos' : 'Work'}</a>
          <a href='#engineering' className='transition-colors hover:text-[var(--portfolio-accent)]'>{isSpanish ? 'Ingeniería' : 'Engineering'}</a>
          <Link to='/blog' className='transition-colors hover:text-[var(--portfolio-accent)]'>{isSpanish ? 'Notas' : 'Notes'}</Link>
          <a href='#contact' className='transition-colors hover:text-[var(--portfolio-accent)]'>{isSpanish ? 'Contacto' : 'Contact'}</a>
        </nav>
        <details className='relative md:hidden'>
          <summary className='flex size-9 cursor-pointer list-none items-center justify-center rounded-full border border-[var(--portfolio-border)]' aria-label={isSpanish ? 'Abrir menú' : 'Open menu'}>
            <Menu className='size-4' />
          </summary>
          <div className='absolute right-0 top-12 z-50 flex min-w-44 flex-col gap-4 border border-[var(--portfolio-border)] bg-[var(--portfolio-surface)] p-5 font-mono text-[10px] uppercase tracking-[.14em] shadow-xl'>
            <a href='#work' className='hover:text-[var(--portfolio-accent)]'>{isSpanish ? 'Proyectos' : 'Work'}</a>
            <a href='#engineering' className='hover:text-[var(--portfolio-accent)]'>{isSpanish ? 'Ingeniería' : 'Engineering'}</a>
            <Link to='/blog' className='hover:text-[var(--portfolio-accent)]'>{isSpanish ? 'Notas' : 'Notes'}</Link>
            <a href='#contact' className='hover:text-[var(--portfolio-accent)]'>{isSpanish ? 'Contacto' : 'Contact'}</a>
          </div>
        </details>
        <div className='flex items-center gap-4'>
          <button type='button' onClick={toggleTheme} className='inline-flex size-9 items-center justify-center rounded-full border border-[var(--portfolio-border)] text-[var(--portfolio-fg)] transition-colors hover:border-[var(--portfolio-accent)] hover:text-[var(--portfolio-accent)]' aria-label={isDark ? (isSpanish ? 'Cambiar a tema claro' : 'Switch to light theme') : (isSpanish ? 'Cambiar a tema oscuro' : 'Switch to dark theme')} title={isDark ? (isSpanish ? 'Tema claro' : 'Light theme') : (isSpanish ? 'Tema oscuro' : 'Dark theme')}>
            {isDark ? <Sun className='size-4' /> : <Moon className='size-4' />}
          </button>
          <button type='button' onClick={toggleLanguage} className='font-mono text-[10px] tracking-[.16em] text-[var(--portfolio-accent)] transition-opacity hover:opacity-70' aria-label={isSpanish ? 'Switch to English' : 'Cambiar a español'}>
            {isSpanish ? 'ES / EN' : 'EN / ES'}
          </button>
          <a href={cvPdf} download='JUAN_ALBARRACIN_CV.pdf' className='hidden border border-[var(--portfolio-border)] px-4 py-2 font-mono text-[10px] uppercase tracking-[.14em] transition-colors hover:border-[var(--portfolio-accent)] hover:text-[var(--portfolio-accent)] sm:inline-flex'>
            {isSpanish ? 'Descargar CV' : 'Download CV'}
          </a>
        </div>
      </header>

      <section className='relative mx-auto flex min-h-[calc(100svh-76px)] w-full max-w-[1600px] flex-col justify-between px-5 pb-7 pt-10 sm:px-9 sm:pt-12 lg:px-14 lg:pb-10'>
        <div className='grid flex-1 items-center gap-6 lg:grid-cols-[1.05fr_.95fr]'>
          <div className='preview-rise relative z-10 max-w-4xl'>
            <p className='mb-7 font-mono text-[10px] uppercase tracking-[.24em] text-[var(--portfolio-accent)]'>
              {isSpanish ? 'Backend engineer · Sistemas distribuidos · IA aplicada' : 'Backend engineer · Distributed systems · Applied AI'}
            </p>
            <h1 className='max-w-5xl text-[clamp(3.7rem,10.2vw,10.5rem)] font-black leading-[.82] tracking-[-.085em]'>
              {isSpanish ? (
                <>
                  CONSTRUYO
                  <br />
                  <span className='relative inline-block text-[var(--portfolio-accent)]'>SISTEMAS</span>
                  <br />
                  QUE AVANZAN<span className='text-[var(--portfolio-red)]'>.</span>
                </>
              ) : (
                <>
                  I BUILD
                  <br />
                  <span className='relative inline-block text-[var(--portfolio-accent)]'>SYSTEMS</span>
                  <br />
                  THAT MOVE<span className='text-[var(--portfolio-red)]'>.</span>
                </>
              )}
            </h1>
            <p className='mt-8 max-w-xl text-sm leading-7 text-[var(--portfolio-muted)] sm:text-base'>
              {isSpanish
                ? 'Diseño y desarrollo soluciones backend, arquitecturas distribuidas e integraciones de IA para convertir problemas complejos en software útil y mantenible.'
                : 'I design and build backend solutions, distributed architectures and AI integrations that turn complex problems into useful, maintainable software.'}
            </p>
            <div className='mt-8 flex flex-wrap items-center gap-5'>
              <a href='#work' className='group inline-flex items-center gap-3 bg-[var(--portfolio-accent)] px-5 py-3 font-mono text-[10px] font-bold uppercase tracking-[.12em] text-[var(--portfolio-bg)] transition-transform hover:-translate-y-1'>
                {isSpanish ? 'Explorar proyectos' : 'Explore selected work'}
                <ArrowDown className='size-4 transition-transform group-hover:translate-y-1' />
              </a>
              <a href='#contact' className='font-mono text-[10px] uppercase tracking-[.12em] text-[var(--portfolio-fg)] underline decoration-[var(--portfolio-red)] decoration-2 underline-offset-4 transition-colors hover:text-[var(--portfolio-accent)]'>
                {isSpanish ? 'Hablemos' : 'Let’s talk'}
              </a>
            </div>
          </div>

          <div className='relative mx-auto aspect-square w-full max-w-[680px] overflow-hidden lg:ml-auto'>
            <div className='absolute inset-[8%] rounded-full border border-[var(--portfolio-border)]' />
            <div className='absolute inset-[19%] rounded-full border border-dashed border-[var(--portfolio-border)]' />
            <AsciiField isDark={isDark} />
            <div className='absolute left-[8%] top-[16%] font-mono text-[9px] leading-5 tracking-[.14em] text-[var(--portfolio-soft)]'>
              <span className='text-[var(--portfolio-accent)]'>●</span> SYSTEM / 001
              <br />
              {isSpanish ? 'NODO ACTIVO' : 'NODE ACTIVE'}
            </div>
            <div className='absolute bottom-[14%] right-[5%] font-mono text-[9px] tracking-[.14em] text-[var(--portfolio-soft)]'>
              0x7F · {isSpanish ? 'EN MOVIMIENTO' : 'IN MOTION'}
            </div>
          </div>
        </div>

        <div className='mt-10 flex items-end justify-between border-t border-[var(--portfolio-border)] pt-4 font-mono text-[9px] uppercase tracking-[.16em] text-[var(--portfolio-soft)]'>
          <span>{isSpanish ? 'Bogotá, Colombia · Disponible para colaborar' : 'Bogotá, Colombia · Open to collaboration'}</span>
          <span className='hidden sm:inline'>SCROLL TO EXPLORE ↓</span>
          <span>01 / 04</span>
        </div>
      </section>

      <div className='overflow-hidden border-y border-[var(--portfolio-border)] py-4 text-[var(--portfolio-accent)]'>
        <div className='preview-marquee flex w-max gap-8 whitespace-nowrap font-mono text-[11px] uppercase tracking-[.2em]'>
          {['first', 'second'].map((copy) => (
            <span key={copy} className='flex gap-8'>
              <span>NESTJS</span><span>✳</span><span>TYPESCRIPT</span><span>✳</span><span>POSTGRESQL</span><span>✳</span><span>DDD / CQRS</span><span>✳</span><span>MICROSERVICES</span><span>✳</span><span>AI INTEGRATIONS</span><span>✳</span><span>DOCKER</span><span>✳</span>
            </span>
          ))}
        </div>
      </div>

      <section id='work' className='mx-auto w-full max-w-[1600px] px-5 py-24 sm:px-9 lg:px-14 lg:py-36'>
        <div className='mb-14 flex flex-col justify-between gap-6 border-b border-[var(--portfolio-border)] pb-7 sm:flex-row sm:items-end'>
          <div>
            <p className='mb-4 font-mono text-[10px] uppercase tracking-[.2em] text-[var(--portfolio-accent)]'>01 / {isSpanish ? 'TRABAJO SELECCIONADO' : 'SELECTED WORK'}</p>
            <h2 className='text-5xl font-black tracking-[-.07em] sm:text-7xl'>{isSpanish ? 'Hecho para funcionar.' : 'Built to work.'}</h2>
          </div>
          <Link to='/projects' className='group inline-flex items-center gap-3 font-mono text-[10px] uppercase tracking-[.12em] text-[var(--portfolio-fg)] transition-colors hover:text-[var(--portfolio-accent)]'>
            {isSpanish ? 'Ver todos los proyectos' : 'View all projects'}
            <ArrowUpRight className='size-4 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1' />
          </Link>
        </div>

        {isLoading && featuredProjects.length === 0 ? (
          <p className='font-mono text-xs text-[var(--portfolio-soft)]'>{isSpanish ? 'Cargando proyectos destacados…' : 'Loading featured projects…'}</p>
        ) : featuredProjects.length > 0 ? (
          <div className='grid gap-5 md:grid-cols-2 xl:grid-cols-3'>
            {featuredProjects.map((project, index) => (
              <article key={project.id} className='group flex min-w-0 flex-col border border-[var(--portfolio-border)] bg-[var(--portfolio-surface)] transition-colors hover:border-[var(--portfolio-accent)]'>
                <Link to={`/projects/${project.id}`} className='block overflow-hidden border-b border-[var(--portfolio-border)] bg-[var(--portfolio-surface)]'>
                  {project.imageUrl ? (
                    <img src={project.imageUrl} alt={project.title} loading='lazy' className='aspect-[16/10] w-full object-cover opacity-80 transition duration-700 group-hover:scale-[1.035] group-hover:opacity-100' />
                  ) : (
                    <div className='flex aspect-[16/10] items-center justify-center font-mono text-4xl text-[var(--portfolio-accent)]/60'>[ {String(index + 1).padStart(2, '0')} ]</div>
                  )}
                </Link>
                <div className='flex flex-1 flex-col p-5 sm:p-6'>
                  <div className='mb-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[.16em] text-[var(--portfolio-soft)]'>
                    <span>PROJECT / {String(index + 1).padStart(2, '0')}</span>
                    <span>{project.category}</span>
                  </div>
                  <h3 className='mb-3 text-2xl font-bold tracking-[-.045em] sm:text-3xl'>{project.title}</h3>
                  <p className='mb-6 flex-1 text-sm leading-6 text-[var(--portfolio-muted)]'>{getProjectDescription(project, language)}</p>
                  <div className='mb-6 flex flex-wrap gap-2'>
                    {project.technologies.slice(0, 4).map(({ technology }) => (
                      <span key={technology.name} className='border border-[var(--portfolio-border)] px-2 py-1 font-mono text-[9px] text-[var(--portfolio-accent)]'>{technology.name}</span>
                    ))}
                  </div>
                  <Link to={`/projects/${project.id}`} className='inline-flex items-center gap-2 border-t border-[var(--portfolio-border)] pt-4 font-mono text-[10px] uppercase tracking-[.12em] transition-colors hover:text-[var(--portfolio-accent)]'>
                    {isSpanish ? 'Ver caso de estudio' : 'Read case study'} <ArrowUpRight className='size-4' />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className='border border-dashed border-[var(--portfolio-border)] px-6 py-12 text-center'>
            <p className='font-mono text-xs text-[var(--portfolio-muted)]'>
              {isSpanish ? 'No hay proyectos destacados publicados en este momento.' : 'No featured projects are published right now.'}
            </p>
            <Link to='/projects' className='mt-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase text-[var(--portfolio-accent)]'>
              {isSpanish ? 'Explorar catálogo' : 'Explore project archive'} <ArrowUpRight className='size-4' />
            </Link>
          </div>
        )}
      </section>

      <section id='engineering' className='border-y border-[var(--portfolio-border)] bg-[var(--portfolio-surface)]'>
        <div className='mx-auto grid w-full max-w-[1600px] gap-14 px-5 py-24 sm:px-9 lg:grid-cols-[.8fr_1.2fr] lg:px-14 lg:py-32'>
          <div>
            <p className='mb-4 font-mono text-[10px] uppercase tracking-[.2em] text-[var(--portfolio-accent)]'>02 / ENGINEERING</p>
            <h2 className='max-w-xl text-5xl font-black leading-[.9] tracking-[-.07em] sm:text-7xl'>
              {isSpanish ? <>Menos ruido.<br /><span className='text-[var(--portfolio-accent)]'>Más sistema.</span></> : <>Less noise.<br /><span className='text-[var(--portfolio-accent)]'>More system.</span></>}
            </h2>
            <p className='mt-7 max-w-md text-sm leading-7 text-[var(--portfolio-muted)]'>
              {isSpanish
                ? 'Me enfoco en entender el problema, definir límites claros y construir soluciones que puedan evolucionar sin perder mantenibilidad.'
                : 'I focus on understanding the problem, defining clear boundaries and building solutions that can evolve without losing maintainability.'}
            </p>
            <div className='mt-8 border-l-2 border-[var(--portfolio-red)] pl-4'>
              <p className='font-mono text-[9px] uppercase tracking-[.16em] text-[var(--portfolio-soft)]'>{isSpanish ? 'EXPERIENCIA PROFESIONAL' : 'PROFESSIONAL EXPERIENCE'}</p>
              <p className='mt-2 text-lg font-semibold'>{experience?.title ?? (isSpanish ? 'Backend & arquitectura' : 'Backend & architecture')}</p>
              <p className='mt-1 text-xs text-[var(--portfolio-muted)]'>{experience?.company}</p>
              <p className='mt-1 font-mono text-[9px] text-[var(--portfolio-accent)]'>{experience?.period}</p>
              {experience?.highlights?.[0] && <p className='mt-4 max-w-lg text-xs leading-6 text-[var(--portfolio-muted)]'>{experience.highlights[0]}</p>}
            </div>
          </div>

          <div className='space-y-10'>
            {skillGroups.slice(0, 4).map((group, index) => (
              <div key={group.title} className='grid gap-3 border-b border-[var(--portfolio-border)] pb-7 sm:grid-cols-[.65fr_1.35fr] sm:gap-8'>
                <p className='font-mono text-[10px] uppercase tracking-[.14em] text-[var(--portfolio-soft)]'>0{index + 1} / {group.title}</p>
                <div className='flex flex-wrap gap-x-4 gap-y-3'>
                  {group.items.slice(0, 8).map((skill) => (
                    <span key={skill} className='text-sm text-[var(--portfolio-fg)] transition-colors hover:text-[var(--portfolio-accent)]'>{skill}</span>
                  ))}
                </div>
              </div>
            ))}
            <Link to='/stats' className='inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[.12em] text-[var(--portfolio-accent)] hover:text-white'>
              {isSpanish ? 'Ver actividad técnica' : 'View technical activity'} <ArrowUpRight className='size-4' />
            </Link>
          </div>
        </div>
      </section>

      <section id='contact' className='mx-auto w-full max-w-[1600px] px-5 py-24 sm:px-9 lg:px-14 lg:py-36'>
        <p className='mb-5 font-mono text-[10px] uppercase tracking-[.2em] text-[var(--portfolio-accent)]'>03 / CONTACT</p>
        <div className='grid gap-12 border-b border-[var(--portfolio-border)] pb-12 lg:grid-cols-[.9fr_1.1fr] lg:gap-20'>
          <div>
            <h2 className='max-w-5xl text-[clamp(3.4rem,9vw,8rem)] font-black leading-[.84] tracking-[-.085em]'>
              {isSpanish ? <>¿QUÉ PODEMOS<br /><span className='text-[var(--portfolio-accent)]'>CONSTRUIR?</span></> : <>WHAT CAN WE<br /><span className='text-[var(--portfolio-accent)]'>BUILD NEXT?</span></>}
            </h2>
            <p className='mt-8 max-w-md text-sm leading-7 text-[var(--portfolio-muted)]'>
              {isSpanish ? 'Cuéntame qué estás construyendo. Hablemos de backend, arquitectura de software o integración de IA.' : 'Tell me what you are building. Let’s talk backend, software architecture or AI integrations.'}
            </p>
            <a href='mailto:albarrajuan5@gmail.com' className='mt-7 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[.12em] text-[var(--portfolio-accent)] hover:underline'>
              <Mail className='size-4' /> albarrajuan5@gmail.com
            </a>
            <div className='mt-8 flex flex-wrap gap-5 font-mono text-[10px] uppercase tracking-[.12em]'>
              <a href='https://github.com/Albarracin-sg' target='_blank' rel='noreferrer' className='inline-flex items-center gap-2 hover:text-[var(--portfolio-accent)]'><Github className='size-4' /> GitHub</a>
              <a href='https://www.linkedin.com/in/juan-camilo-albarracin/' target='_blank' rel='noreferrer' className='inline-flex items-center gap-2 hover:text-[var(--portfolio-accent)]'><Linkedin className='size-4' /> LinkedIn</a>
            </div>
          </div>

          <form onSubmit={handleContactSubmit} className='border border-[var(--portfolio-border)] bg-[var(--portfolio-surface)] p-5 sm:p-7'>
            <p className='mb-7 font-mono text-[10px] uppercase tracking-[.16em] text-[var(--portfolio-soft)]'>MESSAGE / 001</p>
            <div className='grid gap-5 sm:grid-cols-2'>
              <label className='block'>
                <span className='mb-2 block font-mono text-[10px] uppercase tracking-[.12em] text-[var(--portfolio-muted)]'>{t('contact.form.name')}</span>
                <input
                  required
                  autoComplete='name'
                  value={contactForm.name}
                  onChange={(event) => setContactForm((current) => ({ ...current, name: event.target.value }))}
                  placeholder={t('contact.form.namePlaceholder')}
                  className='w-full border border-[var(--portfolio-border)] bg-[var(--portfolio-bg)] px-4 py-3 text-sm text-[var(--portfolio-fg)] outline-none placeholder:text-[var(--portfolio-soft)] focus:border-[var(--portfolio-accent)]'
                />
              </label>
              <label className='block'>
                <span className='mb-2 block font-mono text-[10px] uppercase tracking-[.12em] text-[var(--portfolio-muted)]'>{t('contact.form.email')}</span>
                <input
                  required
                  type='email'
                  autoComplete='email'
                  value={contactForm.email}
                  onChange={(event) => setContactForm((current) => ({ ...current, email: event.target.value }))}
                  placeholder={t('contact.form.emailPlaceholder')}
                  className='w-full border border-[var(--portfolio-border)] bg-[var(--portfolio-bg)] px-4 py-3 text-sm text-[var(--portfolio-fg)] outline-none placeholder:text-[var(--portfolio-soft)] focus:border-[var(--portfolio-accent)]'
                />
              </label>
            </div>
            <label className='mt-5 block'>
              <span className='mb-2 block font-mono text-[10px] uppercase tracking-[.12em] text-[var(--portfolio-muted)]'>{t('contact.form.message')}</span>
              <textarea
                required
                rows={5}
                value={contactForm.message}
                onChange={(event) => setContactForm((current) => ({ ...current, message: event.target.value }))}
                placeholder={t('contact.form.messagePlaceholder')}
                className='w-full resize-y border border-[var(--portfolio-border)] bg-[var(--portfolio-bg)] px-4 py-3 text-sm text-[var(--portfolio-fg)] outline-none placeholder:text-[var(--portfolio-soft)] focus:border-[var(--portfolio-accent)]'
              />
            </label>
            <button
              type='submit'
              disabled={isSending}
              className='mt-6 inline-flex items-center gap-3 bg-[var(--portfolio-accent)] px-5 py-3 font-mono text-[10px] font-bold uppercase tracking-[.12em] text-[var(--portfolio-bg)] transition-transform hover:-translate-y-1 disabled:cursor-wait disabled:opacity-60'
            >
              {isSending ? t('contact.form.sending') : t('contact.form.send')}
              <ArrowUpRight className='size-4' />
            </button>
          </form>
        </div>
      </section>

      <footer className='border-t border-[var(--portfolio-border)] px-5 py-6 font-mono text-[9px] uppercase tracking-[.14em] text-[var(--portfolio-soft)] sm:px-9 lg:px-14'>
        <div className='mx-auto flex w-full max-w-[1600px] flex-col justify-between gap-3 sm:flex-row'>
          <span>JUAN CAMILO ALBARRACÍN © {new Date().getFullYear()}</span>
          <span>{isSpanish ? 'Diseñado para explorar, construido para funcionar.' : 'Designed to explore. Built to work.'}</span>
          <a href='#top' className='text-[var(--portfolio-accent)] hover:text-[var(--portfolio-fg)]'>BACK TO TOP ↑</a>
        </div>
      </footer>
    </main>
    </>
  );
}
