import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { HeroCarousel } from './components/HeroCarousel';
import { CuratedSections } from './components/CuratedSections';
import { RecommendationEngine } from './components/RecommendationEngine';
import { MovieCard } from './components/MovieCard';
import { UpcomingSection } from './components/UpcomingSection';
import { WatchlistDrawer } from './components/WatchlistDrawer';
import { TrailerModal } from './components/TrailerModal';
import { PersonProfileModal } from './components/PersonProfileModal';
import { SearchResultsView, TopSearchFilters } from './components/SearchResultsView';
import { MovieDetailsView } from './components/MovieDetailsView';
import { Movie, UpcomingMovie, WatchlistItem, RecommendationQuery } from './types/movie';
import { CURATED_MOVIES } from './data/curatedMovies';
import { generateStreamingLinks } from './utils/streaming';
import {
  fetchHomeSections,
  discoverMovies,
  fetchRecommendations,
  fetchMovieDetails,
  HomeSectionsResponse
} from './services/movieApi';
import { Compass, Film, CheckCircle, ChevronLeft, ChevronRight, User } from 'lucide-react';

const STORAGE_KEY = 'cineverse_watchlist_v1';

type AppView = 'home' | 'search' | 'details';

interface SearchSessionState {
  query: string;
  searchType: 'all' | 'movie' | 'actor' | 'director';
  results: Movie[];
  isLoading: boolean;
  page: number;
  totalPages: number;
  totalResults: number;
  source: string;
  matchedPerson: {
    id: number;
    name: string;
    profileUrl?: string;
    knownForDepartment?: string;
  } | null;
}

export default function App() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load watchlist from localStorage', e);
    }
    const vikram = CURATED_MOVIES.find((m) => m.tmdbId === 743563) || CURATED_MOVIES[1];
    const dune = CURATED_MOVIES.find((m) => m.tmdbId === 693134) || CURATED_MOVIES[0];
    return [
      {
        id: 'initial-1',
        movieId: vikram.id,
        tmdbId: vikram.tmdbId,
        title: vikram.title,
        year: vikram.year,
        genres: vikram.genres,
        poster: vikram.poster,
        backdrop: vikram.backdrop,
        director: vikram.director,
        cast: vikram.cast,
        trailerYoutubeId: vikram.trailerYoutubeId,
        streamingOptions: vikram.streamingOptions,
        watched: true,
        userRating: 5,
        notes: 'Kamal Haasan and Anirudh score on another level.',
        addedAt: new Date().toISOString()
      },
      {
        id: 'initial-2',
        movieId: dune.id,
        tmdbId: dune.tmdbId,
        title: dune.title,
        year: dune.year,
        genres: dune.genres,
        poster: dune.poster,
        backdrop: dune.backdrop,
        director: dune.director,
        cast: dune.cast,
        trailerYoutubeId: dune.trailerYoutubeId,
        streamingOptions: dune.streamingOptions,
        watched: false,
        userRating: 5,
        notes: 'Experience in 4K HDR Atmos.',
        addedAt: new Date().toISOString()
      }
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(watchlist));
    } catch (e) {
      console.error('Failed to save watchlist to localStorage', e);
    }
  }, [watchlist]);

  // Dedicated Application View Navigation State (Home | Search Results | Movie Details)
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [previousView, setPreviousView] = useState<'home' | 'search'>('home');
  const [selectedMovie, setSelectedMovie] = useState<Movie | UpcomingMovie | null>(null);

  // Preserved Search Results Session State
  const [searchSession, setSearchSession] = useState<SearchSessionState>({
    query: '',
    searchType: 'all',
    results: [],
    isLoading: false,
    page: 1,
    totalPages: 1,
    totalResults: 0,
    source: 'tmdb',
    matchedPerson: null
  });
  const [topFilters, setTopFilters] = useState<TopSearchFilters>({
    genre: 'All',
    region: 'All',
    language: 'All',
    minYear: 0,
    sortBy: 'popularity.desc'
  });

  // Live TMDB / Backend Home Sections
  const [sectionsData, setSectionsData] = useState<HomeSectionsResponse | null>(null);
  useEffect(() => {
    fetchHomeSections().then((data) => {
      if (data) setSectionsData(data);
    });
  }, []);

  // Modals / Drawers State
  const [activeTrailerMovie, setActiveTrailerMovie] = useState<Movie | UpcomingMovie | null>(null);
  const [activePersonQuery, setActivePersonQuery] = useState<string | number | null>(null);
  const [isWatchlistOpen, setIsWatchlistOpen] = useState<boolean>(false);

  // Reference movie & Personalized Cosine Similarity Row
  const [referenceMovie, setReferenceMovie] = useState<Movie>(() => {
    return CURATED_MOVIES.find((m) => m.tmdbId === 150689) || CURATED_MOVIES[0];
  });
  const [personalizedRecs, setPersonalizedRecs] = useState<Movie[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetchRecommendations({
      mode: 'movie',
      movieName: referenceMovie.title,
      watchlistTitles: watchlist.map((w) => w.title)
    }).then((res) => {
      if (!cancelled && res?.recommendations?.length) {
        setPersonalizedRecs(res.recommendations);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [referenceMovie, watchlist]);

  // Trending Carousel Movies
  const trendingCarouselMovies = useMemo(() => {
    if (sectionsData?.trendingNow?.length) {
      return sectionsData.trendingNow.slice(0, 6);
    }
    return CURATED_MOVIES.slice(0, 6);
  }, [sectionsData]);

  // Homepage Inline Discovery Filters State
  const [activeQuery, setActiveQuery] = useState<RecommendationQuery>({
    mode: 'genre',
    selectedGenre: 'All',
    region: 'All',
    language: 'All',
    sortBy: 'popularity.desc',
    page: 1
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, totalResults: 0 });
  const [matchedPerson, setMatchedPerson] = useState<{
    id: number;
    name: string;
    profileUrl?: string;
    knownForDepartment?: string;
  } | null>(null);
  const [resultSource, setResultSource] = useState<string>('tmdb');
  const [notificationToast, setNotificationToast] = useState<string | null>(null);

  // Request sequence refs to prevent stale search overwrites
  const searchReqIdRef = useRef(0);
  const recReqIdRef = useRef(0);

  // Scroll Refs for Homepage Sections
  const recommendationsRef = useRef<HTMLDivElement>(null);
  const upcomingRef = useRef<HTMLDivElement>(null);

  // Load real TMDB popular discovery results on initial mount instead of fake local posters
  useEffect(() => {
    const reqId = ++recReqIdRef.current;
    discoverMovies({ sortBy: 'popularity.desc', page: 1 }).then((resp) => {
      if (reqId !== recReqIdRef.current) return;
      if (resp?.results?.length) {
        setRecommendations(resp.results);
        setPagination({
          page: resp.page,
          totalPages: resp.totalPages,
          totalResults: resp.totalResults
        });
        setResultSource(resp.source);
      } else {
        setRecommendations(CURATED_MOVIES.slice(0, 8));
        setPagination({ page: 1, totalPages: 1, totalResults: CURATED_MOVIES.length });
        setResultSource('curated');
      }
      setIsLoading(false);
    });
  }, []);

  const watchlistMovieIds = useMemo(() => {
    return new Set(watchlist.map((item) => item.movieId));
  }, [watchlist]);

  const showToast = (message: string) => {
    setNotificationToast(message);
    setTimeout(() => setNotificationToast(null), 2800);
  };

  // Watchlist Handlers
  const handleToggleWatchlist = (item: Movie | UpcomingMovie) => {
    const isUpcoming = 'releaseDate' in item && !('year' in item);
    const movieId = item.id;

    if (watchlistMovieIds.has(movieId)) {
      setWatchlist((prev) => prev.filter((w) => w.movieId !== movieId));
      showToast(`Removed "${item.title}" from watchlist`);
    } else {
      const newItem: WatchlistItem = {
        id: `wl-${Date.now()}-${movieId}`,
        movieId,
        tmdbId: item.tmdbId,
        title: item.title,
        year: 'year' in item ? item.year : (item as UpcomingMovie).releaseDate,
        genres: item.genres,
        poster: 'poster' in item && item.poster ? item.poster : (item as UpcomingMovie).image || '',
        backdrop: 'backdrop' in item && item.backdrop ? item.backdrop : (item as UpcomingMovie).image || '',
        director: item.director,
        cast: item.cast || [],
        trailerYoutubeId: item.trailerYoutubeId,
        streamingOptions: item.streamingOptions || generateStreamingLinks(item.title),
        watched: false,
        userRating: 0,
        notes: isUpcoming ? 'Anticipated theatrical premiere' : '',
        addedAt: new Date().toISOString(),
        isUpcoming,
        releaseDate: isUpcoming ? (item as UpcomingMovie).releaseDate : undefined
      };
      setWatchlist((prev) => [newItem, ...prev]);
      showToast(`Added "${item.title}" to watchlist`);
    }
  };

  const handleRemoveWatchlistItem = (movieId: string) => {
    const item = watchlist.find((w) => w.movieId === movieId);
    setWatchlist((prev) => prev.filter((w) => w.movieId !== movieId));
    if (item) showToast(`Removed "${item.title}" from watchlist`);
  };

  const handleToggleWatched = (movieId: string) => {
    setWatchlist((prev) =>
      prev.map((item) => {
        if (item.movieId === movieId) {
          const newStatus = !item.watched;
          showToast(newStatus ? `Marked "${item.title}" as watched` : `Marked "${item.title}" as unwatched`);
          return { ...item, watched: newStatus };
        }
        return item;
      })
    );
  };

  const handleUpdateRating = (movieId: string, rating: number) => {
    setWatchlist((prev) =>
      prev.map((item) => (item.movieId === movieId ? { ...item, userRating: rating } : item))
    );
  };

  const handleUpdateNotes = (movieId: string, notes: string) => {
    setWatchlist((prev) =>
      prev.map((item) => (item.movieId === movieId ? { ...item, notes } : item))
    );
  };

  // Dedicated Search Results Navigation (No Homepage Scrolling)
  const executeSearch = async (term: string, page = 1, overrideFilters?: TopSearchFilters) => {
    const cleaned = term.trim();
    const activeFilters = overrideFilters || topFilters;
    const hasFilterActive =
      activeFilters.genre !== 'All' ||
      activeFilters.region !== 'All' ||
      activeFilters.language !== 'All' ||
      activeFilters.minYear > 0 ||
      activeFilters.sortBy !== 'popularity.desc';

    if (!cleaned && !hasFilterActive) return;

    const reqId = ++searchReqIdRef.current;

    setCurrentView('search');
    window.scrollTo({ top: 0 });

    setSearchSession((prev) => ({
      ...prev,
      query: cleaned,
      searchType: 'all',
      isLoading: true,
      page
    }));

    const resp = await discoverMovies({
      query: cleaned || undefined,
      searchType: 'all',
      genre: activeFilters.genre,
      region: activeFilters.region,
      language: activeFilters.language,
      minYear: activeFilters.minYear > 0 ? activeFilters.minYear : undefined,
      sortBy: activeFilters.sortBy,
      page
    });

    if (reqId !== searchReqIdRef.current) return;

    if (resp) {
      setSearchSession({
        query: cleaned,
        searchType: 'all',
        results: resp.results,
        isLoading: false,
        page: resp.page,
        totalPages: resp.totalPages,
        totalResults: resp.totalResults,
        source: resp.source,
        matchedPerson: resp.matchedPerson || null
      });
    } else {
      setSearchSession({
        query: cleaned,
        searchType: 'all',
        results: [],
        isLoading: false,
        page: 1,
        totalPages: 1,
        totalResults: 0,
        source: 'tmdb',
        matchedPerson: null
      });
    }
  };

  const handleApplyTopFilters = (nextFilters: TopSearchFilters) => {
    setTopFilters(nextFilters);
    const activeQueryText = currentView === 'search' ? searchSession.query : '';
    const hasAnyFilter =
      nextFilters.genre !== 'All' ||
      nextFilters.region !== 'All' ||
      nextFilters.language !== 'All' ||
      nextFilters.minYear > 0 ||
      nextFilters.sortBy !== 'popularity.desc';

    if (activeQueryText || hasAnyFilter) {
      executeSearch(activeQueryText, 1, nextFilters);
    } else if (currentView === 'search') {
      executeSearch('', 1, nextFilters);
    }
  };

  // Dedicated Movie Details Navigation
  const handleOpenDetails = (movie: Movie | UpcomingMovie) => {
    if (currentView !== 'details') {
      setPreviousView(currentView === 'search' ? 'search' : 'home');
    }
    setSelectedMovie(movie);
    setCurrentView('details');
    window.scrollTo({ top: 0 });
  };

  const handleBackToSearch = () => {
    setCurrentView('search');
    window.scrollTo({ top: 0 });
  };

  const handleBackToHome = () => {
    setCurrentView('home');
    window.scrollTo({ top: 0 });
  };

  // Homepage Inline Recommendation / Filter Engine
  const handleRecommendationSearch = async (query: RecommendationQuery) => {
    const reqId = ++recReqIdRef.current;
    setActiveQuery(query);
    setIsLoading(true);
    setMatchedPerson(null);

    try {
      if ((query.mode === 'movie' && query.movieName) || (query.mode === 'prompt' && query.customPrompt)) {
        const recResp = await fetchRecommendations({
          ...query,
          watchlistTitles: watchlist.map((w) => w.title)
        });
        if (reqId !== recReqIdRef.current) return;
        if (recResp) {
          setRecommendations(recResp.recommendations || []);
          setResultSource(recResp.source);
          setPagination({
            page: 1,
            totalPages: 1,
            totalResults: (recResp.recommendations || []).length
          });
          setIsLoading(false);
          return;
        }
      }

      const searchText =
        query.mode === 'actor'
          ? query.actorName
          : query.mode === 'director'
          ? query.directorName
          : query.mode === 'movie'
          ? query.movieName
          : undefined;

      const searchType =
        query.mode === 'actor'
          ? 'actor'
          : query.mode === 'director'
          ? 'director'
          : query.mode === 'movie'
          ? 'movie'
          : 'all';

      const discoverResp = await discoverMovies({
        query: searchText,
        searchType,
        genre: query.selectedGenre,
        region: query.region,
        language: query.language,
        minYear: query.minYear,
        maxYear: query.maxYear,
        sortBy: query.sortBy,
        page: query.page || 1
      });

      if (reqId !== recReqIdRef.current) return;

      if (discoverResp) {
        setRecommendations(discoverResp.results);
        setPagination({
          page: discoverResp.page,
          totalPages: discoverResp.totalPages,
          totalResults: discoverResp.totalResults
        });
        setMatchedPerson(discoverResp.matchedPerson || null);
        setResultSource(discoverResp.source);
        setIsLoading(false);
        return;
      }
    } catch (err) {
      console.warn('Discovery request error:', err);
    }

    if (reqId !== recReqIdRef.current) return;
    setRecommendations([]);
    setPagination({ page: 1, totalPages: 1, totalResults: 0 });
    setResultSource('tmdb');
    setIsLoading(false);
  };

  // Navbar Navigation Handler (switches back to Home cleanly if on Search/Details)
  const handleNavigateSection = (section: 'home' | 'explore' | 'trending' | 'top-rated' | 'genres') => {
    setCurrentView('home');

    if (section === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (section === 'genres') {
      setActiveQuery((prev) => ({ ...prev, mode: 'genre' }));
    }

    setTimeout(() => {
      if (section === 'explore' || section === 'genres') {
        recommendationsRef.current?.scrollIntoView({ behavior: 'smooth' });
      } else if (section === 'trending') {
        document.getElementById('trending-section')?.scrollIntoView({ behavior: 'smooth' });
      } else if (section === 'top-rated') {
        document.getElementById('top-rated-section')?.scrollIntoView({ behavior: 'smooth' });
      }
    }, 60);
  };

  // Open Movie Details from Person Filmography
  const handleOpenMovieById = async (movieId: string) => {
    const local = CURATED_MOVIES.find((m) => m.id === movieId);
    if (local) {
      handleOpenDetails(local);
      return;
    }
    const fetched = await fetchMovieDetails(movieId);
    if (fetched) {
      handleOpenDetails(fetched);
    }
  };

  const scrollToUpcoming = () => {
    setCurrentView('home');
    setTimeout(() => {
      upcomingRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <div className="min-h-screen bg-[#06040b] text-slate-100 selection:bg-[#881337]/60 selection:text-white relative">
      {/* Subtle Ambient Background Gradient */}
      <div
        className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_rgba(88,28,135,0.16),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(136,19,55,0.14),_transparent_50%)]"
        aria-hidden="true"
      />

      {/* Toast Notification */}
      {notificationToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 bg-[#140826] border border-rose-400/35 text-white rounded-xl shadow-2xl animate-in slide-in-from-bottom-2 duration-200">
          <CheckCircle className="w-4 h-4 text-rose-400" />
          <span className="text-xs sm:text-sm font-medium">{notificationToast}</span>
        </div>
      )}

      {/* Persistent Top Navigation Bar */}
      <Navbar
        watchlistCount={watchlist.length}
        onOpenWatchlist={() => setIsWatchlistOpen(true)}
        onNavigateSection={handleNavigateSection}
        onGlobalSearch={(term, filters) => executeSearch(term, 1, filters)}
        onPlayTrailer={(movie) => setActiveTrailerMovie(movie)}
        onOpenDetails={handleOpenDetails}
        watchlistMovieIds={watchlistMovieIds}
        onToggleWatchlist={handleToggleWatchlist}
        topFilters={topFilters}
        onApplyTopFilters={handleApplyTopFilters}
      />

      {/* VIEW 1: DEDICATED SEARCH RESULTS PAGE */}
      {currentView === 'search' && (
        <SearchResultsView
          query={searchSession.query}
          results={searchSession.results}
          isLoading={searchSession.isLoading}
          page={searchSession.page}
          totalPages={searchSession.totalPages}
          totalResults={searchSession.totalResults}
          source={searchSession.source}
          filters={topFilters}
          matchedPerson={searchSession.matchedPerson}
          watchlistMovieIds={watchlistMovieIds}
          onBackToHome={handleBackToHome}
          onSelectMovie={handleOpenDetails}
          onPlayTrailer={(movie) => setActiveTrailerMovie(movie)}
          onToggleWatchlist={handleToggleWatchlist}
          onPageChange={(nextPage) => executeSearch(searchSession.query, nextPage)}
          onSelectPerson={(idOrName) => setActivePersonQuery(idOrName)}
          onFilterChange={handleApplyTopFilters}
        />
      )}

      {/* VIEW 2: DEDICATED MOVIE DETAILS PAGE */}
      {currentView === 'details' && selectedMovie && (
        <MovieDetailsView
          movie={selectedMovie}
          previousView={previousView}
          previousSearchQuery={searchSession.query}
          onBackToSearch={previousView === 'search' ? handleBackToSearch : undefined}
          onBackToHome={handleBackToHome}
          onPlayTrailer={(movie) => setActiveTrailerMovie(movie)}
          isInWatchlist={watchlistMovieIds.has(selectedMovie.id)}
          onToggleWatchlist={handleToggleWatchlist}
          onSelectPerson={(idOrName) => setActivePersonQuery(idOrName)}
          onSelectMovie={handleOpenDetails}
        />
      )}

      {/* VIEW 3: CINEMATIC HOMEPAGE */}
      {currentView === 'home' && (
        <>
          <HeroCarousel
            movies={trendingCarouselMovies}
            onPlayTrailer={(movie) => setActiveTrailerMovie(movie)}
            onOpenDetails={handleOpenDetails}
            watchlistMovieIds={watchlistMovieIds}
            onToggleWatchlist={handleToggleWatchlist}
            onHeroSearch={(term) => executeSearch(term, 1)}
            onExploreMovies={() => handleNavigateSection('explore')}
          />

          <main className="relative z-10 pb-20">
            <CuratedSections
              allMovies={CURATED_MOVIES}
              sectionsData={sectionsData}
              personalizedRecommendations={personalizedRecs}
              onPlayTrailer={(m) => setActiveTrailerMovie(m)}
              onOpenDetails={handleOpenDetails}
              watchlistMovieIds={watchlistMovieIds}
              onToggleWatchlist={handleToggleWatchlist}
              referenceMovie={referenceMovie}
              onSelectReferenceMovie={(m) => setReferenceMovie(m)}
            />

            <div ref={recommendationsRef}>
              <RecommendationEngine
                onSearch={handleRecommendationSearch}
                isLoading={isLoading}
                activeQuery={activeQuery}
              />
            </div>

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 text-left">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-6 border-b border-white/10">
                <div className="flex items-center gap-2 text-xs font-semibold text-purple-100/80">
                  <Compass className="w-4 h-4 text-rose-400" />
                  <span>
                    Discovery Results ({pagination.totalResults}{' '}
                    {pagination.totalResults === 1 ? 'title' : 'titles'})
                  </span>
                  <span className="text-[11px] font-mono text-purple-200/60">
                    · Engine: {resultSource.toUpperCase()}
                  </span>
                </div>

                {matchedPerson && (
                  <button
                    type="button"
                    onClick={() => setActivePersonQuery(matchedPerson.id || matchedPerson.name)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#881337]/30 hover:bg-[#881337]/60 border border-rose-400/35 rounded-xl text-xs text-white transition-colors cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-rose-300" />
                    <span>View Profile: {matchedPerson.name}</span>
                  </button>
                )}
              </div>

              {isLoading ? (
                <div className="py-20 flex flex-col items-center justify-center space-y-3">
                  <div className="w-9 h-9 border-2 border-[#e11d48] border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-purple-200/70 font-mono">
                    Querying cinema database & computing similarity matches...
                  </p>
                </div>
              ) : recommendations.length === 0 ? (
                <div className="py-16 text-center text-purple-200/60 text-sm">
                  No matching movies found. Try clearing filters or searching another actor, director, or title.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {recommendations.map((movie) => (
                      <MovieCard
                        key={movie.id}
                        movie={movie}
                        aspectRatio="2:3"
                        onPlayTrailer={(m) => setActiveTrailerMovie(m)}
                        onOpenDetails={handleOpenDetails}
                        isInWatchlist={watchlistMovieIds.has(movie.id)}
                        onToggleWatchlist={handleToggleWatchlist}
                      />
                    ))}
                  </div>

                  {pagination.totalPages > 1 && (
                    <div className="mt-10 flex items-center justify-center gap-3">
                      <button
                        type="button"
                        disabled={pagination.page <= 1}
                        onClick={() =>
                          handleRecommendationSearch({ ...activeQuery, page: pagination.page - 1 })
                        }
                        className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold bg-white/5 hover:bg-white/10 disabled:opacity-40 border border-white/10 rounded-xl text-white transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Previous</span>
                      </button>
                      <span className="text-xs font-mono text-purple-200/75 tabular-nums">
                        Page {pagination.page} of {pagination.totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={pagination.page >= pagination.totalPages}
                        onClick={() =>
                          handleRecommendationSearch({ ...activeQuery, page: pagination.page + 1 })
                        }
                        className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold bg-white/5 hover:bg-white/10 disabled:opacity-40 border border-white/10 rounded-xl text-white transition-colors cursor-pointer"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>

            <div ref={upcomingRef}>
              <UpcomingSection
                onPlayTrailer={(movie) => setActiveTrailerMovie(movie)}
                onOpenDetails={handleOpenDetails}
                watchlistMovieIds={watchlistMovieIds}
                onToggleWatchlist={handleToggleWatchlist}
              />
            </div>
          </main>
        </>
      )}

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 py-10 bg-[#050309] text-center text-xs text-purple-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-rose-400" />
            <span className="font-cinematic font-bold text-sm tracking-wider text-white">
              CINEVERSE
            </span>
            <span>·</span>
            <span>Global Cinema Discovery & Intelligent Recommendations</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              onClick={() => handleNavigateSection('explore')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Explore
            </button>
            <button
              onClick={scrollToUpcoming}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Upcoming Releases
            </button>
            <button
              onClick={() => setIsWatchlistOpen(true)}
              className="hover:text-rose-300 transition-colors cursor-pointer"
            >
              My Watchlist ({watchlist.length})
            </button>
          </div>
        </div>
      </footer>

      {/* Global Modals & Drawers */}
      <TrailerModal
        movie={activeTrailerMovie}
        isOpen={Boolean(activeTrailerMovie)}
        onClose={() => setActiveTrailerMovie(null)}
      />

      <PersonProfileModal
        personIdOrName={activePersonQuery}
        isOpen={Boolean(activePersonQuery)}
        onClose={() => setActivePersonQuery(null)}
        onSelectMovie={handleOpenMovieById}
      />

      <WatchlistDrawer
        isOpen={isWatchlistOpen}
        onClose={() => setIsWatchlistOpen(false)}
        watchlist={watchlist}
        onRemoveItem={handleRemoveWatchlistItem}
        onToggleWatched={handleToggleWatched}
        onUpdateRating={handleUpdateRating}
        onUpdateNotes={handleUpdateNotes}
        onPlayTrailer={(movie) => setActiveTrailerMovie(movie)}
      />
    </div>
  );
}
