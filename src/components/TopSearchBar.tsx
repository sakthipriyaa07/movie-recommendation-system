import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Play, Bookmark, BookmarkCheck, Star, Film, Loader2 } from 'lucide-react';
import { Movie } from '../types/movie';
import { discoverMovies } from '../services/movieApi';

interface TopSearchBarProps {
  onSearch: (searchTerm: string) => void;
  onPlayTrailer: (movie: Movie) => void;
  onOpenDetails: (movie: Movie) => void;
  watchlistMovieIds: Set<string>;
  onToggleWatchlist: (movie: Movie) => void;
  externalFocusSignal?: number;
}

export const TopSearchBar: React.FC<TopSearchBarProps> = ({
  onSearch,
  onPlayTrailer,
  onOpenDetails,
  watchlistMovieIds,
  onToggleWatchlist,
  externalFocusSignal
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [liveResults, setLiveResults] = useState<Movie[] | null>(null);
  const [searching, setSearching] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (externalFocusSignal && externalFocusSignal > 0) {
      inputRef.current?.focus();
      setIsOpen(true);
    }
  }, [externalFocusSignal]);

  // Keyboard shortcut '/' to focus search tab
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== inputRef.current) {
        const tag = (document.activeElement as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced live TMDB/Backend search
  useEffect(() => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      setLiveResults(null);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    setLiveResults(null);
    const timer = setTimeout(async () => {
      const resp = await discoverMovies({ query: trimmedQuery, searchType: 'all', page: 1 });
      if (!cancelled) {
        if (resp?.results) {
          setLiveResults(resp.results.slice(0, 6));
        } else {
          setLiveResults([]);
        }
        setSearching(false);
      }
    }, 240);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const trimmed = query.trim().toLowerCase();
  const searchResults = liveResults !== null ? liveResults : [];

  const handleSelectMovie = (movie: Movie) => {
    setIsOpen(false);
    onOpenDetails(movie);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Top Search Input Box */}
      <form onSubmit={handleFormSubmit} className="relative flex items-center">
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none">
          <Search className="w-4 h-4 text-rose-400" />
        </div>

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search movies, actors, directors, genres..."
          className="w-full bg-[#130a24]/90 hover:bg-[#190d2e] border border-purple-400/20 focus:border-[#e11d48]/70 rounded-xl pl-10 pr-14 py-2 text-xs sm:text-sm text-white placeholder-purple-200/45 shadow-inner focus:outline-none focus:ring-1 focus:ring-[#e11d48]/40 transition-all"
        />

        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
          {searching && <Loader2 className="w-3.5 h-3.5 text-rose-400 animate-spin" />}
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setLiveResults(null);
                inputRef.current?.focus();
              }}
              className="p-1 text-zinc-400 hover:text-white rounded transition-colors cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono text-purple-200/60 bg-white/5 border border-white/10 rounded">
              /
            </kbd>
          )}
        </div>
      </form>

      {/* Live Dropdown Results Modal */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-[#0c0618]/95 border border-purple-400/20 rounded-2xl shadow-2xl backdrop-blur-2xl z-50 overflow-hidden divide-y divide-white/10 text-left animate-in fade-in zoom-in-95 duration-150">
          {trimmed && (
            <div className="p-3 bg-white/[0.03] flex items-center justify-between text-xs text-purple-200/70">
              <span>
                Matches for: <span className="text-rose-300 font-semibold">"{query}"</span>
              </span>
              <button
                type="button"
                onClick={handleFormSubmit}
                className="text-[11px] text-rose-300 hover:underline font-medium cursor-pointer"
              >
                View all results →
              </button>
            </div>
          )}

          {/* Quick Suggestions when empty */}
          {!trimmed && (
            <div className="p-4 space-y-3">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-purple-200/50">
                Trending Quick Searches
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Cinderella',
                  'Dune: Part Two',
                  'Vikram',
                  'RRR',
                  'Oppenheimer',
                  'Parasite',
                  'Manjummel Boys',
                  'Kamal Haasan',
                  'Christopher Nolan'
                ].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term);
                      onSearch(term);
                      setIsOpen(false);
                    }}
                    className="px-2.5 py-1 text-xs bg-white/5 hover:bg-[#881337]/60 border border-white/10 hover:border-rose-400/40 text-zinc-200 rounded-lg transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Matched Film Cards */}
          {trimmed && searchResults.length > 0 && (
            <div className="max-h-96 overflow-y-auto divide-y divide-white/5 p-2 space-y-1">
              {searchResults.map((movie) => {
                const isBookmarked = watchlistMovieIds.has(movie.id);

                return (
                  <div
                    key={movie.id}
                    className="flex items-center justify-between p-2 rounded-xl hover:bg-white/[0.06] transition-colors group"
                  >
                    <div
                      className="flex items-center gap-3 min-w-0 cursor-pointer flex-1"
                      onClick={() => handleSelectMovie(movie)}
                    >
                      <div className="w-10 h-14 bg-[#160a2b] rounded-md overflow-hidden shrink-0 border border-white/10">
                        {movie.poster ? (
                          <img
                            src={movie.poster}
                            alt={movie.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Film className="w-4 h-4 text-purple-300/50" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-white group-hover:text-rose-300 transition-colors truncate">
                            {movie.title}
                          </h4>
                          <span className="text-xs text-purple-200/60 font-mono">({movie.year})</span>
                          {movie.region && (
                            <span className="text-[10px] font-mono text-rose-300/90">
                              {movie.region}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 text-xs text-zinc-400 mt-0.5 truncate">
                          <span>{movie.genres.slice(0, 2).join(', ')}</span>
                          <span className="text-zinc-600">·</span>
                          <span className="flex items-center gap-0.5 text-amber-300 font-semibold tabular-nums">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {movie.imdbRating}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsOpen(false);
                          onPlayTrailer(movie);
                        }}
                        className="p-2 text-zinc-400 hover:text-rose-300 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                        title="Watch Trailer"
                      >
                        <Play className="w-4 h-4 fill-current" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWatchlist(movie);
                        }}
                        className={`p-2 rounded-lg transition-colors cursor-pointer ${
                          isBookmarked
                            ? 'text-rose-400 bg-rose-500/15'
                            : 'text-zinc-400 hover:text-white hover:bg-white/10'
                        }`}
                        title={isBookmarked ? 'In Watchlist' : 'Add to Watchlist'}
                      >
                        {isBookmarked ? (
                          <BookmarkCheck className="w-4 h-4" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* No direct match message */}
          {trimmed && !searching && searchResults.length === 0 && (
            <div className="p-6 text-center text-xs text-zinc-400 space-y-2.5">
              <Film className="w-6 h-6 mx-auto text-purple-300/40" />
              <div>Press Enter to search across our full catalog & similarity engine.</div>
              <button
                type="button"
                onClick={handleFormSubmit}
                className="px-3.5 py-1.5 bg-[#881337] hover:bg-[#e11d48] text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Search "{query}"
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
