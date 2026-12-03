import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { MatchSummary, Sport } from '../lib/types';

const STORAGE_KEY = 'trackmymatch:favorites:v1';

export interface FavoriteMatch {
  key: string;
  sport: Sport;
  match: MatchSummary;
  savedAt: number;
}

export function getMatchKey(sport: Sport, match: Pick<MatchSummary, 'id' | 'url' | 'home_slug' | 'away_slug'>) {
  return `${sport}:${match.id || match.url || `${match.home_slug}-vs-${match.away_slug}`}`;
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteMatch[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setFavorites(parsed);
          }
        } catch {
          // Ignore malformed storage
        }
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback((next: FavoriteMatch[]) => {
    setFavorites(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const isFavorite = useCallback(
    (sport: Sport, match: Pick<MatchSummary, 'id' | 'url' | 'home_slug' | 'away_slug'>) => {
      const key = getMatchKey(sport, match);
      return favorites.some((item) => item.key === key);
    },
    [favorites],
  );

  const toggleFavorite = useCallback(
    (sport: Sport, match: MatchSummary) => {
      const key = getMatchKey(sport, match);
      const exists = favorites.some((item) => item.key === key);
      const next = exists
        ? favorites.filter((item) => item.key !== key)
        : [{ key, sport, match, savedAt: Date.now() }, ...favorites];
      persist(next);
      return !exists;
    },
    [favorites, persist],
  );

  return { favorites, loaded, isFavorite, toggleFavorite };
}
