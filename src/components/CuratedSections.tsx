import React, { useState, useMemo } from 'react';
import {
  Flame,
  Sparkles,
  Award,
  Clock,
  Gem,
  Globe,
  Compass,
  Heart,
  LayoutGrid,
  RectangleHorizontal
} from 'lucide-react';
import { Movie } from '../types/movie';
import { MovieCard } from './MovieCard';
import { HomeSectionsResponse } from '../services/movieApi';

interface CuratedSectionsProps {
  allMovies: Movie[];
  sectionsData: HomeSectionsResponse | null;
  personalizedRecommendations: Movie[];
  onPlayTrailer: (movie: Movie) => void;
  onOpenDetails: (movie: Movie) => void;
  watchlistMovieIds: Set<string>;
  onToggleWatchlist: (movie: Movie) => void;
  referenceMovie: Movie;
  onSelectReferenceMovie: (movie: Movie) => void;
}

const REGIONAL_TABS = ['All', 'Hollywood', 'Bollywood', 'Kollywood', 'Tollywood', 'Malayalam'];
const INTERNATIONAL_TABS = ['All', 'Korean', 'Japanese', 'International'];

export const CuratedSections: React.FC<CuratedSectionsProps> = ({
  allMovies,
  sectionsData,
  personalizedRecommendations,
  onPlayTrailer,
  onOpenDetails,
  watchlistMovieIds,
  onToggleWatchlist,
  referenceMovie,
  onSelectReferenceMovie
}) => {
  const [cardFormat, setCardFormat] = useState<'2:3' | '16:9'>('2:3');
  const [regionalTab, setRegionalTab] = useState<string>('All');
  const [internationalTab, setInternationalTab] = useState<string>('All');

  const trendingNow = useMemo(() => {
    if (sectionsData?.trendingNow?.length) return sectionsData.trendingNow.slice(0, 4);
    return allMovies.filter((m) => m.trendingRank).slice(0, 4);
  }, [sectionsData, allMovies]);

  const popularMovies = useMemo(() => {
    if (sectionsData?.popularMovies?.length) return sectionsData.popularMovies.slice(0, 4);
    return allMovies.filter((m) => m.isPopularThisWeek).slice(0, 4);
  }, [sectionsData, allMovies]);

  const topRatedMovies = useMemo(() => {
    if (sectionsData?.topRatedMovies?.length) return sectionsData.topRatedMovies.slice(0, 4);
    return [...allMovies].sort((a, b) => b.imdbRating - a.imdbRating).slice(0, 4);
  }, [sectionsData, allMovies]);

  const recentlyReleased = useMemo(() => {
    if (sectionsData?.recentlyReleased?.length) return sectionsData.recentlyReleased.slice(0, 4);
    return allMovies.filter((m) => m.year >= 2022).slice(0, 4);
  }, [sectionsData, allMovies]);

  const hiddenGems = useMemo(() => {
    if (sectionsData?.hiddenGems?.length) return sectionsData.hiddenGems.slice(0, 4);
    return allMovies.filter((m) => m.isHiddenGem).slice(0, 4);
  }, [sectionsData, allMovies]);

  const regionalCinema = useMemo(() => {
    const pool = sectionsData?.regionalCinema?.length
      ? [...sectionsData.regionalCinema, ...allMovies]
      : allMovies;

    const deduped = Array.from(new Map(pool.map((m) => [m.id, m])).values());
    if (regionalTab === 'All') {
      return deduped
        .filter((m) =>
          ['Hollywood', 'Bollywood', 'Kollywood', 'Tollywood', 'Malayalam'].includes(
            m.region || ''
          )
        )
        .slice(0, 8);
    }
    return deduped.filter((m) => m.region === regionalTab).slice(0, 4);
  }, [sectionsData, allMovies, regionalTab]);

  const internationalCinema = useMemo(() => {
    const pool = sectionsData?.internationalCinema?.length
      ? [...sectionsData.internationalCinema, ...allMovies]
      : allMovies;
    const deduped = Array.from(new Map(pool.map((m) => [m.id, m])).values());
    if (internationalTab === 'All') {
      return deduped
        .filter((m) => ['Korean', 'Japanese', 'International'].includes(m.region || ''))
        .slice(0, 4);
    }
    return deduped.filter((m) => m.region === internationalTab).slice(0, 4);
  }, [sectionsData, allMovies, internationalTab]);

  const recommendedForYou = useMemo(() => {
    if (personalizedRecommendations.length > 0) {
      return personalizedRecommendations.filter((m) => m.id !== referenceMovie.id).slice(0, 4);
    }
    return allMovies
      .filter(
        (m) =>
          m.id !== referenceMovie.id &&
          m.genres.some((g) => referenceMovie.genres.includes(g))
      )
      .slice(0, 4);
  }, [personalizedRecommendations, allMovies, referenceMovie]);

  const gridClass =
    cardFormat === '2:3'
      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'
      : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-20 text-left">
      {/* Discovery Format Control Bar */}
      <div className="p-4 sm:p-5 bg-[#10081e]/80 backdrop-blur-md border border-purple-400/15 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Globe className="w-5 h-5 text-rose-400 shrink-0" />
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white tracking-wide">
              Curated Discovery Galleries
            </h3>
            <p className="text-xs text-purple-200/65">
              Trending highlights, top-rated classics, hidden gems, and regional cinema worldwide
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#07040e] border border-white/10 rounded-xl self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setCardFormat('2:3')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              cardFormat === '2:3'
                ? 'bg-[#881337] text-white font-semibold shadow-sm'
                : 'text-purple-200/65 hover:text-white'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Movie Posters</span>
          </button>
          <button
            type="button"
            onClick={() => setCardFormat('16:9')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              cardFormat === '16:9'
                ? 'bg-[#881337] text-white font-semibold shadow-sm'
                : 'text-purple-200/65 hover:text-white'
            }`}
          >
            <RectangleHorizontal className="w-3.5 h-3.5" />
            <span>Widescreen</span>
          </button>
        </div>
      </div>

      {/* 1. TRENDING NOW */}
      <section id="trending-section" className="space-y-6">
        <div className="flex items-end justify-between border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-300 mb-1">
              <Flame className="w-3.5 h-3.5 text-[#e11d48]" />
              <span>Global Pulse · This Week</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-cinematic text-white tracking-tight">
              Trending Now
            </h2>
          </div>
        </div>
        <div className={gridClass}>
          {trendingNow.map((movie) => (
            <MovieCard
              key={`trending-${movie.id}`}
              movie={movie}
              aspectRatio={cardFormat}
              onPlayTrailer={onPlayTrailer}
              onOpenDetails={onOpenDetails}
              isInWatchlist={watchlistMovieIds.has(movie.id)}
              onToggleWatchlist={onToggleWatchlist}
            />
          ))}
        </div>
      </section>

      {/* 2. POPULAR MOVIES */}
      <section className="space-y-6">
        <div className="flex items-end justify-between border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>Audience Favorites</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-cinematic text-white tracking-tight">
              Popular Movies
            </h2>
          </div>
        </div>
        <div className={gridClass}>
          {popularMovies.map((movie) => (
            <MovieCard
              key={`popular-${movie.id}`}
              movie={movie}
              aspectRatio={cardFormat}
              onPlayTrailer={onPlayTrailer}
              onOpenDetails={onOpenDetails}
              isInWatchlist={watchlistMovieIds.has(movie.id)}
              onToggleWatchlist={onToggleWatchlist}
            />
          ))}
        </div>
      </section>

      {/* 3. TOP RATED MOVIES */}
      <section id="top-rated-section" className="space-y-6">
        <div className="flex items-end justify-between border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300 mb-1">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>Critical Acclaim & All-Time Greats</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-cinematic text-white tracking-tight">
              Top Rated Movies
            </h2>
          </div>
        </div>
        <div className={gridClass}>
          {topRatedMovies.map((movie) => (
            <MovieCard
              key={`toprated-${movie.id}`}
              movie={movie}
              aspectRatio={cardFormat}
              onPlayTrailer={onPlayTrailer}
              onOpenDetails={onOpenDetails}
              isInWatchlist={watchlistMovieIds.has(movie.id)}
              onToggleWatchlist={onToggleWatchlist}
            />
          ))}
        </div>
      </section>

      {/* 4. RECOMMENDED FOR YOU / BECAUSE YOU WATCHED [X] */}
      <section className="p-6 sm:p-8 bg-gradient-to-br from-[#17092b]/90 via-[#10061d]/90 to-[#220718]/75 border border-purple-400/20 rounded-3xl space-y-6 shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-300 mb-1">
              <Heart className="w-3.5 h-3.5 fill-[#e11d48] text-[#e11d48]" />
              <span>CountVectorizer · Cosine Similarity Engine</span>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-2xl sm:text-3xl font-bold font-cinematic text-white tracking-tight">
                Recommended For You · Because You Watched
              </h2>
              <select
                aria-label="Choose reference film"
                value={referenceMovie.id}
                onChange={(e) => {
                  const found = allMovies.find((m) => m.id === e.target.value);
                  if (found) onSelectReferenceMovie(found);
                }}
                className="bg-[#090512] border border-rose-400/40 text-rose-200 font-cinematic font-bold text-base sm:text-lg rounded-xl px-3 py-1.5 focus:outline-none focus:border-rose-400 cursor-pointer"
              >
                {allMovies.map((m) => (
                  <option key={m.id} value={m.id} className="bg-[#090512] text-white font-sans text-sm">
                    {m.title} ({m.region || 'Cinema'})
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs text-purple-100/70 mt-1.5">
              Ranked by cosine similarity over genres, director, cast, writers, language, and thematic synopsis matching{' '}
              <span className="text-white font-semibold">{referenceMovie.title}</span>.
            </p>
          </div>
        </div>

        <div className={gridClass}>
          {recommendedForYou.map((movie) => (
            <MovieCard
              key={`recfor-${movie.id}`}
              movie={movie}
              aspectRatio={cardFormat}
              onPlayTrailer={onPlayTrailer}
              onOpenDetails={onOpenDetails}
              isInWatchlist={watchlistMovieIds.has(movie.id)}
              onToggleWatchlist={onToggleWatchlist}
            />
          ))}
        </div>
      </section>

      {/* 5. RECENTLY RELEASED */}
      <section className="space-y-6">
        <div className="flex items-end justify-between border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-300 mb-1">
              <Clock className="w-3.5 h-3.5 text-rose-400" />
              <span>Fresh Digital & Theatrical Premieres</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-cinematic text-white tracking-tight">
              Recently Released
            </h2>
          </div>
        </div>
        <div className={gridClass}>
          {recentlyReleased.map((movie) => (
            <MovieCard
              key={`recent-${movie.id}`}
              movie={movie}
              aspectRatio={cardFormat}
              onPlayTrailer={onPlayTrailer}
              onOpenDetails={onOpenDetails}
              isInWatchlist={watchlistMovieIds.has(movie.id)}
              onToggleWatchlist={onToggleWatchlist}
            />
          ))}
        </div>
      </section>

      {/* 6. HIDDEN GEMS */}
      <section className="space-y-6">
        <div className="flex items-end justify-between border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300 mb-1">
              <Gem className="w-3.5 h-3.5 text-purple-400" />
              <span>Underseen & Critically Revered</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-cinematic text-white tracking-tight">
              Hidden Gems
            </h2>
          </div>
        </div>
        <div className={gridClass}>
          {hiddenGems.map((movie) => (
            <MovieCard
              key={`gem-${movie.id}`}
              movie={movie}
              aspectRatio={cardFormat}
              onPlayTrailer={onPlayTrailer}
              onOpenDetails={onOpenDetails}
              isInWatchlist={watchlistMovieIds.has(movie.id)}
              onToggleWatchlist={onToggleWatchlist}
            />
          ))}
        </div>
      </section>

      {/* 7. REGIONAL CINEMA */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-300 mb-1">
              <Compass className="w-3.5 h-3.5 text-[#e11d48]" />
              <span>Hollywood · Bollywood · Kollywood · Tollywood · Malayalam</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-cinematic text-white tracking-tight">
              Regional Cinema
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#10081e] border border-purple-400/20 rounded-xl overflow-x-auto">
            {REGIONAL_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRegionalTab(tab)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  regionalTab === tab
                    ? 'bg-[#881337] text-white'
                    : 'text-purple-200/70 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className={gridClass}>
          {regionalCinema.map((movie) => (
            <MovieCard
              key={`regional-${regionalTab}-${movie.id}`}
              movie={movie}
              aspectRatio={cardFormat}
              onPlayTrailer={onPlayTrailer}
              onOpenDetails={onOpenDetails}
              isInWatchlist={watchlistMovieIds.has(movie.id)}
              onToggleWatchlist={onToggleWatchlist}
            />
          ))}
        </div>
      </section>

      {/* 8. INTERNATIONAL CINEMA */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300 mb-1">
              <Globe className="w-3.5 h-3.5 text-purple-400" />
              <span>Korean · Japanese · World Auteurs</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-cinematic text-white tracking-tight">
              International Cinema
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#10081e] border border-purple-400/20 rounded-xl overflow-x-auto">
            {INTERNATIONAL_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setInternationalTab(tab)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  internationalTab === tab
                    ? 'bg-[#881337] text-white'
                    : 'text-purple-200/70 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className={gridClass}>
          {internationalCinema.map((movie) => (
            <MovieCard
              key={`intl-${internationalTab}-${movie.id}`}
              movie={movie}
              aspectRatio={cardFormat}
              onPlayTrailer={onPlayTrailer}
              onOpenDetails={onOpenDetails}
              isInWatchlist={watchlistMovieIds.has(movie.id)}
              onToggleWatchlist={onToggleWatchlist}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
