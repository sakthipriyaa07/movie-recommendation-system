import React, { useEffect } from 'react';
import { X, ExternalLink, Film, Volume2 } from 'lucide-react';
import { Movie, UpcomingMovie } from '../types/movie';
import { PLATFORM_INFO } from '../utils/streaming';

interface TrailerModalProps {
  movie: Movie | UpcomingMovie | null;
  isOpen: boolean;
  onClose: () => void;
}

export const TrailerModal: React.FC<TrailerModalProps> = ({ movie, isOpen, onClose }) => {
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

  if (!isOpen || !movie) return null;

  const isDirectId = movie.trailerYoutubeId && !movie.trailerYoutubeId.includes(' ');
  const embedUrl = isDirectId
    ? `https://www.youtube-nocookie.com/embed/${movie.trailerYoutubeId}?autoplay=1&rel=0&modestbranding=1`
    : `https://www.youtube-nocookie.com/embed?listType=search&list=${encodeURIComponent(movie.title + ' official trailer')}&autoplay=1`;

  const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(movie.title + ' official trailer')}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${movie.title} Trailer`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-8 bg-[#040208]/90 backdrop-blur-lg animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-[#0d0618] border border-purple-400/20 rounded-2xl overflow-hidden shadow-[0_24px_80px_rgba(136,19,55,0.28)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#140924]/80">
          <div className="flex items-center gap-3 min-w-0">
            <Film className="w-5 h-5 text-rose-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-semibold text-white tracking-wide truncate">
                {movie.title}
              </h2>
              <p className="text-xs text-purple-200/70 truncate">
                Official Theatrical Trailer · Directed by {movie.director}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={youtubeSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-purple-100 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors"
            >
              Watch on YouTube
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={onClose}
              className="p-2 text-zinc-400 hover:text-white hover:bg-[#881337]/70 rounded-lg transition-colors cursor-pointer"
              aria-label="Close trailer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Video Player 16:9 */}
        <div className="relative aspect-video w-full bg-black">
          <iframe
            src={embedUrl}
            title={`${movie.title} Official Trailer`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 w-full h-full border-0"
          />
        </div>

        {/* Streaming & Info Footer */}
        <div className="p-4 sm:p-5 bg-[#120822]/90 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-purple-200/70">
            <Volume2 className="w-4 h-4 text-rose-400 shrink-0" />
            <span>Theater Quality 4K · Dolby Atmos Sound</span>
          </div>

          {movie.streamingOptions && movie.streamingOptions.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-purple-200/60 font-medium">Available on:</span>
              {movie.streamingOptions.slice(0, 3).map((option) => {
                const info = PLATFORM_INFO[option.platform] || PLATFORM_INFO['Apple TV+'];
                return (
                  <a
                    key={option.platform}
                    href={option.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border ${info.bg} ${info.text} ${info.border} transition-colors`}
                  >
                    <span>{option.platform}</span>
                    <ExternalLink className="w-3 h-3 opacity-70" />
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
