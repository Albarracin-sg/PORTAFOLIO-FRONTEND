import { API_BASE_URL } from '@/shared/api/http';
import { useEffect, useState } from 'react';
import { ArrowUpRight, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { fetchNowPlaying, type SpotifyTrack } from '@/shared/api/public';

const CACHE_KEY = 'spotify-playing-cache';

function getProgressPercentage(track: SpotifyTrack) {
  if (track.durationMs <= 0) return 0;
  return Math.min(100, Math.max(0, (track.progressMs / track.durationMs) * 100));
}

function loadFromCache(): SpotifyTrack | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const entry = JSON.parse(raw);
    return Date.now() - entry?.timestamp < 60000 ? entry?.data ?? null : null;
  } catch {
    return null;
  }
}

function saveToCache(track: SpotifyTrack) {
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ data: track, timestamp: Date.now() }),
    );
  } catch {
    // localStorage lleno o deshabilitado
  }
}

export function SpotifyNowPlayingCard() {
  const { t, i18n } = useTranslation();
  const [retry, setRetry] = useState(0);
  const [busy,setBusy]=useState(false);
  const [state, setState] = useState<{
    track: SpotifyTrack | null;
    error: boolean;
  }>(() => {
    const cached = loadFromCache();
    if (cached) return { track: cached, error: false };
    return { track: null, error: false };
  });

  useEffect(() => {
    let cancelled = false;
    let intervalId: number | undefined;

    async function loadTrack() {
      setBusy(true);
      try {
        const data = await fetchNowPlaying();
        if (!cancelled) {
          setState({ track: data, error: false });
          saveToCache(data);
        }
      } catch {
        if (!cancelled) {
          setState(prev => ({ ...prev, error: true }));
        }
      } finally {
        if(!cancelled) setBusy(false);
      }
    }

    const startPolling = () => {
      if (intervalId) window.clearInterval(intervalId);
      intervalId = window.setInterval(() => {
        if (!document.hidden) {
          loadTrack();
        }
      }, 25_000);
    };

    const stopPolling = () => {
      if (intervalId) {
        window.clearInterval(intervalId);
        intervalId = undefined;
      }
    };

    loadTrack();
    startPolling();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopPolling();
      } else {
        loadTrack();
        startPolling();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      stopPolling();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [retry]);

  const { track, error } = state;
  const progress = track ? getProgressPercentage(track) : 0;

  const es=i18n.language.startsWith('es');
  const song=!error && track && track.type!=='none' ? track : null;
  const playing=song?.type==='now_playing';
  const label=error ? (es?'Spotify no disponible':'Spotify unavailable') :
    busy && !song ? (es?'Conectando…':'Connecting…') :
    !song ? t('spotify.notListening') : playing ? t('spotify.nowPlaying') : t('spotify.lastPlayed');
  return <div className="record-widget" data-playing={playing}>
    <div className="vinyl" aria-hidden="true">
      {song?.albumImageUrl ? <img src={song.albumImageUrl} alt=""/> : <span>♫</span>}
    </div>
    <div className="song-meta" aria-live="polite">
      <small>Spotify</small>
      <strong>{song?.name || label}</strong>
      {error && <span><a className="service-link" href={API_BASE_URL+'/public/spotify/now-playing'} target="_blank" rel="noreferrer">{es?'Estado del servicio':'Service status'} ↗</a></span>}
      {song && <span>{song.artists} · {label}</span>}
      {playing && <progress value={progress} max={100} aria-label={es?'Progreso':'Progress'}/>}
    </div>
    {song?.url && <a href={song.url} target="_blank" rel="noreferrer" aria-label={es?'Abrir en Spotify':'Open in Spotify'}><ArrowUpRight size={18}/></a>}
    <button disabled={busy} type="button" aria-label={es?'Actualizar Spotify':'Refresh Spotify'} onClick={()=>setRetry(v=>v+1)}><RefreshCw size={16} className={busy?'animate-spin':''}/></button>
  </div>;
}
