import { apiRequest } from './http';

export type PublicSection = {
  id: string;
  type: string;
  order: number;
  content: Record<string, unknown>;
};

export type PublicPage = {
  id: string;
  slug: string;
  title: string;
  sections: PublicSection[];
};

export type PublicProject = {
  id: string;
  title: string;
  description: Record<string, string>;
  problem: Record<string, string>;
  challenge: Record<string, string>;
  solution: Record<string, string>;
  imageUrl: string;
  githubUrl?: string | null;
  liveUrl?: string | null;
  category: string;
  status: string;
  isActive: boolean;
  kind: 'PUBLIC' | 'PRIVATE';
  featured: boolean;
  stars: number;
  forks: number;
  views: number;
  date: string;
  technologies: { technology: { name: string } }[];
};

export type GithubStats = {
  username: string;
  totalRepos: number;
  publicRepos: number;
  privateRepos: number;
  pullRequests: number;
  followers: number;
  following: number;
  stars: number;
  forks: number;
  languageData: Array<{ name: string; value: number; color: string }>;
  projectsData: Array<{ month: string; projects: number }>;
  githubActivity: Array<{ day: string; commits: number }>;
};

export type SpotifyTrack = {
  type: 'now_playing' | 'recently_played' | 'none';
  name: string;
  artists: string;
  url: string;
  album: string;
  albumImageUrl: string;
  durationMs: number;
  progressMs: number;
};

export async function fetchPublicPage(slug: string) {
  return apiRequest<PublicPage>(`/public/pages/${slug}`);
}

export async function fetchPublicProjects() {
  return apiRequest<PublicProject[]>('/public/projects');
}

export async function sendContactMessage(payload: {
  name: string;
  email: string;
  message: string;
  subject?: string;
}) {
  return apiRequest('/public/contact', { method: 'POST', body: payload });
}

export async function fetchGithubStats() {
  return apiRequest<GithubStats>('/public/github/stats');
}

export type ApiStats = {
  totalRequests: number;
  requestsPerMinute: number;
  avgResponseTimeMs: number;
  uptime: string;
  endpoints: Array<{
    path: string;
    method: string;
    totalRequests: number;
    avgResponseTime: number;
  }>;
  generatedAt: string;
};

export async function fetchNowPlaying() {
  // El backend devuelve { track, cached, stale, … } - extraer solo track
  const response = await apiRequest<{ track: SpotifyTrack; cached: boolean; stale: boolean }>('/public/spotify/now-playing', {cache:'no-store'});
  if (response.stale && !response.cached) throw new Error('Spotify unavailable');
  return response.stale && response.track.type === 'now_playing'
    ? { ...response.track, type: 'recently_played' as const }
    : response.track;
}

export async function fetchApiStats() {
  return apiRequest<ApiStats>('/public/stats');
}
