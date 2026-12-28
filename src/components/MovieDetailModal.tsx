import React, { useEffect, useState } from 'react';
import {
  X,
  Play,
  Bookmark,
  BookmarkCheck,
  Star,
  Award,
  Clock,
  ExternalLink,
  User,
  Clapperboard,
  Globe,
  Building2,
  Sparkles
} from 'lucide-react';
import { Movie, UpcomingMovie } from '../types/movie';
import { PLATFORM_INFO, getFallbackBackdrop, getFallbackPoster } from '../utils/streaming';
import { fetchMovieDetails } from '../services/movieApi';

interface MovieDetailModalProps {
  movie: Movie | UpcomingMovie | null;
  isOpen: boolean;
  onClose: () => void;
  onPlayTrailer: (movie: Movie | UpcomingMovie) => void;
  isInWatchlist: boolean;
  onToggleWatchlist: (movie: Movie | UpcomingMovie) => void;
  onSelectPerson: (idOrName: string | number) => void;
  onSelectMovie: (movie: Movie) => void;
}

export const MovieDetailModal: React.FC<MovieDetailModalProps> = ({
  movie,
  isOpen,
  onClose,
  onPlayTrailer,
  isInWatchlist,
  onToggleWatchlist,
  onSelectPerson,
  onSelectMovie
}) => {
  const [fullDetails, setFullDetails] = useState<Movie | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !movie) {
      setFullDetails(null);
      return;
    }

    let cancelled = false;
    const isMovie = 'year' in movie;
    if (!isMovie) {
      setFullDetails(null);
      return;
    }

    setLoadingDetails(true);
    fetchMovieDetails(movie.id).then((loaded) => {
      if (!cancelled) {
        if (loaded) setFullDetails(loaded);
        setLoadingDetails(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isOpen, movie]);

  if (!isOpen || !movie) return null;

  const isMovie = 'year' in movie;
  const activeMovie: Movie | UpcomingMovie = fullDetails || movie;
  const activeAsMovie = isMovie ? (activeMovie as Movie) : null;

  const backdropUrl =
    'backdrop' in activeMovie && activeMovie.backdrop
      ? activeMovie.backdrop
      : 'image' in activeMovie
      ? activeMovie.image
      : getFallbackBackdrop(activeMovie.title, activeMovie.genres);

  const posterUrl =
    'poster' in activeMovie && activeMovie.poster
      ? activeMovie.poster
      : 'image' in activeMovie
      ? activeMovie.image
      : getFallbackPoster(activeMovie.title, activeMovie.genres);

  const castList =
    activeAsMovie?.castDetails && activeAsMovie.castDetails.length > 0
      ? activeAsMovie.castDetails
      : (activeMovie.cast || []).map((name) => ({
          id: name,
          name,
          character: 'Featured Cast',
          profileUrl: ''
        }));

  const crewList = activeAsMovie?.crewDetails || [];
  const similarMovies = activeAsMovie?.similarMovies || [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${activeMovie.title} Details`}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-[#040208]/90 backdrop-blur-lg overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-gradient-to-b from-[#130924] via-[#0b0614] to-[#06040b] border border-purple-400/20 rounded-3xl overflow-hidden shadow-[0_24px_90px_rgba(136,19,55,0.3)] my-auto text-left max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Full-Width Cinematic Backdrop Header */}
        <div className="relative min-h-[300px] sm:min-h-[360px] w-full overflow-hidden bg-[#0a0514] flex items-end">
          <img
            src={backdropUrl}
            alt={activeMovie.title}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center brightness-[0.55]"
            onError={(e) => {
              (e.target as HTMLImageElement).src = getFallbackBackdrop(
                activeMovie.title,
                activeMovie.genres
              );
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0614] via-[#0b0614]/65 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0b0614] via-[#0b0614]/45 to-transparent" />

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2.5 bg-black/65 hover:bg-[#881337] text-white rounded-full backdrop-blur-md transition-colors border border-white/15 cursor-pointer"
            aria-label="Close details"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header Content: Large Official Poster + Title + Tagline + CTAs */}
          <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start sm:items-end">
            {/* Official 2:3 Poster */}
            <div className="w-28 sm:w-40 aspect-[2/3] rounded-2xl overflow-hidden shrink-0 border border-purple-300/25 shadow-2xl bg-[#120722]">
              <img
                src={posterUrl}
                alt={`${activeMovie.title} Poster`}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = getFallbackPoster(
                    activeMovie.title,
                    activeMovie.genres
                  );
                }}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-wider text-rose-300">
                <span>{activeMovie.genres.join(' · ')}</span>
                {loadingDetails && (
                  <span className="text-[10px] text-purple-300/70 ml-2">Refreshing credits...</span>
                )}
              </div>

              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black font-cinematic text-white tracking-tight leading-tight">
                {activeMovie.title}
              </h2>

              {activeAsMovie?.tagline && (
                <p className="text-sm sm:text-base italic text-purple-100/80 font-serif">
                  "{activeAsMovie.tagline}"
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onPlayTrailer(activeMovie)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#881337] to-[#e11d48] hover:brightness-110 text-white font-semibold text-sm rounded-xl transition-all shadow-lg shadow-rose-950/50 active:scale-95 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Watch Trailer</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWatchlist(activeMovie)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border transition-all active:scale-95 cursor-pointer ${
                    isInWatchlist
                      ? 'bg-purple-500/25 border-purple-400/50 text-purple-100'
                      : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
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
                      <span>Add to Watchlist</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Detail Body */}
        <div className="p-6 sm:p-8 space-y-8">
          {/* Metadata Strip */}
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-purple-100/80 pb-5 border-b border-white/10">
            {activeAsMovie ? (
              <>
                {activeAsMovie.region && (
                  <>
                    <span className="flex items-center gap-1.5 font-semibold text-rose-300">
                      <Globe className="w-3.5 h-3.5" />
                      {activeAsMovie.region}
                      {activeAsMovie.originalLanguage ? ` (${activeAsMovie.originalLanguage})` : ''}
                    </span>
                    <span className="text-white/25">·</span>
                  </>
                )}
                <span className="font-semibold text-white">
                  {activeAsMovie.releaseDate || activeAsMovie.year}
                </span>
                <span className="text-white/25">·</span>
                <span className="px-2 py-0.5 border border-white/15 rounded text-xs text-zinc-200">
                  {activeAsMovie.maturityRating}
                </span>
                <span className="text-white/25">·</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-purple-300/70" />
                  {activeAsMovie.runtime}
                </span>
                <span className="text-white/25">·</span>
                <span className="flex items-center gap-1 text-amber-300 font-semibold tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {activeAsMovie.imdbRating} / 10
                </span>
                <span className="text-white/25">·</span>
                <span className="text-rose-300 font-semibold tabular-nums">
                  {activeAsMovie.rottenTomatoes}% Critics
                </span>
              </>
            ) : (
              <>
                <span className="font-semibold text-rose-300">
                  Release: {(activeMovie as UpcomingMovie).releaseDate}
                </span>
                <span className="text-white/25">·</span>
                <span>{(activeMovie as UpcomingMovie).format}</span>
                <span className="text-white/25">·</span>
                <span className="text-purple-200">
                  {(activeMovie as UpcomingMovie).anticipationScore}% Anticipation
                </span>
              </>
            )}
          </div>

          {/* Storyline & Director / Production Info */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-3">
              <h3 className="text-xs uppercase tracking-widest text-rose-300 font-semibold">
                Storyline
              </h3>
              <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
                {activeMovie.synopsis}
              </p>

              {activeAsMovie?.whyRecommended && (
                <div className="p-4 bg-white/[0.03] border border-purple-400/20 rounded-2xl mt-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-rose-300 mb-1">
                    <Award className="w-4 h-4" />
                    <span>CineVerse Curation Note</span>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-300 italic">
                    "{activeAsMovie.whyRecommended}"
                  </p>
                </div>
              )}
            </div>

            {/* Key Filmmakers & Studios */}
            <div className="lg:col-span-4 space-y-4 p-4 bg-white/[0.03] border border-white/10 rounded-2xl">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-purple-200/60 font-semibold mb-1.5 flex items-center gap-1.5">
                  <Clapperboard className="w-3.5 h-3.5 text-rose-400" />
                  <span>Director</span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectPerson(activeMovie.directorId || activeMovie.director)}
                  className="text-sm font-bold text-white hover:text-rose-300 underline decoration-rose-400/40 underline-offset-4 transition-colors cursor-pointer text-left"
                >
                  {activeMovie.director}
                </button>
              </div>

              {activeAsMovie?.writers && activeAsMovie.writers.length > 0 && (
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-purple-200/60 font-semibold mb-1">
                    Writers
                  </div>
                  <div className="flex flex-wrap gap-x-2 gap-y-1 text-xs text-zinc-200">
                    {activeAsMovie.writers.map((w, idx) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => onSelectPerson(w)}
                        className="hover:text-rose-300 underline decoration-white/20 underline-offset-2 cursor-pointer"
                      >
                        {w}
                        {idx < activeAsMovie.writers!.length - 1 ? ',' : ''}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeAsMovie?.productionCompanies && activeAsMovie.productionCompanies.length > 0 && (
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-purple-200/60 font-semibold mb-1 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-purple-300" />
                    <span>Production</span>
                  </div>
                  <div className="text-xs text-zinc-300">
                    {activeAsMovie.productionCompanies.join(' · ')}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Clickable Cast Photographs & Character Names */}
          {castList.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs uppercase tracking-widest text-rose-300 font-semibold">
                  Top Billed Cast · Click Any Actor for Biography & Filmography
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {castList.slice(0, 10).map((actor, idx) => {
                  const initials = actor.name
                    .split(' ')
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join('');

                  return (
                    <button
                      key={`${actor.id}-${idx}`}
                      type="button"
                      onClick={() => onSelectPerson(actor.id || actor.name)}
                      className="group flex items-center gap-3 p-2.5 bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-rose-400/40 rounded-xl text-left transition-all cursor-pointer"
                    >
                      <div className="w-11 h-11 rounded-full overflow-hidden shrink-0 bg-gradient-to-br from-[#2b1250] to-[#4c0519] border border-purple-300/20 flex items-center justify-center">
                        {actor.profileUrl ? (
                          <img
                            src={actor.profileUrl}
                            alt={actor.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <span className="text-xs font-cinematic font-bold text-rose-200">
                            {initials || <User className="w-4 h-4" />}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white group-hover:text-rose-300 transition-colors truncate">
                          {actor.name}
                        </div>
                        <div className="text-[11px] text-purple-200/60 truncate">
                          {actor.character}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Complete Crew Credits (Clickable) */}
          {crewList.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs uppercase tracking-widest text-purple-200/65 font-semibold">
                Key Creative Crew
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {crewList.slice(0, 8).map((member, idx) => (
                  <button
                    key={`${member.id}-${member.job}-${idx}`}
                    type="button"
                    onClick={() => onSelectPerson(member.id || member.name)}
                    className="p-2.5 bg-white/[0.02] hover:bg-white/[0.06] border border-white/10 hover:border-purple-400/40 rounded-xl text-left transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-white hover:text-rose-300 truncate">
                      {member.name}
                    </div>
                    <div className="text-[11px] text-purple-200/60 truncate">{member.job}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Streaming Platforms */}
          <div>
            <h3 className="text-xs uppercase tracking-widest text-rose-300 font-semibold mb-3">
              Where to Watch
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {activeMovie.streamingOptions && activeMovie.streamingOptions.length > 0 ? (
                activeMovie.streamingOptions.map((opt) => {
                  const info = PLATFORM_INFO[opt.platform] || PLATFORM_INFO['Apple TV+'];
                  return (
                    <a
                      key={opt.platform}
                      href={opt.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center justify-between p-3 rounded-xl border ${info.bg} ${info.border} transition-all hover:scale-[1.02]`}
                    >
                      <div className="min-w-0">
                        <div className={`text-sm font-semibold ${info.text}`}>{opt.platform}</div>
                        <div className="text-xs text-zinc-400">
                          {opt.type} · {opt.quality}
                        </div>
                      </div>
                      <ExternalLink className={`w-4 h-4 ${info.text} opacity-80 shrink-0 ml-2`} />
                    </a>
                  );
                })
              ) : (
                <div className="text-xs text-zinc-400 col-span-full">
                  Available in theaters or digital storefronts.
                </div>
              )}
            </div>
          </div>

          {/* Similar Movies */}
          {similarMovies.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-rose-400" />
                <h3 className="text-xs uppercase tracking-widest text-rose-300 font-semibold">
                  Similar Movies You May Love
                </h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {similarMovies.slice(0, 6).map((sim) => (
                  <button
                    key={sim.id}
                    type="button"
                    onClick={() => onSelectMovie(sim)}
                    className="group text-left bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 hover:border-rose-400/40 rounded-xl overflow-hidden transition-all cursor-pointer"
                  >
                    <div className="aspect-[2/3] w-full bg-[#120722] overflow-hidden relative">
                      <img
                        src={sim.poster || sim.backdrop || getFallbackPoster(sim.title, sim.genres)}
                        alt={sim.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-black/75 rounded text-[10px] font-mono text-amber-300 tabular-nums">
                        ★ {sim.imdbRating}
                      </span>
                    </div>
                    <div className="p-2">
                      <div className="text-xs font-bold text-white group-hover:text-rose-300 truncate">
                        {sim.title}
                      </div>
                      <div className="text-[10px] text-purple-200/60">{sim.year}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
