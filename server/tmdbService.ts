import { FALLBACK_MOVIES, FALLBACK_PEOPLE, FallbackMovieRecord } from './fallbackCatalog.js';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

const TMDB_GENRE_MAP: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western'
};

const GENRE_NAME_TO_ID: Record<string, number> = Object.fromEntries(
  Object.entries(TMDB_GENRE_MAP).map(([id, name]) => [name.toLowerCase(), Number(id)])
);

const REGION_TO_LANG: Record<string, string> = {
  Hollywood: 'en',
  Bollywood: 'hi',
  Kollywood: 'ta',
  Tollywood: 'te',
  Malayalam: 'ml',
  Korean: 'ko',
  Japanese: 'ja'
};

const LANG_TO_REGION: Record<string, string> = {
  en: 'Hollywood',
  hi: 'Bollywood',
  ta: 'Kollywood',
  te: 'Tollywood',
  ml: 'Malayalam',
  ko: 'Korean',
  ja: 'Japanese'
};

const LANG_NAMES: Record<string, string> = {
  en: 'English',
  hi: 'Hindi',
  ta: 'Tamil',
  te: 'Telugu',
  ml: 'Malayalam',
  ko: 'Korean',
  ja: 'Japanese',
  fr: 'French',
  es: 'Spanish',
  de: 'German',
  it: 'Italian',
  zh: 'Mandarin'
};

interface CacheEntry<T> {
  expiresAt: number;
  data: T;
}

const cache = new Map<string, CacheEntry<any>>();

function getCached<T>(key: string): T | null {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    cache.delete(key);
    return null;
  }
  return hit.data as T;
}

function setCached<T>(key: string, data: T, ttlMs = 15 * 60 * 1000): void {
  // Prevent unbounded memory growth
  if (cache.size > 400) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, { expiresAt: Date.now() + ttlMs, data });
}

function resolveTmdbAuth(): { bearerToken?: string; apiKey?: string } {
  const rawAccess = (process.env.TMDB_ACCESS_TOKEN || process.env.TMDB_READ_ACCESS_TOKEN || '').trim().replace(/^Bearer\s+/i, '');
  const rawApiKey = (process.env.TMDB_API_KEY || '').trim();

  if (rawAccess && rawAccess !== 'MY_TMDB_ACCESS_TOKEN') {
    if (rawAccess.includes('.') || rawAccess.length > 40) {
      return { bearerToken: rawAccess };
    }
    return { apiKey: rawAccess };
  }

  if (rawApiKey && rawApiKey !== 'MY_TMDB_API_KEY') {
    if (rawApiKey.includes('.') || rawApiKey.length > 40) {
      return { bearerToken: rawApiKey };
    }
    return { apiKey: rawApiKey };
  }

  return {};
}

export function hasTmdbCredentials(): boolean {
  const auth = resolveTmdbAuth();
  return Boolean(auth.bearerToken || auth.apiKey);
}

export function buildTmdbImageUrl(filePath: string | null | undefined, size: 'w185' | 'w342' | 'w500' | 'w780' | 'w1280' | 'original' = 'w500'): string {
  if (!filePath) return '';
  if (filePath.startsWith('http') || filePath.startsWith('/src/')) return filePath;
  return `${TMDB_IMAGE_BASE}/${size}${filePath}`;
}

async function fetchTmdbJson<T>(endpoint: string, params: Record<string, string | number | undefined> = {}, ttlMs = 15 * 60 * 1000): Promise<T> {
  const { bearerToken, apiKey } = resolveTmdbAuth();

  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') {
      url.searchParams.set(k, String(v));
    }
  });

  if (!bearerToken && apiKey) {
    url.searchParams.set('api_key', apiKey);
  }

  const cacheKey = `${endpoint}?${url.searchParams.toString()}`;
  const cached = getCached<T>(cacheKey);
  if (cached) return cached;

  const headers: Record<string, string> = {
    Accept: 'application/json'
  };
  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }

  const response = await fetch(url.toString(), { headers });
  if (!response.ok) {
    throw new Error(`TMDB API ${response.status}: ${response.statusText}`);
  }
  const data = (await response.json()) as T;
  setCached(cacheKey, data, ttlMs);
  return data;
}

function buildStreamingOptionsForTitle(title: string, providersData?: any) {
  const flatrate = providersData?.results?.US?.flatrate || providersData?.results?.IN?.flatrate || [];
  const options: Array<{ platform: string; type: 'Subscription' | 'Rent/Buy'; quality: '4K HDR' | 'HD'; url: string }> = [];
  const seen = new Set<string>();

  for (const p of flatrate) {
    const raw = (p.provider_name || '').toLowerCase();
    let platform = '';
    if (raw.includes('netflix')) platform = 'Netflix';
    else if (raw.includes('amazon') || raw.includes('prime')) platform = 'Prime Video';
    else if (raw.includes('disney') || raw.includes('hotstar')) platform = 'Disney+';
    else if (raw.includes('apple')) platform = 'Apple TV+';
    else if (raw.includes('max') || raw.includes('hbo')) platform = 'Max';
    else if (raw.includes('hulu')) platform = 'Hulu';
    else if (raw.includes('paramount')) platform = 'Paramount+';
    else if (raw.includes('criterion')) platform = 'Criterion';

    if (platform && !seen.has(platform)) {
      seen.add(platform);
      options.push({
        platform,
        type: 'Subscription',
        quality: '4K HDR',
        url: getPlatformSearchUrl(platform, title)
      });
    }
  }

  if (options.length === 0) {
    options.push(
      { platform: 'Apple TV+', type: 'Rent/Buy', quality: '4K HDR', url: getPlatformSearchUrl('Apple TV+', title) },
      { platform: 'Prime Video', type: 'Rent/Buy', quality: '4K HDR', url: getPlatformSearchUrl('Prime Video', title) },
      { platform: 'Netflix', type: 'Subscription', quality: '4K HDR', url: getPlatformSearchUrl('Netflix', title) }
    );
  }
  return options;
}

function getPlatformSearchUrl(platform: string, title: string): string {
  const q = encodeURIComponent(title);
  switch (platform) {
    case 'Netflix': return `https://www.netflix.com/search?q=${q}`;
    case 'Prime Video': return `https://www.amazon.com/s?k=${q}+movie&i=instant-video`;
    case 'Disney+': return `https://www.disneyplus.com/search?q=${q}`;
    case 'Apple TV+': return `https://tv.apple.com/search?term=${q}`;
    case 'Max': return `https://play.max.com/search?q=${q}`;
    case 'Hulu': return `https://www.hulu.com/search?q=${q}`;
    case 'Paramount+': return `https://www.paramountplus.com/search/?q=${q}`;
    case 'Criterion': return `https://www.criterionchannel.com/search?q=${q}`;
    default: return `https://www.justwatch.com/us/search?q=${q}`;
  }
}

function mapTmdbSummaryToMovie(raw: any, extraFlags: Record<string, any> = {}) {
  const releaseDate = raw.release_date || '';
  const year = releaseDate ? Number(releaseDate.slice(0, 4)) : 2024;
  const genreIds: number[] = Array.isArray(raw.genre_ids) ? raw.genre_ids : [];
  const genres = Array.isArray(raw.genres)
    ? raw.genres.map((g: any) => (g.name === 'Science Fiction' ? 'Sci-Fi' : g.name))
    : genreIds.map((id) => TMDB_GENRE_MAP[id]).filter(Boolean);

  const langCode = raw.original_language || 'en';
  const region = LANG_TO_REGION[langCode] || 'International';
  const rating = Number((raw.vote_average || 7.2).toFixed(1));

  // Match supplemental metadata only by exact TMDB ID; never inject local fallback posters on TMDB results
  const fallbackMatch = FALLBACK_MOVIES.find((f) => f.tmdbId === raw.id);

  return {
    id: `tmdb-${raw.id}`,
    tmdbId: raw.id,
    title: raw.title || raw.original_title || 'Untitled',
    originalTitle: raw.original_title,
    year: Number.isFinite(year) && year > 1880 ? year : 0,
    releaseDate,
    genres: genres.length ? genres : ['Drama'],
    director: fallbackMatch?.director || 'Featured Filmmaker',
    directorId: fallbackMatch?.directorId,
    cast: fallbackMatch?.cast || [],
    synopsis: raw.overview || fallbackMatch?.synopsis || 'An acclaimed cinematic motion picture.',
    runtime: fallbackMatch?.runtime || '2h 05m',
    imdbRating: rating > 0 ? rating : (fallbackMatch?.imdbRating || 0),
    rottenTomatoes: rating > 0 ? Math.min(99, Math.max(60, Math.round(rating * 10.5))) : 0,
    popularity: raw.popularity || 0,
    voteCount: raw.vote_count || 0,
    maturityRating: raw.adult ? 'R' : 'PG-13',
    trailerYoutubeId: fallbackMatch?.trailerYoutubeId || '',
    backdrop: raw.backdrop_path ? buildTmdbImageUrl(raw.backdrop_path, 'w1280') : '',
    poster: raw.poster_path ? buildTmdbImageUrl(raw.poster_path, 'w500') : '',
    tagline: raw.tagline || fallbackMatch?.tagline || '',
    region,
    originalLanguage: LANG_NAMES[langCode] || langCode.toUpperCase(),
    originalLanguageCode: langCode,
    streamingOptions: buildStreamingOptionsForTitle(raw.title || ''),
    ...extraFlags
  };
}

function mapFallbackRecordToMovie(record: FallbackMovieRecord, extraFlags: Record<string, any> = {}) {
  return {
    ...record,
    similarMovies: [] as any[],
    streamingOptions: record.streamingPlatforms.map((platform) => ({
      platform,
      type: platform === 'Apple TV+' || platform === 'Prime Video' ? 'Rent/Buy' : 'Subscription',
      quality: '4K HDR',
      url: getPlatformSearchUrl(platform, record.title)
    })),
    ...extraFlags
  };
}

export async function getHomeSections() {
  if (!hasTmdbCredentials()) {
    return {
      source: 'curated',
      tmdbActive: false,
      trendingNow: FALLBACK_MOVIES.filter((m) => m.trendingRank).sort((a, b) => (a.trendingRank || 99) - (b.trendingRank || 99)).map((m) => mapFallbackRecordToMovie(m)),
      popularMovies: FALLBACK_MOVIES.filter((m) => m.isPopularThisWeek).map((m) => mapFallbackRecordToMovie(m)),
      topRatedMovies: [...FALLBACK_MOVIES].sort((a, b) => b.imdbRating - a.imdbRating).slice(0, 8).map((m) => mapFallbackRecordToMovie(m)),
      recentlyReleased: FALLBACK_MOVIES.filter((m) => m.year >= 2022).map((m) => mapFallbackRecordToMovie(m)),
      hiddenGems: FALLBACK_MOVIES.filter((m) => m.isHiddenGem).map((m) => mapFallbackRecordToMovie(m)),
      regionalCinema: FALLBACK_MOVIES.filter((m) => ['Bollywood', 'Kollywood', 'Tollywood', 'Malayalam'].includes(m.region)).map((m) => mapFallbackRecordToMovie(m)),
      internationalCinema: FALLBACK_MOVIES.filter((m) => ['Korean', 'Japanese', 'International'].includes(m.region)).map((m) => mapFallbackRecordToMovie(m))
    };
  }

  try {
    const today = new Date().toISOString().slice(0, 10);
    const sixMonthsAgo = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    const [trending, popular, topRated, nowPlaying, hiddenGems, kollywood, bollywood, tollywood, malayalam, korean, japanese] =
      await Promise.all([
        fetchTmdbJson<any>('/trending/movie/week', { page: 1 }),
        fetchTmdbJson<any>('/movie/popular', { page: 1 }),
        fetchTmdbJson<any>('/discover/movie', {
          'vote_count.gte': 4000,
          'vote_average.gte': 8.0,
          without_genres: '99,10755',
          sort_by: 'vote_average.desc',
          page: 1
        }),
        fetchTmdbJson<any>('/movie/now_playing', { page: 1 }),
        fetchTmdbJson<any>('/discover/movie', {
          'vote_count.gte': 350,
          'vote_count.lte': 2500,
          'vote_average.gte': 7.4,
          'vote_average.lte': 8.5,
          'primary_release_date.lte': today,
          without_genres: '99,10402',
          sort_by: 'vote_average.desc',
          page: 1
        }),
        fetchTmdbJson<any>('/discover/movie', {
          with_original_language: 'ta',
          sort_by: 'vote_count.desc',
          'vote_count.gte': 50,
          'primary_release_date.lte': today
        }),
        fetchTmdbJson<any>('/discover/movie', {
          with_original_language: 'hi',
          sort_by: 'vote_count.desc',
          'vote_count.gte': 100,
          'primary_release_date.lte': today
        }),
        fetchTmdbJson<any>('/discover/movie', {
          with_original_language: 'te',
          sort_by: 'vote_count.desc',
          'vote_count.gte': 40,
          'primary_release_date.lte': today
        }),
        fetchTmdbJson<any>('/discover/movie', {
          with_original_language: 'ml',
          sort_by: 'vote_count.desc',
          'vote_count.gte': 30,
          'primary_release_date.lte': today
        }),
        fetchTmdbJson<any>('/discover/movie', {
          with_original_language: 'ko',
          sort_by: 'vote_count.desc',
          'vote_count.gte': 300,
          'primary_release_date.lte': today
        }),
        fetchTmdbJson<any>('/discover/movie', {
          with_original_language: 'ja',
          sort_by: 'vote_count.desc',
          'vote_count.gte': 300,
          'primary_release_date.lte': today
        })
      ]);

    const withPoster = (arr: any[] | undefined) => (arr || []).filter((m: any) => Boolean(m?.poster_path));

    const regionalCombined = [
      ...withPoster(kollywood.results).slice(0, 3),
      ...withPoster(bollywood.results).slice(0, 3),
      ...withPoster(tollywood.results).slice(0, 2),
      ...withPoster(malayalam.results).slice(0, 2)
    ].map((m) => mapTmdbSummaryToMovie(m));

    const internationalCombined = [
      ...withPoster(korean.results).slice(0, 4),
      ...withPoster(japanese.results).slice(0, 4)
    ].map((m) => mapTmdbSummaryToMovie(m));

    const recentFiltered = withPoster(nowPlaying.results)
      .filter((m: any) => !m.release_date || m.release_date >= sixMonthsAgo)
      .slice(0, 8)
      .map((m: any) => mapTmdbSummaryToMovie(m, { isRecentlyReleased: true, isNewRelease: true }));

    return {
      source: 'tmdb',
      tmdbActive: true,
      trendingNow: withPoster(trending.results).slice(0, 10).map((m: any, i: number) => mapTmdbSummaryToMovie(m, { trendingRank: i + 1 })),
      popularMovies: withPoster(popular.results).slice(0, 8).map((m: any) => mapTmdbSummaryToMovie(m, { isPopularThisWeek: true })),
      topRatedMovies: withPoster(topRated.results).slice(0, 8).map((m: any) => mapTmdbSummaryToMovie(m, { isTopRated: true })),
      recentlyReleased: recentFiltered,
      hiddenGems: withPoster(hiddenGems.results).slice(0, 8).map((m: any) => mapTmdbSummaryToMovie(m, { isHiddenGem: true })),
      regionalCinema: regionalCombined,
      internationalCinema: internationalCombined
    };
  } catch (err) {
    console.warn('TMDB home sections fallback triggered:', err);
    return {
      source: 'curated',
      tmdbActive: false,
      trendingNow: FALLBACK_MOVIES.filter((m) => m.trendingRank).map((m) => mapFallbackRecordToMovie(m)),
      popularMovies: FALLBACK_MOVIES.filter((m) => m.isPopularThisWeek).map((m) => mapFallbackRecordToMovie(m)),
      topRatedMovies: [...FALLBACK_MOVIES].sort((a, b) => b.imdbRating - a.imdbRating).slice(0, 8).map((m) => mapFallbackRecordToMovie(m)),
      recentlyReleased: FALLBACK_MOVIES.filter((m) => m.year >= 2022).map((m) => mapFallbackRecordToMovie(m)),
      hiddenGems: FALLBACK_MOVIES.filter((m) => m.isHiddenGem).map((m) => mapFallbackRecordToMovie(m)),
      regionalCinema: FALLBACK_MOVIES.filter((m) => ['Bollywood', 'Kollywood', 'Tollywood', 'Malayalam'].includes(m.region)).map((m) => mapFallbackRecordToMovie(m)),
      internationalCinema: FALLBACK_MOVIES.filter((m) => ['Korean', 'Japanese', 'International'].includes(m.region)).map((m) => mapFallbackRecordToMovie(m))
    };
  }
}

export interface DiscoverParams {
  query?: string;
  searchType?: 'all' | 'movie' | 'actor' | 'director';
  genre?: string;
  region?: string;
  language?: string;
  minYear?: number;
  maxYear?: number;
  sortBy?: string;
  page?: number;
}

function applyDiscoverFiltersAndSort(movies: any[], params: DiscoverParams, preserveRelevance = false): any[] {
  let filtered = [...movies];

  if (params.genre && params.genre !== 'All') {
    filtered = filtered.filter((m) =>
      (m.genres || []).some((g: string) => g.toLowerCase() === params.genre!.toLowerCase())
    );
  }

  if (params.region && params.region !== 'All') {
    if (params.region === 'International') {
      filtered = filtered.filter((m) => m.originalLanguageCode !== 'en' && m.region !== 'Hollywood');
    } else {
      filtered = filtered.filter((m) => m.region === params.region);
    }
  }

  if (params.language && params.language !== 'All') {
    const langCode = params.language.toLowerCase();
    const langName = (LANG_NAMES[langCode] || params.language).toLowerCase();
    filtered = filtered.filter(
      (m) =>
        (m.originalLanguageCode || '').toLowerCase() === langCode ||
        (m.originalLanguage || '').toLowerCase().includes(langName)
    );
  }

  if (params.minYear) {
    filtered = filtered.filter((m) => m.year >= params.minYear!);
  }
  if (params.maxYear) {
    filtered = filtered.filter((m) => m.year > 0 && m.year <= params.maxYear!);
  }

  if (params.sortBy === 'vote_average.desc') {
    filtered.sort((a, b) => (b.imdbRating || 0) - (a.imdbRating || 0));
  } else if (params.sortBy === 'primary_release_date.desc') {
    filtered.sort((a, b) => (b.releaseDate || String(b.year || 0)).localeCompare(a.releaseDate || String(a.year || 0)));
  } else if (params.sortBy === 'title.asc') {
    filtered.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
  } else if (!preserveRelevance) {
    filtered.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
  }

  return filtered;
}

function pickBestPersonMatch(people: any[], query: string, searchType?: string) {
  if (!people || people.length === 0) return null;
  const q = query.trim().toLowerCase();
  const preferredDept = searchType === 'director' ? 'Directing' : searchType === 'actor' ? 'Acting' : null;

  const scored = people.map((p) => {
    let score = p.popularity || 0;
    const nameLower = (p.name || '').toLowerCase();
    if (nameLower === q) score += 10000;
    else if (nameLower.startsWith(q)) score += 2000;
    if (preferredDept && p.known_for_department === preferredDept) score += 1500;
    return { p, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.p || null;
}

export async function discoverAndSearchMovies(params: DiscoverParams) {
  const page = Math.max(1, Number(params.page) || 1);
  const queryText = (params.query || '').trim();
  const normalizedQuery = queryText.toLowerCase() === 'cindrella' ? 'Cinderella' : queryText;

  if (!hasTmdbCredentials()) {
    let results = FALLBACK_MOVIES.map((m) => mapFallbackRecordToMovie(m));

    if (normalizedQuery) {
      const q = normalizedQuery.toLowerCase();
      results = results.filter((m) => {
        if (params.searchType === 'actor') {
          return m.cast.some((c) => c.toLowerCase().includes(q));
        }
        if (params.searchType === 'director') {
          return m.director.toLowerCase().includes(q);
        }
        return (
          m.title.toLowerCase().includes(q) ||
          (m.originalTitle || '').toLowerCase().includes(q) ||
          m.director.toLowerCase().includes(q) ||
          m.cast.some((c) => c.toLowerCase().includes(q)) ||
          m.genres.some((g) => g.toLowerCase().includes(q)) ||
          (m.region || '').toLowerCase().includes(q)
        );
      });
    }

    if (params.region && params.region !== 'All') {
      results = results.filter((m) => m.region === params.region);
    }

    if (params.language && params.language !== 'All') {
      const langName = LANG_NAMES[params.language] || params.language;
      results = results.filter(
        (m) => m.originalLanguage.toLowerCase().includes(langName.toLowerCase()) || m.originalLanguage.toLowerCase() === params.language!.toLowerCase()
      );
    }

    if (params.genre && params.genre !== 'All') {
      results = results.filter((m) => m.genres.some((g) => g.toLowerCase() === params.genre!.toLowerCase()));
    }

    if (params.minYear) {
      results = results.filter((m) => m.year >= params.minYear!);
    }
    if (params.maxYear) {
      results = results.filter((m) => m.year <= params.maxYear!);
    }

    if (params.sortBy === 'vote_average.desc') {
      results.sort((a, b) => b.imdbRating - a.imdbRating);
    } else if (params.sortBy === 'primary_release_date.desc') {
      results.sort((a, b) => b.year - a.year);
    } else if (params.sortBy === 'title.asc') {
      results.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      results.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
    }

    const pageSize = 12;
    const totalPages = Math.max(1, Math.ceil(results.length / pageSize));
    const paged = results.slice((page - 1) * pageSize, page * pageSize);

    return {
      source: 'curated',
      page,
      totalPages,
      totalResults: results.length,
      results: paged
    };
  }

  try {
    const today = new Date().toISOString().slice(0, 10);

    // If there is a text search query
    if (normalizedQuery) {
      const qLower = normalizedQuery.toLowerCase();

      // If user searched a genre directly via 'all' search (e.g., "Action", "Sci-Fi", "Thriller")
      const directGenreId = GENRE_NAME_TO_ID[qLower];
      if (params.searchType === 'all' && directGenreId) {
        const genreDiscover: Record<string, string | number | undefined> = {
          page,
          with_genres: directGenreId,
          sort_by: params.sortBy || 'popularity.desc',
          'vote_count.gte': params.sortBy === 'vote_average.desc' ? 150 : 25
        };
        const langCode = params.language && params.language !== 'All'
          ? params.language
          : params.region && REGION_TO_LANG[params.region]
          ? REGION_TO_LANG[params.region]
          : undefined;
        if (langCode) genreDiscover.with_original_language = langCode;
        if (params.minYear) genreDiscover['primary_release_date.gte'] = `${params.minYear}-01-01`;
        if (params.maxYear) genreDiscover['primary_release_date.lte'] = `${params.maxYear}-12-31`;
        const resp = await fetchTmdbJson<any>('/discover/movie', genreDiscover);
        return {
          source: 'tmdb',
          page: resp.page || page,
          totalPages: Math.min(25, resp.total_pages || 1),
          totalResults: resp.total_results || 0,
          results: (resp.results || []).map((m: any) => mapTmdbSummaryToMovie(m))
        };
      }

      if (params.searchType === 'actor' || params.searchType === 'director') {
        const personSearch = await fetchTmdbJson<any>('/search/person', { query: normalizedQuery, page: 1 });
        const bestPerson = pickBestPersonMatch(personSearch.results || [], normalizedQuery, params.searchType);
        if (bestPerson) {
          const credits = await fetchTmdbJson<any>(`/person/${bestPerson.id}/movie_credits`, {});
          const rawMovies = params.searchType === 'director'
            ? (credits.crew || []).filter((c: any) => c.job === 'Director')
            : (credits.cast || []);
          const uniqueMap = new Map<number, any>();
          for (const item of rawMovies) {
            if (item?.id && !uniqueMap.has(item.id)) uniqueMap.set(item.id, item);
          }
          const mapped = applyDiscoverFiltersAndSort(
            Array.from(uniqueMap.values()).map((m) => mapTmdbSummaryToMovie(m)),
            params,
            false
          );
          const pageSize = 20;
          const totalPages = Math.max(1, Math.ceil(mapped.length / pageSize));
          const safePage = Math.min(page, totalPages);
          return {
            source: 'tmdb',
            page: safePage,
            totalPages,
            totalResults: mapped.length,
            matchedPerson: {
              id: bestPerson.id,
              name: bestPerson.name,
              profileUrl: buildTmdbImageUrl(bestPerson.profile_path, 'w185'),
              knownForDepartment: bestPerson.known_for_department
            },
            results: mapped.slice((safePage - 1) * pageSize, safePage * pageSize)
          };
        }
        return {
          source: 'tmdb',
          page: 1,
          totalPages: 1,
          totalResults: 0,
          results: []
        };
      }

      if (params.searchType === 'all') {
        const [movieResp, personResp] = await Promise.all([
          fetchTmdbJson<any>('/search/movie', {
            query: normalizedQuery,
            page,
            primary_release_year: params.minYear && params.minYear === params.maxYear ? params.minYear : undefined
          }),
          page === 1
            ? fetchTmdbJson<any>('/search/person', { query: normalizedQuery, page: 1 })
            : Promise.resolve({ results: [] })
        ]);

        const movieResults = (movieResp.results || []).map((m: any) => mapTmdbSummaryToMovie(m));
        const exactMovieMatch = movieResults.find(
          (m: any) =>
            (m.title || '').toLowerCase() === qLower ||
            (m.originalTitle || '').toLowerCase() === qLower
        );
        const exactMovieIsMajor = Boolean(exactMovieMatch && (exactMovieMatch.voteCount || 0) >= 50);

        const bestPerson = pickBestPersonMatch(personResp.results || [], normalizedQuery);
        const hasExactPersonName = bestPerson && (bestPerson.name || '').toLowerCase() === qLower;

        if (
          bestPerson &&
          ((hasExactPersonName && (!exactMovieIsMajor || (bestPerson.popularity || 0) > 8 && !exactMovieMatch)) ||
            (movieResults.length === 0 && (bestPerson.popularity || 0) > 1)) &&
          !exactMovieIsMajor
        ) {
          const credits = await fetchTmdbJson<any>(`/person/${bestPerson.id}/movie_credits`, {});
          const isDirector = bestPerson.known_for_department === 'Directing';
          const rawMovies = isDirector
            ? (credits.crew || []).filter((c: any) => c.job === 'Director')
            : (credits.cast || []);
          const uniqueMap = new Map<number, any>();
          for (const item of rawMovies) {
            if (item?.id && !uniqueMap.has(item.id)) uniqueMap.set(item.id, item);
          }
          const mappedPersonMovies = applyDiscoverFiltersAndSort(
            Array.from(uniqueMap.values()).map((m) => mapTmdbSummaryToMovie(m)),
            params,
            false
          );
          if (mappedPersonMovies.length > 0) {
            const pageSize = 20;
            const totalPages = Math.max(1, Math.ceil(mappedPersonMovies.length / pageSize));
            const safePage = Math.min(page, totalPages);
            return {
              source: 'tmdb',
              page: safePage,
              totalPages,
              totalResults: mappedPersonMovies.length,
              matchedPerson: {
                id: bestPerson.id,
                name: bestPerson.name,
                profileUrl: buildTmdbImageUrl(bestPerson.profile_path, 'w185'),
                knownForDepartment: bestPerson.known_for_department
              },
              results: mappedPersonMovies.slice((safePage - 1) * pageSize, safePage * pageSize)
            };
          }
        }

        const filteredMovies = applyDiscoverFiltersAndSort(movieResults, params, true);
        return {
          source: 'tmdb',
          page: movieResp.page || page,
          totalPages: Math.min(20, movieResp.total_pages || 1),
          totalResults:
            params.genre || params.region || params.language || params.minYear || params.maxYear
              ? filteredMovies.length
              : movieResp.total_results || filteredMovies.length,
          matchedPerson: hasExactPersonName && bestPerson
            ? {
                id: bestPerson.id,
                name: bestPerson.name,
                profileUrl: buildTmdbImageUrl(bestPerson.profile_path, 'w185'),
                knownForDepartment: bestPerson.known_for_department
              }
            : undefined,
          results: filteredMovies
        };
      }

      const searchResp = await fetchTmdbJson<any>('/search/movie', {
        query: normalizedQuery,
        page,
        primary_release_year: params.minYear && params.minYear === params.maxYear ? params.minYear : undefined
      });
      const mapped = applyDiscoverFiltersAndSort(
        (searchResp.results || []).map((m: any) => mapTmdbSummaryToMovie(m)),
        params,
        true
      );
      return {
        source: 'tmdb',
        page: searchResp.page || page,
        totalPages: Math.min(20, searchResp.total_pages || 1),
        totalResults:
          params.genre || params.region || params.language || params.minYear || params.maxYear
            ? mapped.length
            : searchResp.total_results || mapped.length,
        results: mapped
      };
    }

    // Structured Discover endpoint
    const discoverQuery: Record<string, string | number | undefined> = {
      page,
      sort_by: params.sortBy || 'popularity.desc',
      'vote_count.gte': params.sortBy === 'vote_average.desc' ? 150 : 25
    };

    if (params.genre && params.genre !== 'All') {
      const gid = GENRE_NAME_TO_ID[params.genre.toLowerCase()];
      if (gid) discoverQuery.with_genres = gid;
    }

    const langCode = params.language && params.language !== 'All'
      ? params.language
      : params.region && REGION_TO_LANG[params.region]
      ? REGION_TO_LANG[params.region]
      : undefined;

    if (langCode) {
      discoverQuery.with_original_language = langCode;
    } else if (params.region === 'International') {
      discoverQuery.without_original_language = 'en';
    }

    if (params.minYear) {
      discoverQuery['primary_release_date.gte'] = `${params.minYear}-01-01`;
    }
    if (params.maxYear) {
      discoverQuery['primary_release_date.lte'] = `${params.maxYear}-12-31`;
    } else if (params.sortBy === 'primary_release_date.desc') {
      discoverQuery['primary_release_date.lte'] = today;
    }

    const resp = await fetchTmdbJson<any>('/discover/movie', discoverQuery);
    return {
      source: 'tmdb',
      page: resp.page || page,
      totalPages: Math.min(25, resp.total_pages || 1),
      totalResults: resp.total_results || 0,
      results: (resp.results || []).map((m: any) => mapTmdbSummaryToMovie(m))
    };
  } catch (err) {
    console.warn('TMDB discover/search fallback:', err);
    return discoverAndSearchMoviesFallback(params);
  }
}

function discoverAndSearchMoviesFallback(params: DiscoverParams) {
  let results = FALLBACK_MOVIES.map((m) => mapFallbackRecordToMovie(m));
  if (params.region && params.region !== 'All') {
    results = results.filter((m) => m.region === params.region);
  }
  if (params.genre && params.genre !== 'All') {
    results = results.filter((m) => m.genres.some((g) => g.toLowerCase() === params.genre!.toLowerCase()));
  }
  return {
    source: 'curated',
    page: 1,
    totalPages: 1,
    totalResults: results.length,
    results
  };
}

export async function getMovieFullDetails(idOrSlug: string) {
  const numericId = Number(String(idOrSlug).replace(/^tmdb-/, ''));
  const fallbackMatch = FALLBACK_MOVIES.find(
    (m) => m.id === idOrSlug || m.tmdbId === numericId
  );

  if (!hasTmdbCredentials() || !Number.isFinite(numericId) || numericId <= 0) {
    if (!fallbackMatch) return null;
    return mapFallbackRecordToMovie(fallbackMatch);
  }

  try {
    const raw = await fetchTmdbJson<any>(
      `/movie/${numericId}`,
      { append_to_response: 'credits,videos,recommendations,similar,release_dates,watch/providers' },
      60 * 60 * 1000
    );

    const credits = raw.credits || {};
    const castRaw: any[] = credits.cast || [];
    const crewRaw: any[] = credits.crew || [];

    const directorObj = crewRaw.find((c) => c.job === 'Director');
    const writers = crewRaw
      .filter((c) => ['Screenplay', 'Writer', 'Story'].includes(c.job))
      .map((w) => w.name)
      .filter((v, i, a) => a.indexOf(v) === i)
      .slice(0, 4);

    const videos: any[] = raw.videos?.results || [];
    const trailer =
      videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer' && v.official) ||
      videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
      videos.find((v) => v.site === 'YouTube');

    const usCert = raw.release_dates?.results?.find((r: any) => r.iso_3166_1 === 'US')?.release_dates?.[0]?.certification;
    const runtimeMins = raw.runtime || 120;
    const hours = Math.floor(runtimeMins / 60);
    const mins = runtimeMins % 60;
    const formattedRuntime = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

    const baseMovie = mapTmdbSummaryToMovie(raw);

    const similarRaw = (raw.recommendations?.results?.length ? raw.recommendations.results : raw.similar?.results) || [];

    return {
      ...baseMovie,
      runtime: formattedRuntime,
      tagline: raw.tagline || baseMovie.tagline,
      maturityRating: usCert || baseMovie.maturityRating,
      director: directorObj?.name || baseMovie.director,
      directorId: directorObj?.id || baseMovie.directorId,
      writers,
      productionCompanies: (raw.production_companies || []).map((pc: any) => pc.name).slice(0, 4),
      cast: castRaw.slice(0, 10).map((c) => c.name),
      castDetails: castRaw.slice(0, 16).map((c) => ({
        id: c.id,
        name: c.name,
        character: c.character || 'Featured Role',
        profileUrl: buildTmdbImageUrl(c.profile_path, 'w185'),
        knownForDepartment: c.known_for_department || 'Acting'
      })),
      crewDetails: crewRaw
        .filter((c) => ['Director', 'Screenplay', 'Writer', 'Original Music Composer', 'Director of Photography', 'Producer'].includes(c.job))
        .slice(0, 12)
        .map((c) => ({
          id: c.id,
          name: c.name,
          job: c.job,
          department: c.department,
          profileUrl: buildTmdbImageUrl(c.profile_path, 'w185')
        })),
      trailerYoutubeId: trailer?.key || fallbackMatch?.trailerYoutubeId || '',
      streamingOptions: buildStreamingOptionsForTitle(raw.title || '', raw['watch/providers']),
      similarMovies: similarRaw.slice(0, 8).map((s: any) => mapTmdbSummaryToMovie(s))
    };
  } catch (err) {
    console.warn(`TMDB movie detail fallback for ${idOrSlug}:`, err);
    return fallbackMatch ? mapFallbackRecordToMovie(fallbackMatch) : null;
  }
}

export async function getPersonFullProfile(idOrName: string) {
  const numericId = Number(idOrName);
  const byName = !Number.isFinite(numericId)
    ? Object.values(FALLBACK_PEOPLE).find((p) => p.name.toLowerCase() === idOrName.toLowerCase())
    : FALLBACK_PEOPLE[numericId];

  if (!hasTmdbCredentials()) {
    return buildFallbackPersonProfile(byName, Number.isFinite(numericId) ? numericId : undefined, String(idOrName));
  }

  try {
    let targetId = Number.isFinite(numericId) && numericId > 0 ? numericId : 0;
    if (!targetId) {
      const search = await fetchTmdbJson<any>('/search/person', { query: idOrName, page: 1 });
      targetId = search.results?.[0]?.id || 0;
    }
    if (!targetId) {
      return buildFallbackPersonProfile(byName, undefined, String(idOrName));
    }

    const raw = await fetchTmdbJson<any>(
      `/person/${targetId}`,
      { append_to_response: 'movie_credits' },
      60 * 60 * 1000
    );

    const castCredits = (raw.movie_credits?.cast || [])
      .filter((c: any) => c.title)
      .sort((a: any, b: any) => (b.popularity || 0) - (a.popularity || 0))
      .slice(0, 16)
      .map((c: any) => ({
        id: `tmdb-${c.id}`,
        tmdbId: c.id,
        title: c.title,
        year: c.release_date ? Number(c.release_date.slice(0, 4)) : 'TBA',
        role: c.character || 'Actor',
        poster: buildTmdbImageUrl(c.poster_path, 'w342'),
        rating: Number((c.vote_average || 0).toFixed(1))
      }));

    const crewCredits = (raw.movie_credits?.crew || [])
      .filter((c: any) => c.title && ['Director', 'Screenplay', 'Writer', 'Producer'].includes(c.job))
      .sort((a: any, b: any) => (b.popularity || 0) - (a.popularity || 0))
      .slice(0, 12)
      .map((c: any) => ({
        id: `tmdb-${c.id}`,
        tmdbId: c.id,
        title: c.title,
        year: c.release_date ? Number(c.release_date.slice(0, 4)) : 'TBA',
        role: c.job,
        department: c.department,
        poster: buildTmdbImageUrl(c.poster_path, 'w342'),
        rating: Number((c.vote_average || 0).toFixed(1))
      }));

    return {
      id: raw.id,
      name: raw.name,
      biography: raw.biography || 'Celebrated filmmaker and cinema artist.',
      birthday: raw.birthday || undefined,
      placeOfBirth: raw.place_of_birth || undefined,
      knownForDepartment: raw.known_for_department || 'Acting',
      profileUrl: buildTmdbImageUrl(raw.profile_path, 'w500'),
      popularity: raw.popularity,
      castCredits,
      crewCredits
    };
  } catch (err) {
    console.warn(`TMDB person profile fallback for ${idOrName}:`, err);
    return buildFallbackPersonProfile(byName, Number.isFinite(numericId) ? numericId : undefined, String(idOrName));
  }
}

function buildFallbackPersonProfile(personRecord: any, id?: number, nameQuery?: string) {
  const targetName = personRecord?.name || nameQuery || 'Cinema Artist';

  const castCredits = FALLBACK_MOVIES.filter((m) =>
    m.cast.some((c) => c.toLowerCase() === targetName.toLowerCase()) ||
    m.castDetails.some((cd) => cd.id === id)
  ).map((m) => {
    const detail = m.castDetails.find((cd) => cd.id === id || cd.name.toLowerCase() === targetName.toLowerCase());
    return {
      id: m.id,
      tmdbId: m.tmdbId,
      title: m.title,
      year: m.year,
      role: detail?.character || 'Featured Role',
      poster: m.poster,
      rating: m.imdbRating
    };
  });

  const crewCredits = FALLBACK_MOVIES.filter(
    (m) => m.directorId === id || m.director.toLowerCase() === targetName.toLowerCase() || m.writers.some((w) => w.toLowerCase() === targetName.toLowerCase())
  ).map((m) => ({
    id: m.id,
    tmdbId: m.tmdbId,
    title: m.title,
    year: m.year,
    role: m.director.toLowerCase() === targetName.toLowerCase() ? 'Director' : 'Writer',
    department: 'Directing / Writing',
    poster: m.poster,
    rating: m.imdbRating
  }));

  return {
    id: personRecord?.id || id || targetName,
    name: targetName,
    biography:
      personRecord?.biography ||
      `${targetName} is a distinguished cinema artist known for memorable performances and contributions across international feature films.`,
    birthday: personRecord?.birthday,
    placeOfBirth: personRecord?.placeOfBirth,
    knownForDepartment: personRecord?.knownForDepartment || (crewCredits.length > castCredits.length ? 'Directing' : 'Acting'),
    profileUrl: '',
    popularity: personRecord?.popularity || 45,
    castCredits,
    crewCredits
  };
}

export function getAllCatalogForSimilarity() {
  return FALLBACK_MOVIES.map((m) => mapFallbackRecordToMovie(m));
}
