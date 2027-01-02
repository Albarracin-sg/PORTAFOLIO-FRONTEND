import { Link } from 'react-router-dom';
import logoImg from '@/assets/logo.webp';
import { Avatar, wink } from './Navbar/NavBrand';
import { ArrowUpRight, Copy, Github, Linkedin, Mail, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

interface FooterProps {
  isDark: boolean;
  onPageChange: (page: string) => void;
  currentPage: string;
}

const emailAddress = 'albarrajuan5@gmail.com';

export default function Footer({ isDark, onPageChange, currentPage }: FooterProps) {
  const { t, i18n } = useTranslation();

  const navItems = [
    { key: 'home', label: t('nav.home') },
    { key: 'about', label: t('nav.about') },
    { key: 'projects', label: t('nav.projects') },
    { key: 'blog', label: t('nav.blog') },
    { key: 'stats', label: t('nav.stats') },
    { key: 'contact', label: t('nav.contact') },
  ];

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      toast.success(t('footer.emailCopied'));
    } catch {
      toast.error(t('footer.emailCopyFailed'));
    }
  };

  return (
    <footer
      data-theme={isDark ? 'dark' : 'light'}
      className='relative z-10 border-t border-zinc-200 bg-white text-zinc-900 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100'
    >
      <div className='mx-auto grid max-w-7xl gap-12 px-6 py-16 sm:px-8 lg:grid-cols-[1.2fr_.8fr_1fr] lg:gap-16 lg:py-20'>
        <div className='max-w-md'>
          <Link to="/" className="brand-character inline-flex items-center gap-3" aria-label="Juan Camilo Albarracín — inicio"
            onClick={event => {
              wink(event.currentTarget);
              window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
            }}>
            <Avatar logo={isDark ? '/logoNigth.webp' : logoImg} className={isDark?'h-16 w-auto':'h-14 w-auto'} />
            <span className="font-semibold tracking-tight">Juan Camilo Albarracín</span>
          </Link>
          <p className='mt-5 max-w-sm text-sm leading-7 text-zinc-600 dark:text-zinc-400'>
            {t('footer.description')}
          </p>
          <div className='mt-6 flex flex-wrap gap-3'>
            <a
              href='https://github.com/Albarracin-sg'
              target='_blank'
              rel='noopener noreferrer'
              aria-label='GitHub'
              className='inline-flex size-10 items-center justify-center rounded-full border border-zinc-200 text-zinc-600 transition-colors hover:border-violet-500 hover:text-violet-600 dark:border-white/15 dark:text-zinc-300 dark:hover:text-violet-300'
            >
              <Github className='size-4' />
            </a>
            <a
              href='https://www.linkedin.com/in/juan-camilo-albarracin/'
              target='_blank'
              rel='noopener noreferrer'
              aria-label='LinkedIn'
              className='inline-flex size-10 items-center justify-center rounded-full border border-zinc-200 text-zinc-600 transition-colors hover:border-violet-500 hover:text-violet-600 dark:border-white/15 dark:text-zinc-300 dark:hover:text-violet-300'
            >
              <Linkedin className='size-4' />
            </a>
          </div>
        </div>

        <nav aria-label={t('footer.navigation')}>
          <h2 className='text-xs font-semibold uppercase tracking-[.18em] text-zinc-500 dark:text-zinc-400'>
            {t('footer.navigation')}
          </h2>
          <ul className='mt-5 grid grid-cols-2 gap-x-5 gap-y-3'>
            {navItems.map((item) => (
              <li key={item.key}>
                <button
                  type='button'
                  onClick={() => onPageChange(item.key)}
                  aria-current={currentPage === item.key ? 'page' : undefined}
                  className={`group inline-flex items-center gap-1 text-sm transition-colors hover:text-violet-600 dark:hover:text-violet-300 ${
                    currentPage === item.key
                      ? 'font-semibold text-violet-700 dark:text-violet-300'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {item.label}
                  <ArrowUpRight className='size-3 opacity-0 transition-opacity group-hover:opacity-100' />
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className='text-xs font-semibold uppercase tracking-[.18em] text-zinc-500 dark:text-zinc-400'>
            {t('contact.info.title')}
          </h2>
          <a
            href={`mailto:${emailAddress}`}
            className='mt-5 inline-flex items-center gap-2 text-sm font-medium transition-colors hover:text-violet-600 dark:hover:text-violet-300'
          >
            <Mail className='size-4' />
            {emailAddress}
          </a>
          <button
            type='button'
            onClick={copyEmail}
            className='mt-3 flex items-center gap-2 text-xs text-zinc-500 transition-colors hover:text-violet-600 dark:text-zinc-400 dark:hover:text-violet-300'
          >
            <Copy className='size-3.5' />
            {t('footer.copyEmail')}
          </button>
          <div className='mt-7 flex items-start gap-3 text-sm text-zinc-600 dark:text-zinc-400'>
            <MapPin className='mt-0.5 size-4 shrink-0' />
            <span>{t('footer.location')} <span className='block text-xs text-zinc-500 dark:text-zinc-500'>{t('footer.localTime')}</span></span>
          </div>
        </div>
      </div>

      <div className='border-t border-zinc-200 dark:border-white/10'>
        <div className='mx-auto flex max-w-7xl flex-col gap-3 px-6 py-5 text-[10px] uppercase tracking-[.14em] text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 dark:text-zinc-500'>
          <span>© {new Date().getFullYear()} Juan Camilo Albarracín</span>
          <span>{t('footer.softwareEngineer')} · Colombia</span>
          <button type='button' onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className='transition-colors hover:text-violet-600 dark:hover:text-violet-300'>{i18n.language.startsWith('es') ? 'Volver arriba' : 'Back to top'} ↑</button>
        </div>
      </div>

    </footer>
  );
}
