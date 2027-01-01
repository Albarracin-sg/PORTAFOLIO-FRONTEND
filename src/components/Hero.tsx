import { ArrowRight, Mail, Download, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { EditableImage } from "@/features/admin/InlineEdit";
import { useSectionEditor } from "@/features/admin/hooks/useSectionEditor";
import { useAdminAuth } from "@/features/admin/AdminAuthProvider";
import { useEditMode } from "@/features/admin/EditModeProvider";
import { uploadMedia } from "@/features/admin/api/media";
import { useTheme } from "@/features/theme";
import { useTranslation } from "react-i18next";
import { SkillBubble } from "./SkillBubble";
import { SpotifyNowPlayingCard } from "./SpotifyNowPlayingCard";
import logoImg from "@/assets/logo.webp";
import cvPdf from "@/assets/cv/JUAN_ALBARRACIN_CV.pdf";

// Sample the logo once per theme. Keep the original visible until the canvas is ready.
function AsciiPortrait({ src, dark, active, onReady }: { src: string; dark: boolean; active: boolean; onReady: (src: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const image = new Image();
    image.onload = () => {
      const cols = 100;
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
        const density = dark ? light : 1 - light;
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
      className={`pointer-events-none absolute inset-0 size-full object-contain motion-safe:transition-opacity duration-500 ${active ? 'opacity-100' : 'opacity-0'} ${dark ? 'scale-110' : ''}`}
    />
  );
}

interface HeroProps {
  scrollY?: number;
  section?: { id: string; type: string; content: Record<string, unknown> };
}

export default function Hero({ section }: HeroProps) {
  const { t } = useTranslation();
  const { isDark } = useTheme();
  const [isImageHovered, setIsImageHovered] = useState(false);
  const { updateField } = useSectionEditor(section as any);
  const { token } = useAdminAuth();
  const { isEditMode } = useEditMode();
  const [uploading, setUploading] = useState<'primary' | 'secondary' | null>(null);
  const [renderedLogo, setRenderedLogo] = useState("");
  const activeLogo = isDark ? '/logoNigth.webp' : logoImg;
  const primaryImage = activeLogo;
  const canEditImages = isEditMode && !!token && window.location.pathname.startsWith('/admin/live');

  const handleImageChange = (kind: 'primary' | 'secondary') => async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.[0] || !token) return;
    setUploading(kind);
    try {
      const result = await uploadMedia(token, event.target.files[0]);
      updateField(kind === 'primary' ? 'primaryImage' : 'secondaryImage', result.url);
    } finally {
      setUploading(null);
    }
  };

  return (
    <section className="relative flex h-[100dvh] flex-col overflow-hidden px-4 pt-48 pb-20 sm:px-6 sm:pt-28 lg:px-8 lg:pt-32 lg:pb-16">
      <div className="max-w-7xl mx-auto w-full relative z-10 flex min-h-0 flex-1 items-center pb-14">
        <div className="grid gap-6 sm:gap-8 lg:grid-cols-2 lg:gap-12 items-center w-full">
          {/* Content */}
          <div className="contents lg:block lg:space-y-8 lg:text-left">
            <div className="order-1 max-w-3xl mx-auto space-y-4 sm:space-y-5 text-center lg:mx-0 lg:text-left">
              <h1 className="text-3xl font-semibold leading-tight tracking-tight text-zinc-900 dark:text-white sm:text-5xl lg:text-6xl break-words">
                {t('hero.greeting')}
              </h1>
              <p className="max-w-2xl text-lg font-medium leading-snug text-violet-600 dark:text-violet-400 sm:text-2xl lg:text-3xl break-words">
                {t('hero.tagline')}
              </p>
            </div>

            <blockquote className="order-3 max-w-2xl text-center lg:text-left">
              <p className="text-sm leading-relaxed text-zinc-500 dark:text-zinc-500 sm:text-base italic break-words">
                {t('hero.quote')}
              </p>
              <footer className="mt-1.5 text-xs text-zinc-400 dark:text-zinc-600 sm:text-sm not-italic">
                — {t('hero.quoteAuthor')}
              </footer>
            </blockquote>

            {/* CTA Buttons */}
            <div className="order-4 flex flex-wrap gap-2 sm:gap-3 justify-center lg:justify-start">
              <button
                onClick={() => {
                  const element = document.getElementById("projects");
                  if (element) {
                    element.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  }
                }}
                className="group flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-300 bg-violet-600 text-white shadow-lg shadow-violet-500/20 hover:bg-violet-700 hover:scale-105 active:scale-95 dark:bg-violet-500 dark:hover:bg-violet-600"
              >
                {t('hero.viewProjects')}
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                onClick={() => {
                  const element = document.getElementById("contact");
                  if (element) {
                    element.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  }
                }}
                className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-300 border border-zinc-200 bg-white text-zinc-700 shadow-sm hover:bg-white hover:border-violet-300 hover:text-violet-600 hover:scale-105 active:scale-95 dark:border-white/10 dark:bg-white/[0.04] dark:text-white/80 dark:hover:bg-white/[0.08] dark:hover:border-violet-500/30 dark:hover:text-violet-400"
              >
                <Mail className="size-3.5" />
                {t('hero.contactMe')}
              </button>

              <a
                href={cvPdf}
                download="JUAN_ALBARRACIN_CV.pdf"
                className="flex sm:hidden items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-300 border border-violet-200 bg-violet-50 text-violet-700 shadow-sm hover:bg-violet-100 hover:border-violet-300 hover:scale-105 active:scale-95 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300 dark:hover:bg-violet-500/20"
              >
                <Download className="size-3.5" />
                {t('nav.downloadCV')}
              </a>
            </div>

            {/* Spotify Now Playing — desktop only */}
            <div className="order-5 hidden sm:block mx-auto w-full max-w-sm lg:mx-0">
              <SpotifyNowPlayingCard />
            </div>
          </div>

          {/* Profile Image */}
          <div className="order-2 relative mt-0 flex flex-col items-center lg:order-none lg:items-end lg:mt-0">
            <div className="relative w-full max-w-[280px] sm:max-w-xs lg:max-w-none px-2 sm:px-4 lg:p-0">
              {canEditImages && (
                <div className="absolute top-0 right-3 z-20 flex gap-2">
                  <label className="rounded-md bg-black/60 px-2.5 py-1 text-xs text-white cursor-pointer">
                    {uploading === 'primary' ? 'Subiendo…' : 'Base'}
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageChange('primary')} />
                  </label>
                  <label className="rounded-md bg-black/60 px-2.5 py-1 text-xs text-white cursor-pointer">
                    {uploading === 'secondary' ? 'Subiendo…' : 'Hover'}
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageChange('secondary')} />
                  </label>
                </div>
              )}
              <div
                className="group relative size-full lg:h-[32rem] lg:w-[32rem] cursor-pointer overflow-visible flex items-center justify-center rounded-3xl focus-visible:ring-2 focus-visible:ring-violet-400"
                onPointerEnter={(event) => { if (event.pointerType === "mouse") setIsImageHovered(true); }}
                onMouseLeave={() => setIsImageHovered(false)}
                onClick={() => setIsImageHovered(!isImageHovered)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setIsImageHovered(!isImageHovered);
                  }
                }}
                role="button"
                aria-pressed={isImageHovered}
                tabIndex={0}
                aria-label={t('hero.imageInteraction', { defaultValue: 'Toggle image hover effect' })}
              >
                <div
                  className={`transition-all duration-700 transform ${
                    isImageHovered ? "scale-[1.05]" : "scale-100"
                  } relative lg:absolute lg:inset-0`}
                >
                  <div className={`size-full motion-safe:transition-opacity duration-500 ${isImageHovered && renderedLogo === primaryImage ? "opacity-15" : ""}`}>
                    <EditableImage
                      src={primaryImage}
                      alt="Developer Illustration"
                      onSave={(value) => updateField('primaryImage', value)}
                      className={`w-full h-auto max-h-[45vh] lg:max-h-full object-contain ${isDark ? "scale-110" : ""}`}
                    />
                  </div>
                  <AsciiPortrait src={primaryImage} dark={isDark} active={isImageHovered && renderedLogo === primaryImage} onReady={setRenderedLogo} />
                </div>

                {/* Skill Bubbles — appear on hover */}
                <SkillBubble
                  name="React"
                  size="md"
                  className={`absolute right-0 top-2 sm:right-4 sm:top-10 z-10 pointer-events-none transition-all duration-500 transform scale-75 lg:scale-100 ${
                    isImageHovered
                      ? "translate-x-0 translate-y-0 scale-90 lg:scale-110 opacity-100"
                      : "translate-x-4 -translate-y-4 scale-50 opacity-0"
                  }`}
                />
                <SkillBubble
                  name="Node.js"
                  size="md"
                  className={`absolute left-0 top-8 sm:left-4 sm:top-20 z-10 pointer-events-none transition-all duration-500 transform scale-75 lg:scale-100 ${
                    isImageHovered
                      ? "translate-x-0 translate-y-0 scale-90 lg:scale-110 opacity-100"
                      : "-translate-x-4 -translate-y-4 scale-50 opacity-0"
                  }`}
                />
                <SkillBubble
                  name="TypeScript"
                  size="md"
                  className={`absolute left-0 bottom-16 sm:left-8 sm:bottom-32 z-10 pointer-events-none transition-all duration-700 transform scale-75 lg:scale-100 ${
                    isImageHovered
                      ? "opacity-100 scale-90 lg:scale-110 translate-x-0"
                      : "opacity-0 scale-50 -translate-x-8"
                  }`}
                />
                <SkillBubble
                  name="Nest.js"
                  size="md"
                  className={`absolute right-0 top-1/2 z-10 pointer-events-none transition-all duration-500 delay-100 transform scale-75 lg:scale-100 ${
                    isImageHovered
                      ? "opacity-100 scale-90 lg:scale-110 translate-y-0"
                      : "opacity-0 scale-50 translate-y-8"
                  }`}
                />
                <SkillBubble
                  name="PostgreSQL"
                  size="md"
                  className={`absolute right-0 bottom-8 sm:right-8 sm:bottom-20 z-10 pointer-events-none transition-all duration-700 delay-200 transform scale-75 lg:scale-100 ${
                    isImageHovered
                      ? "opacity-100 scale-90 lg:scale-110 rotate-0"
                      : "opacity-0 scale-50 rotate-12 translate-y-8"
                  }`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <button
        onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })}
        className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1 text-zinc-400 transition-colors hover:text-violet-500 dark:text-zinc-600 dark:hover:text-violet-400 sm:bottom-6"
        aria-label={t('hero.scrollDown')}
      >
        <span className="text-xs font-medium tracking-wide uppercase">{t('hero.scrollDown', { defaultValue: 'Scroll' })}</span>
        <ChevronDown className="size-5 animate-bounce motion-reduce:animate-none" />
      </button>
    </section>
  );
}
