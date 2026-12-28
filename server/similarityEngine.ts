export interface VectorizableMovie {
  id: string;
  title: string;
  year: number;
  genres: string[];
  director: string;
  writers?: string[];
  cast: string[];
  synopsis: string;
  region?: string;
  originalLanguage?: string;
  imdbRating?: number;
  popularity?: number;
}

const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'by', 'from', 'as', 'is', 'was', 'are', 'were', 'be', 'been', 'being', 'have', 'has',
  'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'his', 'her', 'their',
  'they', 'them', 'he', 'she', 'it', 'its', 'that', 'this', 'these', 'those', 'who',
  'whom', 'which', 'when', 'where', 'why', 'how', 'into', 'out', 'over', 'under', 'after',
  'before', 'between', 'through', 'during', 'while', 'about', 'against', 'film', 'movie',
  'story', 'young', 'man', 'woman', 'life', 'world', 'finds', 'must', 'becomes', 'only'
]);

function normalizeToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '_').replace(/^_+|_+$/g, '');
}

/**
 * CountVectorizer equivalent: builds a weighted term-frequency map (bag-of-words soup)
 * combining genres, director, writers, cast, language/region, and synopsis tokens.
 */
export function buildFeatureVector(movie: VectorizableMovie): Map<string, number> {
  const counts = new Map<string, number>();

  const addToken = (token: string, weight: number) => {
    if (!token) return;
    counts.set(token, (counts.get(token) || 0) + weight);
  };

  // Genres (weight 3)
  for (const genre of movie.genres || []) {
    addToken(`genre_${normalizeToken(genre)}`, 3);
  }

  // Director (weight 4)
  if (movie.director) {
    addToken(`dir_${normalizeToken(movie.director)}`, 4);
  }

  // Writers (weight 2)
  for (const writer of (movie.writers || []).slice(0, 3)) {
    addToken(`writer_${normalizeToken(writer)}`, 2);
  }

  // Top Cast (weight 2.5 for top 3, 1.5 for rest)
  (movie.cast || []).slice(0, 6).forEach((actor, index) => {
    addToken(`cast_${normalizeToken(actor)}`, index < 3 ? 2.5 : 1.5);
  });

  // Region & Language (weight 2)
  if (movie.region) {
    addToken(`region_${normalizeToken(movie.region)}`, 2);
  }
  if (movie.originalLanguage) {
    addToken(`lang_${normalizeToken(movie.originalLanguage)}`, 2);
  }

  // Synopsis keywords (weight 1)
  const words = (movie.synopsis || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !STOPWORDS.has(w));

  for (const word of words) {
    addToken(`kw_${word}`, 1);
  }

  return counts;
}

/**
 * Computes exact Cosine Similarity between two sparse CountVectorizer feature vectors:
 * cos(theta) = (A · B) / (||A|| * ||B||)
 */
export function cosineSimilarity(vecA: Map<string, number>, vecB: Map<string, number>): number {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (const [key, valA] of vecA.entries()) {
    normA += valA * valA;
    const valB = vecB.get(key);
    if (valB !== undefined) {
      dotProduct += valA * valB;
    }
  }

  for (const valB of vecB.values()) {
    normB += valB * valB;
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export interface RankedSimilarityResult<T extends VectorizableMovie> {
  movie: T;
  similarityScore: number;
  matchPercentage: number;
  sharedFactors: string[];
  reason: string;
}

function describeSharedFactors(seed: VectorizableMovie, candidate: VectorizableMovie): { factors: string[]; reason: string } {
  const factors: string[] = [];

  const sharedGenres = (candidate.genres || []).filter((g) =>
    (seed.genres || []).some((sg) => sg.toLowerCase() === g.toLowerCase())
  );
  if (sharedGenres.length > 0) {
    factors.push(`Shared Genres: ${sharedGenres.slice(0, 2).join(', ')}`);
  }

  if (seed.director && candidate.director && seed.director.toLowerCase() === candidate.director.toLowerCase()) {
    factors.push(`Same Director: ${candidate.director}`);
  }

  const sharedCast = (candidate.cast || []).filter((c) =>
    (seed.cast || []).some((sc) => sc.toLowerCase() === c.toLowerCase())
  );
  if (sharedCast.length > 0) {
    factors.push(`Shared Cast: ${sharedCast.slice(0, 2).join(', ')}`);
  }

  if (seed.region && candidate.region && seed.region === candidate.region) {
    factors.push(`${candidate.region} Cinema`);
  }

  let reason = '';
  if (factors.length > 0) {
    reason = `Matched via ${factors.slice(0, 2).join(' and ')} with ${seed.title}.`;
  } else {
    reason = `Thematic and narrative cosine similarity to ${seed.title}.`;
  }

  return { factors, reason };
}

/**
 * Ranks candidate movies against a seed movie using CountVectorizer + Cosine Similarity.
 */
export function rankByMovieSimilarity<T extends VectorizableMovie>(
  seedMovie: T,
  candidates: T[],
  limit = 12
): RankedSimilarityResult<T>[] {
  const seedVec = buildFeatureVector(seedMovie);

  const scored = candidates
    .filter((c) => c.id !== seedMovie.id && c.title.toLowerCase() !== seedMovie.title.toLowerCase())
    .map((candidate) => {
      const candVec = buildFeatureVector(candidate);
      const rawSim = cosineSimilarity(seedVec, candVec);
      const ratingBoost = ((candidate.imdbRating || 7.0) - 6.0) * 0.015;
      const combined = rawSim + Math.max(0, ratingBoost);
      const matchPercentage = Math.min(99, Math.max(72, Math.round(70 + rawSim * 42)));
      const { factors, reason } = describeSharedFactors(seedMovie, candidate);

      return {
        movie: candidate,
        similarityScore: combined,
        matchPercentage,
        sharedFactors: factors,
        reason
      };
    })
    .sort((a, b) => b.similarityScore - a.similarityScore);

  return scored.slice(0, limit);
}

/**
 * Ranks candidate movies against a user preference profile (e.g., watchlist + selected genre/actor/director/language).
 */
export function rankByPreferenceProfile<T extends VectorizableMovie>(
  profile: {
    genres?: string[];
    actor?: string;
    director?: string;
    language?: string;
    region?: string;
    keywords?: string;
    seedMovies?: T[];
  },
  candidates: T[],
  limit = 12
): RankedSimilarityResult<T>[] {
  const profileVec = new Map<string, number>();

  const add = (token: string, weight: number) => {
    if (!token) return;
    profileVec.set(token, (profileVec.get(token) || 0) + weight);
  };

  for (const g of profile.genres || []) {
    if (g && g !== 'All') add(`genre_${normalizeToken(g)}`, 3.5);
  }
  if (profile.actor) {
    add(`cast_${normalizeToken(profile.actor)}`, 5);
  }
  if (profile.director) {
    add(`dir_${normalizeToken(profile.director)}`, 5.5);
  }
  if (profile.region && profile.region !== 'All') {
    add(`region_${normalizeToken(profile.region)}`, 3);
  }
  if (profile.language && profile.language !== 'All') {
    add(`lang_${normalizeToken(profile.language)}`, 3);
  }
  if (profile.keywords) {
    const words = profile.keywords
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOPWORDS.has(w));
    for (const w of words) add(`kw_${w}`, 2);
  }

  for (const seed of profile.seedMovies || []) {
    const sv = buildFeatureVector(seed);
    for (const [k, v] of sv.entries()) {
      add(k, v * 0.6);
    }
  }

  const seedIds = new Set((profile.seedMovies || []).map((s) => s.id));

  return candidates
    .filter((c) => !seedIds.has(c.id))
    .map((candidate) => {
      const candVec = buildFeatureVector(candidate);
      const rawSim = profileVec.size > 0 ? cosineSimilarity(profileVec, candVec) : 0.4;
      const ratingWeight = ((candidate.imdbRating || 7.2) / 10) * 0.12;
      const matchPercentage = Math.min(99, Math.max(76, Math.round(72 + rawSim * 38)));

      const sharedFactors: string[] = [];
      if (profile.actor && candidate.cast.some((c) => c.toLowerCase().includes(profile.actor!.toLowerCase()))) {
        sharedFactors.push(`Features ${profile.actor}`);
      }
      if (profile.director && candidate.director.toLowerCase().includes(profile.director.toLowerCase())) {
        sharedFactors.push(`Directed by ${candidate.director}`);
      }
      if (profile.genres?.length) {
        const matched = candidate.genres.filter((g) => profile.genres!.includes(g));
        if (matched.length) sharedFactors.push(matched.join(' · '));
      }
      if (candidate.region) sharedFactors.push(`${candidate.region} Cinema`);

      return {
        movie: candidate,
        similarityScore: rawSim + ratingWeight,
        matchPercentage,
        sharedFactors,
        reason: sharedFactors.length
          ? `Recommended for ${sharedFactors.slice(0, 2).join(' · ')}.`
          : `High cosine alignment with your selected cinema taste.`
      };
    })
    .sort((a, b) => b.similarityScore - a.similarityScore)
    .slice(0, limit);
}
