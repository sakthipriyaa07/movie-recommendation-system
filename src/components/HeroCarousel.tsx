import React, { useState, useEffect } from 'react';
import {
  Play,
  Bookmark,
  BookmarkCheck,
  Star,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Search,
  Compass,
  Info
} from 'lucide-react';
import { Movie } from '../types/movie';
import { heroMidnight } from '../data/curatedMovies';

interface HeroCarouselProps {
  movies: Movie[];
  onPlayTrailer: (movie: Movie) => void;
  onOpenDetails: (movie: Movie) => void;
  watchlistMovieIds: Set<string>;
  onToggleWatchlist: (movie: Movie) => void;
  onHeroSearch: (term: string) => void;
  onExploreMovies: () => void;
}

const FLOATING_PARTICLES = [
  { top: '14%', left: '8%', size: 'w-1.5 h-1.5', delay: '0s' },
  { top: '26%', left: '42%', size: 'w-1 h-1', delay: '1.5s' },
  { top: '62%', left: '18%', size: 'w-2 h-2', delay: '2.4s' },
  { top: '78%', left: '54%', size: 'w-1.5 h-1.5', delay: '0.8s' },
  { top: '20%', left: '84%', size: 'w-1.5 h-1.5', delay: '3.1s' },
  { top: '72%', left: '88%', size: 'w-1 h-1', delay: '1.9s' }
];

export const HeroCarousel: React.FC<HeroCarouselProps> = ({
  movies,
  onPlayTrailer,
  onOpenDetails,
  watchlistMovieIds,
  onToggleWatchlist,
  onHeroSearch,
  onExploreMovies
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [heroQuery, setHeroQuery] = useState('');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (isPaused || movies.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % movies.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [isPaused, movies.length]);

  if (!movies || movies.length === 0) return null;

  const currentMovie = movies[currentIndex];
  const isInWatchlist = watchlistMovieIds.has(currentMovie.id);
  const floatingCards = movies.slice(0, 4);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx * 18, y: ny * 12 });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = heroQuery.trim();
    if (cleaned) {
      onHeroSearch(cleaned);
    } else {
      onExploreMovies();
    }
  };

  return (
    <section
      id="hero-home"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        setParallax({ x: 0, y: 0 });
      }}
      className="relative min-h-[680px] lg:min-h-[760px] w-full flex items-center overflow-hidden bg-[#06040b] border-b border-purple-500/15"
    >
      {/* 1. Layered Parallax Backdrop Imagery */}
      <div
        className="absolute inset-0 transition-transform duration-700 ease-out will-change-transform"
        style={{
          transform: `translate3d(${-parallax.x * 0.6}px, ${-parallax.y * 0.6}px, 0) scale(1.06)`
        }}
      >
        <img
          key={currentMovie.id}
          src={currentMovie.backdrop || heroMidnight}
          alt={currentMovie.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center brightness-[0.48] saturate-[1.1] animate-in fade-in duration-700"
        />
      </div>

      {/* 2. Deep Midnight-Purple & Burgundy Cinematic Gradients */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#06040b] via-[#0c0618]/75 to-[#06040b]/55 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#06040b] via-[#0c0618]/80 to-transparent pointer-events-none" />

      {/* 3. Soft Ambient Lighting Orbs */}
      <div
        className="absolute -top-24 -left-20 w-[440px] h-[440px] rounded-full bg-purple-900/30 blur-[120px] animate-ambient-drift pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-24 right-1/4 w-[420px] h-[420px] rounded-full bg-[#881337]/30 blur-[130px] animate-ambient-drift pointer-events-none"
        style={{ animationDelay: '3.5s' }}
        aria-hidden="true"
      />

      {/* 4. Softly Glowing Ambient Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {FLOATING_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className={`absolute ${p.size} rounded-full bg-rose-300/40 shadow-[0_0_12px_rgba(225,29,72,0.7)] animate-float-slow`}
            style={{ top: p.top, left: p.left, animationDelay: p.delay }}
          />
        ))}
      </div>

      {/* 5. Main Hero Content Grid */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 w-full text-left">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Bold Editorial Headline + Hero Search + Explore CTA + Active Spotlight */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-rose-300">
              <Sparkles className="w-3.5 h-3.5 text-[#e11d48]" />
              <span>CineVerse Global Discovery · TMDB Powered</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black font-cinematic text-white tracking-tight leading-[1.08] text-balance drop-shadow-[0_6px_30px_rgba(0,0,0,0.65)]">
              Discover Your Next Favourite Movie
            </h1>

            <p className="text-sm sm:text-base text-purple-100/80 leading-relaxed max-w-xl">
              Explore official releases, cast profiles, trailers, and personalized recommendations across Hollywood, Bollywood, Kollywood, Tollywood, Malayalam, Korean, and Japanese cinema.
            </p>

            {/* Attractive Hero Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col sm:flex-row gap-2.5 max-w-xl bg-[#110820]/80 backdrop-blur-xl p-2 rounded-2xl border border-purple-400/20 shadow-[0_12px_40px_rgba(0,0,0,0.5)]"
            >
              <div className="relative flex-1 flex items-center">
                <Search className="w-4 h-4 text-rose-400 ml-3 shrink-0" />
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Search a movie, actor, director, or genre..."
                  className="w-full bg-transparent px-3 py-2.5 text-sm text-white placeholder-purple-200/50 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-gradient-to-r from-[#881337] to-[#e11d48] hover:brightness-110 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all shadow-lg shadow-rose-950/50 cursor-pointer whitespace-nowrap"
              >
                Search Cinema
              </button>
            </form>

            {/* Primary Explore + Active Spotlight Controls */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={onExploreMovies}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-[#0c0618] hover:bg-rose-50 font-bold text-sm rounded-xl transition-all shadow-lg active:scale-95 cursor-pointer"
              >
                <Compass className="w-4 h-4 text-[#881337]" />
                <span>Explore Movies</span>
              </button>

              <button
                onClick={() => onPlayTrailer(currentMovie)}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#881337]/90 hover:bg-[#e11d48] text-white font-semibold text-sm rounded-xl border border-rose-400/30 transition-all shadow-lg shadow-rose-950/40 active:scale-95 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Watch {currentMovie.title} Trailer</span>
              </button>

              <button
                onClick={() => onToggleWatchlist(currentMovie)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold rounded-xl border backdrop-blur-md transition-all cursor-pointer ${
                  isInWatchlist
                    ? 'bg-purple-500/25 border-purple-400/50 text-purple-100'
                    : 'bg-white/5 border-white/15 text-zinc-200 hover:bg-white/10'
                }`}
              >
                {isInWatchlist ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 text-rose-400" />
                    <span>In Watchlist</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" />
                    <span>Watchlist</span>
                  </>
                )}
              </button>
            </div>

            {/* Active Spotlight Strip */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 max-w-xl">
              <div className="flex items-center gap-2.5 text-xs text-purple-100/80 min-w-0">
                <span className="font-mono uppercase text-[10px] tracking-wider text-rose-300 font-semibold">
                  Spotlight #{currentIndex + 1}
                </span>
                <span className="text-white/25">·</span>
                <button
                  onClick={() => onOpenDetails(currentMovie)}
                  className="font-semibold text-white hover:text-rose-300 transition-colors truncate cursor-pointer flex items-center gap-1"
                >
                  <span>{currentMovie.title}</span>
                  <Info className="w-3.5 h-3.5 opacity-70" />
                </button>
                <span className="text-white/25">·</span>
                <span className="tabular-nums">{currentMovie.year}</span>
                <span className="text-white/25">·</span>
                <span className="flex items-center gap-1 text-amber-300 tabular-nums">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  {currentMovie.imdbRating}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCurrentIndex((prev) => (prev - 1 + movies.length) % movies.length)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                  aria-label="Previous spotlight film"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentIndex((prev) => (prev + 1) % movies.length)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                  aria-label="Next spotlight film"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Floating Animated Movie Poster Showcase */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            {/* Desktop Layered Floating Posters Collage */}
            <div
              className="hidden sm:grid grid-cols-2 gap-5 w-full max-w-[430px] py-4 transition-transform duration-500 ease-out"
              style={{
                transform: `translate3d(${parallax.x * 0.45}px, ${parallax.y * 0.45}px, 0)`
              }}
            >
              {floatingCards.map((movie, idx) => {
                const isSpotlight = movie.id === currentMovie.id;
                const tiltDeg = idx === 0 ? '-3deg' : idx === 1 ? '3deg' : idx === 2 ? '2.5deg' : '-2.5deg';
                const floatClass = idx % 2 === 0 ? 'animate-float-slow' : 'animate-float-reverse';
                const offsetClass = idx === 1 || idx === 3 ? 'mt-7' : '';

                return (
                  <button
                    key={movie.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      onOpenDetails(movie);
                    }}
                    style={{
                      ['--float-rotate' as any]: tiltDeg,
                      animationDelay: `${idx * 0.85}s`
                    }}
                    className={`group relative aspect-[2/3] rounded-2xl overflow-hidden text-left shadow-[0_20px_50px_rgba(0,0,0,0.75)] transition-all duration-300 hover:z-20 hover:scale-105 cursor-pointer border ${
                      isSpotlight
                        ? 'border-rose-400/80 ring-2 ring-[#e11d48]/40'
                        : 'border-purple-300/20 hover:border-rose-400/60'
                    } ${floatClass} ${offsetClass}`}
                  >
                    <img
                      src={movie.poster || movie.backdrop || heroMidnight}
                      alt={movie.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#06040b] via-[#06040b]/25 to-transparent" />

                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-1.5 py-0.5 bg-black/75 backdrop-blur-md rounded text-[10px] font-mono text-amber-300 border border-white/10 tabular-nums">
                      <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                      {movie.imdbRating}
                    </div>

                    <div className="absolute bottom-3 left-3 right-3">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-rose-300">
                        {movie.region || 'Cinema'} · {movie.year}
                      </div>
                      <div className="text-sm font-cinematic font-bold text-white line-clamp-1 group-hover:text-rose-200 transition-colors">
                        {movie.title}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Mobile Horizontal Poster Strip */}
            <div className="flex sm:hidden items-center gap-3 overflow-x-auto pb-2 w-full">
              {floatingCards.map((movie, idx) => (
                <button
                  key={movie.id}
                  onClick={() => {
                    setCurrentIndex(idx);
                    onOpenDetails(movie);
                  }}
                  className="relative w-32 aspect-[2/3] shrink-0 rounded-xl overflow-hidden border border-purple-400/25 shadow-lg text-left"
                >
                  <img
                    src={movie.poster || movie.backdrop || heroMidnight}
                    alt={movie.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2">
                    <div className="text-xs font-bold text-white line-clamp-1">{movie.title}</div>
                    <div className="text-[10px] text-rose-300">{movie.year}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
