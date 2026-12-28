import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Play,
  Bookmark,
  BookmarkCheck,
  Star,
  Film,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  User,
  Info,
  SlidersHorizontal,
  RotateCcw
} from 'lucide-react';
import { Movie } from '../types/movie';
import { MovieCard } from './MovieCard';
import { GENRES_LIST, LANGUAGES_LIST, REGIONS_LIST } from '../data/curatedMovies';

export interface TopSearchFilters {
  genre: string;
  region: string;
  language: string;
  minYear: number;
  sortBy: 'popularity.desc' | 'vote_average.desc' | 'primary_release_date.desc' | 'title.asc';
}

interface SearchResultsViewProps {
  query: string;
  results: Movie[];
  isLoading: boolean;
  page: number;
  totalPages: number;
  totalResults: number;
  source: string;
  filters: TopSearchFilters;
  matchedPerson?: {
    id: number;
    name: string;
    profileUrl?: string;
    knownForDepartment?: string;
  } | null;
  watchlistMovieIds: Set<string>;
  onBackToHome: () => void;
  onSelectMovie: (movie: Movie) => void;
  onPlayTrailer: (movie: Movie) => void;
  onToggleWatchlist: (movie: Movie) => void;
  onPageChange: (nextPage: number) => void;
  onSelectPerson: (idOrName: string | number) => void;
  onFilterChange: (nextFilters: TopSearchFilters) => void;
}

export const SearchResultsView: React.FC<SearchResultsViewProps> = ({
  query,
  results,
  isLoading,
  page,
  totalPages,
  totalResults,
  source,
  filters,
  matchedPerson,
  watchlistMovieIds,
  onBackToHome,
  onSelectMovie,
  onPlayTrailer,
  onToggleWatchlist,
  onPageChange,
  onSelectPerson,
  onFilterChange
}) => {
  const [exactPosterError, setExactPosterError] = useState(false);
  const [exactBackdropError, setExactBackdropError] = useState(false);

  // Determine prominent exact match when on page 1
  const normalizedQuery = query.trim().toLowerCase();
  const exactMatch =
    page === 1 && results.length > 0 && normalizedQuery
      ? results.find(
          (m) =>
            m.title.toLowerCase() === normalizedQuery ||
            (m.originalTitle && m.originalTitle.toLowerCase() === normalizedQuery)
        ) ||
        (normalizedQuery === 'cindrella'
          ? results.find((m) => m.title.toLowerCase() === 'cinderella')
          : undefined) ||
        null
      : null;

  useEffect(() => {
    setExactPosterError(false);
    setExactBackdropError(false);
  }, [exactMatch?.id, exactMatch?.poster, exactMatch?.backdrop]);

  const gridMovies = exactMatch ? results.filter((m) => m.id !== exactMatch.id) : results;

  const headingLabel = query.trim()
    ? `Results for ${query}`
    : filters.genre !== 'All'
    ? `${filters.genre} Movies`
    : filters.region !== 'All'
    ? `${filters.region} Cinema`
    : 'Filtered Movie Discovery';

  const hasActiveFilters =
    filters.genre !== 'All' ||
    filters.region !== 'All' ||
    filters.language !== 'All' ||
    filters.minYear > 0 ||
    filters.sortBy !== 'popularity.desc';

  return (
    <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-[75vh] text-left">
      {/* Top Action & Heading Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-white/10">
        <div className="space-y-2">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-purple-100 hover:text-white bg-white/5 hover:bg-[#881337]/70 border border-white/10 hover:border-rose-400/40 rounded-xl transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>

          <h1 className="text-2xl sm:text-4xl font-black font-cinematic text-white tracking-tight">
            {headingLabel}
          </h1>

          <div className="flex flex-wrap items-center gap-2.5 text-xs text-purple-200/70">
            {!isLoading && (
              <span>
                {totalResults} {totalResults === 1 ? 'movie' : 'movies'} found
              </span>
            )}
            <span className="text-white/25">·</span>
            <span className="font-mono uppercase text-[11px] text-rose-300">
              {source === 'tmdb' ? 'TMDB Live Search' : 'CineVerse Catalog'}
            </span>
          </div>
        </div>

        {matchedPerson && (
          <button
            type="button"
            onClick={() => onSelectPerson(matchedPerson.id || matchedPerson.name)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#881337]/30 hover:bg-[#881337]/60 border border-rose-400/40 rounded-xl text-xs font-semibold text-white transition-colors self-start sm:self-auto cursor-pointer"
          >
            <User className="w-4 h-4 text-rose-300" />
            <span>Artist Profile: {matchedPerson.name}</span>
          </button>
        )}
      </div>

      {/* Top Page Filters Bar (Genre, Region, Language, Release Year, Sort By) */}
      <div className="mb-8 p-4 bg-[#10081e]/80 backdrop-blur-md border border-purple-400/20 rounded-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
        <div className="space-y-1">
          <label htmlFor="top-res-genre" className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-purple-200/65 font-semibold">
            <SlidersHorizontal className="w-3 h-3 text-rose-400" />
            Genre
          </label>
          <select
            id="top-res-genre"
            value={filters.genre}
            onChange={(e) => onFilterChange({ ...filters, genre: e.target.value })}
            className="w-full bg-[#080410] border border-purple-400/20 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-400 cursor-pointer"
          >
            {GENRES_LIST.map((g) => (
              <option key={g} value={g}>
                {g === 'All' ? 'All Genres' : g}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="top-res-region" className="text-[11px] uppercase tracking-wider text-purple-200/65 font-semibold block">
            Region
          </label>
          <select
            id="top-res-region"
            value={filters.region}
            onChange={(e) => onFilterChange({ ...filters, region: e.target.value })}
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
          <label htmlFor="top-res-language" className="text-[11px] uppercase tracking-wider text-purple-200/65 font-semibold block">
            Language
          </label>
          <select
            id="top-res-language"
            value={filters.language}
            onChange={(e) => onFilterChange({ ...filters, language: e.target.value })}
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
          <label htmlFor="top-res-year" className="text-[11px] uppercase tracking-wider text-purple-200/65 font-semibold block">
            Release Year
          </label>
          <select
            id="top-res-year"
            value={filters.minYear}
            onChange={(e) => onFilterChange({ ...filters, minYear: Number(e.target.value) })}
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
          <label htmlFor="top-res-sort" className="text-[11px] uppercase tracking-wider text-purple-200/65 font-semibold block">
            Sort By
          </label>
          <select
            id="top-res-sort"
            value={filters.sortBy}
            onChange={(e) => onFilterChange({ ...filters, sortBy: e.target.value as any })}
            className="w-full bg-[#080410] border border-purple-400/20 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-400 cursor-pointer"
          >
            <option value="popularity.desc">Most Popular</option>
            <option value="vote_average.desc">Highest Rated</option>
            <option value="primary_release_date.desc">Newest Release</option>
            <option value="title.asc">Title (A – Z)</option>
          </select>
        </div>

        <div>
          <button
            type="button"
            disabled={!hasActiveFilters}
            onClick={() =>
              onFilterChange({
                genre: 'All',
                region: 'All',
                language: 'All',
                minYear: 0,
                sortBy: 'popularity.desc'
              })
            }
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white/5 hover:bg-[#881337]/60 disabled:opacity-40 border border-white/10 rounded-xl text-purple-100 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear Filters</span>
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="py-24 flex flex-col items-center justify-center space-y-4">
          <div className="w-10 h-10 border-2 border-[#e11d48] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs sm:text-sm font-mono text-purple-200/75">
            Searching TMDB{query ? ` for "${query}"` : ''}...
          </p>
        </div>
      ) : results.length === 0 ? (
        /* Empty State */
        <div className="py-24 px-6 bg-[#10081e]/70 border border-purple-400/20 rounded-3xl flex flex-col items-center justify-center text-center space-y-4">
          <div className="p-4 rounded-full bg-[#881337]/25 border border-rose-400/30">
            <Film className="w-8 h-8 text-rose-300" />
          </div>
          <h2 className="text-xl sm:text-2xl font-cinematic font-bold text-white">
            No movies found. Try another title!
          </h2>
          <p className="text-xs sm:text-sm text-purple-200/70 max-w-md">
            We couldn't find a match{query ? ` for "${query}"` : ''} with the active filters. Check your spelling, clear filters, or return home to explore more releases.
          </p>
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#881337] to-[#e11d48] hover:brightness-110 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Exact Match Prominent Spotlight */}
          {exactMatch && (
            <section className="relative overflow-hidden rounded-3xl border border-rose-400/35 bg-[#110822] shadow-[0_20px_70px_rgba(136,19,55,0.28)]">
              <div className="absolute inset-0">
                {!exactBackdropError && (exactMatch.backdrop || exactMatch.poster) && (
                  <img
                    key={exactMatch.backdrop || exactMatch.poster}
                    src={exactMatch.backdrop || exactMatch.poster}
                    alt={exactMatch.title}
                    referrerPolicy="no-referrer"
                    onError={() => setExactBackdropError(true)}
                    className="w-full h-full object-cover opacity-30"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-[#090412] via-[#0c0618]/90 to-[#140826]/70" />
              </div>

              <div className="relative z-10 p-6 sm:p-8 flex flex-col md:flex-row gap-6 sm:gap-8 items-start md:items-center">
                <button
                  type="button"
                  onClick={() => onSelectMovie(exactMatch)}
                  className="group w-36 sm:w-44 aspect-[2/3] rounded-2xl overflow-hidden shrink-0 border border-rose-300/35 shadow-2xl bg-[#0a0514] cursor-pointer"
                >
                  {!exactPosterError && exactMatch.poster ? (
                    <img
                      key={exactMatch.poster}
                      src={exactMatch.poster}
                      alt={exactMatch.title}
                      referrerPolicy="no-referrer"
                      onError={() => setExactPosterError(true)}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-b from-[#1b0d33] via-[#100720] to-[#06040b] p-4 flex flex-col items-center justify-center text-center space-y-2">
                      <Film className="w-7 h-7 text-rose-300/75" />
                      <span className="text-sm font-cinematic font-bold text-white line-clamp-2">
                        {exactMatch.title}
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-purple-200/50">
                        Poster Unavailable
                      </span>
                    </div>
                  )}
                </button>

                <div className="flex-1 space-y-3 min-w-0">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-rose-300 font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-[#e11d48]" />
                    <span>Exact Match</span>
                  </div>

                  <h2
                    onClick={() => onSelectMovie(exactMatch)}
                    className="text-2xl sm:text-4xl font-black font-cinematic text-white hover:text-rose-300 transition-colors cursor-pointer"
                  >
                    {exactMatch.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-purple-100/80">
                    {exactMatch.year > 0 && <span className="font-semibold text-white">{exactMatch.year}</span>}
                    {exactMatch.year > 0 && <span className="text-white/25">·</span>}
                    <span>{exactMatch.genres.join(' / ')}</span>
                    {exactMatch.region && (
                      <>
                        <span className="text-white/25">·</span>
                        <span className="text-rose-300">{exactMatch.region}</span>
                      </>
                    )}
                    <span className="text-white/25">·</span>
                    <span className="flex items-center gap-1 text-amber-300 font-semibold tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {exactMatch.imdbRating > 0 ? exactMatch.imdbRating : 'NR'}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed line-clamp-3 max-w-2xl">
                    {exactMatch.synopsis}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => onSelectMovie(exactMatch)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#0c0618] hover:bg-rose-50 font-bold text-xs sm:text-sm rounded-xl transition-all cursor-pointer"
                    >
                      <Info className="w-4 h-4 text-[#881337]" />
                      <span>Open Movie Details</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onPlayTrailer(exactMatch)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#881337] to-[#e11d48] hover:brightness-110 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>Watch Trailer</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleWatchlist(exactMatch)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border transition-all cursor-pointer ${
                        watchlistMovieIds.has(exactMatch.id)
                          ? 'bg-purple-500/25 border-purple-400/50 text-purple-100'
                          : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
                      }`}
                    >
                      {watchlistMovieIds.has(exactMatch.id) ? (
                        <>
                          <BookmarkCheck className="w-4 h-4 text-rose-400" />
                          <span>In Watchlist</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-4 h-4" />
                          <span>Add to Watchlist</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Other Matching Movies Grid */}
          {gridMovies.length > 0 && (
            <section className="space-y-5">
              {exactMatch && (
                <h3 className="text-lg font-cinematic font-bold text-white tracking-wide">
                  More Matching Movies
                </h3>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {gridMovies.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    aspectRatio="2:3"
                    onPlayTrailer={onPlayTrailer}
                    onOpenDetails={onSelectMovie}
                    isInWatchlist={watchlistMovieIds.has(movie.id)}
                    onToggleWatchlist={onToggleWatchlist}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold bg-white/5 hover:bg-white/10 disabled:opacity-40 border border-white/10 rounded-xl text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <span className="text-xs font-mono text-purple-200/75 tabular-nums">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold bg-white/5 hover:bg-white/10 disabled:opacity-40 border border-white/10 rounded-xl text-white transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </main>
  );
};
