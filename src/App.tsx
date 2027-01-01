import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import '@/i18n';
import { RootLayout } from './app/layout/RootLayout';
import { AdminLayout } from './app/layout/AdminLayout';
import { RequireAdmin } from '@/features/admin/RequireAdmin';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { HomePage } from '@/pages/HomePage';
import { AdminLoginPage } from '@/pages/Admin/LoginPage';
import { AdminDashboardPage } from '@/pages/Admin/DashboardPage';
import ScrollToTop from './components/ui/ScrollToTop';
import loadingImg from '@/assets/looading.png';

const PortfolioPreviewPage = lazy(() => import('./pages/PortfolioPreview/index').then(m => ({ default: m.PortfolioPreviewPage })));
const StatsPage = lazy(() => import('./pages/StatsPage/index').then(m => ({ default: m.StatsPage })));
const AllProjectsPage = lazy(() => import('./pages/AllProjectsPage/index').then(m => ({ default: m.AllProjectsPage })));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage/index').then(m => ({ default: m.ProjectDetailPage })));
const BlogPage = lazy(() => import('./pages/BlogPage/index').then(m => ({ default: m.BlogPage })));
const BlogDetailPage = lazy(() => import('./pages/BlogDetailPage/index').then(m => ({ default: m.BlogDetailPage })));
const BotChatPage = lazy(() => import('./pages/BotChatPage/index').then(m => ({ default: m.BotChatPage })));
const AdminLogsPage = lazy(() => import('./pages/Admin/AdminLogsPage'));
const BotMessagesPage = lazy(() => import('./pages/Admin/BotMessagesPage'));
const AdminProjectsPage = lazy(() => import('./pages/Admin/ProjectsPage').then(m => ({ default: m.AdminProjectsPage })));
const AdminMessagesPage = lazy(() => import('./pages/Admin/MessagesPage').then(m => ({ default: m.AdminMessagesPage })));
const AdminProjectEditPage = lazy(() => import('./pages/Admin/ProjectEditPage').then(m => ({ default: m.AdminProjectEditPage })));
const BlogAdminPage = lazy(() => import('./pages/Admin/BlogPage').then(m => ({ default: m.BlogAdminPage })));
const BlogEditPage = lazy(() => import('./pages/Admin/BlogEditPage').then(m => ({ default: m.BlogEditPage })));

function PageFallback() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <img
        src={loadingImg}
        alt=""
        aria-hidden="true"
        className="w-16 h-16 sm:w-20 sm:h-20 object-contain animate-pulse"
      />
      <div className="flex gap-1.5">
        <div className="size-1 rounded-full bg-violet-400 animate-bounce [animation-delay:-0.3s]" />
        <div className="size-1 rounded-full bg-violet-400 animate-bounce [animation-delay:-0.15s]" />
        <div className="size-1 rounded-full bg-violet-400 animate-bounce" />
      </div>
    </div>
  );
}

function useDecorativeIcons() {
  useEffect(() => {
    const fixSVGs = () => {
      document.querySelectorAll('svg[role="img"]:not([aria-label]):not([title])').forEach((svg) => {
        svg.setAttribute('aria-hidden', 'true');
        svg.removeAttribute('role');
      });
    };
    fixSVGs();
    const observer = new MutationObserver(fixSVGs);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
}

export default function App() {
  useDecorativeIcons();

  useEffect(() => {
    document.getElementById('root')?.classList.add('is-app-ready');
    document.getElementById('initial-loader')?.remove();
  }, []);

  return (
    <>
      <ScrollToTop />
      <Routes>
      <Route path="admin/login" element={<AdminLoginPage />} />
      <Route
        path="admin"
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="projects" element={
          <Suspense fallback={<PageFallback />}>
            <AdminProjectsPage />
          </Suspense>
        } />
        <Route path="projects/:id" element={
          <Suspense fallback={<PageFallback />}>
            <AdminProjectEditPage />
          </Suspense>
        } />
        <Route path="messages" element={
          <Suspense fallback={<PageFallback />}>
            <AdminMessagesPage />
          </Suspense>
        } />
        <Route path="logs" element={
          <Suspense fallback={<PageFallback />}>
            <AdminLogsPage />
          </Suspense>
        } />
        <Route path="blog" element={
          <Suspense fallback={<PageFallback />}>
            <BlogAdminPage />
          </Suspense>
        } />
        <Route path="blog/:id" element={
          <Suspense fallback={<PageFallback />}>
            <BlogEditPage />
          </Suspense>
        } />
        <Route path="blog/new" element={
          <Suspense fallback={<PageFallback />}>
            <BlogEditPage />
          </Suspense>
        } />
        <Route path="bot-messages" element={
          <Suspense fallback={<PageFallback />}>
            <BotMessagesPage />
          </Suspense>
        } />
      </Route>
      <Route
        path="/"
        element={
          <Suspense fallback={<PageFallback />}>
            <PortfolioPreviewPage />
          </Suspense>
        }
      />
      <Route path="*" element={<RootLayout />}>
        <Route path="classic" element={<HomePage />} />
        <Route path="projects" element={
          <Suspense fallback={<PageFallback />}>
            <AllProjectsPage />
          </Suspense>
        } />
        <Route path="projects/:id" element={
          <Suspense fallback={<PageFallback />}>
            <ProjectDetailPage />
          </Suspense>
        } />
        <Route path="blog" element={
          <Suspense fallback={<PageFallback />}>
            <BlogPage />
          </Suspense>
        } />
        <Route path="blog/:slug" element={
          <Suspense fallback={<PageFallback />}>
            <BlogDetailPage />
          </Suspense>
        } />
        <Route path="stats" element={
          <Suspense fallback={<PageFallback />}>
            <StatsPage />
          </Suspense>
        } />
        <Route path="chatbot" element={
          <Suspense fallback={<PageFallback />}>
            <BotChatPage />
          </Suspense>
        } />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
    </>
  );
}
