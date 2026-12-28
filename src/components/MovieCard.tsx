import React, { useState } from 'react';
import { Play, Bookmark, BookmarkCheck, Star, ExternalLink, Eye, Tv } from 'lucide-react';
import { Movie } from '../types/movie';
import { PLATFORM_INFO } from '../utils/streaming';
import { MoviePosterArt } from './MoviePosterArt';

interface MovieCardProps {
  movie: Movie;
  onPlayTrailer: (movie: Movie) => void;
  onOpenDetails: (movie: Movie) => void;
  isInWatchlist: boolean;
  onToggleWatchlist: (movie: Movie) => void;
  aspectRatio?: '2:3' | '16:9';
}

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  onPlayTrailer,
  onOpenDetails,
  isInWatchlist,
  onToggleWatchlist,
  aspectRatio = '2:3'
}) => {
  const [showStreamingMenu, setShowStreamingMenu] = useState(false);

  return (
    <article className="group relative flex flex-col bg-[#10081e]/75 hover:bg-[#170c2b] border border-purple-400/15 hover:border-rose-400/50 rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(136,19,55,0.28)]">
      {/* Poster Container */}
      <div
        onClick={() => onOpenDetails(movie)}
        className="relative w-full overflow-hidden bg-[#0a0514] cursor-pointer"
      >
        <MoviePosterArt movie={movie} aspectRatio={aspectRatio} />

        {/* Hover Reveal Overlay: Title, Rating, Year, Genre + Quick View & Trailer */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#06040b] via-[#0c0618]/75 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-250 z-20 flex flex-col justify-end p-4 text-left">
          <div className="space-y-1.5 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-250">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-rose-300">
              <span className="flex items-center gap-1 text-amber-300 font-bold tabular-nums">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {movie.imdbRating}
              </span>
              <span>·</span>
              <span>{movie.year}</span>
              <span>·</span>
              <span className="truncate">{movie.genres.slice(0, 2).join(' / ')}</span>
            </div>

            <div className="text-sm font-cinematic font-bold text-white line-clamp-1">
              {movie.title}
            </div>

            <div className="flex items-center gap-2 pt-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenDetails(movie);
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white text-[#0c0618] hover:bg-rose-50 font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Quick View</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onPlayTrailer(movie);
                }}
                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 bg-[#881337] hover:bg-[#e11d48] text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                aria-label={`Play trailer for ${movie.title}`}
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Trailer</span>
              </button>
            </div>
          </div>
        </div>

        {/* Watchlist Toggle Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWatchlist(movie);
          }}
          aria-label={isInWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
          className={`absolute top-3 right-3 p-2 rounded-xl backdrop-blur-md transition-all z-30 cursor-pointer border ${
            isInWatchlist
              ? 'bg-[#e11d48] border-rose-300/40 text-white shadow-lg shadow-rose-950/60'
              : 'bg-black/60 border-white/15 text-zinc-200 hover:text-white hover:bg-[#881337]/80'
          }`}
        >
          {isInWatchlist ? (
            <BookmarkCheck className="w-4 h-4" />
          ) : (
            <Bookmark className="w-4 h-4" />
          )}
        </button>

        {/* Region & Rating Top Left */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-20 pointer-events-none">
          {movie.region && (
            <span className="px-2 py-0.5 bg-[#090512]/80 backdrop-blur-md rounded-md text-[10px] font-mono font-semibold text-rose-200 border border-purple-400/25">
              {movie.region}
            </span>
          )}
          {movie.matchScore && (
            <span className="px-1.5 py-0.5 bg-[#881337]/85 backdrop-blur-md rounded-md text-[10px] font-mono font-bold text-white border border-rose-400/30 tabular-nums">
              {movie.matchScore}% match
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3 text-left">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-purple-200/70 mb-1 flex-wrap">
            <span className="font-semibold text-white tabular-nums">{movie.year}</span>
            <span aria-hidden="true" className="text-white/25">·</span>
            <span className="truncate">{movie.genres.slice(0, 2).join(', ')}</span>
            <span aria-hidden="true" className="text-white/25">·</span>
            <span className="flex items-center gap-1 text-amber-300 font-semibold tabular-nums">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {movie.imdbRating}
            </span>
          </div>

          <h3
            onClick={() => onOpenDetails(movie)}
            className="text-base font-bold font-cinematic text-white tracking-tight cursor-pointer hover:text-rose-300 transition-colors line-clamp-1"
          >
            {movie.title}
          </h3>

          <p className="text-xs text-purple-200/60 mt-1 line-clamp-1">
            {movie.director ? `Dir. ${movie.director}` : movie.originalLanguage || 'Feature Film'}
          </p>

          <p className="text-xs text-zinc-400 mt-2 line-clamp-2 leading-relaxed">
            {movie.synopsis}
          </p>

          {movie.whyRecommended && (
            <p className="mt-2.5 text-[11px] text-rose-200/85 italic line-clamp-2">
              {movie.whyRecommended}
            </p>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2 mt-auto">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowStreamingMenu(!showStreamingMenu)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-purple-100 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors cursor-pointer"
            >
              <Tv className="w-3.5 h-3.5 text-rose-400" />
              <span>Watch on</span>
            </button>

            {showStreamingMenu && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowStreamingMenu(false)} />
                <div className="absolute left-0 bottom-full mb-2 w-48 bg-[#0e071c] border border-purple-400/25 rounded-xl shadow-2xl p-2 z-40 space-y-1">
                  <div className="px-2 py-1 text-[10px] uppercase font-semibold text-purple-200/50 tracking-wider">
                    Streaming Links
                  </div>
                  {movie.streamingOptions && movie.streamingOptions.length > 0 ? (
                    movie.streamingOptions.map((opt) => {
                      const info = PLATFORM_INFO[opt.platform] || PLATFORM_INFO['Apple TV+'];
                      return (
                        <a
                          key={opt.platform}
                          href={opt.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium ${info.text} hover:bg-white/10 transition-colors`}
                        >
                          <span>{opt.platform}</span>
                          <ExternalLink className="w-3 h-3 opacity-60" />
                        </a>
                      );
                    })
                  ) : (
                    <a
                      href={`https://www.justwatch.com/us/search?q=${encodeURIComponent(movie.title)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-rose-300 hover:bg-white/10"
                    >
                      <span>Find on JustWatch</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenDetails(movie)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-rose-300 hover:text-white transition-colors cursor-pointer"
          >
            <span>Full Details →</span>
          </button>
        </div>
      </div>
    </article>
  );
};
