export type Sport = 'football' | 'basketball' | 'cricket';

export const SPORTS: Sport[] = ['football', 'basketball', 'cricket'];

export interface MatchSummary {
  home: string;
  away: string;
  home_logo?: string;
  away_logo?: string;
  home_score?: string | number | null;
  away_score?: string | number | null;
  status: string;
  status_text: string;
  coverage_mlive?: boolean;
  live_minute?: string | number | null;
  time: string;
  competition: string;
  competition_logo?: string;
  url: string;
  home_slug: string;
  away_slug: string;
  competition_slug: string;
  competition_popular?: boolean;
  country?: string;
  country_slug?: string;
  country_logo?: string;
  id?: string;
}

export interface MatchesResponse {
  sport: Sport;
  count: number;
  matches: MatchSummary[];
  updated: string;
}

export interface Incident {
  time: number;
  type: string;
  type_id?: number;
  side: 'home' | 'away' | string;
  player?: string;
  player_in?: string;
  player_out?: string;
  is_goal?: boolean;
  is_card?: boolean;
  is_sub?: boolean;
  home_score?: number;
  away_score?: number;
  slug?: string;
}

export interface MatchStat {
  label: string;
  home: string | number;
  away: string | number;
  home_pct?: number;
  away_pct?: number;
  suffix?: string;
}

export interface LineupPlayer {
  name: string;
  number: number;
  position: string;
  captain?: boolean;
  rating?: string;
  slug?: string;
  logo?: string;
}

export interface Lineups {
  home_formation?: string | null;
  away_formation?: string | null;
  home_coach?: string | null;
  away_coach?: string | null;
  confirmed?: boolean;
  home_xi?: LineupPlayer[];
  away_xi?: LineupPlayer[];
  home_subs?: LineupPlayer[];
  away_subs?: LineupPlayer[];
}

export interface Weather {
  temp_c?: number;
  code?: number;
  label?: string;
  icon?: string;
  wind_kmh?: number;
  precip_pct?: number;
}

export interface OddsRow {
  company: string;
  home?: number;
  draw?: number;
  away?: number;
  line?: string;
  over?: number;
  under?: number;
  open_home?: number;
  open_draw?: number;
  open_away?: number;
  open_over?: number;
  open_under?: number;
}

export interface OddsMarket {
  key: string;
  label: string;
  type: string;
  rows: OddsRow[];
}

export interface PeriodScore {
  label: string;
  home: number;
  away: number;
}

export interface BoxScorePlayer {
  number?: string;
  name: string;
  logo?: string;
  min?: string;
  pts?: number;
  reb?: number;
  oreb?: number;
  dreb?: number;
  ast?: number;
  stl?: number;
  blk?: number;
  to?: number;
  pf?: number;
  fgm?: number;
  fga?: number;
  tpm?: number;
  tpa?: number;
  ftm?: number;
  fta?: number;
}

export interface CricketBatter {
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  sr: string;
  out: boolean;
  dismissal: string;
}

export interface CricketBowler {
  name: string;
  overs: number | string;
  maidens: number;
  runs: number;
  wickets: number;
  econ: string;
}

export interface CricketInning {
  inning: number;
  batting_runs: number;
  batting_balls?: number;
  extras?: number;
  wickets?: number | null;
  batting: CricketBatter[];
  bowling: CricketBowler[];
}

export interface Scorecard {
  innings: CricketInning[];
}

export interface MatchDetail extends MatchSummary {
  round?: string | null;
  venue?: string | null;
  venue_city?: string | null;
  referee?: string | null;
  incidents?: Incident[];
  stats?: MatchStat[];
  lineups?: Lineups | null;
  home_ht_score?: number | null;
  away_ht_score?: number | null;
  odds?: { markets: OddsMarket[] } | null;
  weather?: Weather | null;
  tracker?: { id: string; profile: string; sport: string } | null;
  scorecard?: Scorecard | null;
  periods?: PeriodScore[] | null;
  box_score?: { home: BoxScorePlayer[]; away: BoxScorePlayer[] } | null;
  cricket_worm?: unknown;
  cricket_manhattan?: unknown;
  cricket_commentary?: unknown;
}

export interface MatchDetailResponse {
  sport: Sport;
  match: MatchDetail;
  updated: string;
}

export interface StandingRow {
  pos: number;
  team: string;
  team_logo?: string;
  team_slug?: string;
  team_url?: string;
  p: number;
  w: number;
  d: number;
  l: number;
  gf?: number;
  ga?: number;
  gd?: number;
  pts?: number;
  promo_color?: string;
  promo_name?: string;
  form?: string;
  win_pct?: string;
  games_back?: string;
}

export interface StandingsTable {
  group: string;
  rows: StandingRow[];
}

export interface StandingsResponse {
  sport: Sport;
  competition: string;
  competition_logo?: string;
  competition_slug: string;
  tables: StandingsTable[];
  updated?: string;
}

export interface Scorer {
  rank: number;
  player: string;
  player_logo?: string;
  player_slug?: string;
  player_url?: string;
  team: string;
  team_logo?: string;
  team_slug?: string;
  goals?: number;
  assists?: number;
  matches?: number;
  rating?: number;
  minutes?: number;
}

export interface TopScorersResponse {
  sport: Sport;
  competition: string;
  competition_logo?: string;
  stat_type: string;
  scorers: Scorer[];
  updated?: string;
}

export interface LeaderEntry {
  rank: number;
  player: string;
  player_slug?: string;
  player_logo?: string;
  team: string;
  team_slug?: string;
  team_logo?: string;
  value?: number;
  display: string;
  games?: number;
}

export interface LeaderCategory {
  key: string;
  label: string;
  leaders: LeaderEntry[];
}

export interface LeadersResponse {
  sport: Sport;
  competition: string;
  competition_logo?: string;
  season?: string;
  categories: LeaderCategory[];
  updated?: string;
}

export interface CompetitionInfo {
  slug: string;
  name: string;
  shortName: string;
  country: string;
  sport: Sport;
  logo?: string;
}

export interface FavoriteMatch extends MatchSummary {
  sport: Sport;
  savedAt: number;
}

export interface TacticsImport {
  source: string;
  competition?: string;
  homeTeam: string;
  awayTeam: string;
  homeLogo?: string;
  awayLogo?: string;
  lineups: Lineups;
  createdAt: number;
}
