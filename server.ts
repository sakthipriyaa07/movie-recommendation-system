import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import {
  hasTmdbCredentials,
  getHomeSections,
  discoverAndSearchMovies,
  getMovieFullDetails,
  getPersonFullProfile,
  getAllCatalogForSimilarity
} from './server/tmdbService.js';
import { rankByMovieSimilarity, rankByPreferenceProfile } from './server/similarityEngine.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// API health & integration status endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    hasTmdbKey: hasTmdbCredentials()
  });
});

app.get('/api/tmdb/status', (_req, res) => {
  res.json({
    tmdbActive: hasTmdbCredentials(),
    imageBaseUrl: 'https://image.tmdb.org/t/p'
  });
});

// Live TMDB API connection verification endpoint (never exposes secrets)
app.get('/api/tmdb/test', async (_req, res) => {
  if (!hasTmdbCredentials()) {
    return res.status(503).json({
      connected: false,
      reason: 'TMDB_ACCESS_TOKEN is not present in server process.env yet.'
    });
  }
  try {
    const sections = await getHomeSections();
    const sample = sections.popularMovies?.[0] || sections.trendingNow?.[0];
    if (!sample) {
      return res.status(502).json({ connected: false, reason: 'No movies returned from TMDB.' });
    }
    const details = await getMovieFullDetails(sample.id);
    return res.json({
      connected: sections.tmdbActive,
      source: sections.source,
      sampleMovie: details
        ? {
            id: details.id,
            title: details.title,
            releaseDate: details.releaseDate,
            poster: details.poster,
            backdrop: details.backdrop,
            director: details.director,
            castCount: details.cast?.length || 0,
            crewCount: (details as any).crewDetails?.length || 0
          }
        : null
    });
  } catch (err: any) {
    return res.status(502).json({
      connected: false,
      reason: err?.message || 'TMDB connection failed'
    });
  }
});

// Home sections (Trending, Popular, Top Rated, Recently Released, Hidden Gems, Regional, International)
app.get('/api/tmdb/sections', async (_req, res) => {
  try {
    const sections = await getHomeSections();
    res.json(sections);
  } catch (err: any) {
    console.error('Error loading sections:', err);
    res.status(500).json({ error: 'Failed to load discovery sections' });
  }
});

// Advanced search & discovery with pagination, filters, and sorting
app.get('/api/tmdb/discover', async (req, res) => {
  try {
    const {
      query,
      searchType,
      genre,
      region,
      language,
      minYear,
      maxYear,
      sortBy,
      page
    } = req.query;

    const data = await discoverAndSearchMovies({
      query: typeof query === 'string' ? query : undefined,
      searchType: typeof searchType === 'string' ? (searchType as any) : 'all',
      genre: typeof genre === 'string' ? genre : undefined,
      region: typeof region === 'string' ? region : undefined,
      language: typeof language === 'string' ? language : undefined,
      minYear: minYear ? Number(minYear) : undefined,
      maxYear: maxYear ? Number(maxYear) : undefined,
      sortBy: typeof sortBy === 'string' ? sortBy : undefined,
      page: page ? Number(page) : 1
    });

    res.json(data);
  } catch (err: any) {
    console.error('Discover error:', err);
    res.status(500).json({ error: 'Failed to search or discover movies' });
  }
});

// Full movie details (credits, videos, watch providers, similar)
app.get('/api/tmdb/movie/:id', async (req, res) => {
  try {
    const movie = await getMovieFullDetails(req.params.id);
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }

    // Augment with Cosine Similarity recommendations if TMDB similar list is empty or short
    const catalog = getAllCatalogForSimilarity();
    const simRanked = rankByMovieSimilarity(movie as any, catalog as any, 6);
    const mergedSimilar = movie.similarMovies && movie.similarMovies.length >= 4
      ? movie.similarMovies
      : [
          ...(movie.similarMovies || []),
          ...simRanked.map((r) => ({
            ...r.movie,
            matchScore: r.matchPercentage,
            whyRecommended: r.reason
          }))
        ].slice(0, 6);

    res.json({
      ...movie,
      similarMovies: mergedSimilar
    });
  } catch (err: any) {
    console.error('Movie detail error:', err);
    res.status(500).json({ error: 'Failed to load movie details' });
  }
});

// Person details (biography, photo, filmography)
app.get('/api/tmdb/person/:idOrName', async (req, res) => {
  try {
    const person = await getPersonFullProfile(decodeURIComponent(req.params.idOrName));
    res.json(person);
  } catch (err: any) {
    console.error('Person profile error:', err);
    res.status(500).json({ error: 'Failed to load person profile' });
  }
});

// Intelligent Similarity + TMDB + Gemini Recommendation Endpoint
app.post('/api/recommend', async (req, res) => {
  try {
    const {
      mode,
      selectedGenre,
      actorName,
      directorName,
      movieName,
      customPrompt,
      region,
      language,
      minYear,
      sortBy,
      watchlistTitles
    } = req.body;

    const tmdbActive = hasTmdbCredentials();
    const normalizedTitle = movieName
      ? movieName.trim().toLowerCase() === 'cindrella'
        ? 'Cinderella'
        : movieName.trim()
      : '';

    // 1. Live TMDB-backed recommendation & search path
    if (tmdbActive) {
      if (mode === 'movie' && normalizedTitle) {
        const searchResp = await discoverAndSearchMovies({
          query: normalizedTitle,
          searchType: 'movie',
          page: 1
        });
        const searchResults = searchResp.results || [];

        if (searchResults.length === 0) {
          return res.json({
            source: 'tmdb',
            seedMovie: normalizedTitle,
            recommendations: []
          });
        }

        const qLower = normalizedTitle.toLowerCase();
        const regionFilter = region && region !== 'All' ? region : undefined;
        const langFilter = language && language !== 'All' ? language : undefined;

        // Pick best matching TMDB seed movie (prioritizing exact title + optional region/language + popularity)
        const scoredSeeds = searchResults.map((m: any) => {
          let score = (m.popularity || 0) + (m.voteCount || 0) * 0.01;
          const tLower = (m.title || '').toLowerCase();
          const origLower = (m.originalTitle || '').toLowerCase();
          if (tLower === qLower || origLower === qLower) score += 50000;
          else if (tLower.startsWith(qLower)) score += 10000;
          if (regionFilter && m.region === regionFilter) score += 8000;
          if (langFilter && (m.originalLanguageCode === langFilter || m.originalLanguage?.toLowerCase() === langFilter.toLowerCase())) score += 8000;
          if (m.poster) score += 500;
          return { m, score };
        });
        scoredSeeds.sort((a: any, b: any) => b.score - a.score);
        const topSeed = scoredSeeds[0].m;

        // Hydrate full movie details + TMDB recommendations/similar movies
        const detailedSeed = (await getMovieFullDetails(topSeed.id)) || topSeed;
        const tmdbSimilar = Array.isArray((detailedSeed as any).similarMovies)
          ? (detailedSeed as any).similarMovies
          : [];

        // Build deduplicated candidate pool exclusively from TMDB results (never fake fallback posters)
        const poolMap = new Map<string, any>();
        for (const m of [...tmdbSimilar, ...searchResults]) {
          if (m?.id && m.id !== detailedSeed.id && !poolMap.has(m.id)) {
            poolMap.set(m.id, m);
          }
        }
        let candidates = Array.from(poolMap.values());

        if (regionFilter) {
          const rFiltered = candidates.filter((m) => m.region === regionFilter);
          if (rFiltered.length > 0) candidates = rFiltered;
        }
        if (langFilter) {
          const lFiltered = candidates.filter(
            (m) =>
              m.originalLanguageCode === langFilter ||
              (m.originalLanguage || '').toLowerCase().includes(langFilter.toLowerCase())
          );
          if (lFiltered.length > 0) candidates = lFiltered;
        }
        if (minYear) {
          const yFiltered = candidates.filter((m) => m.year >= Number(minYear));
          if (yFiltered.length > 0) candidates = yFiltered;
        }

        const ranked = rankByMovieSimilarity(detailedSeed as any, candidates as any, 12);
        let similarFormatted = ranked.map((r) => ({
          ...r.movie,
          matchScore: r.matchPercentage,
          similarityFactors: r.sharedFactors,
          whyRecommended: r.reason
        }));

        if (sortBy === 'vote_average.desc') {
          similarFormatted.sort((a, b) => (b.imdbRating || 0) - (a.imdbRating || 0));
        } else if (sortBy === 'primary_release_date.desc') {
          similarFormatted.sort((a, b) => (b.year || 0) - (a.year || 0));
        } else if (sortBy === 'title.asc') {
          similarFormatted.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
        }

        return res.json({
          source: 'tmdb+cosine',
          seedMovie: detailedSeed.title,
          recommendations: [
            {
              ...detailedSeed,
              matchScore: 100,
              whyRecommended: `Exact TMDB match for "${detailedSeed.title}" (${detailedSeed.year || 'Feature Film'}).`
            },
            ...similarFormatted
          ].slice(0, 8)
        });
      }

      // Prompt / Vibe / Preference curation backed by live TMDB pool
      if (mode !== 'prompt' || !process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
        const [sections, discovered] = await Promise.all([
          getHomeSections(),
          discoverAndSearchMovies({
            query: actorName || directorName || undefined,
            searchType: actorName ? 'actor' : directorName ? 'director' : 'all',
            genre: selectedGenre && selectedGenre !== 'All' ? selectedGenre : undefined,
            region: region && region !== 'All' ? region : undefined,
            language: language && language !== 'All' ? language : undefined,
            minYear: minYear ? Number(minYear) : undefined,
            sortBy: sortBy || 'popularity.desc',
            page: 1
          })
        ]);

        const poolMap = new Map<string, any>();
        const addToPool = (items: any[] | undefined) => {
          for (const m of items || []) {
            if (m?.id && !poolMap.has(m.id)) poolMap.set(m.id, m);
          }
        };

        addToPool(discovered?.results);
        addToPool(sections.trendingNow);
        addToPool(sections.popularMovies);
        addToPool(sections.topRatedMovies);
        addToPool(sections.regionalCinema);
        addToPool(sections.internationalCinema);
        addToPool(sections.hiddenGems);

        const candidatePool = Array.from(poolMap.values());
        const seedMovies = Array.isArray(watchlistTitles)
          ? candidatePool.filter((m) => watchlistTitles.includes(m.title))
          : [];

        const rankedProfile = rankByPreferenceProfile(
          {
            genres: selectedGenre && selectedGenre !== 'All' ? [selectedGenre] : [],
            actor: actorName,
            director: directorName,
            region: region && region !== 'All' ? region : undefined,
            language: language && language !== 'All' ? language : undefined,
            keywords: customPrompt || normalizedTitle,
            seedMovies
          },
          candidatePool,
          12
        );

        let filtered = rankedProfile.map((r) => ({
          ...r.movie,
          matchScore: r.matchPercentage,
          similarityFactors: r.sharedFactors,
          whyRecommended: r.reason
        }));

        if (minYear) {
          const yrFiltered = filtered.filter((m) => m.year >= Number(minYear));
          if (yrFiltered.length >= 2) filtered = yrFiltered;
        }

        return res.json({
          source: 'tmdb+cosine',
          recommendations: filtered.slice(0, 8)
        });
      }

      // Gemini AI natural language vibe curation enriched strictly from TMDB
      const ai = new GoogleGenAI();
      const regionContext =
        region && region !== 'All'
          ? ` strictly focusing on ${region} cinema`
          : ' across global cinema including Hollywood, Bollywood, Kollywood, Tollywood, Malayalam, Korean, Japanese, and International cinema';

      const prompt = `You are a film curator for CineVerse.
Recommend 6 exceptional real movies matching this cinephile query: "${customPrompt}"${regionContext}.
Provide accurate title, release year, region ("Hollywood" | "Bollywood" | "Kollywood" | "Tollywood" | "Malayalam" | "Korean" | "Japanese" | "International"), genres, director, cast, synopsis, runtime, IMDb rating, Rotten Tomatoes score, YouTube trailer ID, streaming platforms, and whyRecommended.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                year: { type: Type.INTEGER },
                region: { type: Type.STRING },
                genres: { type: Type.ARRAY, items: { type: Type.STRING } },
                director: { type: Type.STRING },
                cast: { type: Type.ARRAY, items: { type: Type.STRING } },
                synopsis: { type: Type.STRING },
                runtime: { type: Type.STRING },
                imdbRating: { type: Type.NUMBER },
                rottenTomatoes: { type: Type.INTEGER },
                maturityRating: { type: Type.STRING },
                trailerYoutubeId: { type: Type.STRING },
                whyRecommended: { type: Type.STRING },
                matchScore: { type: Type.INTEGER },
                streamingPlatforms: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ['title', 'year', 'genres', 'director', 'cast', 'synopsis', 'runtime', 'imdbRating', 'whyRecommended', 'streamingPlatforms']
            }
          }
        }
      });

      const parsed = JSON.parse(response.text || '[]');
      const recommendations = await Promise.all(
        parsed.map(async (item: any, idx: number) => {
          let tmdbEnriched: any = null;
          try {
            const searchRes = await discoverAndSearchMovies({ query: item.title, searchType: 'movie', page: 1 });
            const hits = searchRes.results || [];
            tmdbEnriched =
              hits.find(
                (h: any) =>
                  h.title.toLowerCase() === String(item.title).toLowerCase() &&
                  (!item.year || Math.abs((h.year || 0) - Number(item.year)) <= 1)
              ) ||
              hits.find((h: any) => !item.year || Math.abs((h.year || 0) - Number(item.year)) <= 1) ||
              hits[0] ||
              null;
          } catch {
            tmdbEnriched = null;
          }

          const platforms = Array.isArray(item.streamingPlatforms) ? item.streamingPlatforms : ['Apple TV+', 'Prime Video'];
          const streamingOptions = platforms.map((plat: string) => {
            const cleanPlat = plat.includes('Netflix') ? 'Netflix' :
                              plat.includes('Disney') ? 'Disney+' :
                              plat.includes('Max') || plat.includes('HBO') ? 'Max' :
                              plat.includes('Hulu') ? 'Hulu' :
                              plat.includes('Paramount') ? 'Paramount+' :
                              plat.includes('Criterion') ? 'Criterion' :
                              plat.includes('Prime') ? 'Prime Video' : 'Apple TV+';
            return {
              platform: cleanPlat,
              type: (cleanPlat === 'Apple TV+' || cleanPlat === 'Prime Video') ? 'Rent/Buy' : 'Subscription',
              quality: '4K HDR',
              url: `https://www.justwatch.com/us/search?q=${encodeURIComponent(tmdbEnriched?.title || item.title)}`
            };
          });

          return {
            id: tmdbEnriched?.id || `gemini-${Date.now()}-${idx}`,
            tmdbId: tmdbEnriched?.tmdbId,
            title: tmdbEnriched?.title || item.title,
            year: tmdbEnriched?.year || item.year || 2023,
            region: tmdbEnriched?.region || item.region || 'Hollywood',
            genres: tmdbEnriched?.genres?.length ? tmdbEnriched.genres : (item.genres || ['Drama']),
            director: item.director || tmdbEnriched?.director || 'Featured Filmmaker',
            cast: item.cast || [],
            synopsis: tmdbEnriched?.synopsis || item.synopsis || '',
            runtime: item.runtime || tmdbEnriched?.runtime || '2h 10m',
            imdbRating: tmdbEnriched?.imdbRating || item.imdbRating || 8.0,
            rottenTomatoes: item.rottenTomatoes || 88,
            maturityRating: item.maturityRating || 'PG-13',
            trailerYoutubeId: tmdbEnriched?.trailerYoutubeId || item.trailerYoutubeId || '',
            backdrop: tmdbEnriched?.backdrop || '',
            poster: tmdbEnriched?.poster || '',
            tagline: tmdbEnriched?.tagline || '',
            whyRecommended: item.whyRecommended || '',
            matchScore: item.matchScore || 94,
            streamingOptions
          };
        })
      );

      return res.json({
        source: 'tmdb+gemini',
        recommendations
      });
    }

    // 2. Offline Fallback Path (only when TMDB credentials are not configured)
    const candidatePool: any[] = [...getAllCatalogForSimilarity()];

    if (mode === 'movie' && normalizedTitle) {
      const seed =
        candidatePool.find((m) => m.title.toLowerCase() === normalizedTitle.toLowerCase()) ||
        candidatePool.find((m) => m.title.toLowerCase().includes(normalizedTitle.toLowerCase()));

      if (seed) {
        const ranked = rankByMovieSimilarity(seed, candidatePool, 8);
        return res.json({
          source: 'cosine-similarity',
          seedMovie: seed.title,
          recommendations: [
            { ...seed, matchScore: 100, whyRecommended: `Exact match for "${seed.title}" (${seed.year}).` },
            ...ranked.map((r) => ({
              ...r.movie,
              matchScore: r.matchPercentage,
              similarityFactors: r.sharedFactors,
              whyRecommended: r.reason
            }))
          ].slice(0, 8)
        });
      }
      return res.json({
        source: 'curated',
        recommendations: []
      });
    }

    const seedMovies = Array.isArray(watchlistTitles)
      ? candidatePool.filter((m) => watchlistTitles.includes(m.title))
      : [];

    const rankedProfile = rankByPreferenceProfile(
      {
        genres: selectedGenre && selectedGenre !== 'All' ? [selectedGenre] : [],
        actor: actorName,
        director: directorName,
        region: region && region !== 'All' ? region : undefined,
        language: language && language !== 'All' ? language : undefined,
        keywords: customPrompt || normalizedTitle,
        seedMovies
      },
      candidatePool,
      8
    );

    let filtered = rankedProfile.map((r) => ({
      ...r.movie,
      matchScore: r.matchPercentage,
      similarityFactors: r.sharedFactors,
      whyRecommended: r.reason
    }));

    if (minYear) {
      const yrFiltered = filtered.filter((m) => m.year >= Number(minYear));
      if (yrFiltered.length >= 2) filtered = yrFiltered;
    }

    return res.json({
      source: 'cosine-similarity',
      recommendations: filtered
    });
  } catch (error: any) {
    console.error('Recommendation error:', error);
    return res.status(200).json({
      source: 'tmdb',
      recommendations: []
    });
  }
});

// Mount Vite or static server
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`CineVerse server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
