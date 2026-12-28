import React, { useState, useEffect } from 'react';
import {
  Search,
  Sparkles,
  User,
  Clapperboard,
  Film,
  Loader2,
  SlidersHorizontal,
  Info
} from 'lucide-react';
import { RecommendationQuery } from '../types/movie';
import {
  GENRES_LIST,
  LANGUAGES_LIST,
  POPULAR_ACTORS,
  POPULAR_DIRECTORS,
  POPULAR_SEED_MOVIES,
  REGIONS_LIST
} from '../data/curatedMovies';

interface RecommendationEngineProps {
  onSearch: (query: RecommendationQuery) => void;
  isLoading: boolean;
  activeQuery: RecommendationQuery;
}

export const RecommendationEngine: React.FC<RecommendationEngineProps> = ({
  onSearch,
  isLoading,
  activeQuery
}) => {
  const [mode, setMode] = useState<'genre' | 'actor' | 'director' | 'movie' | 'prompt'>(
    activeQuery.mode || 'genre'
  );
  const [selectedGenre, setSelectedGenre] = useState<string>(activeQuery.selectedGenre || 'All');
  const [selectedRegion, setSelectedRegion] = useState<string>(activeQuery.region || 'All');
  const [selectedLanguage, setSelectedLanguage] = useState<string>(activeQuery.language || 'All');
  const [actorName, setActorName] = useState<string>(activeQuery.actorName || '');
  const [directorName, setDirectorName] = useState<string>(activeQuery.directorName || '');
  const [movieName, setMovieName] = useState<string>(activeQuery.movieName || '');
  const [customPrompt, setCustomPrompt] = useState<string>(activeQuery.customPrompt || '');
  const [minYear, setMinYear] = useState<number>(activeQuery.minYear || 0);
  const [sortBy, setSortBy] = useState<
    'popularity.desc' | 'vote_average.desc' | 'primary_release_date.desc' | 'title.asc'
  >(activeQuery.sortBy || 'popularity.desc');

  // Keep local state synchronized if parent changes activeQuery (e.g., Navbar "Genres" click or Hero search)
  useEffect(() => {
    setMode(activeQuery.mode);
    if (activeQuery.selectedGenre !== undefined) setSelectedGenre(activeQuery.selectedGenre);
    if (activeQuery.region !== undefined) setSelectedRegion(activeQuery.region);
    if (activeQuery.language !== undefined) setSelectedLanguage(activeQuery.language);
    if (activeQuery.actorName !== undefined) setActorName(activeQuery.actorName);
    if (activeQuery.directorName !== undefined) setDirectorName(activeQuery.directorName);
    if (activeQuery.movieName !== undefined) setMovieName(activeQuery.movieName);
    if (activeQuery.customPrompt !== undefined) setCustomPrompt(activeQuery.customPrompt);
    if (activeQuery.sortBy !== undefined) setSortBy(activeQuery.sortBy);
  }, [activeQuery]);

  const cleanMovieName = (name: string) => {
    const trimmed = name.trim();
    if (trimmed.toLowerCase() === 'cindrella') return 'Cinderella';
    return trimmed;
  };

  const triggerQuery = (overrides: Partial<RecommendationQuery> = {}) => {
    onSearch({
      mode,
      selectedGenre: mode === 'genre' ? selectedGenre : undefined,
      actorName: mode === 'actor' ? actorName.trim() : undefined,
      directorName: mode === 'director' ? directorName.trim() : undefined,
      movieName: mode === 'movie' ? cleanMovieName(movieName) : undefined,
      customPrompt: mode === 'prompt' ? customPrompt.trim() : undefined,
      region: selectedRegion as any,
      language: selectedLanguage,
      minYear: minYear > 0 ? minYear : undefined,
      sortBy,
      page: 1,
      ...overrides
    });
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    triggerQuery();
  };

  const isCinderellaQuery =
    movieName.toLowerCase().includes('cindr') ||
    movieName.toLowerCase().includes('cinderella') ||
    customPrompt.toLowerCase().includes('cindr') ||
    customPrompt.toLowerCase().includes('cinderella');

  return (
    <div id="explore-section" className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 text-left">
      <div className="max-w-3xl mb-7">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-300 mb-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#e11d48]" />
          <span>Explore · Filter · Similarity Recommendations</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-bold font-cinematic text-white tracking-tight">
          Advanced Movie Discovery Engine
        </h2>
        <p className="text-sm text-purple-100/70 mt-1">
          Search by movie title, actor, director, genre, language, region, or release year with intelligent Cosine Similarity matching.
        </p>
      </div>

      {/* Mode Selector Tabs */}
      <div className="flex items-center gap-1.5 p-1.5 bg-[#10081e]/90 border border-purple-400/20 rounded-2xl max-w-3xl mb-6 overflow-x-auto">
        {[
          { id: 'genre', label: 'By Genre', icon: Clapperboard },
          { id: 'movie', label: 'By Movie Title', icon: Film },
          { id: 'actor', label: 'By Actor', icon: User },
          { id: 'director', label: 'By Director', icon: Search },
          { id: 'prompt', label: 'Custom Vibe', icon: Sparkles }
        ].map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id as any)}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-[#881337] to-[#be123c] text-white shadow-md'
                  : 'text-purple-200/70 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Controls Container */}
      <div className="bg-[#10081e]/75 backdrop-blur-md border border-purple-400/20 rounded-3xl p-5 sm:p-6 space-y-5 shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
        {/* MODE: GENRE */}
        {mode === 'genre' && (
          <div className="space-y-3">
            <div className="text-xs uppercase tracking-wider text-purple-200/65 font-semibold">
              Select Genre
            </div>
            <div className="flex flex-wrap gap-2">
              {GENRES_LIST.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => {
                    setSelectedGenre(genre);
                    triggerQuery({ mode: 'genre', selectedGenre: genre });
                  }}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-xl border transition-all cursor-pointer ${
                    selectedGenre === genre
                      ? 'bg-[#881337] border-rose-400/50 text-white font-semibold'
                      : 'bg-white/[0.03] border-white/10 text-purple-100/75 hover:text-white hover:border-purple-400/40'
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* MODE: MOVIE */}
        {mode === 'movie' && (
          <div className="space-y-4">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400" />
                <input
                  type="text"
                  value={movieName}
                  onChange={(e) => setMovieName(e.target.value)}
                  placeholder="Enter a movie title (e.g. Cinderella, Dune: Part Two, Vikram, RRR, Parasite)..."
                  className="w-full bg-[#080410] border border-purple-400/20 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-purple-200/40 focus:outline-none focus:border-rose-400"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading || !movieName.trim()}
                className="px-5 py-2.5 bg-gradient-to-r from-[#881337] to-[#e11d48] hover:brightness-110 disabled:opacity-50 text-white font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Find Similar Movies</span>}
              </button>
            </form>

            {isCinderellaQuery && (
              <div className="p-3 bg-[#881337]/20 border border-rose-400/35 rounded-xl flex items-start gap-2.5">
                <Info className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                <div className="text-xs text-purple-100">
                  <span className="font-semibold text-white">Cinderella Matched:</span> Displaying Kenneth Branagh's live-action Cinderella (2015) alongside fantasy/romance matches ranked by Cosine Similarity.
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {POPULAR_SEED_MOVIES.map((seed) => (
                <button
                  key={seed}
                  type="button"
                  onClick={() => {
                    setMovieName(seed);
                    triggerQuery({ mode: 'movie', movieName: seed });
                  }}
                  className={`px-2.5 py-1 text-xs rounded-lg border transition-colors cursor-pointer ${
                    movieName.toLowerCase() === seed.toLowerCase()
                      ? 'bg-[#881337] border-rose-400/50 text-white font-semibold'
                      : 'bg-white/[0.03] border-white/10 text-purple-100/75 hover:text-white'
                  }`}
                >
                  {seed}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* MODE: ACTOR */}
        {mode === 'actor' && (
          <div className="space-y-4">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400" />
                <input
                  type="text"
                  value={actorName}
                  onChange={(e) => setActorName(e.target.value)}
                  placeholder="Enter actor or actress name (e.g. Kamal Haasan, Zendaya, Lily James, Song Kang-ho)..."
                  className="w-full bg-[#080410] border border-purple-400/20 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-purple-200/40 focus:outline-none focus:border-rose-400"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading || !actorName.trim()}
                className="px-5 py-2.5 bg-gradient-to-r from-[#881337] to-[#e11d48] hover:brightness-110 disabled:opacity-50 text-white font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Search Filmography</span>}
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {POPULAR_ACTORS.map((actor) => (
                <button
                  key={actor}
                  type="button"
                  onClick={() => {
                    setActorName(actor);
                    triggerQuery({ mode: 'actor', actorName: actor });
                  }}
                  className={`px-2.5 py-1 text-xs rounded-lg border transition-colors cursor-pointer ${
                    actorName.toLowerCase() === actor.toLowerCase()
                      ? 'bg-[#881337] border-rose-400/50 text-white font-semibold'
                      : 'bg-white/[0.03] border-white/10 text-purple-100/75 hover:text-white'
                  }`}
                >
                  {actor}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* MODE: DIRECTOR */}
        {mode === 'director' && (
          <div className="space-y-4">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Clapperboard className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400" />
                <input
                  type="text"
                  value={directorName}
                  onChange={(e) => setDirectorName(e.target.value)}
                  placeholder="Enter director name (e.g. Christopher Nolan, Denis Villeneuve, Lokesh Kanagaraj)..."
                  className="w-full bg-[#080410] border border-purple-400/20 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-purple-200/40 focus:outline-none focus:border-rose-400"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading || !directorName.trim()}
                className="px-5 py-2.5 bg-gradient-to-r from-[#881337] to-[#e11d48] hover:brightness-110 disabled:opacity-50 text-white font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Explore Director</span>}
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {POPULAR_DIRECTORS.map((director) => (
                <button
                  key={director}
                  type="button"
                  onClick={() => {
                    setDirectorName(director);
                    triggerQuery({ mode: 'director', directorName: director });
                  }}
                  className={`px-2.5 py-1 text-xs rounded-lg border transition-colors cursor-pointer ${
                    directorName.toLowerCase() === director.toLowerCase()
                      ? 'bg-[#881337] border-rose-400/50 text-white font-semibold'
                      : 'bg-white/[0.03] border-white/10 text-purple-100/75 hover:text-white'
                  }`}
                >
                  {director}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* MODE: CUSTOM PROMPT */}
        {mode === 'prompt' && (
          <div className="space-y-4">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Sparkles className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400" />
                <input
                  type="text"
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="Describe mood, theme, or style (e.g. Kollywood action thriller, atmospheric Korean mystery)..."
                  className="w-full bg-[#080410] border border-purple-400/20 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-purple-200/40 focus:outline-none focus:border-rose-400"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading || !customPrompt.trim()}
                className="px-5 py-2.5 bg-gradient-to-r from-[#881337] to-[#e11d48] hover:brightness-110 disabled:opacity-50 text-white font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Curate Matches</span>}
              </button>
            </form>

            <div className="flex flex-wrap gap-2 text-xs text-purple-200/70">
              <span>Try:</span>
              {[
                'Fairy tale live action fantasy romance like Cinderella',
                'High-octane Kollywood action thrillers like Vikram and Leo',
                'Mind-bending sci-fi noir mysteries like Blade Runner and Inception'
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setCustomPrompt(sample);
                    triggerQuery({ mode: 'prompt', customPrompt: sample });
                  }}
                  className="hover:text-rose-300 underline decoration-white/20 cursor-pointer"
                >
                  "{sample}"
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Persistent Multi-Criteria Filters & Sort Bar */}
        <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="space-y-1">
            <label htmlFor="filter-region" className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-purple-200/60 font-semibold">
              <SlidersHorizontal className="w-3 h-3 text-rose-400" />
              Region
            </label>
            <select
              id="filter-region"
              value={selectedRegion}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedRegion(val);
                triggerQuery({ region: val as any });
              }}
              className="w-full bg-[#080410] border border-purple-400/20 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-400 cursor-pointer"
            >
              {REGIONS_LIST.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="filter-language" className="text-[11px] uppercase tracking-wider text-purple-200/60 font-semibold block">
              Language
            </label>
            <select
              id="filter-language"
              value={selectedLanguage}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedLanguage(val);
                triggerQuery({ language: val });
              }}
              className="w-full bg-[#080410] border border-purple-400/20 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-400 cursor-pointer"
            >
              {LANGUAGES_LIST.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="filter-year" className="text-[11px] uppercase tracking-wider text-purple-200/60 font-semibold block">
              Release Year
            </label>
            <select
              id="filter-year"
              value={minYear}
              onChange={(e) => {
                const val = Number(e.target.value);
                setMinYear(val);
                triggerQuery({ minYear: val > 0 ? val : undefined });
              }}
              className="w-full bg-[#080410] border border-purple-400/20 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-400 cursor-pointer"
            >
              <option value={0}>All Release Years</option>
              <option value={2020}>2020 – Present</option>
              <option value={2010}>2010 – Present</option>
              <option value={2000}>2000 – Present</option>
              <option value={1990}>1990 – Present</option>
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="filter-sort" className="text-[11px] uppercase tracking-wider text-purple-200/60 font-semibold block">
              Sort By
            </label>
            <select
              id="filter-sort"
              value={sortBy}
              onChange={(e) => {
                const val = e.target.value as any;
                setSortBy(val);
                triggerQuery({ sortBy: val });
              }}
              className="w-full bg-[#080410] border border-purple-400/20 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-400 cursor-pointer"
            >
              <option value="popularity.desc">Most Popular</option>
              <option value="vote_average.desc">Highest Rated</option>
              <option value="primary_release_date.desc">Newest Release</option>
              <option value="title.asc">Title (A – Z)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
