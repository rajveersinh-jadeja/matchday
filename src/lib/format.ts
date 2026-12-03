import { MatchSummary, Sport } from './types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function shortTeamName(name: string) {
  return name
    .replace(/\s*-\s*[A-Z]{2,3}$/, '')
    .replace(/\s+SAF\b/g, '')
    .replace(/\s+FC$/i, '')
    .replace(/\s+SC$/i, '')
    .trim();
}

export function initials(name: string) {
  const words = shortTeamName(name)
    .replace(/[^a-zA-Z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .filter((word) => !['fc', 'sc', 'cf', 'afc', 'the'].includes(word.toLowerCase()));

  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatTime(value: string | Date) {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const hour12 = hours % 12 || 12;
  const suffix = hours >= 12 ? 'PM' : 'AM';
  return `${hour12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

export function formatDateShort(value: string | Date) {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';
  return `${MONTHS[date.getMonth()]} ${date.getDate()}`;
}

export function formatDay(value: string | Date) {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';
  return DAYS[date.getDay()];
}

export function formatKickoff(value: string | Date) {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);

  if (sameDay(date, now)) return `Today · ${formatTime(date)}`;
  if (sameDay(date, tomorrow)) return `Tomorrow · ${formatTime(date)}`;
  return `${formatDateShort(date)} · ${formatTime(date)}`;
}

export function formatLongDate(value: string | Date) {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';
  return `${DAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()} · ${formatTime(date)}`;
}

export function relativeUpdated(updated?: string | null, now = Date.now()) {
  if (!updated) return 'just now';
  const time = new Date(updated).getTime();
  if (Number.isNaN(time)) return 'just now';
  const diff = Math.max(0, now - time);
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes === 1) return '1 min ago';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours === 1) return '1 hr ago';
  if (hours < 24) return `${hours} hrs ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function updatedLabel(updated?: string | null) {
  return `Last updated ${relativeUpdated(updated)}`;
}

export function isValidScore(score: string | number | null | undefined) {
  return score !== null && score !== undefined && String(score).trim() !== '' && String(score).trim() !== '-';
}

export function scoreLabel(score: string | number | null | undefined) {
  return isValidScore(score) ? String(score) : '—';
}

export function isLive(match: Pick<MatchSummary, 'status'>) {
  return match.status?.toLowerCase() === 'live';
}

export function isFinished(match: Pick<MatchSummary, 'status'>) {
  return match.status?.toLowerCase() === 'finished';
}

export function isUpcoming(match: Pick<MatchSummary, 'status'>) {
  return match.status?.toLowerCase() === 'upcoming';
}

export type StatusTone = 'live' | 'done' | 'soon' | 'muted';

export interface MatchStatus {
  label: string;
  detail: string;
  tone: StatusTone;
}

export function getMatchStatus(match: MatchSummary, sport: Sport): MatchStatus {
  const statusText = match.status_text?.trim() ?? '';
  const special = statusText.toLowerCase();

  if (isLive(match)) {
    return {
      label: 'LIVE',
      detail:
        match.live_minute !== null && match.live_minute !== undefined
          ? `${match.live_minute}'`
          : statusText || (sport === 'cricket' ? 'In progress' : 'Live now'),
      tone: 'live',
    };
  }

  if (isFinished(match)) {
    return {
      label: sport === 'basketball' ? 'FINAL' : sport === 'cricket' ? 'RESULT' : 'FT',
      detail: formatDateShort(match.time),
      tone: 'done',
    };
  }

  if (special.includes('postponed')) return { label: 'POSTPONED', detail: formatDateShort(match.time), tone: 'muted' };
  if (special.includes('delay')) return { label: 'DELAYED', detail: formatDateShort(match.time), tone: 'muted' };
  if (special.includes('cancel')) return { label: 'CANCELLED', detail: formatDateShort(match.time), tone: 'muted' };
  if (special.includes('not started') || special.includes('cut in half') || !statusText) {
    return { label: formatTime(match.time), detail: formatDateShort(match.time), tone: 'soon' };
  }

  return { label: statusText, detail: formatDateShort(match.time), tone: 'muted' };
}

export function matchScoreline(match: MatchSummary) {
  return `${scoreLabel(match.home_score)} — ${scoreLabel(match.away_score)}`;
}

export function statusGroup(match: MatchSummary): 'live' | 'upcoming' | 'finished' {
  if (isLive(match)) return 'live';
  if (isUpcoming(match)) return 'upcoming';
  return 'finished';
}

export function teamShort(name: string, max = 18) {
  const short = shortTeamName(name);
  return short.length > max ? `${short.slice(0, max - 1)}…` : short;
}
