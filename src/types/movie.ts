export interface StreamingOption {
  platform: 'Netflix' | 'Prime Video' | 'Disney+' | 'Apple TV+' | 'Max' | 'Hulu' | 'Paramount+' | 'Criterion';
  type: 'Subscription' | 'Rent/Buy' | 'Free with Ads';
  quality: '4K HDR' | 'HD' | 'Dolby Atmos';
  url: string;
}

export interface CastMember {
  id: number | string;
  name: string;
  character: string;
  profileUrl?: string;
  knownForDepartment?: string;
}

export interface CrewMember {
  id: number | string;
  name: string;
  job: string;
  department: string;
  profileUrl?: string;
}

export interface PersonCredit {
  id: string;
  tmdbId?: number;
  title: string;
  year: number | string;
  role: string;
  department?: string;
  poster?: string;
  rating?: number;
}

export interface PersonProfile {
  id: number | string;
  name: string;
  biography: string;
  birthday?: string;
  placeOfBirth?: string;
  knownForDepartment: string;
  profileUrl?: string;
  popularity?: number;
  castCredits: PersonCredit[];
  crewCredits: PersonCredit[];
}

export type CinemaRegion =
  | 'Hollywood'
  | 'Bollywood'
  | 'Kollywood'
  | 'Tollywood'
  | 'Malayalam'
  | 'Korean'
  | 'Japanese'
  | 'International';

export interface Movie {
  id: string;
  tmdbId?: number;
  title: string;
  originalTitle?: string;
  year: number;
  releaseDate?: string;
  genres: string[];
  director: string;
  directorId?: number | string;
  writers?: string[];
  cast: string[];
  castDetails?: CastMember[];
  crewDetails?: CrewMember[];
  productionCompanies?: string[];
  synopsis: string;
  runtime: string;
  imdbRating: number;
  rottenTomatoes: number;
  popularity?: number;
  voteCount?: number;
  maturityRating: string;
  trailerYoutubeId: string;
  backdrop: string;
  poster: string;
  tagline?: string;
  awards?: string;
  streamingOptions: StreamingOption[];
  whyRecommended?: string;
  matchScore?: number;
  similarityFactors?: string[];
  region?: CinemaRegion;
  originalLanguage?: string;
  trendingRank?: number;
  isNewRelease?: boolean;
  isPopularThisWeek?: boolean;
  isTopRated?: boolean;
  isHiddenGem?: boolean;
  isRecentlyReleased?: boolean;
  similarMovieIds?: string[];
  similarMovies?: Movie[];
}

export interface UpcomingMovie {
  id: string;
  tmdbId?: number;
  title: string;
  releaseDate: string;
  countdownDays: number;
  genres: string[];
  director: string;
  directorId?: number | string;
  cast: string[];
  castDetails?: CastMember[];
  synopsis: string;
  anticipationScore: number;
  trailerYoutubeId: string;
  image: string;
  poster?: string;
  status: 'In Post-Production' | 'Filming' | 'World Premiere' | 'Coming to Theaters';
  format: 'IMAX 70mm' | 'Dolby Cinema' | 'Theatrical & 4K';
  streamingOptions?: StreamingOption[];
}

export interface WatchlistItem {
  id: string;
  movieId: string;
  tmdbId?: number;
  title: string;
  year: number | string;
  genres: string[];
  poster: string;
  backdrop: string;
  director: string;
  cast: string[];
  trailerYoutubeId: string;
  streamingOptions: StreamingOption[];
  watched: boolean;
  userRating: number;
  notes: string;
  addedAt: string;
  isUpcoming?: boolean;
  releaseDate?: string;
}

export interface RecommendationQuery {
  mode: 'genre' | 'actor' | 'director' | 'movie' | 'prompt';
  selectedGenre?: string;
  actorName?: string;
  directorName?: string;
  movieName?: string;
  customPrompt?: string;
  region?: 'All' | CinemaRegion;
  language?: string;
  minYear?: number;
  maxYear?: number;
  sortBy?: 'popularity.desc' | 'vote_average.desc' | 'primary_release_date.desc' | 'title.asc';
  page?: number;
  streamingOnly?: boolean;
}
