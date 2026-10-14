export type DirectoryCategory = 'Search engine' | 'Maps' | 'Reviews' | 'Social' | 'Healthcare' | 'Directory' | 'Aggregator' | 'Hyperlocal';

export type Directory = {
  key: string;
  name: string;
  category: DirectoryCategory;
  /** How much a listing there counts toward local rankings, 0–100. */
  authority: number;
};

/** Every directory Seofied audits and submits to, strongest first within each kind. */
export const DIRECTORY_CATALOG: readonly Directory[] = [
  { key: 'google_business_profile', name: 'Google Business Profile', category: 'Search engine', authority: 100 },
  { key: 'apple_business_connect', name: 'Apple Business Connect', category: 'Maps', authority: 95 },
  { key: 'bing_places', name: 'Bing Places', category: 'Search engine', authority: 90 },
  { key: 'yelp', name: 'Yelp', category: 'Reviews', authority: 93 },
  { key: 'facebook', name: 'Facebook', category: 'Social', authority: 96 },
  { key: 'healthgrades', name: 'Healthgrades', category: 'Healthcare', authority: 84 },
  { key: 'zocdoc', name: 'Zocdoc', category: 'Healthcare', authority: 82 },
  { key: 'vitals', name: 'Vitals', category: 'Healthcare', authority: 71 },
  { key: 'webmd_care', name: 'WebMD Care', category: 'Healthcare', authority: 88 },
  { key: 'yellow_pages', name: 'Yellow Pages', category: 'Directory', authority: 74 },
  { key: 'foursquare', name: 'Foursquare', category: 'Maps', authority: 79 },
  { key: 'data_axle', name: 'Data Axle', category: 'Aggregator', authority: 85 },
  { key: 'neustar_localeze', name: 'Neustar Localeze', category: 'Aggregator', authority: 80 },
  { key: 'nextdoor', name: 'Nextdoor', category: 'Hyperlocal', authority: 77 },
  { key: 'bbb', name: 'BBB', category: 'Directory', authority: 83 },
  { key: 'mapquest', name: 'MapQuest', category: 'Maps', authority: 70 },
  { key: 'hotfrog', name: 'Hotfrog', category: 'Directory', authority: 52 },
  { key: 'manta', name: 'Manta', category: 'Directory', authority: 60 },
  { key: 'sharecare', name: 'Sharecare', category: 'Healthcare', authority: 73 },
  { key: 'ratemds', name: 'RateMDs', category: 'Healthcare', authority: 69 },
  { key: 'caredash', name: 'CareDash', category: 'Healthcare', authority: 61 },
  { key: 'us_news_health', name: 'U.S. News Health', category: 'Healthcare', authority: 86 },
  { key: 'superpages', name: 'Superpages', category: 'Directory', authority: 66 },
  { key: 'citysearch', name: 'Citysearch', category: 'Directory', authority: 58 },
  { key: 'tomtom', name: 'TomTom Maps', category: 'Maps', authority: 68 },
  { key: 'here_maps', name: 'HERE WeGo', category: 'Maps', authority: 72 },
];

const DIRECTORY_BY_KEY = new Map(DIRECTORY_CATALOG.map((directory) => [directory.key, directory]));

/** The directory for a key, or undefined for keys no longer in the catalogue. */
export function findDirectory(key: string): Directory | undefined {
  return DIRECTORY_BY_KEY.get(key);
}

/**
 * The directory for a key. A key no longer in the catalogue (a retired directory still on old
 * listings) gets a readable stand-in with no authority instead of breaking the screen.
 */
export function directoryOf(key: string): Directory {
  return DIRECTORY_BY_KEY.get(key) ?? { key, name: readableKey(key), category: 'Directory', authority: 0 };
}

/** "yellow_pages" → "Yellow pages". */
function readableKey(key: string): string {
  const words = key.replace(/[_-]+/g, ' ').trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : 'Unknown directory';
}
