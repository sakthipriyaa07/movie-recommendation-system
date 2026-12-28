import React, { useState, useEffect } from 'react';
import { X, Bookmark, Play, CheckCircle2, Circle, Star, Trash2, ExternalLink, Download, Film, Edit3, Tv } from 'lucide-react';
import { WatchlistItem, Movie, UpcomingMovie } from '../types/movie';
import { PLATFORM_INFO } from '../utils/streaming';

interface WatchlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  watchlist: WatchlistItem[];
  onRemoveItem: (movieId: string) => void;
  onToggleWatched: (movieId: string) => void;
  onUpdateRating: (movieId: string, rating: number) => void;
  onUpdateNotes: (movieId: string, notes: string) => void;
  onPlayTrailer: (movie: Movie | UpcomingMovie) => void;
}

export const WatchlistDrawer: React.FC<WatchlistDrawerProps> = ({
  isOpen,
  onClose,
  watchlist,
  onRemoveItem,
  onToggleWatched,
  onUpdateRating,
  onUpdateNotes,
  onPlayTrailer
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'unwatched' | 'watched' | 'upcoming'>('all');
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [tempNotes, setTempNotes] = useState('');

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

  if (!isOpen) return null;

  const filteredItems = watchlist.filter((item) => {
    if (activeTab === 'unwatched') return !item.watched && !item.isUpcoming;
    if (activeTab === 'watched') return item.watched;
    if (activeTab === 'upcoming') return item.isUpcoming;
    return true;
  });

  const exportWatchlist = () => {
    const text = watchlist
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.title} (${item.year}) - Dir: ${item.director} | Status: ${
            item.watched ? `Watched (Rating: ${item.userRating}/5)` : 'Want to Watch'
          }${item.notes ? ` | Notes: "${item.notes}"` : ''}`
      )
      .join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cineverse-watchlist-${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="My Cinema Watchlist"
      className="fixed inset-0 z-50 flex justify-end bg-[#040208]/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-gradient-to-b from-[#120822] via-[#0a0514] to-[#06040b] border-l border-purple-400/20 h-full flex flex-col shadow-2xl text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between gap-4 bg-[#160a2a]/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#881337]/30 border border-rose-400/30 text-rose-300 rounded-xl">
              <Bookmark className="w-5 h-5 fill-rose-400 text-rose-400" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold font-cinematic text-white tracking-wide">
                My Cinema Watchlist
              </h2>
              <p className="text-xs text-purple-200/70">
                {watchlist.length} {watchlist.length === 1 ? 'title' : 'titles'} curated · Saved locally
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {watchlist.length > 0 && (
              <button
                onClick={exportWatchlist}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-purple-100 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors cursor-pointer"
                title="Export as Text"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-zinc-400 hover:text-white hover:bg-[#881337]/60 rounded-lg transition-colors cursor-pointer"
              aria-label="Close watchlist"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter Segmented Control */}
        <div className="px-5 py-3 border-b border-white/10 bg-[#0b0614] flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'all', label: `All (${watchlist.length})` },
            {
              id: 'unwatched',
              label: `Unwatched (${watchlist.filter((w) => !w.watched && !w.isUpcoming).length})`
            },
            {
              id: 'watched',
              label: `Watched (${watchlist.filter((w) => w.watched).length})`
            },
            {
              id: 'upcoming',
              label: `Upcoming (${watchlist.filter((w) => w.isUpcoming).length})`
            }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#881337] text-white font-semibold shadow-sm'
                  : 'text-purple-200/65 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Watchlist Items Scroll Area */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center p-6 space-y-3">
              <Film className="w-10 h-10 text-purple-300/30" />
              <div className="text-zinc-200 font-medium">No movies in this list</div>
              <p className="text-xs text-purple-200/60 max-w-sm">
                Explore recommendations by genre, actor, director, or favorite films and bookmark them to build your personal cinema queue.
              </p>
            </div>
          ) : (
            filteredItems.map((item) => (
              <div
                key={item.id}
                className="group relative bg-white/[0.03] border border-purple-400/15 rounded-xl p-4 transition-all hover:border-rose-400/40 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    {/* Watched Toggle Icon */}
                    {!item.isUpcoming ? (
                      <button
                        onClick={() => onToggleWatched(item.movieId)}
                        className="mt-0.5 text-zinc-500 hover:text-emerald-400 transition-colors shrink-0"
                        title={item.watched ? 'Mark as unwatched' : 'Mark as watched'}
                      >
                        {item.watched ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <Circle className="w-5 h-5" />
                        )}
                      </button>
                    ) : (
                      <div className="mt-0.5 px-1.5 py-0.5 bg-amber-500/10 border border-amber-500/30 text-[10px] text-amber-400 font-mono rounded shrink-0">
                        PREMIERE
                      </div>
                    )}

                    {/* Movie Info */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h4
                          className={`text-sm sm:text-base font-bold tracking-tight truncate ${
                            item.watched ? 'text-zinc-400 line-through' : 'text-white'
                          }`}
                        >
                          {item.title}
                        </h4>
                        <span className="text-xs text-zinc-500 font-mono">({item.year})</span>
                      </div>
                      <div className="text-xs text-zinc-400 mt-0.5">
                        <span>Dir. {item.director}</span>
                        <span className="text-zinc-600 mx-1.5">·</span>
                        <span>{item.genres.slice(0, 2).join(', ')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Top Right Quick Remove */}
                  <button
                    onClick={() => onRemoveItem(item.movieId)}
                    className="p-1 text-zinc-500 hover:text-rose-400 rounded transition-colors"
                    title="Remove from watchlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Rating Bar (if watched) */}
                {item.watched && (
                  <div className="flex items-center gap-2 pt-2 border-t border-zinc-800/60">
                    <span className="text-xs text-zinc-400">My Rating:</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => onUpdateRating(item.movieId, star)}
                          className="p-0.5 text-zinc-600 hover:text-amber-400 transition-colors"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              star <= item.userRating
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-zinc-700'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    {item.userRating > 0 && (
                      <span className="text-xs text-amber-400 font-mono tabular-nums">
                        {item.userRating}/5
                      </span>
                    )}
                  </div>
                )}

                {/* Personal Notes */}
                <div className="pt-2 border-t border-zinc-800/60">
                  {editingNotesId === item.movieId ? (
                    <div className="space-y-2">
                      <textarea
                        value={tempNotes}
                        onChange={(e) => setTempNotes(e.target.value)}
                        placeholder="Add personal notes (e.g. recommended by Sarah, watch in 4K)..."
                        className="w-full bg-[#090512] border border-purple-400/25 rounded-lg p-2 text-xs text-zinc-200 focus:outline-none focus:border-rose-400"
                        rows={2}
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setEditingNotesId(null)}
                          className="px-2.5 py-1 text-xs text-zinc-400 hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            onUpdateNotes(item.movieId, tempNotes);
                            setEditingNotesId(null);
                          }}
                          className="px-3 py-1 bg-[#881337] hover:bg-[#e11d48] text-white text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      {item.notes ? (
                        <p className="text-xs text-zinc-300 italic truncate">
                          "{item.notes}"
                        </p>
                      ) : (
                        <span className="text-xs text-zinc-500">No notes added</span>
                      )}
                      <button
                        onClick={() => {
                          setEditingNotesId(item.movieId);
                          setTempNotes(item.notes || '');
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-purple-200/70 hover:text-rose-300 transition-colors shrink-0 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>{item.notes ? 'Edit Note' : 'Add Note'}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Action Links & Streaming Options */}
                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <button
                    onClick={() =>
                      onPlayTrailer({
                        id: item.movieId,
                        title: item.title,
                        year: typeof item.year === 'number' ? item.year : 2024,
                        genres: item.genres,
                        director: item.director,
                        cast: item.cast,
                        synopsis: '',
                        runtime: '2h',
                        imdbRating: 8.0,
                        rottenTomatoes: 90,
                        maturityRating: 'PG-13',
                        trailerYoutubeId: item.trailerYoutubeId,
                        backdrop: item.backdrop,
                        poster: item.poster,
                        streamingOptions: item.streamingOptions
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-white bg-[#881337]/80 hover:bg-[#e11d48] rounded-lg transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Watch Trailer</span>
                  </button>

                  {/* Streaming badges */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {item.streamingOptions && item.streamingOptions.slice(0, 2).map((opt) => {
                      const info = PLATFORM_INFO[opt.platform] || PLATFORM_INFO['Apple TV+'];
                      return (
                        <a
                          key={opt.platform}
                          href={opt.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded border ${info.bg} ${info.text} ${info.border} transition-colors`}
                        >
                          <Tv className="w-3 h-3" />
                          <span>{opt.platform}</span>
                          <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
