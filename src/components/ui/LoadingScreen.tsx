import { useTranslation } from 'react-i18next';
import { MascotStatus } from '../MascotStatus';
import { cn } from './utils';

interface LoadingScreenProps {
  variant?: 'full' | 'inline';
  className?: string;
}

export function LoadingScreen({variant='full',className}:LoadingScreenProps){
  const { i18n }=useTranslation();
  return <div role="status" className={cn(
    'flex flex-col items-center justify-center gap-2',
    variant==='full'?'fixed inset-0 z-[100] bg-background':'w-full py-8',
    className
  )}>
    <MascotStatus face="waiting" />
    <span className="text-sm font-mono text-violet-800 dark:text-violet-300">
      {i18n.language.startsWith('es')?'Cargando…':'Loading…'}
    </span>
  </div>;
}
