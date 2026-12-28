import React from 'react';
import { Play, Bookmark, BookmarkCheck, Star, Award, Film } from 'lucide-react';
import { Movie } from '../types/movie';
import { heroVisual } from '../data/curatedMovies';
import { PLATFORM_INFO } from '../utils/streaming';

interface HeroCinematicProps {
  spotlightMovie: Movie;
  onPlayTrailer: (movie: Movie) => void;
  onOpenDetails: (movie: Movie) => void;
  isInWatchlist: boolean;
  onToggleWatchlist: (movie: Movie) => void;
  onExploreClick: () => void;
}

export const HeroCinematic: React.FC<HeroCinematicProps> = ({
  spotlightMovie,
  onPlayTrailer,
  onOpenDetails,
  isInWatchlist,
  onToggleWatchlist,
  onExploreClick
}) => {
  return (
    <div className="relative min-h-[560px] md:min-h-[640px] lg:min-h-[720px] w-full flex items-end overflow-hidden bg-black">
      {/* Background Hero Image */}
      <div className="absolute inset-0">
        <img
          src={heroVisual}
          alt="Cinematic Auditorium Projection"
          className="w-full h-full object-cover object-center filter brightness-90 transform scale-100 transition-transform duration-1000"
        />
        {/* Measured Scrim for Media Overlay (Universal Design Constitution) */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/75 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#030712] via-[#030712]/50 to-transparent" />
      </div>

      {/* Hero Content Container */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24 w-full text-left">
        <div className="max-w-2xl space-y-4">
          {/* Top Unboxed Kicker */}
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
            <Film className="w-3.5 h-3.5" />
            <span>Featured Masterpiece · Curated Spotlight</span>
          </div>

          {/* Title */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black font-cinematic text-white tracking-tight leading-[1.1] text-balance">
            {spotlightMovie.title}
          </h1>

          {/* Unboxed Metadata (Zero-Pill Discipline) */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-zinc-300">
            <span className="font-semibold text-white">{spotlightMovie.year}</span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span className="text-zinc-300">{spotlightMovie.genres.join(' / ')}</span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span>{spotlightMovie.runtime}</span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span className="text-zinc-300">Dir. {spotlightMovie.director}</span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span className="flex items-center gap-1 text-amber-400 font-semibold tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              {spotlightMovie.imdbRating}
            </span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span className="text-rose-400 font-semibold tabular-nums">
              🍅 {spotlightMovie.rottenTomatoes}% RT
            </span>
          </div>

          {/* Synopsis */}
          <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-xl line-clamp-3">
            {spotlightMovie.synopsis}
          </p>

          {/* Primary & Secondary Action CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => onPlayTrailer(spotlightMovie)}
              className="inline-flex items-center gap-2 px-5 py-3 bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm rounded-xl transition-all shadow-lg hover:shadow-amber-500/25 active:scale-95"
            >
              <Play className="w-4 h-4 fill-black" />
              <span>Watch Trailer</span>
            </button>

            <button
              onClick={() => onToggleWatchlist(spotlightMovie)}
              className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl border backdrop-blur-md transition-all active:scale-95 ${
                isInWatchlist
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                  : 'bg-zinc-900/80 border-zinc-700/80 text-white hover:bg-zinc-800'
              }`}
            >
              {isInWatchlist ? (
                <>
                  <BookmarkCheck className="w-4 h-4 text-amber-400" />
                  <span>In Watchlist</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4" />
                  <span>Add to Watchlist</span>
                </>
              )}
            </button>

            <button
              onClick={() => onOpenDetails(spotlightMovie)}
              className="inline-flex items-center gap-1.5 px-4 py-3 text-xs sm:text-sm font-semibold text-zinc-300 hover:text-white transition-colors"
            >
              <span>Explore Cast & Details</span>
            </button>
          </div>

          {/* Available Streaming Platforms Bar */}
          <div className="pt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-400 font-medium">Stream now on:</span>
            {spotlightMovie.streamingOptions.map((opt) => {
              const info = PLATFORM_INFO[opt.platform] || PLATFORM_INFO['Max'];
              return (
                <a
                  key={opt.platform}
                  href={opt.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold border ${info.bg} ${info.text} ${info.border} transition-colors`}
                >
                  <span>{opt.platform}</span>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
