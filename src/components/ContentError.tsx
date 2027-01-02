import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { HttpError } from '@/shared/api/http';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { MascotStatus } from './MascotStatus';

export function ContentError({error}:{error:unknown}){
  const {i18n}=useTranslation();
  const es=i18n.language.startsWith('es');
  if(!error || (error instanceof HttpError && error.status===404)) return <NotFoundPage />;
  const invalid=error instanceof HttpError && error.status===400;
  return <section className="min-h-[80vh] flex flex-col items-center justify-center text-center px-5 gap-6 pt-24">
    <MascotStatus face="offline" />
    <h1 className="text-3xl font-semibold">
      {invalid ? (es?'400 · Solicitud inválida':'400 · Invalid request')
        : (es?'No pude cargar este contenido':'I couldn’t load this content')}
    </h1>
    <div className="flex gap-6 text-violet-700 dark:text-violet-300">
      <Link to="/">{es?'Volver al inicio':'Back home'}</Link>
      {!invalid && <button type="button" onClick={()=>window.location.reload()}>{es?'Reintentar':'Try again'}</button>}
    </div>
  </section>;
}
