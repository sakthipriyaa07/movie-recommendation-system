import { Movie, PersonProfile, RecommendationQuery } from '../types/movie';

export interface HomeSectionsResponse {
  source: 'tmdb' | 'curated';
  tmdbActive: boolean;
  trendingNow: Movie[];
  popularMovies: Movie[];
  topRatedMovies: Movie[];
  recentlyReleased: Movie[];
  hiddenGems: Movie[];
  regionalCinema: Movie[];
  internationalCinema: Movie[];
}

export interface DiscoverResponse {
  source: 'tmdb' | 'curated';
  page: number;
  totalPages: number;
  totalResults: number;
  matchedPerson?: {
    id: number;
    name: string;
    profileUrl?: string;
    knownForDepartment?: string;
  };
  results: Movie[];
}

const clientCache = new Map<string, any>();

export async function fetchHomeSections(): Promise<HomeSectionsResponse | null> {
  const key = 'home_sections';
  if (clientCache.has(key)) return clientCache.get(key);
  try {
    const res = await fetch('/api/tmdb/sections');
    if (!res.ok) return null;
    const data = await res.json();
    clientCache.set(key, data);
    return data;
  } catch {
    return null;
  }
}

export async function discoverMovies(params: {
  query?: string;
  searchType?: 'all' | 'movie' | 'actor' | 'director';
  genre?: string;
  region?: string;
  language?: string;
  minYear?: number;
  maxYear?: number;
  sortBy?: string;
  page?: number;
}): Promise<DiscoverResponse | null> {
  const sp = new URLSearchParams();
  if (params.query) sp.set('query', params.query);
  if (params.searchType) sp.set('searchType', params.searchType);
  if (params.genre && params.genre !== 'All') sp.set('genre', params.genre);
  if (params.region && params.region !== 'All') sp.set('region', params.region);
  if (params.language && params.language !== 'All') sp.set('language', params.language);
  if (params.minYear) sp.set('minYear', String(params.minYear));
  if (params.maxYear) sp.set('maxYear', String(params.maxYear));
  if (params.sortBy) sp.set('sortBy', params.sortBy);
  if (params.page) sp.set('page', String(params.page));

  const key = `discover:${sp.toString()}`;
  if (clientCache.has(key)) return clientCache.get(key);

  try {
    const res = await fetch(`/api/tmdb/discover?${sp.toString()}`);
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.source === 'tmdb') {
      clientCache.set(key, data);
    }
    return data;
  } catch {
    return null;
  }
}

export async function fetchMovieDetails(idOrSlug: string): Promise<Movie | null> {
  const key = `movie:${idOrSlug}`;
  if (clientCache.has(key)) return clientCache.get(key);

  try {
    const res = await fetch(`/api/tmdb/movie/${encodeURIComponent(idOrSlug)}`);
    if (!res.ok) return null;
    const data = await res.json();
    clientCache.set(key, data);
    return data;
  } catch {
    return null;
  }
}

export async function fetchPersonProfile(idOrName: string | number): Promise<PersonProfile | null> {
  const key = `person:${idOrName}`;
  if (clientCache.has(key)) return clientCache.get(key);

  try {
    const res = await fetch(`/api/tmdb/person/${encodeURIComponent(String(idOrName))}`);
    if (!res.ok) return null;
    const data = await res.json();
    clientCache.set(key, data);
    return data;
  } catch {
    return null;
  }
}

export async function fetchRecommendations(
  query: RecommendationQuery & { watchlistTitles?: string[] }
): Promise<{ source: string; recommendations: Movie[] } | null> {
  try {
    const res = await fetch('/api/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(query)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
