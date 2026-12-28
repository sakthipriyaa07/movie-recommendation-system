import React, { useState, useEffect } from 'react';
import { Star, Film } from 'lucide-react';
import { Movie } from '../types/movie';

interface MoviePosterArtProps {
  movie: Movie;
  aspectRatio?: '2:3' | '16:9';
  className?: string;
}

export const MoviePosterArt: React.FC<MoviePosterArtProps> = ({
  movie,
  aspectRatio = '2:3',
  className = ''
}) => {
  const [imgError, setImgError] = useState(false);

  const imageSrc =
    aspectRatio === '2:3'
      ? movie.poster
      : movie.backdrop || movie.poster;

  useEffect(() => {
    setImgError(false);
  }, [movie.id, imageSrc]);

  const showImage = Boolean(!imgError && imageSrc);

  return (
    <div
      className={`relative w-full overflow-hidden select-none bg-[#0a0514] ${
        aspectRatio === '2:3' ? 'aspect-[2/3]' : 'aspect-video'
      } ${className}`}
    >
      {/* Clean Unavailable Poster Placeholder (never uses unrelated images) */}
      {!showImage && (
        <div className="absolute inset-0 bg-gradient-to-b from-[#1b0d33] via-[#100720] to-[#06040b] p-4 sm:p-5 flex flex-col justify-between text-center overflow-hidden">
          <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono text-purple-200/60 uppercase">
            <span>{movie.region || 'Cinema'}</span>
            {movie.year > 0 && (
              <>
                <span>·</span>
                <span>{movie.year}</span>
              </>
            )}
          </div>

          <div className="my-auto py-3 flex flex-col items-center justify-center space-y-2.5">
            <div className="p-3 rounded-2xl bg-white/[0.04] border border-purple-400/20">
              <Film className="w-7 h-7 text-rose-300/75" />
            </div>
            <h2 className="text-base sm:text-lg font-cinematic font-bold leading-snug text-balance text-white line-clamp-3">
              {movie.title}
            </h2>
            <span className="text-[10px] font-mono uppercase tracking-widest text-purple-200/50">
              Poster Unavailable
            </span>
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-purple-200/70 font-mono">
            <div className="flex items-center gap-1 text-amber-300 font-semibold tabular-nums">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>{movie.imdbRating > 0 ? movie.imdbRating : 'NR'}</span>
            </div>
            <span className="uppercase tracking-wider text-[9px] text-purple-200/50">TMDB</span>
          </div>
        </div>
      )}

      {/* Official TMDB Poster Image */}
      {showImage && (
        <img
          key={imageSrc}
          src={imageSrc}
          alt={`${movie.title} Poster`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
        />
      )}

      {/* Subtle Vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#06040b]/85 via-transparent to-black/20 pointer-events-none" />
      <div className="absolute inset-0 ring-1 ring-inset ring-white/10 pointer-events-none" />
    </div>
  );
};
