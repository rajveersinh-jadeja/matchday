import {
  CompetitionInfo,
  LeadersResponse,
  MatchDetail,
  MatchDetailResponse,
  MatchesResponse,
  Sport,
  StandingsResponse,
  TopScorersResponse,
  MatchSummary,
} from './types';

const API_BASE = 'https://sportscore.com/api/widget';
const SRC = 'trackmymatch';
const CACHE_TTL = 45_000;

export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type CacheEntry = {
  data?: unknown;
  promise?: Promise<unknown>;
  expires: number;
};

const cache = new Map<string, CacheEntry>();

function buildUrl(path: string, params: Record<string, string | number | undefined>) {
  const query = Object.entries({ ...params, src: SRC })
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');
  return `${API_BASE}${path}?${query}`;
}

async function fetchJson<T>(path: string, params: Record<string, string | number | undefined>): Promise<T> {
  const url = buildUrl(path, params);
  const now = Date.now();
  const existing = cache.get(url);

  if (existing?.data !== undefined && existing.expires > now) {
    return existing.data as T;
  }

  if (existing?.promise) {
    return existing.promise as Promise<T>;
  }

  const promise = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);
    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new ApiError(
          response.status === 404
            ? 'No data is available for this selection yet.'
            : `SportScore request failed (${response.status}).`,
          response.status,
        );
      }

      return (await response.json()) as T;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error instanceof Error && error.name === 'AbortError') {
        throw new ApiError('The request timed out. Please try again.');
      }
      throw new ApiError(error instanceof Error ? error.message : 'Network request failed.');
    } finally {
      clearTimeout(timeout);
    }
  })();

  cache.set(url, { promise, expires: now + CACHE_TTL });

  try {
    const data = await promise;
    cache.set(url, { data, expires: Date.now() + CACHE_TTL });
    return data;
  } catch (error) {
    cache.delete(url);
    throw error;
  }
}

export function clearApiCache() {
  cache.clear();
}

export function fetchMatches(sport: Sport, limit = 50) {
  return fetchJson<MatchesResponse>('/matches/', { sport, limit });
}

export function fetchMatch(sport: Sport, ref: { id?: string; slug?: string }) {
  return fetchJson<MatchDetailResponse>('/match/', {
    sport,
    id: ref.id,
    slug: ref.slug,
  });
}

export function fetchStandings(sport: Sport, slug: string) {
  return fetchJson<StandingsResponse>('/standings/', { sport, slug });
}

export function fetchTeamFixtures(sport: Sport, slug: string, limit = 15) {
  return fetchJson<MatchesResponse>('/team/', { sport, slug, limit });
}

export function fetchTopScorers(sport: Sport, slug: string, stat: 'goals' | 'assists' = 'goals', limit = 10) {
  return fetchJson<TopScorersResponse>('/topscorers/', { sport, slug, stat, limit });
}

export function fetchLeaders(sport: Sport, slug: string, limit = 30) {
  return fetchJson<LeadersResponse>('/leaders/', { sport, slug, limit });
}

export function fetchTeamLeaders(sport: Sport, slug: string, limit = 30) {
  return fetchJson<LeadersResponse>('/team-leaders/', { sport, slug, limit });
}

export const FOOTBALL_COMPETITIONS: CompetitionInfo[] = [
  {
    slug: 'brazilian-serie-a',
    name: 'Brazilian Série A',
    shortName: 'Brasileirão',
    country: 'Brazil',
    sport: 'football',
  },
  {
    slug: 'united-states-major-league-soccer',
    name: 'Major League Soccer',
    shortName: 'MLS',
    country: 'United States',
    sport: 'football',
  },
  {
    slug: 'mexico-liga-mx',
    name: 'Liga MX',
    shortName: 'Liga MX',
    country: 'Mexico',
    sport: 'football',
  },
];

export const BASKETBALL_COMPETITIONS: CompetitionInfo[] = [
  {
    slug: 'national-basketball-association',
    name: 'National Basketball Association',
    shortName: 'NBA',
    country: 'United States',
    sport: 'basketball',
  },
];

export const COMPETITIONS = [...FOOTBALL_COMPETITIONS, ...BASKETBALL_COMPETITIONS];

export function competitionsForSport(sport: Sport) {
  return sport === 'football' ? FOOTBALL_COMPETITIONS : sport === 'basketball' ? BASKETBALL_COMPETITIONS : [];
}

export function getMatchRef(match: MatchSummary, sport: Sport): string | undefined {
  if (sport === 'football') {
    const footballMatch = match.url?.match(/\/match\/[^/]+\/([^/]+)\/?$/);
    if (footballMatch?.[1]) return footballMatch[1];
    return match.id;
  }

  const slugMatch = match.url?.match(/\/match\/([^/]+)\/?$/);
  return slugMatch?.[1] ?? match.id;
}

export function matchKey(sport: Sport, match: MatchSummary) {
  return `${sport}:${getMatchRef(match, sport) ?? match.url}`;
}

export async function fetchFeaturedFootballLineup(): Promise<MatchDetailResponse> {
  const feed = await fetchMatches('football', 50);
  const popular = feed.matches.filter(
    (match) => match.competition_popular && match.status === 'finished',
  );
  const preferred = popular.filter((match) => match.competition_slug === 'brazilian-serie-a');
  const candidates = [...preferred, ...popular].slice(0, 6);

  for (const match of candidates) {
    const id = getMatchRef(match, 'football');
    if (!id) continue;
    try {
      const detail = await fetchMatch('football', { id });
      if (detail.match.lineups?.home_xi?.length) {
        return detail;
      }
    } catch {
      // Try the next fixture.
    }
  }

  throw new ApiError('No recent lineup is available right now.');
}

export async function fetchCricketSpotlight(): Promise<MatchDetailResponse | null> {
  const feed = await fetchMatches('cricket', 30);
  const candidate =
    feed.matches.find((match) => match.status === 'live') ??
    feed.matches.find((match) => match.status === 'upcoming');

  if (!candidate) return null;
  const slug = getMatchRef(candidate, 'cricket');
  if (!slug) return null;

  try {
    return await fetchMatch('cricket', { slug });
  } catch {
    return null;
  }
}

export function featuredMatches(matches: MatchSummary[], count = 3): MatchSummary[] {
  const score = (match: MatchSummary) => {
    if (match.status === 'live') return 0;
    if (match.status === 'upcoming') {
      const text = match.status_text?.toLowerCase() ?? '';
      if (text.includes('postponed') || text.includes('cancel')) return 4;
      return 1;
    }
    return match.competition_popular ? 2 : 3;
  };

  return [...matches]
    .filter((match) => Boolean(match.home_logo && match.away_logo))
    .sort((a, b) => {
      const delta = score(a) - score(b);
      if (delta !== 0) return delta;
      if (a.status === 'finished' && b.status === 'finished') {
        return new Date(b.time).getTime() - new Date(a.time).getTime();
      }
      return new Date(a.time).getTime() - new Date(b.time).getTime();
    })
    .slice(0, count);
}
