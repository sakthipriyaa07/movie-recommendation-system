import React from 'react';
import { Calendar, Play, Bookmark, BookmarkCheck, Sparkles, Film, Flame } from 'lucide-react';
import { UpcomingMovie } from '../types/movie';
import { UPCOMING_MOVIES, INDUSTRY_UPDATES } from '../data/curatedMovies';

interface UpcomingSectionProps {
  onPlayTrailer: (movie: UpcomingMovie) => void;
  onOpenDetails: (movie: UpcomingMovie) => void;
  watchlistMovieIds: Set<string>;
  onToggleWatchlist: (movie: UpcomingMovie) => void;
}

export const UpcomingSection: React.FC<UpcomingSectionProps> = ({
  onPlayTrailer,
  onOpenDetails,
  watchlistMovieIds,
  onToggleWatchlist
}) => {
  return (
    <section id="upcoming" className="relative py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-4 border-b border-white/10 text-left">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-300 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-[#e11d48]" />
            <span>Upcoming Releases · Theatrical Horizon</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-cinematic text-white tracking-tight">
            Upcoming Releases & Cinema Wire
          </h2>
          <p className="text-sm text-purple-100/70 mt-1">
            Anticipated theatrical countdowns, IMAX 70mm premieres, and global festival dispatches.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-purple-200/70 font-mono">
          <Film className="w-4 h-4 text-rose-400" />
          <span>{UPCOMING_MOVIES.length} Major Premieres Tracked</span>
        </div>
      </div>

      {/* Featured Upcoming Blockbusters Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {UPCOMING_MOVIES.map((upcoming) => {
          const isBookmarked = watchlistMovieIds.has(upcoming.id);

          return (
            <div
              key={upcoming.id}
              className="group relative flex flex-col bg-[#10081e]/75 border border-purple-400/15 hover:border-rose-400/50 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[0_18px_45px_rgba(136,19,55,0.25)] text-left"
            >
              {/* Media Still */}
              <div
                onClick={() => onOpenDetails(upcoming)}
                className="relative aspect-[16/10] w-full overflow-hidden bg-[#0a0514] cursor-pointer"
              >
                <img
                  src={upcoming.image}
                  alt={upcoming.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transform transition-transform duration-700 group-hover:scale-105 filter brightness-90 group-hover:brightness-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d0618] via-[#0d0618]/40 to-transparent" />

                {/* Format & Status */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-[#090512]/85 backdrop-blur-md rounded-md text-[11px] font-mono font-semibold text-rose-300 border border-rose-400/30">
                    {upcoming.format}
                  </span>
                  <span className="px-2 py-0.5 bg-black/70 backdrop-blur-md rounded-md text-[11px] text-purple-100/80 border border-white/10">
                    {upcoming.status}
                  </span>
                </div>

                {/* Anticipation Flame Score */}
                <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 bg-black/80 backdrop-blur-md rounded-md text-[11px] font-mono font-semibold text-rose-300 border border-rose-500/25 tabular-nums">
                  <Flame className="w-3.5 h-3.5 text-[#e11d48] fill-[#e11d48]" />
                  <span>{upcoming.anticipationScore}%</span>
                </div>

                {/* Release Countdown */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 bg-black/75 backdrop-blur-md rounded-lg text-white border border-white/10 font-mono">
                    <Calendar className="w-3.5 h-3.5 text-rose-400" />
                    <span>In {upcoming.countdownDays} Days</span>
                  </div>
                  <span className="text-[11px] text-purple-100/85 bg-black/75 backdrop-blur-md px-2 py-1 rounded-lg">
                    {upcoming.releaseDate}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                <div>
                  <div className="text-xs text-rose-300/90 font-medium mb-1">
                    {upcoming.genres.join(' · ')}
                  </div>
                  <h3
                    onClick={() => onOpenDetails(upcoming)}
                    className="text-lg sm:text-xl font-bold font-cinematic text-white tracking-tight cursor-pointer hover:text-rose-300 transition-colors line-clamp-1"
                  >
                    {upcoming.title}
                  </h3>
                  <p className="text-xs text-purple-200/65 mt-1">
                    Directed by {upcoming.director}
                  </p>
                  <p className="text-xs text-zinc-400 mt-2 line-clamp-3 leading-relaxed">
                    {upcoming.synopsis}
                  </p>
                  <p className="text-xs text-purple-200/50 mt-2 truncate">
                    Cast: {upcoming.cast.join(', ')}
                  </p>
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onPlayTrailer(upcoming)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#881337]/90 hover:bg-[#e11d48] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Teaser Trailer</span>
                  </button>

                  <button
                    onClick={() => onToggleWatchlist(upcoming)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                      isBookmarked
                        ? 'bg-purple-500/25 border-purple-400/50 text-purple-100'
                        : 'bg-white/5 border-white/15 text-zinc-200 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {isBookmarked ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5 text-rose-400" />
                        <span>Anticipated</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>Track Release</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Festival & Industry Wire */}
      <div className="mt-12 bg-[#10081e]/60 border border-purple-400/15 rounded-2xl p-6">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-rose-400" />
            <h3 className="text-xs uppercase tracking-wider font-semibold text-purple-100">
              Cinema Wire & Festival Bulletin
            </h3>
          </div>
          <span className="text-xs text-purple-200/60 font-mono">Global Circuit</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {INDUSTRY_UPDATES.map((update, idx) => (
            <div
              key={idx}
              className="p-3.5 bg-white/[0.03] border border-white/10 rounded-xl space-y-1.5 hover:border-rose-400/35 transition-colors text-left"
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-mono text-rose-300 font-semibold">{update.tag}</span>
                <span className="text-purple-200/50">{update.date}</span>
              </div>
              <p className="text-xs text-zinc-300 leading-snug">{update.headline}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
