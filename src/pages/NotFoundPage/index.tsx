import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Home, FolderOpen } from 'lucide-react';
import { useLanguage } from '@/features/language';
import { useTranslation } from 'react-i18next';
import { MascotStatus } from '@/components/MascotStatus';
import { usePageSeo } from '@/shared/seo/usePageSeo';

export function NotFoundPage() {
  const { language } = useLanguage();
  const { t } = useTranslation();
  const isEs = language === 'es';

  usePageSeo({
    title: 'Pagina no encontrada | Juan Camilo Albarracin',
    description: 'La pagina solicitada no existe en el portafolio de Juan Camilo Albarracin.',
    path: '/404',
    robots: 'noindex, follow',
  });

  return (
    <div className="relative min-h-[90vh] flex flex-col items-center justify-center px-4 overflow-hidden">
      <div className="text-center max-w-2xl pt-24 pb-12">
        <div className="flex items-center justify-center text-[clamp(6rem,19vw,14rem)] leading-none font-semibold text-violet-800 dark:text-violet-300" aria-hidden="true">
          4<div className="w-[min(40vw,220px)]"><MascotStatus face="lost" /></div>4
        </div>
        <h1 className="sr-only">404</h1>
        <h2 className="text-3xl font-semibold mb-4 text-zinc-900 dark:text-zinc-100 tracking-tight">
          {isEs ? 'Página no encontrada' : 'Page not found'}
        </h2>
        
        <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-10 leading-relaxed max-w-md mx-auto">
          {isEs
            ? 'Busqué por todos lados. ¿Volvemos al inicio?'
            : 'I looked everywhere. Shall we head back?'}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg" className="gap-2 bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-500/20 px-8">
            <Link to="/">
              <Home className="size-5" />
              {isEs ? 'Volver al inicio' : 'Back to home'}
            </Link>
          </Button>
          <Button variant="outline" asChild size="lg" className="gap-2 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 px-8">
            <Link to="/projects">
              <FolderOpen className="size-5" />
              {t('nav.projects')}
            </Link>
          </Button>
        </div>
      </div>

    </div>
  );
}
