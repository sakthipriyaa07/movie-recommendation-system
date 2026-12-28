// Fallback catalog when TMDB_API_KEY is not configured or unavailable.
// Uses only verified local asset paths (/src/assets/images/...) and zero fragile external URLs.

export interface FallbackMovieRecord {
  id: string;
  tmdbId: number;
  title: string;
  originalTitle?: string;
  year: number;
  releaseDate: string;
  genres: string[];
  director: string;
  directorId: number;
  writers: string[];
  cast: string[];
  castDetails: Array<{
    id: number;
    name: string;
    character: string;
    knownForDepartment: string;
  }>;
  crewDetails: Array<{
    id: number;
    name: string;
    job: string;
    department: string;
  }>;
  productionCompanies: string[];
  synopsis: string;
  runtime: string;
  imdbRating: number;
  rottenTomatoes: number;
  popularity: number;
  voteCount: number;
  maturityRating: string;
  trailerYoutubeId: string;
  backdrop: string;
  poster: string;
  tagline: string;
  awards?: string;
  region: 'Hollywood' | 'Bollywood' | 'Kollywood' | 'Tollywood' | 'Malayalam' | 'Korean' | 'Japanese' | 'International';
  originalLanguage: string;
  trendingRank?: number;
  isPopularThisWeek?: boolean;
  isNewRelease?: boolean;
  isTopRated?: boolean;
  isHiddenGem?: boolean;
  isRecentlyReleased?: boolean;
  streamingPlatforms: string[];
}

export interface FallbackPersonRecord {
  id: number;
  name: string;
  biography: string;
  birthday: string;
  placeOfBirth: string;
  knownForDepartment: string;
  popularity: number;
}

const HERO_IMG = '/src/assets/images/hero_midnight_cinema_1797480769283.jpg';
const HERO_BANNER = '/src/assets/images/hero_cinematic_banner_1790692854785.jpg';
const DUNE_IMG = '/src/assets/images/upcoming_dune_odyssey_1790692869732.jpg';
const NOIR_IMG = '/src/assets/images/upcoming_noir_detective_1790692883802.jpg';
const EPIC_IMG = '/src/assets/images/epic_historical_cinema_1790693464153.jpg';
const POSTER_SCIFI = '/src/assets/images/poster_scifi_odyssey_1797480767411.jpg';
const POSTER_NOIR = '/src/assets/images/poster_crimson_thriller_1797480767518.jpg';
const POSTER_ROYAL = '/src/assets/images/poster_royal_drama_1797480769550.jpg';

export const FALLBACK_MOVIES: FallbackMovieRecord[] = [
  {
    id: 'tmdb-150689',
    tmdbId: 150689,
    title: 'Cinderella',
    originalTitle: 'Cinderella',
    year: 2015,
    releaseDate: '2015-03-13',
    genres: ['Fantasy', 'Romance', 'Drama', 'Family'],
    director: 'Kenneth Branagh',
    directorId: 11181,
    writers: ['Chris Weitz'],
    cast: ['Lily James', 'Cate Blanchett', 'Richard Madden', 'Helena Bonham Carter', 'Stellan Skarsgård'],
    castDetails: [
      { id: 1016168, name: 'Lily James', character: 'Ella (Cinderella)', knownForDepartment: 'Acting' },
      { id: 112, name: 'Cate Blanchett', character: 'Lady Tremaine (Stepmother)', knownForDepartment: 'Acting' },
      { id: 58021, name: 'Richard Madden', character: 'Prince Kit', knownForDepartment: 'Acting' },
      { id: 1283, name: 'Helena Bonham Carter', character: 'The Fairy Godmother', knownForDepartment: 'Acting' },
      { id: 1640, name: 'Stellan Skarsgård', character: 'The Grand Duke', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 11181, name: 'Kenneth Branagh', job: 'Director', department: 'Directing' },
      { id: 18595, name: 'Chris Weitz', job: 'Screenplay', department: 'Writing' },
      { id: 10767, name: 'Patrick Doyle', job: 'Original Music Composer', department: 'Sound' },
      { id: 35630, name: 'Haris Zambarloukos', job: 'Director of Photography', department: 'Camera' }
    ],
    productionCompanies: ['Walt Disney Pictures', 'Genre Films'],
    synopsis: 'When her father unexpectedly dies, young Ella finds herself at the mercy of her cruel stepmother and stepsisters. Resolved to honor her mother’s dying words to have courage and be kind, a chance meeting with a dashing stranger in the woods changes her destiny forever.',
    runtime: '1h 45m',
    imdbRating: 7.0,
    rottenTomatoes: 84,
    popularity: 88.4,
    voteCount: 6950,
    maturityRating: 'PG',
    trailerYoutubeId: '20DF6U1HcGQ',
    backdrop: HERO_IMG,
    poster: POSTER_ROYAL,
    tagline: 'Midnight is just the beginning.',
    awards: 'Academy Award Nominee for Best Costume Design',
    region: 'Hollywood',
    originalLanguage: 'English',
    trendingRank: 4,
    isPopularThisWeek: true,
    streamingPlatforms: ['Disney+', 'Apple TV+', 'Prime Video']
  },
  {
    id: 'tmdb-693134',
    tmdbId: 693134,
    title: 'Dune: Part Two',
    originalTitle: 'Dune: Part Two',
    year: 2024,
    releaseDate: '2024-03-01',
    genres: ['Sci-Fi', 'Adventure', 'Action', 'Drama'],
    director: 'Denis Villeneuve',
    directorId: 137427,
    writers: ['Denis Villeneuve', 'Jon Spaihts'],
    cast: ['Timothée Chalamet', 'Zendaya', 'Rebecca Ferguson', 'Javier Bardem', 'Florence Pugh', 'Austin Butler'],
    castDetails: [
      { id: 1190668, name: 'Timothée Chalamet', character: 'Paul Atreides', knownForDepartment: 'Acting' },
      { id: 505710, name: 'Zendaya', character: 'Chani', knownForDepartment: 'Acting' },
      { id: 933238, name: 'Rebecca Ferguson', character: 'Lady Jessica', knownForDepartment: 'Acting' },
      { id: 3810, name: 'Javier Bardem', character: 'Stilgar', knownForDepartment: 'Acting' },
      { id: 1373737, name: 'Florence Pugh', character: 'Princess Irulan', knownForDepartment: 'Acting' },
      { id: 86654, name: 'Austin Butler', character: 'Feyd-Rautha Harkonnen', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 137427, name: 'Denis Villeneuve', job: 'Director', department: 'Directing' },
      { id: 137427, name: 'Denis Villeneuve', job: 'Screenplay', department: 'Writing' },
      { id: 67113, name: 'Greig Fraser', job: 'Director of Photography', department: 'Camera' },
      { id: 947, name: 'Hans Zimmer', job: 'Original Music Composer', department: 'Sound' }
    ],
    productionCompanies: ['Legendary Pictures', 'Warner Bros. Pictures'],
    synopsis: 'Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the known universe, he endeavors to prevent a terrible future.',
    runtime: '2h 46m',
    imdbRating: 8.5,
    rottenTomatoes: 92,
    popularity: 215.2,
    voteCount: 5900,
    maturityRating: 'PG-13',
    trailerYoutubeId: 'Way9Dexny3w',
    backdrop: DUNE_IMG,
    poster: POSTER_SCIFI,
    tagline: 'Long live the fighters.',
    awards: 'Academy Award Winner (Best Sound & Best Visual Effects)',
    region: 'Hollywood',
    originalLanguage: 'English',
    trendingRank: 1,
    isPopularThisWeek: true,
    isNewRelease: true,
    isTopRated: true,
    isRecentlyReleased: true,
    streamingPlatforms: ['Max', 'Apple TV+', 'Prime Video']
  },
  {
    id: 'tmdb-743563',
    tmdbId: 743563,
    title: 'Vikram',
    originalTitle: 'விக்ரம்',
    year: 2022,
    releaseDate: '2022-06-03',
    genres: ['Action', 'Thriller', 'Crime'],
    director: 'Lokesh Kanagaraj',
    directorId: 1752679,
    writers: ['Lokesh Kanagaraj', 'Rathna Kumar'],
    cast: ['Kamal Haasan', 'Vijay Sethupathi', 'Fahadh Faasil', 'Suriya', 'Narain'],
    castDetails: [
      { id: 89151, name: 'Kamal Haasan', character: 'Agent Vikram / Karnan', knownForDepartment: 'Acting' },
      { id: 1123766, name: 'Vijay Sethupathi', character: 'Sandhanam', knownForDepartment: 'Acting' },
      { id: 1185408, name: 'Fahadh Faasil', character: 'Agent Amar', knownForDepartment: 'Acting' },
      { id: 85721, name: 'Suriya', character: 'Rolex (Cameo)', knownForDepartment: 'Acting' },
      { id: 584316, name: 'Narain', character: 'Inspector Bejoy', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 1752679, name: 'Lokesh Kanagaraj', job: 'Director', department: 'Directing' },
      { id: 1752679, name: 'Lokesh Kanagaraj', job: 'Writer', department: 'Writing' },
      { id: 1335198, name: 'Anirudh Ravichander', job: 'Original Music Composer', department: 'Sound' },
      { id: 1640548, name: 'Girish Gangadharan', job: 'Director of Photography', department: 'Camera' }
    ],
    productionCompanies: ['Raaj Kamal Films International'],
    synopsis: 'A special investigator is assigned a case of serial killings carried out by a masked vigilante group. As he digs deeper, he uncovers a sprawling drug syndicate and an enigmatic former black-ops commander known only as Vikram.',
    runtime: '2h 54m',
    imdbRating: 8.3,
    rottenTomatoes: 95,
    popularity: 145.0,
    voteCount: 1650,
    maturityRating: 'PG-13',
    trailerYoutubeId: 'OKBMCL-gP3I',
    backdrop: EPIC_IMG,
    poster: POSTER_NOIR,
    tagline: 'Once upon a time, there lived a ghost.',
    awards: 'Filmfare Award Winner (Tamil) · LCU Flagship',
    region: 'Kollywood',
    originalLanguage: 'Tamil',
    trendingRank: 2,
    isPopularThisWeek: true,
    isTopRated: true,
    streamingPlatforms: ['Disney+', 'Prime Video']
  },
  {
    id: 'tmdb-579974',
    tmdbId: 579974,
    title: 'RRR',
    originalTitle: 'రౌద్రం రణం రుధిరం',
    year: 2022,
    releaseDate: '2022-03-24',
    genres: ['Action', 'Drama', 'Adventure'],
    director: 'S. S. Rajamouli',
    directorId: 147021,
    writers: ['V. Vijayendra Prasad', 'S. S. Rajamouli'],
    cast: ['N. T. Rama Rao Jr.', 'Ram Charan', 'Alia Bhatt', 'Ajay Devgn', 'Ray Stevenson'],
    castDetails: [
      { id: 148037, name: 'N. T. Rama Rao Jr.', character: 'Komaram Bheem', knownForDepartment: 'Acting' },
      { id: 147023, name: 'Ram Charan', character: 'Alluri Sitarama Raju', knownForDepartment: 'Acting' },
      { id: 1108120, name: 'Alia Bhatt', character: 'Sita', knownForDepartment: 'Acting' },
      { id: 42802, name: 'Ajay Devgn', character: 'Venkata Rama Raju', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 147021, name: 'S. S. Rajamouli', job: 'Director', department: 'Directing' },
      { id: 545937, name: 'V. Vijayendra Prasad', job: 'Story', department: 'Writing' },
      { id: 237050, name: 'M. M. Keeravani', job: 'Original Music Composer', department: 'Sound' },
      { id: 545939, name: 'K. K. Senthil Kumar', job: 'Director of Photography', department: 'Camera' }
    ],
    productionCompanies: ['DVV Entertainment'],
    synopsis: 'A fictional tale of two legendary Indian revolutionaries and their journey away from home before they started fighting for their country in the 1920s, forged in fire, water, and brotherhood.',
    runtime: '3h 07m',
    imdbRating: 7.8,
    rottenTomatoes: 95,
    popularity: 162.8,
    voteCount: 1520,
    maturityRating: 'PG-13',
    trailerYoutubeId: 'f_vbAtFSEc0',
    backdrop: EPIC_IMG,
    poster: POSTER_ROYAL,
    tagline: 'Rise. Roar. Revolt.',
    awards: 'Academy Award Winner — Best Original Song (Naatu Naatu)',
    region: 'Tollywood',
    originalLanguage: 'Telugu',
    trendingRank: 3,
    isPopularThisWeek: true,
    streamingPlatforms: ['Netflix']
  },
  {
    id: 'tmdb-872585',
    tmdbId: 872585,
    title: 'Oppenheimer',
    originalTitle: 'Oppenheimer',
    year: 2023,
    releaseDate: '2023-07-21',
    genres: ['Drama', 'History', 'Thriller'],
    director: 'Christopher Nolan',
    directorId: 525,
    writers: ['Christopher Nolan'],
    cast: ['Cillian Murphy', 'Emily Blunt', 'Matt Damon', 'Robert Downey Jr.', 'Florence Pugh'],
    castDetails: [
      { id: 2037, name: 'Cillian Murphy', character: 'J. Robert Oppenheimer', knownForDepartment: 'Acting' },
      { id: 5081, name: 'Emily Blunt', character: 'Kitty Oppenheimer', knownForDepartment: 'Acting' },
      { id: 1892, name: 'Matt Damon', character: 'Leslie Groves', knownForDepartment: 'Acting' },
      { id: 3223, name: 'Robert Downey Jr.', character: 'Lewis Strauss', knownForDepartment: 'Acting' },
      { id: 1373737, name: 'Florence Pugh', character: 'Jean Tatlock', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 525, name: 'Christopher Nolan', job: 'Director', department: 'Directing' },
      { id: 525, name: 'Christopher Nolan', job: 'Writer', department: 'Writing' },
      { id: 74401, name: 'Hoyte van Hoytema', job: 'Director of Photography', department: 'Camera' },
      { id: 1521760, name: 'Ludwig Göransson', job: 'Original Music Composer', department: 'Sound' }
    ],
    productionCompanies: ['Syncopy', 'Universal Pictures'],
    synopsis: 'The story of American theoretical physicist J. Robert Oppenheimer and his pivotal role in leading the Manhattan Project to develop the atomic bomb during World War II.',
    runtime: '3h 00m',
    imdbRating: 8.9,
    rottenTomatoes: 93,
    popularity: 184.5,
    voteCount: 9200,
    maturityRating: 'R',
    trailerYoutubeId: 'uYPbbksJxIg',
    backdrop: HERO_BANNER,
    poster: POSTER_NOIR,
    tagline: 'The world forever changes.',
    awards: '7 Academy Awards including Best Picture & Best Director',
    region: 'Hollywood',
    originalLanguage: 'English',
    trendingRank: 5,
    isPopularThisWeek: true,
    isTopRated: true,
    streamingPlatforms: ['Prime Video', 'Apple TV+']
  },
  {
    id: 'tmdb-20453',
    tmdbId: 20453,
    title: '3 Idiots',
    originalTitle: '3 Idiots',
    year: 2009,
    releaseDate: '2009-12-25',
    genres: ['Comedy', 'Drama'],
    director: 'Rajkumar Hirani',
    directorId: 85686,
    writers: ['Rajkumar Hirani', 'Abhijat Joshi'],
    cast: ['Aamir Khan', 'R. Madhavan', 'Sharman Joshi', 'Kareena Kapoor Khan', 'Boman Irani'],
    castDetails: [
      { id: 52763, name: 'Aamir Khan', character: 'Rancho (Phunsukh Wangdu)', knownForDepartment: 'Acting' },
      { id: 85682, name: 'R. Madhavan', character: 'Farhan Qureshi', knownForDepartment: 'Acting' },
      { id: 85683, name: 'Sharman Joshi', character: 'Raju Rastogi', knownForDepartment: 'Acting' },
      { id: 35741, name: 'Kareena Kapoor Khan', character: 'Pia Sahastrabuddhe', knownForDepartment: 'Acting' },
      { id: 85685, name: 'Boman Irani', character: 'Dr. Viru Sahastrabuddhe (Virus)', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 85686, name: 'Rajkumar Hirani', job: 'Director', department: 'Directing' },
      { id: 85687, name: 'Abhijat Joshi', job: 'Screenplay', department: 'Writing' }
    ],
    productionCompanies: ['Vinod Chopra Films'],
    synopsis: 'Two friends embark on a road trip to find their long-lost college companion who inspired them to think differently and pursue excellence over rote pressure, even as society branded them idiots.',
    runtime: '2h 50m',
    imdbRating: 8.4,
    rottenTomatoes: 100,
    popularity: 92.1,
    voteCount: 2400,
    maturityRating: 'PG-13',
    trailerYoutubeId: 'K0eDlFX9GMc',
    backdrop: HERO_IMG,
    poster: POSTER_ROYAL,
    tagline: 'All is well.',
    awards: '3 National Film Awards · 6 Filmfare Awards',
    region: 'Bollywood',
    originalLanguage: 'Hindi',
    isPopularThisWeek: true,
    isTopRated: true,
    streamingPlatforms: ['Prime Video', 'Apple TV+']
  },
  {
    id: 'tmdb-496243',
    tmdbId: 496243,
    title: 'Parasite',
    originalTitle: '기생충',
    year: 2019,
    releaseDate: '2019-05-30',
    genres: ['Thriller', 'Drama', 'Comedy'],
    director: 'Bong Joon Ho',
    directorId: 21684,
    writers: ['Bong Joon Ho', 'Han Jin-won'],
    cast: ['Song Kang-ho', 'Lee Sun-kyun', 'Cho Yeo-jeong', 'Choi Woo-shik', 'Park So-dam'],
    castDetails: [
      { id: 20738, name: 'Song Kang-ho', character: 'Kim Ki-taek', knownForDepartment: 'Acting' },
      { id: 106810, name: 'Lee Sun-kyun', character: 'Park Dong-ik', knownForDepartment: 'Acting' },
      { id: 1296712, name: 'Cho Yeo-jeong', character: 'Choi Yeon-gyo', knownForDepartment: 'Acting' },
      { id: 1254079, name: 'Choi Woo-shik', character: 'Kim Ki-woo', knownForDepartment: 'Acting' },
      { id: 1471204, name: 'Park So-dam', character: 'Kim Ki-jung', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 21684, name: 'Bong Joon Ho', job: 'Director', department: 'Directing' },
      { id: 21684, name: 'Bong Joon Ho', job: 'Screenplay', department: 'Writing' },
      { id: 1126052, name: 'Hong Kyung-pyo', job: 'Director of Photography', department: 'Camera' }
    ],
    productionCompanies: ['Barunson E&A'],
    synopsis: 'All unemployed, Ki-taek’s family takes peculiar interest in the wealthy and glamorous Parks for their livelihood until they get entangled in an unexpected, darkly comic thriller.',
    runtime: '2h 12m',
    imdbRating: 8.5,
    rottenTomatoes: 99,
    popularity: 142.3,
    voteCount: 18100,
    maturityRating: 'R',
    trailerYoutubeId: '5xH0RzeSojI',
    backdrop: NOIR_IMG,
    poster: POSTER_NOIR,
    tagline: 'Act like you own the place.',
    awards: '4 Academy Awards including Best Picture · Palme d’Or',
    region: 'Korean',
    originalLanguage: 'Korean',
    trendingRank: 6,
    isTopRated: true,
    isPopularThisWeek: true,
    streamingPlatforms: ['Max', 'Hulu', 'Apple TV+']
  },
  {
    id: 'tmdb-129',
    tmdbId: 129,
    title: 'Spirited Away',
    originalTitle: '千と千尋の神隠し',
    year: 2001,
    releaseDate: '2001-07-20',
    genres: ['Animation', 'Fantasy', 'Adventure', 'Family'],
    director: 'Hayao Miyazaki',
    directorId: 608,
    writers: ['Hayao Miyazaki'],
    cast: ['Rumi Hiiragi', 'Miyu Irino', 'Mari Natsuki', 'Takashi Naito'],
    castDetails: [
      { id: 19588, name: 'Rumi Hiiragi', character: 'Chihiro Ogino (voice)', knownForDepartment: 'Acting' },
      { id: 19589, name: 'Miyu Irino', character: 'Haku (voice)', knownForDepartment: 'Acting' },
      { id: 19590, name: 'Mari Natsuki', character: 'Yubaba / Zeniba (voice)', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 608, name: 'Hayao Miyazaki', job: 'Director', department: 'Directing' },
      { id: 608, name: 'Hayao Miyazaki', job: 'Writer', department: 'Writing' },
      { id: 1417, name: 'Joe Hisaishi', job: 'Original Music Composer', department: 'Sound' }
    ],
    productionCompanies: ['Studio Ghibli'],
    synopsis: 'A young girl, Chihiro, becomes trapped in a strange new world of spirits. When her parents undergo a mysterious transformation, she must call upon the courage she never knew she had to free her family.',
    runtime: '2h 05m',
    imdbRating: 8.6,
    rottenTomatoes: 96,
    popularity: 124.7,
    voteCount: 16400,
    maturityRating: 'PG',
    trailerYoutubeId: 'ByXuk9QqQkk',
    backdrop: HERO_IMG,
    poster: POSTER_ROYAL,
    tagline: 'The tunnel led Chihiro to a mysterious town...',
    awards: 'Academy Award Winner for Best Animated Feature',
    region: 'Japanese',
    originalLanguage: 'Japanese',
    isTopRated: true,
    streamingPlatforms: ['Max', 'Netflix']
  },
  {
    id: 'tmdb-1244594',
    tmdbId: 1244594,
    title: 'Manjummel Boys',
    originalTitle: 'മഞ്ഞുമ്മൽ ബോയ്സ്',
    year: 2024,
    releaseDate: '2024-02-22',
    genres: ['Adventure', 'Thriller', 'Drama'],
    director: 'Chidambaram',
    directorId: 2856101,
    writers: ['Chidambaram'],
    cast: ['Soubin Shahir', 'Sreenath Bhasi', 'Balu Varghese', 'Ganapathi S. Poduval'],
    castDetails: [
      { id: 1384523, name: 'Soubin Shahir', character: 'Siju David (Kuttan)', knownForDepartment: 'Acting' },
      { id: 1126498, name: 'Sreenath Bhasi', character: 'Subhash', knownForDepartment: 'Acting' },
      { id: 1295104, name: 'Balu Varghese', character: 'Sixon', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 2856101, name: 'Chidambaram', job: 'Director', department: 'Directing' },
      { id: 1712345, name: 'Sushin Shyam', job: 'Original Music Composer', department: 'Sound' },
      { id: 1640551, name: 'Shyju Khalid', job: 'Director of Photography', department: 'Camera' }
    ],
    productionCompanies: ['Parava Films'],
    synopsis: 'A group of tight-knit friends from Kochi travel to Kodaikanal for a holiday, where an excursion into the perilous Guna Caves turns into an extraordinary real-life survival rescue.',
    runtime: '2h 15m',
    imdbRating: 8.3,
    rottenTomatoes: 96,
    popularity: 85.2,
    voteCount: 410,
    maturityRating: 'PG-13',
    trailerYoutubeId: 'id848Ww1YLo',
    backdrop: DUNE_IMG,
    poster: POSTER_SCIFI,
    tagline: 'Friendship that defied the abyss.',
    awards: 'Highest-grossing Malayalam Cinema Phenomenon',
    region: 'Malayalam',
    originalLanguage: 'Malayalam',
    isNewRelease: true,
    isRecentlyReleased: true,
    isHiddenGem: true,
    streamingPlatforms: ['Disney+']
  },
  {
    id: 'tmdb-567748',
    tmdbId: 567748,
    title: 'Kumbalangi Nights',
    originalTitle: 'കുമ്പളങ്ങി നൈറ്റ്സ്',
    year: 2019,
    releaseDate: '2019-02-07',
    genres: ['Drama', 'Comedy', 'Romance'],
    director: 'Madhu C. Narayanan',
    directorId: 2231990,
    writers: ['Syam Pushkaran'],
    cast: ['Soubin Shahir', 'Fahadh Faasil', 'Shane Nigam', 'Anna Ben'],
    castDetails: [
      { id: 1384523, name: 'Soubin Shahir', character: 'Saji', knownForDepartment: 'Acting' },
      { id: 1185408, name: 'Fahadh Faasil', character: 'Shammi', knownForDepartment: 'Acting' },
      { id: 1581010, name: 'Shane Nigam', character: 'Bobby', knownForDepartment: 'Acting' },
      { id: 2231995, name: 'Anna Ben', character: 'Babymol', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 2231990, name: 'Madhu C. Narayanan', job: 'Director', department: 'Directing' },
      { id: 1472818, name: 'Syam Pushkaran', job: 'Writer', department: 'Writing' }
    ],
    productionCompanies: ['Fahadh Faasil and Friends'],
    synopsis: 'Four estranged brothers living in a ramshackle house in the backwaters of Kumbalangi slowly learn the meaning of family, empathy, and healing while crossing paths with an unsettlingly controlling brother-in-law.',
    runtime: '2h 15m',
    imdbRating: 8.5,
    rottenTomatoes: 100,
    popularity: 62.4,
    voteCount: 390,
    maturityRating: 'PG-13',
    trailerYoutubeId: '3P4BFBSafF0',
    backdrop: HERO_IMG,
    poster: POSTER_ROYAL,
    tagline: 'Every imperfect home holds light.',
    awards: 'National Film Award & Kerala State Award Winner',
    region: 'Malayalam',
    originalLanguage: 'Malayalam',
    isHiddenGem: true,
    isTopRated: true,
    streamingPlatforms: ['Prime Video']
  },
  {
    id: 'tmdb-27205',
    tmdbId: 27205,
    title: 'Inception',
    originalTitle: 'Inception',
    year: 2010,
    releaseDate: '2010-07-16',
    genres: ['Sci-Fi', 'Action', 'Thriller', 'Adventure'],
    director: 'Christopher Nolan',
    directorId: 525,
    writers: ['Christopher Nolan'],
    cast: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page', 'Tom Hardy', 'Cillian Murphy'],
    castDetails: [
      { id: 6193, name: 'Leonardo DiCaprio', character: 'Dom Cobb', knownForDepartment: 'Acting' },
      { id: 24045, name: 'Joseph Gordon-Levitt', character: 'Arthur', knownForDepartment: 'Acting' },
      { id: 27578, name: 'Elliot Page', character: 'Ariadne', knownForDepartment: 'Acting' },
      { id: 2524, name: 'Tom Hardy', character: 'Eames', knownForDepartment: 'Acting' },
      { id: 2037, name: 'Cillian Murphy', character: 'Robert Fischer', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 525, name: 'Christopher Nolan', job: 'Director', department: 'Directing' },
      { id: 947, name: 'Hans Zimmer', job: 'Original Music Composer', department: 'Sound' },
      { id: 559, name: 'Wally Pfister', job: 'Director of Photography', department: 'Camera' }
    ],
    productionCompanies: ['Syncopy', 'Legendary Pictures'],
    synopsis: 'Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets is offered a chance to regain his old life as payment for a task considered to be impossible: inception.',
    runtime: '2h 28m',
    imdbRating: 8.8,
    rottenTomatoes: 87,
    popularity: 170.3,
    voteCount: 36500,
    maturityRating: 'PG-13',
    trailerYoutubeId: 'YoHD9XEInc0',
    backdrop: NOIR_IMG,
    poster: POSTER_SCIFI,
    tagline: 'Your mind is the scene of the crime.',
    awards: '4 Academy Awards Winner',
    region: 'Hollywood',
    originalLanguage: 'English',
    isTopRated: true,
    isPopularThisWeek: true,
    streamingPlatforms: ['Netflix', 'Apple TV+']
  },
  {
    id: 'tmdb-157336',
    tmdbId: 157336,
    title: 'Interstellar',
    originalTitle: 'Interstellar',
    year: 2014,
    releaseDate: '2014-11-07',
    genres: ['Sci-Fi', 'Drama', 'Adventure'],
    director: 'Christopher Nolan',
    directorId: 525,
    writers: ['Jonathan Nolan', 'Christopher Nolan'],
    cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain', 'Michael Caine', 'Timothée Chalamet'],
    castDetails: [
      { id: 10297, name: 'Matthew McConaughey', character: 'Cooper', knownForDepartment: 'Acting' },
      { id: 1813, name: 'Anne Hathaway', character: 'Brand', knownForDepartment: 'Acting' },
      { id: 83002, name: 'Jessica Chastain', character: 'Murph', knownForDepartment: 'Acting' },
      { id: 3895, name: 'Michael Caine', character: 'Professor Brand', knownForDepartment: 'Acting' },
      { id: 1190668, name: 'Timothée Chalamet', character: 'Young Tom', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 525, name: 'Christopher Nolan', job: 'Director', department: 'Directing' },
      { id: 947, name: 'Hans Zimmer', job: 'Original Music Composer', department: 'Sound' },
      { id: 74401, name: 'Hoyte van Hoytema', job: 'Director of Photography', department: 'Camera' }
    ],
    productionCompanies: ['Paramount Pictures', 'Syncopy'],
    synopsis: 'The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.',
    runtime: '2h 49m',
    imdbRating: 8.7,
    rottenTomatoes: 73,
    popularity: 198.4,
    voteCount: 35400,
    maturityRating: 'PG-13',
    trailerYoutubeId: 'zSWdZVtXT7E',
    backdrop: DUNE_IMG,
    poster: POSTER_SCIFI,
    tagline: 'Mankind was born on Earth. It was never meant to die here.',
    awards: 'Academy Award Winner for Best Visual Effects',
    region: 'Hollywood',
    originalLanguage: 'English',
    isTopRated: true,
    isPopularThisWeek: true,
    streamingPlatforms: ['Paramount+', 'Prime Video']
  },
  {
    id: 'tmdb-155',
    tmdbId: 155,
    title: 'The Dark Knight',
    originalTitle: 'The Dark Knight',
    year: 2008,
    releaseDate: '2008-07-18',
    genres: ['Action', 'Crime', 'Drama', 'Thriller'],
    director: 'Christopher Nolan',
    directorId: 525,
    writers: ['Jonathan Nolan', 'Christopher Nolan'],
    cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart', 'Michael Caine', 'Gary Oldman'],
    castDetails: [
      { id: 3894, name: 'Christian Bale', character: 'Bruce Wayne / Batman', knownForDepartment: 'Acting' },
      { id: 1810, name: 'Heath Ledger', character: 'The Joker', knownForDepartment: 'Acting' },
      { id: 6383, name: 'Aaron Eckhart', character: 'Harvey Dent', knownForDepartment: 'Acting' },
      { id: 64, name: 'Gary Oldman', character: 'James Gordon', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 525, name: 'Christopher Nolan', job: 'Director', department: 'Directing' },
      { id: 947, name: 'Hans Zimmer', job: 'Original Music Composer', department: 'Sound' }
    ],
    productionCompanies: ['Warner Bros. Pictures', 'Syncopy'],
    synopsis: 'Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations that plague the streets.',
    runtime: '2h 32m',
    imdbRating: 9.0,
    rottenTomatoes: 94,
    popularity: 154.0,
    voteCount: 32800,
    maturityRating: 'PG-13',
    trailerYoutubeId: 'EXeTwQWrcwY',
    backdrop: NOIR_IMG,
    poster: POSTER_NOIR,
    tagline: 'Why so serious?',
    awards: '2 Academy Awards Winner (Heath Ledger Best Supporting Actor)',
    region: 'Hollywood',
    originalLanguage: 'English',
    isTopRated: true,
    isPopularThisWeek: true,
    streamingPlatforms: ['Max', 'Netflix']
  },
  {
    id: 'tmdb-949229',
    tmdbId: 949229,
    title: 'Leo',
    originalTitle: 'லியோ',
    year: 2023,
    releaseDate: '2023-10-19',
    genres: ['Action', 'Crime', 'Thriller'],
    director: 'Lokesh Kanagaraj',
    directorId: 1752679,
    writers: ['Lokesh Kanagaraj', 'Rathna Kumar'],
    cast: ['Thalapathy Vijay', 'Trisha Krishnan', 'Sanjay Dutt', 'Arjun Sarja'],
    castDetails: [
      { id: 91555, name: 'Thalapathy Vijay', character: 'Parthiban / Leo Das', knownForDepartment: 'Acting' },
      { id: 116927, name: 'Trisha Krishnan', character: 'Sathya', knownForDepartment: 'Acting' },
      { id: 85722, name: 'Sanjay Dutt', character: 'Antony Das', knownForDepartment: 'Acting' },
      { id: 85723, name: 'Arjun Sarja', character: 'Harold Das', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 1752679, name: 'Lokesh Kanagaraj', job: 'Director', department: 'Directing' },
      { id: 1335198, name: 'Anirudh Ravichander', job: 'Original Music Composer', department: 'Sound' }
    ],
    productionCompanies: ['Seven Screen Studio'],
    synopsis: 'A peaceful café owner in Himachal Pradesh draws lethal attention from a ruthless crime syndicate after defending his town, forcing him to confront a violent past.',
    runtime: '2h 44m',
    imdbRating: 7.2,
    rottenTomatoes: 82,
    popularity: 118.4,
    voteCount: 920,
    maturityRating: 'R',
    trailerYoutubeId: 'Po3jStA673E',
    backdrop: NOIR_IMG,
    poster: POSTER_NOIR,
    tagline: 'Bloody Sweet.',
    region: 'Kollywood',
    originalLanguage: 'Tamil',
    isNewRelease: true,
    isRecentlyReleased: true,
    isPopularThisWeek: true,
    streamingPlatforms: ['Netflix']
  },
  {
    id: 'tmdb-660046',
    tmdbId: 660046,
    title: 'Ponniyin Selvan: Part I',
    originalTitle: 'பொன்னியின் செல்வன் பாகம் 1',
    year: 2022,
    releaseDate: '2022-09-30',
    genres: ['Action', 'Adventure', 'Drama', 'History'],
    director: 'Mani Ratnam',
    directorId: 83585,
    writers: ['Mani Ratnam', 'Elango Kumaravel'],
    cast: ['Vikram', 'Aishwarya Rai Bachchan', 'Jayam Ravi', 'Karthi', 'Trisha Krishnan'],
    castDetails: [
      { id: 89153, name: 'Vikram', character: 'Aditha Karikalan', knownForDepartment: 'Acting' },
      { id: 85699, name: 'Aishwarya Rai Bachchan', character: 'Nandini / Oomai Rani', knownForDepartment: 'Acting' },
      { id: 85700, name: 'Karthi', character: 'Vallavaraiyan Vandiyathevan', knownForDepartment: 'Acting' },
      { id: 116927, name: 'Trisha Krishnan', character: 'Kundavai', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 83585, name: 'Mani Ratnam', job: 'Director', department: 'Directing' },
      { id: 5288, name: 'A. R. Rahman', job: 'Original Music Composer', department: 'Sound' },
      { id: 1640549, name: 'Ravi Varman', job: 'Director of Photography', department: 'Camera' }
    ],
    productionCompanies: ['Madras Talkies', 'Lyca Productions'],
    synopsis: 'Vandiyathevan sets out to cross the Chola land to deliver a secret message from the Crown Prince Aditha Karikalan while treacherous ministers conspire to seize the throne.',
    runtime: '2h 47m',
    imdbRating: 7.6,
    rottenTomatoes: 88,
    popularity: 95.6,
    voteCount: 470,
    maturityRating: 'PG-13',
    trailerYoutubeId: 'D4qAQYlgZVM',
    backdrop: EPIC_IMG,
    poster: POSTER_ROYAL,
    tagline: 'The Cholas are coming.',
    awards: 'National Film Award Winner',
    region: 'Kollywood',
    originalLanguage: 'Tamil',
    isPopularThisWeek: true,
    streamingPlatforms: ['Prime Video']
  },
  {
    id: 'tmdb-534780',
    tmdbId: 534780,
    title: 'Andhadhun',
    originalTitle: 'अंधाधुन',
    year: 2018,
    releaseDate: '2018-10-05',
    genres: ['Thriller', 'Crime', 'Comedy', 'Mystery'],
    director: 'Sriram Raghavan',
    directorId: 85712,
    writers: ['Sriram Raghavan', 'Arijit Biswas'],
    cast: ['Ayushmann Khurrana', 'Tabu', 'Radhika Apte', 'Anil Dhawan'],
    castDetails: [
      { id: 1094575, name: 'Ayushmann Khurrana', character: 'Akash', knownForDepartment: 'Acting' },
      { id: 147025, name: 'Tabu', character: 'Simi', knownForDepartment: 'Acting' },
      { id: 1126499, name: 'Radhika Apte', character: 'Sophie', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 85712, name: 'Sriram Raghavan', job: 'Director', department: 'Directing' },
      { id: 107688, name: 'Amit Trivedi', job: 'Original Music Composer', department: 'Sound' }
    ],
    productionCompanies: ['Viacom18 Motion Pictures', 'Matchbox Pictures'],
    synopsis: 'A series of mysterious events changes the life of a blind pianist who unwittingly becomes entangled in the murder of a former film star.',
    runtime: '2h 19m',
    imdbRating: 8.2,
    rottenTomatoes: 98,
    popularity: 74.5,
    voteCount: 540,
    maturityRating: 'PG-13',
    trailerYoutubeId: '2iVYI99VGaw',
    backdrop: NOIR_IMG,
    poster: POSTER_NOIR,
    tagline: 'He couldn’t see it coming.',
    awards: '3 National Film Awards',
    region: 'Bollywood',
    originalLanguage: 'Hindi',
    isHiddenGem: true,
    isTopRated: true,
    streamingPlatforms: ['Netflix']
  },
  {
    id: 'tmdb-372058',
    tmdbId: 372058,
    title: 'Your Name.',
    originalTitle: '君の名は。',
    year: 2016,
    releaseDate: '2016-08-26',
    genres: ['Animation', 'Romance', 'Drama', 'Fantasy'],
    director: 'Makoto Shinkai',
    directorId: 78379,
    writers: ['Makoto Shinkai'],
    cast: ['Ryunosuke Kamiki', 'Mone Kamishiraishi', 'Ryo Narita'],
    castDetails: [
      { id: 225730, name: 'Ryunosuke Kamiki', character: 'Taki Tachibana (voice)', knownForDepartment: 'Acting' },
      { id: 1472819, name: 'Mone Kamishiraishi', character: 'Mitsuha Miyamizu (voice)', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 78379, name: 'Makoto Shinkai', job: 'Director', department: 'Directing' },
      { id: 78379, name: 'Makoto Shinkai', job: 'Writer', department: 'Writing' }
    ],
    productionCompanies: ['CoMix Wave Films'],
    synopsis: 'High schoolers Mitsuha and Taki are complete strangers living separate lives until they suddenly begin switching bodies across space and time, forging an unforgettable bond.',
    runtime: '1h 46m',
    imdbRating: 8.4,
    rottenTomatoes: 98,
    popularity: 132.0,
    voteCount: 11300,
    maturityRating: 'PG',
    trailerYoutubeId: 'xU47nhruN-Q',
    backdrop: HERO_IMG,
    poster: POSTER_SCIFI,
    tagline: 'I am searching for you.',
    region: 'Japanese',
    originalLanguage: 'Japanese',
    isTopRated: true,
    isHiddenGem: true,
    streamingPlatforms: ['Prime Video', 'Apple TV+']
  },
  {
    id: 'tmdb-670',
    tmdbId: 670,
    title: 'Oldboy',
    originalTitle: '올드보이',
    year: 2003,
    releaseDate: '2003-11-21',
    genres: ['Drama', 'Thriller', 'Mystery', 'Action'],
    director: 'Park Chan-wook',
    directorId: 10099,
    writers: ['Park Chan-wook', 'Hwang Jo-yun'],
    cast: ['Choi Min-sik', 'Yoo Ji-tae', 'Kang Hye-jung'],
    castDetails: [
      { id: 64880, name: 'Choi Min-sik', character: 'Oh Dae-su', knownForDepartment: 'Acting' },
      { id: 10104, name: 'Yoo Ji-tae', character: 'Lee Woo-jin', knownForDepartment: 'Acting' },
      { id: 10105, name: 'Kang Hye-jung', character: 'Mi-do', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 10099, name: 'Park Chan-wook', job: 'Director', department: 'Directing' },
      { id: 10107, name: 'Chung Chung-hoon', job: 'Director of Photography', department: 'Camera' }
    ],
    productionCompanies: ['Show East', 'Egg Films'],
    synopsis: 'With no clue how he came to be imprisoned, drugged and tortured for 15 years, a desperate businessman seeks revenge on his captor while uncovering a shattering conspiracy.',
    runtime: '2h 00m',
    imdbRating: 8.3,
    rottenTomatoes: 83,
    popularity: 89.2,
    voteCount: 8600,
    maturityRating: 'R',
    trailerYoutubeId: '2HkjrJ6IK5E',
    backdrop: NOIR_IMG,
    poster: POSTER_NOIR,
    tagline: '15 years of imprisonment, 5 days of vengeance.',
    awards: 'Cannes Film Festival Grand Prix Winner',
    region: 'Korean',
    originalLanguage: 'Korean',
    isTopRated: true,
    isHiddenGem: true,
    streamingPlatforms: ['Criterion', 'Netflix']
  },
  {
    id: 'tmdb-335984',
    tmdbId: 335984,
    title: 'Blade Runner 2049',
    originalTitle: 'Blade Runner 2049',
    year: 2017,
    releaseDate: '2017-10-06',
    genres: ['Sci-Fi', 'Mystery', 'Drama', 'Thriller'],
    director: 'Denis Villeneuve',
    directorId: 137427,
    writers: ['Hampton Fancher', 'Michael Green'],
    cast: ['Ryan Gosling', 'Harrison Ford', 'Ana de Armas', 'Jared Leto'],
    castDetails: [
      { id: 30614, name: 'Ryan Gosling', character: 'Officer K', knownForDepartment: 'Acting' },
      { id: 3, name: 'Harrison Ford', character: 'Rick Deckard', knownForDepartment: 'Acting' },
      { id: 224513, name: 'Ana de Armas', character: 'Joi', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 137427, name: 'Denis Villeneuve', job: 'Director', department: 'Directing' },
      { id: 151, name: 'Roger Deakins', job: 'Director of Photography', department: 'Camera' }
    ],
    productionCompanies: ['Alcon Entertainment', 'Columbia Pictures'],
    synopsis: 'Thirty years after the events of the first film, a new blade runner, LAPD Officer K, unearths a long-buried secret that has the potential to plunge what’s left of society into chaos.',
    runtime: '2h 44m',
    imdbRating: 8.0,
    rottenTomatoes: 88,
    popularity: 121.0,
    voteCount: 13500,
    maturityRating: 'R',
    trailerYoutubeId: 'gCcx85zbxz4',
    backdrop: NOIR_IMG,
    poster: POSTER_SCIFI,
    tagline: 'The key to the future is finally unearthed.',
    awards: '2 Academy Awards Winner (Roger Deakins Cinematography)',
    region: 'Hollywood',
    originalLanguage: 'English',
    isHiddenGem: true,
    streamingPlatforms: ['Max', 'Apple TV+']
  },
  {
    id: 'tmdb-545611',
    tmdbId: 545611,
    title: 'Everything Everywhere All at Once',
    originalTitle: 'Everything Everywhere All at Once',
    year: 2022,
    releaseDate: '2022-03-25',
    genres: ['Sci-Fi', 'Action', 'Adventure', 'Comedy'],
    director: 'Daniel Kwan',
    directorId: 1383612,
    writers: ['Daniel Kwan', 'Daniel Scheinert'],
    cast: ['Michelle Yeoh', 'Ke Huy Quan', 'Stephanie Hsu', 'Jamie Lee Curtis'],
    castDetails: [
      { id: 1620, name: 'Michelle Yeoh', character: 'Evelyn Quan Wang', knownForDepartment: 'Acting' },
      { id: 690, name: 'Ke Huy Quan', character: 'Waymond Wang', knownForDepartment: 'Acting' },
      { id: 1966086, name: 'Stephanie Hsu', character: 'Joy Wang / Jobu Tupaki', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 1383612, name: 'Daniel Kwan', job: 'Director', department: 'Directing' },
      { id: 1383613, name: 'Daniel Scheinert', job: 'Director', department: 'Directing' }
    ],
    productionCompanies: ['A24', 'AGBO'],
    synopsis: 'An aging Chinese immigrant is swept up in an insane adventure, where she alone can save what’s important to her by connecting with the lives she could have led in other universes.',
    runtime: '2h 19m',
    imdbRating: 7.8,
    rottenTomatoes: 94,
    popularity: 112.0,
    voteCount: 6500,
    maturityRating: 'R',
    trailerYoutubeId: 'wxN1T1uxQ2g',
    backdrop: HERO_IMG,
    poster: POSTER_SCIFI,
    tagline: 'The universe is so much bigger than you realize.',
    awards: '7 Academy Awards including Best Picture',
    region: 'Hollywood',
    originalLanguage: 'English',
    isPopularThisWeek: true,
    streamingPlatforms: ['Netflix', 'Prime Video']
  },
  {
    id: 'tmdb-666277',
    tmdbId: 666277,
    title: 'Past Lives',
    originalTitle: 'Past Lives',
    year: 2023,
    releaseDate: '2023-06-02',
    genres: ['Drama', 'Romance'],
    director: 'Celine Song',
    directorId: 2856105,
    writers: ['Celine Song'],
    cast: ['Greta Lee', 'Teo Yoo', 'John Magaro'],
    castDetails: [
      { id: 1471209, name: 'Greta Lee', character: 'Nora Moon', knownForDepartment: 'Acting' },
      { id: 1471210, name: 'Teo Yoo', character: 'Hae Sung', knownForDepartment: 'Acting' },
      { id: 215055, name: 'John Magaro', character: 'Arthur', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 2856105, name: 'Celine Song', job: 'Director', department: 'Directing' }
    ],
    productionCompanies: ['A24', 'Killer Films'],
    synopsis: 'Nora and Hae Sung, two deeply connected childhood friends, are wrested apart after Nora’s family emigrates from South Korea. Two decades later, they are reunited in New York for one fateful week.',
    runtime: '1h 46m',
    imdbRating: 7.9,
    rottenTomatoes: 95,
    popularity: 84.3,
    voteCount: 1680,
    maturityRating: 'PG-13',
    trailerYoutubeId: 'kA244xewjcI',
    backdrop: HERO_IMG,
    poster: POSTER_ROYAL,
    tagline: 'In-Yun connects every soul.',
    awards: 'Academy Award Nominee for Best Picture',
    region: 'International',
    originalLanguage: 'Korean / English',
    isNewRelease: true,
    isRecentlyReleased: true,
    isHiddenGem: true,
    streamingPlatforms: ['Paramount+', 'Apple TV+']
  },
  {
    id: 'tmdb-244786',
    tmdbId: 244786,
    title: 'Whiplash',
    originalTitle: 'Whiplash',
    year: 2014,
    releaseDate: '2014-10-10',
    genres: ['Drama', 'Music', 'Thriller'],
    director: 'Damien Chazelle',
    directorId: 136495,
    writers: ['Damien Chazelle'],
    cast: ['Miles Teller', 'J.K. Simmons', 'Paul Reiser'],
    castDetails: [
      { id: 996701, name: 'Miles Teller', character: 'Andrew Neiman', knownForDepartment: 'Acting' },
      { id: 18999, name: 'J.K. Simmons', character: 'Terence Fletcher', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 136495, name: 'Damien Chazelle', job: 'Director', department: 'Directing' }
    ],
    productionCompanies: ['Blumhouse Productions', 'Bold Films'],
    synopsis: 'Under the direction of a ruthless instructor, a talented young drummer begins to pursue perfection at any cost, even his humanity.',
    runtime: '1h 47m',
    imdbRating: 8.5,
    rottenTomatoes: 94,
    popularity: 109.1,
    voteCount: 15100,
    maturityRating: 'R',
    trailerYoutubeId: '7d_jQycdQGo',
    backdrop: HERO_BANNER,
    poster: POSTER_NOIR,
    tagline: 'The road to greatness can take you to the edge.',
    awards: '3 Academy Awards Winner',
    region: 'Hollywood',
    originalLanguage: 'English',
    isTopRated: true,
    streamingPlatforms: ['Netflix', 'Apple TV+']
  },
  {
    id: 'tmdb-554230',
    tmdbId: 554230,
    title: 'Super Deluxe',
    originalTitle: 'சூப்பர் டீலக்ஸ்',
    year: 2019,
    releaseDate: '2019-03-29',
    genres: ['Drama', 'Crime', 'Thriller', 'Comedy'],
    director: 'Thiagarajan Kumararaja',
    directorId: 1123770,
    writers: ['Thiagarajan Kumararaja', 'Mysskin', 'Nalan Kumarasamy'],
    cast: ['Vijay Sethupathi', 'Fahadh Faasil', 'Samantha Ruth Prabhu', 'Ramya Krishnan'],
    castDetails: [
      { id: 1123766, name: 'Vijay Sethupathi', character: 'Shilpa', knownForDepartment: 'Acting' },
      { id: 1185408, name: 'Fahadh Faasil', character: 'Mugil', knownForDepartment: 'Acting' },
      { id: 1108121, name: 'Samantha Ruth Prabhu', character: 'Vaembu', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 1123770, name: 'Thiagarajan Kumararaja', job: 'Director', department: 'Directing' },
      { id: 1123771, name: 'Yuvan Shankar Raja', job: 'Original Music Composer', department: 'Sound' }
    ],
    productionCompanies: ['Tyler Durden and Kino Fist'],
    synopsis: 'An unfaithful newlywed, an estranged father, a corrupt cop, and a group of teenagers collide in four intersecting stories of morality, destiny, and survival in Chennai.',
    runtime: '2h 56m',
    imdbRating: 8.3,
    rottenTomatoes: 96,
    popularity: 68.0,
    voteCount: 310,
    maturityRating: 'R',
    trailerYoutubeId: '3-Xq_ZCXoPA',
    backdrop: NOIR_IMG,
    poster: POSTER_NOIR,
    tagline: 'Life is like an ice cream...',
    awards: 'National Film Award Winner',
    region: 'Kollywood',
    originalLanguage: 'Tamil',
    isHiddenGem: true,
    streamingPlatforms: ['Netflix']
  },
  {
    id: 'tmdb-350312',
    tmdbId: 350312,
    title: 'Baahubali 2: The Conclusion',
    originalTitle: 'బాహుబలి 2: ది కన్ క్లూజన్',
    year: 2017,
    releaseDate: '2017-04-28',
    genres: ['Action', 'Adventure', 'Fantasy', 'Drama'],
    director: 'S. S. Rajamouli',
    directorId: 147021,
    writers: ['V. Vijayendra Prasad', 'S. S. Rajamouli'],
    cast: ['Prabhas', 'Rana Daggubati', 'Anushka Shetty', 'Tamannaah Bhatia', 'Ramya Krishnan'],
    castDetails: [
      { id: 237045, name: 'Prabhas', character: 'Amarendra Baahubali / Mahendra Baahubali', knownForDepartment: 'Acting' },
      { id: 237046, name: 'Rana Daggubati', character: 'Bhallaladeva', knownForDepartment: 'Acting' },
      { id: 237047, name: 'Anushka Shetty', character: 'Devasena', knownForDepartment: 'Acting' }
    ],
    crewDetails: [
      { id: 147021, name: 'S. S. Rajamouli', job: 'Director', department: 'Directing' },
      { id: 237050, name: 'M. M. Keeravani', job: 'Original Music Composer', department: 'Sound' }
    ],
    productionCompanies: ['Arka Media Works'],
    synopsis: 'When Shiva, the son of Bahubali, learns about his royal heritage, he begins to look for answers as his story is juxtaposed with past events that unfolded in the Mahishmati Kingdom.',
    runtime: '2h 47m',
    imdbRating: 8.2,
    rottenTomatoes: 89,
    popularity: 112.4,
    voteCount: 840,
    maturityRating: 'PG-13',
    trailerYoutubeId: 'G62HrubdD6o',
    backdrop: EPIC_IMG,
    poster: POSTER_ROYAL,
    tagline: 'Why did Kattappa kill Baahubali?',
    awards: 'National Film Award for Best Popular Film',
    region: 'Tollywood',
    originalLanguage: 'Telugu',
    isPopularThisWeek: true,
    isTopRated: true,
    streamingPlatforms: ['Netflix', 'Prime Video']
  }
];

export const FALLBACK_PEOPLE: Record<number, FallbackPersonRecord> = {
  525: {
    id: 525,
    name: 'Christopher Nolan',
    biography: 'Christopher Edward Nolan CBE is a British-American filmmaker known for his Hollywood blockbusters with complex nonlinear storytelling, practical effects, and philosophical themes exploring time, memory, and identity.',
    birthday: '1970-07-30',
    placeOfBirth: 'London, England, UK',
    knownForDepartment: 'Directing',
    popularity: 85.4
  },
  137427: {
    id: 137427,
    name: 'Denis Villeneuve',
    biography: 'Denis Villeneuve OC CQ is a Canadian filmmaker celebrated for atmospheric sci-fi and neo-noir masterpieces including Arrival, Blade Runner 2049, Sicario, and the Dune trilogy.',
    birthday: '1967-10-03',
    placeOfBirth: 'Gentilly, Quebec, Canada',
    knownForDepartment: 'Directing',
    popularity: 64.2
  },
  1752679: {
    id: 1752679,
    name: 'Lokesh Kanagaraj',
    biography: 'Lokesh Kanagaraj is an acclaimed Tamil film director and screenwriter, architect of the Lokesh Cinematic Universe (LCU) spanning Kaithi, Vikram, and Leo.',
    birthday: '1986-03-14',
    placeOfBirth: 'Kinathukadavu, Tamil Nadu, India',
    knownForDepartment: 'Directing',
    popularity: 52.1
  },
  89151: {
    id: 89151,
    name: 'Kamal Haasan',
    biography: 'Kamal Haasan is an iconic Indian actor, filmmaker, and polymath primarily working in Tamil cinema (Kollywood) as well as Hindi, Telugu, and Malayalam films, renowned for transformative performances across six decades.',
    birthday: '1954-11-07',
    placeOfBirth: 'Paramakudi, Tamil Nadu, India',
    knownForDepartment: 'Acting',
    popularity: 49.8
  },
  1016168: {
    id: 1016168,
    name: 'Lily James',
    biography: 'Lily Chloe Ninette Thomson, known professionally as Lily James, is an English actress acclaimed for her starring roles in Cinderella (2015), Baby Driver, Downton Abbey, and Yesterday.',
    birthday: '1989-04-05',
    placeOfBirth: 'Esher, Surrey, England, UK',
    knownForDepartment: 'Acting',
    popularity: 54.0
  },
  2037: {
    id: 2037,
    name: 'Cillian Murphy',
    biography: 'Cillian Murphy is an Irish actor who won the Academy Award for Best Actor for J. Robert Oppenheimer in Oppenheimer (2023), and is famed for Inception, Peaky Blinders, and 28 Days Later.',
    birthday: '1976-05-25',
    placeOfBirth: 'Douglas, Cork, Ireland',
    knownForDepartment: 'Acting',
    popularity: 76.5
  },
  1190668: {
    id: 1190668,
    name: 'Timothée Chalamet',
    biography: 'Timothée Hal Chalamet is an American and French actor known for Call Me by Your Name, Dune, Dune: Part Two, Interstellar, and Little Women.',
    birthday: '1995-12-27',
    placeOfBirth: 'New York City, New York, USA',
    knownForDepartment: 'Acting',
    popularity: 82.1
  },
  505710: {
    id: 505710,
    name: 'Zendaya',
    biography: 'Zendaya Maree Stoermer Coleman is an Emmy-winning American actress and singer recognized globally for Dune, Spider-Man, Challengers, and Euphoria.',
    birthday: '1996-09-01',
    placeOfBirth: 'Oakland, California, USA',
    knownForDepartment: 'Acting',
    popularity: 79.0
  },
  147021: {
    id: 147021,
    name: 'S. S. Rajamouli',
    biography: 'Koduri Srisaila Sri Rajamouli is a visionary Indian filmmaker celebrated for epic fantasy and action spectacles including Baahubali, RRR, and Eega.',
    birthday: '1973-10-10',
    placeOfBirth: 'Manvi, Karnataka, India',
    knownForDepartment: 'Directing',
    popularity: 58.3
  }
};
