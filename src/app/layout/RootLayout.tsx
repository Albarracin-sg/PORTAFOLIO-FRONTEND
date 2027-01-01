import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import DynamicBackground from '@/components/DynamicBackground';
import FloatingContactButton from '@/components/FloatingContactButton';
import { Toaster } from '@/components/ui/sonner';
import { useLanguage } from '@/features/language';
import { useTheme } from '@/features/theme';

function getCurrentPage(pathname: string, hash: string): string {
  if (pathname === '/stats') return 'stats';
  if (pathname.startsWith('/projects')) return 'projects';
  if (pathname.startsWith('/blog')) return 'blog';
  if (pathname === '/') {
    const section = hash.replace('#', '');
    return section && ['home', 'about', 'projects', 'contact'].includes(section) ? section : 'home';
  }
  return 'home';
}

export function RootLayout() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const { language, setLanguage, isChangingLang } = useLanguage();
  const { isDark, toggleTheme } = useTheme();

  const currentPage = getCurrentPage(pathname, hash);

  const onPageChange = (page: string) => {
    const destinations: Record<string, string> = {
      home: '/',
      about: '/#about',
      projects: '/#projects',
      'all-projects': '/projects',
      blog: '/blog',
      stats: '/stats',
      contact: '/#contact',
    };

    navigate(destinations[page] ?? '/');
  };

  const isChatbot = pathname === '/chatbot';

  return (
    <div data-edition={pathname === '/' || undefined} className="min-h-screen bg-background dark:bg-zinc-950 relative text-foreground flex flex-col">
      {/* Skip link for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-violet-600 focus:px-4 focus:py-2 focus:text-white focus:font-medium focus:outline-none focus:ring-2 focus:ring-violet-300"
      >
        Saltar al contenido principal
      </a>
      {pathname !== '/' && <DynamicBackground />}
      <Navbar
        currentPage={currentPage}
        onPageChange={onPageChange}
        language={language}
        onLanguageChange={setLanguage}
        isDark={isDark}
        onThemeToggle={toggleTheme}
        isChangingLang={isChangingLang}
      />
      <main id="main-content" className="flex-grow outline-none flex flex-col" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer
        isDark={isDark}
        currentPage={currentPage}
        onPageChange={onPageChange}
      />
      {!isChatbot && <FloatingContactButton />}
      <Toaster
        toastOptions={{
          classNames: {
            toast: '!bg-white !text-zinc-900 !border-zinc-200 !shadow-xl',
          },
        }}
      />
    </div>
  );
}
