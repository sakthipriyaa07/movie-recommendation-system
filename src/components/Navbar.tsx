import React, { useState } from 'react';
import { Bookmark, Search, SlidersHorizontal, X } from 'lucide-react';
import { TopSearchBar } from './TopSearchBar';
import { Movie } from '../types/movie';
import { GENRES_LIST, LANGUAGES_LIST, REGIONS_LIST } from '../data/curatedMovies';
import { TopSearchFilters } from './SearchResultsView';

interface NavbarProps {
  watchlistCount: number;
  onOpenWatchlist: () => void;
  onNavigateSection: (section: 'home' | 'explore' | 'trending' | 'top-rated' | 'genres') => void;
  onGlobalSearch: (term: string, filters?: TopSearchFilters) => void;
  onPlayTrailer: (movie: Movie) => void;
  onOpenDetails: (movie: Movie) => void;
  watchlistMovieIds: Set<string>;
  onToggleWatchlist: (movie: Movie) => void;
  topFilters: TopSearchFilters;
  onApplyTopFilters: (filters: TopSearchFilters) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  watchlistCount,
  onOpenWatchlist,
  onNavigateSection,
  onGlobalSearch,
  onPlayTrailer,
  onOpenDetails,
  watchlistMovieIds,
  onToggleWatchlist,
  topFilters,
  onApplyTopFilters
}) => {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [topFiltersOpen, setTopFiltersOpen] = useState(false);
  const [searchFocusSignal, setSearchFocusSignal] = useState(0);

  const handleNavSearchClick = () => {
    if (window.innerWidth < 768) {
      setMobileSearchOpen((prev) => !prev);
    }
    setSearchFocusSignal((s) => s + 1);
  };

  const handleGenresToggle = () => {
    setTopFiltersOpen((prev) => !prev);
  };

  const updateFilter = (patch: Partial<TopSearchFilters>) => {
    const next = { ...topFilters, ...patch };
    onApplyTopFilters(next);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#07040e]/85 backdrop-blur-xl border-b border-purple-500/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 lg:gap-5">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            setTopFiltersOpen(false);
            onNavigateSection('home');
          }}
          className="text-lg sm:text-2xl font-black font-cinematic tracking-widest text-white hover:text-rose-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          CINEVERSE
        </button>

        {/* Primary Navigation Links */}
        <nav className="hidden lg:flex items-center gap-5 text-xs font-semibold text-purple-100/80 shrink-0">
          <button
            type="button"
            onClick={() => {
              setTopFiltersOpen(false);
              onNavigateSection('home');
            }}
            className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => {
              setTopFiltersOpen(false);
              onNavigateSection('explore');
            }}
            className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Explore
          </button>
          <button
            type="button"
            onClick={() => {
              setTopFiltersOpen(false);
              onNavigateSection('trending');
            }}
            className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Trending
          </button>
          <button
            type="button"
            onClick={() => {
              setTopFiltersOpen(false);
              onNavigateSection('top-rated');
            }}
            className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Top Rated
          </button>
          <button
            type="button"
            onClick={handleGenresToggle}
            className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              topFiltersOpen ? 'text-rose-300' : 'hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-rose-400" />
            <span>Genres</span>
          </button>
        </nav>

        {/* Integrated Search Tab */}
        <div className="flex-1 max-w-md hidden md:flex items-center">
          <TopSearchBar
            onSearch={(term) => onGlobalSearch(term, topFilters)}
            onPlayTrailer={onPlayTrailer}
            onOpenDetails={onOpenDetails}
            watchlistMovieIds={watchlistMovieIds}
            onToggleWatchlist={onToggleWatchlist}
            externalFocusSignal={searchFocusSignal}
          />
        </div>

        {/* Right Actions: Search focus trigger + My Watchlist */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleNavSearchClick}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-purple-100 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            aria-label="Search movies"
          >
            <Search className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden sm:inline md:hidden lg:inline">Search</span>
          </button>

          <button
            type="button"
            onClick={onOpenWatchlist}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-gradient-to-r from-[#881337] to-[#be123c] hover:brightness-110 text-white rounded-xl transition-all shadow-lg shadow-rose-950/50 active:scale-95 whitespace-nowrap cursor-pointer"
            aria-label="Open My Watchlist"
          >
            <Bookmark className="w-4 h-4 fill-white" />
            <span className="hidden sm:inline">My Watchlist</span>
            {watchlistCount > 0 && (
              <span className="px-1.5 py-0.5 bg-black/50 text-rose-200 rounded-full text-[11px] font-mono font-bold tabular-nums">
                {watchlistCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Tablet/Mobile Compact Nav Links Strip */}
      <div className="lg:hidden px-4 py-2 border-t border-white/5 flex items-center gap-4 overflow-x-auto text-xs font-medium text-purple-100/75">
        <button onClick={() => onNavigateSection('home')} className="hover:text-white whitespace-nowrap shrink-0 cursor-pointer">
          Home
        </button>
        <button onClick={() => onNavigateSection('explore')} className="hover:text-white whitespace-nowrap shrink-0 cursor-pointer">
          Explore
        </button>
        <button onClick={() => onNavigateSection('trending')} className="hover:text-white whitespace-nowrap shrink-0 cursor-pointer">
          Trending
        </button>
        <button onClick={() => onNavigateSection('top-rated')} className="hover:text-white whitespace-nowrap shrink-0 cursor-pointer">
          Top Rated
        </button>
        <button
          onClick={handleGenresToggle}
          className={`whitespace-nowrap shrink-0 cursor-pointer ${
            topFiltersOpen ? 'text-rose-300 font-semibold' : 'hover:text-white'
          }`}
        >
          Genres & Filters
        </button>
      </div>

      {/* Collapsible Top-Page Genre & Discovery Filter Panel */}
      {topFiltersOpen && (
        <div className="border-t border-purple-500/20 bg-[#0b0618]/95 backdrop-blur-2xl px-4 sm:px-6 lg:px-8 py-4 text-left animate-in fade-in duration-150">
          <div className="max-w-7xl mx-auto space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-widest text-rose-300 font-semibold">
                Top Discovery Filters · Genre, Region, Language, Release Year & Sort
              </span>
              <button
                type="button"
                onClick={() => setTopFiltersOpen(false)}
                className="p-1 text-purple-200/70 hover:text-white rounded-lg cursor-pointer"
                aria-label="Close top filters"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {GENRES_LIST.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => updateFilter({ genre })}
                  className={`px-3 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    topFilters.genre === genre
                      ? 'bg-[#881337] border-rose-400/50 text-white font-semibold'
                      : 'bg-white/[0.04] border-white/10 text-purple-100/75 hover:text-white hover:border-purple-400/40'
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <select
                aria-label="Top filter region"
                value={topFilters.region}
                onChange={(e) => updateFilter({ region: e.target.value })}
                className="bg-[#07040e] border border-purple-400/20 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-rose-400 cursor-pointer"
              >
                {REGIONS_LIST.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Top filter language"
                value={topFilters.language}
                onChange={(e) => updateFilter({ language: e.target.value })}
                className="bg-[#07040e] border border-purple-400/20 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-rose-400 cursor-pointer"
              >
                {LANGUAGES_LIST.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Top filter release year"
                value={topFilters.minYear}
                onChange={(e) => updateFilter({ minYear: Number(e.target.value) })}
                className="bg-[#07040e] border border-purple-400/20 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-rose-400 cursor-pointer"
              >
                <option value={0}>All Release Years</option>
                <option value={2020}>2020 – Present</option>
                <option value={2010}>2010 – Present</option>
                <option value={2000}>2000 – Present</option>
                <option value={1990}>1990 – Present</option>
              </select>

              <select
                aria-label="Top filter sort"
                value={topFilters.sortBy}
                onChange={(e) => updateFilter({ sortBy: e.target.value as any })}
                className="bg-[#07040e] border border-purple-400/20 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-rose-400 cursor-pointer"
              >
                <option value="popularity.desc">Most Popular</option>
                <option value="vote_average.desc">Highest Rated</option>
                <option value="primary_release_date.desc">Newest Release</option>
                <option value="title.asc">Title (A – Z)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Search Dropdown Bar */}
      {mobileSearchOpen && (
        <div className="md:hidden px-4 pb-3 pt-2 border-t border-purple-500/15 bg-[#090512]">
          <TopSearchBar
            onSearch={(term) => {
              onGlobalSearch(term, topFilters);
              setMobileSearchOpen(false);
            }}
            onPlayTrailer={onPlayTrailer}
            onOpenDetails={onOpenDetails}
            watchlistMovieIds={watchlistMovieIds}
            onToggleWatchlist={onToggleWatchlist}
            externalFocusSignal={searchFocusSignal}
          />
        </div>
      )}
    </header>
  );
};
