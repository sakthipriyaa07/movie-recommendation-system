import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Home,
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
  Sparkles,
  Film
} from 'lucide-react';
import { Movie, UpcomingMovie } from '../types/movie';
import { PLATFORM_INFO } from '../utils/streaming';
import { fetchMovieDetails } from '../services/movieApi';

interface MovieDetailsViewProps {
  movie: Movie | UpcomingMovie;
  previousView: 'home' | 'search';
  previousSearchQuery?: string;
  onBackToSearch?: () => void;
  onBackToHome: () => void;
  onPlayTrailer: (movie: Movie | UpcomingMovie) => void;
  isInWatchlist: boolean;
  onToggleWatchlist: (movie: Movie | UpcomingMovie) => void;
  onSelectPerson: (idOrName: string | number) => void;
  onSelectMovie: (movie: Movie) => void;
}

export const MovieDetailsView: React.FC<MovieDetailsViewProps> = ({
  movie,
  previousView,
  previousSearchQuery,
  onBackToSearch,
  onBackToHome,
  onPlayTrailer,
  isInWatchlist,
  onToggleWatchlist,
  onSelectPerson,
  onSelectMovie
}) => {
  const [fullDetails, setFullDetails] = useState<Movie | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [posterError, setPosterError] = useState(false);
  const [backdropError, setBackdropError] = useState(false);

  useEffect(() => {
    setPosterError(false);
    setBackdropError(false);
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
  }, [movie.id]);

  const isMovie = 'year' in movie;
  const activeMovie: Movie | UpcomingMovie = fullDetails || movie;
  const activeAsMovie = isMovie ? (activeMovie as Movie) : null;

  const backdropUrl =
    'backdrop' in activeMovie && activeMovie.backdrop
      ? activeMovie.backdrop
      : 'image' in activeMovie
      ? activeMovie.image
      : '';

  const posterUrl =
    'poster' in activeMovie && activeMovie.poster
      ? activeMovie.poster
      : 'image' in activeMovie
      ? activeMovie.image
      : '';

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
    <main className="relative z-10 min-h-[85vh] pb-20 text-left animate-in fade-in duration-200">
      {/* Top Breadcrumb / Back Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {previousView === 'search' && onBackToSearch && (
            <button
              type="button"
              onClick={onBackToSearch}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#881337]/80 hover:bg-[#e11d48] text-white border border-rose-400/35 rounded-xl transition-all shadow-md cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>
                Back to Search{previousSearchQuery ? ` ("${previousSearchQuery}")` : ''}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-purple-100 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-rose-300" />
            <span>Back to Home</span>
          </button>
        </div>

        {loadingDetails && (
          <span className="text-xs font-mono text-purple-300/75">
            Loading full TMDB cast, crew & trailer...
          </span>
        )}
      </div>

      {/* Full-Width Cinematic Backdrop Header */}
      <section className="relative w-full overflow-hidden border-y border-purple-400/15 bg-[#090412]">
        <div className="absolute inset-0">
          {!backdropError && backdropUrl && (
            <img
              key={backdropUrl}
              src={backdropUrl}
              alt={activeMovie.title}
              referrerPolicy="no-referrer"
              onError={() => setBackdropError(true)}
              className="w-full h-full object-cover object-center brightness-[0.45]"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#06040b] via-[#0b0614]/70 to-black/35" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06040b] via-[#0b0614]/65 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex flex-col md:flex-row gap-8 items-start md:items-end">
          {/* Official 2:3 Poster */}
          <div className="w-40 sm:w-52 md:w-60 aspect-[2/3] rounded-2xl overflow-hidden shrink-0 border border-purple-300/30 shadow-[0_24px_60px_rgba(0,0,0,0.85)] bg-[#120722]">
            {!posterError && posterUrl ? (
              <img
                key={posterUrl}
                src={posterUrl}
                alt={`${activeMovie.title} Poster`}
                referrerPolicy="no-referrer"
                onError={() => setPosterError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-b from-[#1b0d33] via-[#100720] to-[#06040b] p-5 flex flex-col items-center justify-center text-center space-y-2.5">
                <Film className="w-8 h-8 text-rose-300/75" />
                <span className="text-sm font-cinematic font-bold text-white line-clamp-2">
                  {activeMovie.title}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-purple-200/50">
                  Poster Unavailable
                </span>
              </div>
            )}
          </div>

          <div className="flex-1 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-wider text-rose-300">
              <span>{activeMovie.genres.join(' · ')}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black font-cinematic text-white tracking-tight leading-[1.08]">
              {activeMovie.title}
            </h1>

            {activeAsMovie?.tagline && (
              <p className="text-base sm:text-lg italic text-purple-100/80 font-serif">
                "{activeAsMovie.tagline}"
              </p>
            )}

            {/* Metadata Row */}
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-purple-100/85 pt-1">
              {activeAsMovie ? (
                <>
                  {activeAsMovie.region && (
                    <>
                      <span className="flex items-center gap-1.5 font-semibold text-rose-300">
                        <Globe className="w-3.5 h-3.5" />
                        {activeAsMovie.region}
                        {activeAsMovie.originalLanguage
                          ? ` (${activeAsMovie.originalLanguage})`
                          : ''}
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
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    {activeAsMovie.imdbRating} / 10
                  </span>
                </>
              ) : (
                <>
                  <span className="font-semibold text-rose-300">
                    Release: {(activeMovie as UpcomingMovie).releaseDate}
                  </span>
                  <span className="text-white/25">·</span>
                  <span>{(activeMovie as UpcomingMovie).format}</span>
                </>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onPlayTrailer(activeMovie)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#881337] to-[#e11d48] hover:brightness-110 text-white font-semibold text-sm rounded-xl transition-all shadow-lg shadow-rose-950/50 active:scale-95 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Watch Official Trailer</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWatchlist(activeMovie)}
                className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl border transition-all active:scale-95 cursor-pointer ${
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
      </section>

      {/* Main Details Sections */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-12">
        {/* Storyline + Filmmakers */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            <h2 className="text-xs uppercase tracking-widest text-rose-300 font-semibold">
              Storyline
            </h2>
            <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
              {activeMovie.synopsis}
            </p>

            {activeAsMovie?.whyRecommended && (
              <div className="p-4 bg-[#10081e] border border-purple-400/20 rounded-2xl mt-4">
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

          <div className="lg:col-span-4 space-y-4 p-5 bg-[#10081e]/80 border border-purple-400/20 rounded-2xl">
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

        {/* Clickable Cast Section */}
        {castList.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xs uppercase tracking-widest text-rose-300 font-semibold">
              Cast · Click Any Actor for Biography & Filmography
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
              {castList.slice(0, 15).map((actor, idx) => {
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
                    className="group flex items-center gap-3 p-3 bg-[#10081e]/75 hover:bg-[#190c2e] border border-purple-400/15 hover:border-rose-400/45 rounded-xl text-left transition-all cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 bg-gradient-to-br from-[#2b1250] to-[#4c0519] border border-purple-300/20 flex items-center justify-center">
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
          </section>
        )}

        {/* Key Crew Section */}
        {crewList.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xs uppercase tracking-widest text-purple-200/70 font-semibold">
              Creative Crew
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {crewList.slice(0, 8).map((member, idx) => (
                <button
                  key={`${member.id}-${member.job}-${idx}`}
                  type="button"
                  onClick={() => onSelectPerson(member.id || member.name)}
                  className="p-3 bg-[#10081e]/60 hover:bg-[#190c2e] border border-white/10 hover:border-purple-400/40 rounded-xl text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs font-semibold text-white hover:text-rose-300 truncate">
                    {member.name}
                  </div>
                  <div className="text-[11px] text-purple-200/60 truncate">{member.job}</div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Streaming Links */}
        <section className="space-y-3">
          <h2 className="text-xs uppercase tracking-widest text-rose-300 font-semibold">
            Where to Watch
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {activeMovie.streamingOptions && activeMovie.streamingOptions.length > 0 ? (
              activeMovie.streamingOptions.map((opt) => {
                const info = PLATFORM_INFO[opt.platform] || PLATFORM_INFO['Apple TV+'];
                return (
                  <a
                    key={opt.platform}
                    href={opt.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center justify-between p-3.5 rounded-xl border ${info.bg} ${info.border} transition-all hover:scale-[1.01]`}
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
        </section>

        {/* Similar Movies Recommendations */}
        {similarMovies.length > 0 && (
          <section className="space-y-4 pt-6 border-t border-white/10">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-rose-400" />
              <h2 className="text-lg font-cinematic font-bold text-white tracking-wide">
                Similar Movies & Recommendations
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              {similarMovies.slice(0, 6).map((sim) => (
                <button
                  key={sim.id}
                  type="button"
                  onClick={() => onSelectMovie(sim)}
                  className="group text-left bg-[#10081e]/75 hover:bg-[#190c2e] border border-purple-400/15 hover:border-rose-400/45 rounded-xl overflow-hidden transition-all cursor-pointer"
                >
                  <div className="aspect-[2/3] w-full bg-[#120722] overflow-hidden relative flex items-center justify-center">
                    {sim.poster ? (
                      <img
                        src={sim.poster}
                        alt={sim.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="p-3 flex flex-col items-center justify-center text-center space-y-1.5">
                        <Film className="w-5 h-5 text-rose-300/70" />
                        <span className="text-[11px] font-cinematic font-bold text-white line-clamp-2">
                          {sim.title}
                        </span>
                      </div>
                    )}
                    <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-black/75 rounded text-[10px] font-mono text-amber-300 tabular-nums">
                      ★ {sim.imdbRating > 0 ? sim.imdbRating : 'NR'}
                    </span>
                  </div>
                  <div className="p-2.5">
                    <div className="text-xs font-bold text-white group-hover:text-rose-300 truncate">
                      {sim.title}
                    </div>
                    <div className="text-[10px] text-purple-200/60">{sim.year}</div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};
