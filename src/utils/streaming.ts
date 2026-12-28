import { StreamingOption } from '../types/movie';

export const PLATFORM_INFO: Record<
  string,
  { name: string; bg: string; text: string; border: string; domain: string }
> = {
  'Netflix': {
    name: 'Netflix',
    bg: 'bg-rose-950/50 hover:bg-rose-900/70',
    text: 'text-rose-300',
    border: 'border-rose-800/50',
    domain: 'netflix.com'
  },
  'Prime Video': {
    name: 'Prime Video',
    bg: 'bg-sky-950/50 hover:bg-sky-900/70',
    text: 'text-sky-300',
    border: 'border-sky-800/50',
    domain: 'amazon.com'
  },
  'Apple TV+': {
    name: 'Apple TV+',
    bg: 'bg-purple-950/40 hover:bg-purple-900/60',
    text: 'text-purple-200',
    border: 'border-purple-800/40',
    domain: 'apple.com'
  },
  'Disney+': {
    name: 'Disney+',
    bg: 'bg-indigo-950/50 hover:bg-indigo-900/70',
    text: 'text-indigo-300',
    border: 'border-indigo-800/50',
    domain: 'disneyplus.com'
  },
  'Max': {
    name: 'Max',
    bg: 'bg-violet-950/50 hover:bg-violet-900/70',
    text: 'text-violet-300',
    border: 'border-violet-800/50',
    domain: 'max.com'
  },
  'Hulu': {
    name: 'Hulu',
    bg: 'bg-emerald-950/40 hover:bg-emerald-900/60',
    text: 'text-emerald-300',
    border: 'border-emerald-800/40',
    domain: 'hulu.com'
  },
  'Paramount+': {
    name: 'Paramount+',
    bg: 'bg-blue-950/50 hover:bg-blue-900/70',
    text: 'text-cyan-300',
    border: 'border-blue-800/50',
    domain: 'paramountplus.com'
  },
  'Criterion': {
    name: 'Criterion',
    bg: 'bg-amber-950/40 hover:bg-amber-900/60',
    text: 'text-amber-300',
    border: 'border-amber-800/40',
    domain: 'criterionchannel.com'
  }
};

const LOCAL_BACKDROPS = [
  '/src/assets/images/hero_midnight_cinema_1797480769283.jpg',
  '/src/assets/images/upcoming_dune_odyssey_1790692869732.jpg',
  '/src/assets/images/upcoming_noir_detective_1790692883802.jpg',
  '/src/assets/images/epic_historical_cinema_1790693464153.jpg',
  '/src/assets/images/hero_cinematic_banner_1790692854785.jpg'
];

const LOCAL_POSTERS = [
  '/src/assets/images/poster_scifi_odyssey_1797480767411.jpg',
  '/src/assets/images/poster_crimson_thriller_1797480767518.jpg',
  '/src/assets/images/poster_royal_drama_1797480769550.jpg'
];

export function getFallbackBackdrop(title: string, genres: string[]): string {
  const key = (title + genres.join('')).length % LOCAL_BACKDROPS.length;
  return LOCAL_BACKDROPS[key];
}

export function getFallbackPoster(title: string, genres: string[]): string {
  const key = (title + genres.join('')).length % LOCAL_POSTERS.length;
  return LOCAL_POSTERS[key];
}

export function generateStreamingLinks(title: string): StreamingOption[] {
  return [
    {
      platform: 'Max',
      type: 'Subscription',
      quality: '4K HDR',
      url: `https://play.max.com/search?q=${encodeURIComponent(title)}`
    },
    {
      platform: 'Apple TV+',
      type: 'Rent/Buy',
      quality: 'Dolby Atmos',
      url: `https://tv.apple.com/search?term=${encodeURIComponent(title)}`
    },
    {
      platform: 'Prime Video',
      type: 'Rent/Buy',
      quality: '4K HDR',
      url: `https://www.amazon.com/s?k=${encodeURIComponent(title)}+movie&i=instant-video`
    },
    {
      platform: 'Netflix',
      type: 'Subscription',
      quality: 'HD',
      url: `https://www.netflix.com/search?q=${encodeURIComponent(title)}`
    }
  ];
}
