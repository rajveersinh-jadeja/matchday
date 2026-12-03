import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  SportScoreAmberPill,
  SportScoreStatFooter,
} from '../../components/SportScoreAttribution';
import { TacticsBoard } from '../../components/TacticsBoard';
import { TeamBadge } from '../../components/TeamBadge';
import { fetchMatch, fetchStandings } from '../../lib/api';
import { isLive, relativeUpdated } from '../../lib/format';
import { MatchDetail, Sport, StandingRow } from '../../lib/types';
import { colors, fonts, layout, radius, spacing } from '../../theme';

type DetailTab = 'lineup' | 'tactics' | 'stats' | 'table';

export default function MatchDetailScreen() {
  const params = useLocalSearchParams<{
    id: string;
    sport?: Sport;
    slug?: string;
    home?: string;
    away?: string;
    comp?: string;
    compSlug?: string;
  }>();

  const sport: Sport = (params.sport as Sport) || 'football';
  const [activeTab, setActiveTab] = useState<DetailTab>(
    sport === 'football' ? 'tactics' : 'stats',
  );
  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [updated, setUpdated] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [standings, setStandings] = useState<StandingRow[]>([]);
  const [standingsLoading, setStandingsLoading] = useState(false);

  const loadMatch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchMatch(sport, {
        id: params.id,
        slug: params.slug,
      });
      setMatch(res.match);
      setUpdated(res.updated || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load match details.');
    } finally {
      setLoading(false);
    }
  }, [sport, params.id, params.slug]);

  useEffect(() => {
    loadMatch();
  }, [loadMatch]);

  useEffect(() => {
    const compSlug = match?.competition_slug || params.compSlug;
    if (activeTab !== 'table' || !compSlug || standings.length > 0) return;

    setStandingsLoading(true);
    fetchStandings(sport, compSlug)
      .then((res) => {
        const rows = res.tables?.[0]?.rows || [];
        setStandings(rows);
      })
      .catch(() => {})
      .finally(() => setStandingsLoading(false));
  }, [activeTab, match?.competition_slug, params.compSlug, sport, standings.length]);

  const homeName = match?.home || params.home || 'Home';
  const awayName = match?.away || params.away || 'Away';
  const live = match ? isLive(match) : false;

  const openTeam = (slug?: string, name?: string) => {
    if (!slug) return;
    router.push({
      pathname: '/team/[slug]',
      params: { slug, sport, name },
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Bar */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            style={styles.circleBtn}
            accessibilityLabel="Go back"
          >
            <Text style={styles.circleBtnText}>←</Text>
          </Pressable>

          <View style={[styles.statusPill, live && styles.statusPillLive]}>
            {live ? <View style={styles.liveDot} /> : null}
            <Text style={[styles.statusPillText, live && styles.statusPillTextLive]}>
              {live
                ? match?.live_minute
                  ? `Live · ${match.live_minute}'`
                  : 'Live'
                : match?.status_text || 'Matchday'}
            </Text>
          </View>

          <Pressable
            onPress={loadMatch}
            style={styles.circleBtn}
            accessibilityLabel="Refresh match"
          >
            <Text style={styles.circleBtnText}>↻</Text>
          </Pressable>
        </View>

        {/* Explore TACTICS Header */}
        <View style={styles.headerRow}>
          <View style={styles.titleBlock}>
            <Text style={styles.eyebrow}>Explore</Text>
            <Text style={styles.displayTitle}>TACTICS</Text>
          </View>
          <View style={styles.crestPair}>
            <TeamBadge name={homeName} logo={match?.home_logo} size={36} darkBg />
            <TeamBadge name={awayName} logo={match?.away_logo} size={36} darkBg />
          </View>
        </View>

        {/* Compact Scoreboard */}
        <View style={styles.scoreCard}>
          <Pressable
            onPress={() => openTeam(match?.home_slug, homeName)}
            style={styles.scoreTeam}
          >
            <TeamBadge name={homeName} logo={match?.home_logo} size={42} darkBg />
            <Text style={styles.scoreTeamName} numberOfLines={2}>
              {homeName}
            </Text>
          </Pressable>

          <View style={styles.scoreCenter}>
            <Text style={styles.scoreDigits}>
              {match?.home_score ?? '-'} : {match?.away_score ?? '-'}
            </Text>
            <Text style={styles.compLabel} numberOfLines={1}>
              {match?.competition || params.comp || sport.toUpperCase()}
            </Text>
          </View>

          <Pressable
            onPress={() => openTeam(match?.away_slug, awayName)}
            style={styles.scoreTeam}
          >
            <TeamBadge name={awayName} logo={match?.away_logo} size={42} darkBg />
            <Text style={styles.scoreTeamName} numberOfLines={2}>
              {awayName}
            </Text>
          </Pressable>
        </View>

        {/* Segmented Tabs: Lineup | Tactics | Stats | Table */}
        <View style={styles.tabBar}>
          {(['lineup', 'tactics', 'stats', 'table'] as DetailTab[]).map((tab) => {
            const active = activeTab === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[styles.tabItem, active && styles.tabItemActive]}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={colors.lime} />
            <Text style={styles.mutedText}>Loading match data…</Text>
          </View>
        ) : error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={loadMatch} style={styles.retryBtn}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : match ? (
          <>
            {activeTab === 'tactics' && (
              <TacticsBoard
                homeTeam={homeName}
                awayTeam={awayName}
                homeFormation={match.lineups?.home_formation}
                awayFormation={match.lineups?.away_formation}
                homeXi={match.lineups?.home_xi}
                awayXi={match.lineups?.away_xi}
              />
            )}

            {activeTab === 'lineup' && (
              <View style={styles.sectionGap}>
                <View style={styles.panel}>
                  <Text style={styles.panelTitle}>{homeName} · Starting XI</Text>
                  {(match.lineups?.home_xi || []).length === 0 ? (
                    <Text style={styles.mutedText}>Lineup not available yet.</Text>
                  ) : (
                    match.lineups?.home_xi?.map((p, idx) => (
                      <View key={`h-${idx}`} style={styles.playerRow}>
                        <Text style={styles.playerNum}>{p.number || '-'}</Text>
                        <Text style={styles.playerRowName}>{p.name}</Text>
                        <Text style={styles.playerPos}>{p.position}</Text>
                      </View>
                    ))
                  )}
                </View>

                <View style={styles.panel}>
                  <Text style={styles.panelTitle}>{awayName} · Starting XI</Text>
                  {(match.lineups?.away_xi || []).length === 0 ? (
                    <Text style={styles.mutedText}>Lineup not available yet.</Text>
                  ) : (
                    match.lineups?.away_xi?.map((p, idx) => (
                      <View key={`a-${idx}`} style={styles.playerRow}>
                        <Text style={styles.playerNum}>{p.number || '-'}</Text>
                        <Text style={styles.playerRowName}>{p.name}</Text>
                        <Text style={styles.playerPos}>{p.position}</Text>
                      </View>
                    ))
                  )}
                </View>
              </View>
            )}

            {activeTab === 'stats' && (
              <View style={styles.sectionGap}>
                {(match.stats || []).length > 0 ? (
                  <View style={styles.panel}>
                    <Text style={styles.panelTitle}>Match Statistics</Text>
                    {match.stats?.map((s, idx) => (
                      <View key={`st-${idx}`} style={styles.statItem}>
                        <View style={styles.statTop}>
                          <Text style={styles.statVal}>
                            {s.home}
                            {s.suffix || ''}
                          </Text>
                          <Text style={styles.statLabel}>{s.label}</Text>
                          <Text style={styles.statVal}>
                            {s.away}
                            {s.suffix || ''}
                          </Text>
                        </View>
                        <View style={styles.barTrack}>
                          <View
                            style={[
                              styles.barHome,
                              { flex: s.home_pct ?? 50 },
                            ]}
                          />
                          <View
                            style={[
                              styles.barAway,
                              { flex: s.away_pct ?? 50 },
                            ]}
                          />
                        </View>
                      </View>
                    ))}
                  </View>
                ) : (
                  <View style={styles.panel}>
                    <Text style={styles.panelTitle}>Match Statistics</Text>
                    <Text style={styles.mutedText}>
                      Detailed statistics are not available for this match yet.
                    </Text>
                  </View>
                )}

                {(match.incidents || []).length > 0 ? (
                  <View style={styles.panel}>
                    <Text style={styles.panelTitle}>Timeline</Text>
                    {match.incidents?.map((inc, idx) => (
                      <View key={`inc-${idx}`} style={styles.incidentRow}>
                        <Text style={styles.incidentMin}>{inc.time}'</Text>
                        <Text style={styles.incidentText}>
                          {inc.player || inc.type} ({inc.side})
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            )}

            {activeTab === 'table' && (
              <View style={styles.panel}>
                <Text style={styles.panelTitle}>Standings</Text>
                {standingsLoading ? (
                  <ActivityIndicator color={colors.lime} />
                ) : standings.length === 0 ? (
                  <Text style={styles.mutedText}>
                    Standings table is not available for this competition.
                  </Text>
                ) : (
                  standings.slice(0, 12).map((row) => (
                    <View key={`tbl-${row.pos}-${row.team}`} style={styles.tableRow}>
                      <Text style={styles.tablePos}>{row.pos}</Text>
                      <Text style={styles.tableTeam} numberOfLines={1}>
                        {row.team}
                      </Text>
                      <Text style={styles.tableStat}>{row.p ?? '-'}</Text>
                      <Text style={styles.tablePts}>{row.pts ?? '-'}</Text>
                    </View>
                  ))
                )}
              </View>
            )}
          </>
        ) : null}

        <View style={styles.attributionWrap}>
          <SportScoreAmberPill />
          <SportScoreStatFooter updatedText={relativeUpdated(updated)} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    paddingHorizontal: layout.pagePadding,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
    maxWidth: layout.maxWidth,
    width: '100%',
    alignSelf: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleBtnText: {
    color: colors.text,
    fontSize: 16,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface2,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  statusPillLive: {
    backgroundColor: colors.lime,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.red,
  },
  statusPillText: {
    color: colors.textDim,
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  statusPillTextLive: {
    color: colors.ink,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleBlock: {},
  eyebrow: {
    color: colors.textDim,
    fontFamily: fonts.medium,
    fontSize: 14,
  },
  displayTitle: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 32,
    letterSpacing: -0.5,
  },
  crestPair: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  scoreCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scoreTeam: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  scoreTeamName: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: 12,
    textAlign: 'center',
  },
  scoreCenter: {
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    gap: 4,
  },
  scoreDigits: {
    color: colors.lime,
    fontFamily: fonts.display,
    fontSize: 26,
  },
  compLabel: {
    color: colors.muted,
    fontFamily: fonts.medium,
    fontSize: 11,
    maxWidth: 120,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    padding: 5,
    borderWidth: 1,
    borderColor: colors.line,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radius.pill,
    alignItems: 'center',
  },
  tabItemActive: {
    backgroundColor: colors.lime,
  },
  tabText: {
    color: colors.muted,
    fontFamily: fonts.semibold,
    fontSize: 12,
  },
  tabTextActive: {
    color: colors.ink,
    fontFamily: fonts.bold,
  },
  centerBox: {
    paddingVertical: spacing.xxxl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  mutedText: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 13,
  },
  errorBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
  },
  errorText: {
    color: colors.red,
    fontFamily: fonts.medium,
    fontSize: 13,
    textAlign: 'center',
  },
  retryBtn: {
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
  sectionGap: {
    gap: spacing.md,
  },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
    gap: spacing.sm,
  },
  panelTitle: {
    color: colors.text,
    fontFamily: fonts.displayBold,
    fontSize: 15,
    marginBottom: 4,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  playerNum: {
    width: 28,
    color: colors.lime,
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  playerRowName: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  playerPos: {
    color: colors.muted,
    fontFamily: fonts.semibold,
    fontSize: 11,
  },
  statItem: {
    gap: 6,
    marginBottom: 6,
  },
  statTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statVal: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 12,
    width: 44,
  },
  statLabel: {
    color: colors.textDim,
    fontFamily: fonts.medium,
    fontSize: 12,
  },
  barTrack: {
    flexDirection: 'row',
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    backgroundColor: colors.surface2,
    gap: 2,
  },
  barHome: {
    backgroundColor: colors.lime,
  },
  barAway: {
    backgroundColor: colors.amber,
  },
  incidentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 4,
  },
  incidentMin: {
    color: colors.lime,
    fontFamily: fonts.bold,
    fontSize: 12,
    width: 32,
  },
  incidentText: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 13,
    flex: 1,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  tablePos: {
    width: 24,
    color: colors.lime,
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  tableTeam: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  tableStat: {
    width: 30,
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    textAlign: 'right',
  },
  tablePts: {
    width: 34,
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 13,
    textAlign: 'right',
  },
  attributionWrap: {
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
});
