import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MatchCard } from '../../components/MatchCard';
import { useFavorites } from '../../hooks/useFavorites';
import { clearApiCache, fetchMatches } from '../../lib/api';
import { isLive } from '../../lib/format';
import { MatchSummary, SPORTS, Sport } from '../../lib/types';
import { colors, fonts, layout, radius, spacing } from '../../theme';

const SPORT_LABELS: Record<Sport, string> = {
  football: 'Football',
  basketball: 'Basketball',
  cricket: 'Cricket',
};

export default function ExploreLeaguesScreen() {
  const [sport, setSport] = useState<Sport>('football');
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [updated, setUpdated] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedLeague, setSelectedLeague] = useState<string>('all');
  const [liveOnly, setLiveOnly] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const { isFavorite, toggleFavorite } = useFavorites();

  const loadMatches = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
        clearApiCache();
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const res = await fetchMatches(sport, 30);
        setMatches(res.matches || []);
        setUpdated(res.updated || '');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load matches.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [sport],
  );

  useEffect(() => {
    setSelectedLeague('all');
    setQuery('');
    loadMatches(false);
  }, [loadMatches]);

  const leagues = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of matches) {
      if (m.competition_slug && m.competition && !map.has(m.competition_slug)) {
        map.set(m.competition_slug, m.competition);
      }
    }
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [matches]);

  const liveCount = useMemo(() => matches.filter((m) => isLive(m)).length, [matches]);

  const filteredMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = matches.filter((m) => {
      if (liveOnly && !isLive(m)) return false;
      if (selectedLeague !== 'all' && m.competition_slug !== selectedLeague) {
        return false;
      }
      if (!q) return true;
      return (
        m.home.toLowerCase().includes(q) ||
        m.away.toLowerCase().includes(q) ||
        m.competition.toLowerCase().includes(q)
      );
    });
    return list.sort((a, b) => Number(isLive(b)) - Number(isLive(a)));
  }, [matches, selectedLeague, liveOnly, query]);

  const openMatch = (match: MatchSummary) => {
    const matchId = match.id || match.url.split('/').filter(Boolean).pop() || '';
    router.push({
      pathname: '/match/[id]',
      params: {
        id: matchId,
        sport,
        slug: match.url,
        home: match.home,
        away: match.away,
        comp: match.competition,
        compSlug: match.competition_slug,
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={filteredMatches}
        keyExtractor={(item, idx) => item.id || item.url || `${item.home_slug}-${idx}`}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadMatches(true)}
            tintColor={colors.lime}
          />
        }
        ListHeaderComponent={
          <View style={styles.headerWrap}>
            {/* Top Bar */}
            <View style={styles.topBar}>
              <View style={styles.limeEmblem}>
                <Text style={styles.limeEmblemText}>✓</Text>
              </View>

              <View style={styles.topActions}>
                <Pressable
                  onPress={() => setSearchOpen((v) => !v)}
                  style={styles.iconBtn}
                  accessibilityLabel="Search matches"
                >
                  <Text style={styles.iconBtnText}>⌕</Text>
                </Pressable>
                <Pressable
                  onPress={() => loadMatches(true)}
                  style={styles.iconBtn}
                  accessibilityLabel="Refresh matches"
                >
                  <Text style={styles.iconBtnText}>↻</Text>
                </Pressable>
              </View>
            </View>

            {/* Explore LEAGUES Title */}
            <View style={styles.titleBlock}>
              <Text style={styles.eyebrow}>Explore</Text>
              <Text style={styles.displayTitle}>LEAGUES</Text>
            </View>

            {/* Sport Switcher (Football, Basketball, Cricket) + Live Filter */}
            <View style={styles.sportRow}>
              {SPORTS.map((item) => {
                const active = item === sport;
                return (
                  <Pressable
                    key={item}
                    onPress={() => setSport(item)}
                    style={[styles.sportPill, active && styles.sportPillActive]}
                  >
                    <Text style={[styles.sportText, active && styles.sportTextActive]}>
                      {SPORT_LABELS[item]}
                    </Text>
                  </Pressable>
                );
              })}
              <Pressable
                onPress={() => setLiveOnly((v) => !v)}
                style={[styles.liveFilterPill, liveOnly && styles.liveFilterPillActive]}
              >
                <View style={[styles.liveFilterDot, liveOnly && styles.liveFilterDotActive]} />
                <Text style={[styles.liveFilterText, liveOnly && styles.liveFilterTextActive]}>
                  LIVE{liveCount > 0 ? ` (${liveCount})` : ''}
                </Text>
              </Pressable>
            </View>

            {searchOpen ? (
              <View style={styles.searchWrap}>
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search teams or competitions..."
                  placeholderTextColor={colors.muted}
                  style={styles.searchInput}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            ) : null}

            {/* League Filter Pills */}
            {leagues.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.leagueScroll}
              >
                <Pressable
                  onPress={() => setSelectedLeague('all')}
                  style={[styles.leaguePill, selectedLeague === 'all' && styles.leaguePillActive]}
                >
                  <Text
                    style={[
                      styles.leagueText,
                      selectedLeague === 'all' && styles.leagueTextActive,
                    ]}
                  >
                    All Leagues
                  </Text>
                </Pressable>
                {leagues.slice(0, 12).map((l) => {
                  const active = selectedLeague === l.slug;
                  return (
                    <Pressable
                      key={l.slug}
                      onPress={() => setSelectedLeague(l.slug)}
                      style={[styles.leaguePill, active && styles.leaguePillActive]}
                    >
                      <Text style={[styles.leagueText, active && styles.leagueTextActive]}>
                        {l.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            ) : null}

            {loading ? (
              <View style={styles.centerState}>
                <ActivityIndicator size="large" color={colors.lime} />
                <Text style={styles.stateText}>Loading {SPORT_LABELS[sport]} fixtures…</Text>
              </View>
            ) : error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorTitle}>Could not load matches</Text>
                <Text style={styles.errorSub}>{error}</Text>
                <Pressable onPress={() => loadMatches(true)} style={styles.retryBtn}>
                  <Text style={styles.retryText}>Try Again</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        }
        renderItem={({ item, index }) => (
          <MatchCard
            match={item}
            sport={sport}
            featured={index === 0}
            isFavorite={isFavorite(sport, item)}
            onPress={() => openMatch(item)}
            onToggleFavorite={() => toggleFavorite(sport, item)}
          />
        )}
        ListEmptyComponent={
          !loading && !error ? (
            <View style={styles.centerState}>
              <Text style={styles.stateText}>No matches found for this filter.</Text>
            </View>
          ) : undefined
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  listContent: {
    paddingHorizontal: layout.pagePadding,
    paddingBottom: layout.tabBarSpace,
    gap: spacing.md,
    maxWidth: layout.maxWidth,
    width: '100%',
    alignSelf: 'center',
  },
  headerWrap: {
    gap: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  limeEmblem: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  limeEmblemText: {
    color: colors.ink,
    fontFamily: fonts.display,
    fontSize: 16,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnText: {
    color: colors.text,
    fontSize: 16,
  },
  titleBlock: {
    marginTop: spacing.xs,
  },
  eyebrow: {
    color: colors.textDim,
    fontFamily: fonts.medium,
    fontSize: 14,
  },
  displayTitle: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 34,
    letterSpacing: -0.6,
    lineHeight: 38,
  },
  sportRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  liveFilterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.lineStrong,
  },
  liveFilterPillActive: {
    backgroundColor: colors.red,
    borderColor: colors.red,
  },
  liveFilterDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.red,
  },
  liveFilterDotActive: {
    backgroundColor: colors.white,
  },
  liveFilterText: {
    color: colors.textDim,
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  liveFilterTextActive: {
    color: colors.white,
  },
  sportPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  sportPillActive: {
    backgroundColor: colors.amber,
    borderColor: colors.amber,
  },
  sportText: {
    color: colors.textDim,
    fontFamily: fonts.semibold,
    fontSize: 12,
  },
  sportTextActive: {
    color: colors.ink,
    fontFamily: fonts.bold,
  },
  searchWrap: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    paddingHorizontal: spacing.md,
  },
  searchInput: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 14,
    paddingVertical: 10,
  },
  leagueScroll: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  leaguePill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface2,
  },
  leaguePillActive: {
    backgroundColor: colors.lime,
  },
  leagueText: {
    color: colors.textDim,
    fontFamily: fonts.semibold,
    fontSize: 12,
  },
  leagueTextActive: {
    color: colors.ink,
    fontFamily: fonts.bold,
  },
  centerState: {
    paddingVertical: spacing.xxxl,
    alignItems: 'center',
    gap: spacing.md,
  },
  stateText: {
    color: colors.muted,
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  errorBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.redSoft,
    alignItems: 'center',
    gap: spacing.sm,
  },
  errorTitle: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 15,
  },
  errorSub: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 13,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: spacing.xs,
    backgroundColor: colors.lime,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  retryText: {
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: 12,
  },
});
