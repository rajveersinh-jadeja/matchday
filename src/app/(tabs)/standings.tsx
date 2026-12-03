import { router } from 'expo-router';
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
import { TeamBadge } from '../../components/TeamBadge';
import { fetchStandings } from '../../lib/api';
import { relativeUpdated } from '../../lib/format';
import { SPORTS, Sport, StandingsTable } from '../../lib/types';
import { colors, fonts, layout, radius, spacing } from '../../theme';

const PRESET_LEAGUES: Record<Sport, { slug: string; name: string }[]> = {
  football: [
    { slug: 'premier-league', name: 'Premier League' },
    { slug: 'la-liga', name: 'La Liga' },
    { slug: 'serie-a', name: 'Serie A' },
    { slug: 'bundesliga', name: 'Bundesliga' },
    { slug: 'uefa-champions-league', name: 'Champions League' },
  ],
  basketball: [
    { slug: 'nba', name: 'NBA' },
    { slug: 'euroleague', name: 'EuroLeague' },
  ],
  cricket: [
    { slug: 'ipl', name: 'IPL' },
    { slug: 'big-bash-league', name: 'Big Bash' },
  ],
};

const SPORT_LABELS: Record<Sport, string> = {
  football: 'Football',
  basketball: 'Basketball',
  cricket: 'Cricket',
};

export default function StandingsScreen() {
  const [sport, setSport] = useState<Sport>('football');
  const [leagueSlug, setLeagueSlug] = useState<string>(PRESET_LEAGUES.football[0].slug);
  const [groups, setGroups] = useState<StandingsTable[]>([]);
  const [updated, setUpdated] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStandings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchStandings(sport, leagueSlug);
      setGroups(res.tables || []);
      setUpdated(res.updated || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load standings.');
      setGroups([]);
    } finally {
      setLoading(false);
    }
  }, [sport, leagueSlug]);

  useEffect(() => {
    loadStandings();
  }, [loadStandings]);

  const handleSelectSport = (nextSport: Sport) => {
    setSport(nextSport);
    setLeagueSlug(PRESET_LEAGUES[nextSport][0].slug);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleBlock}>
          <Text style={styles.eyebrow}>League</Text>
          <Text style={styles.displayTitle}>STANDINGS</Text>
        </View>

        {/* Sport Switcher */}
        <View style={styles.sportRow}>
          {SPORTS.map((item) => {
            const active = item === sport;
            return (
              <Pressable
                key={item}
                onPress={() => handleSelectSport(item)}
                style={[styles.sportPill, active && styles.sportPillActive]}
              >
                <Text style={[styles.sportText, active && styles.sportTextActive]}>
                  {SPORT_LABELS[item]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Competition Selector */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.leagueScroll}
        >
          {PRESET_LEAGUES[sport].map((l) => {
            const active = l.slug === leagueSlug;
            return (
              <Pressable
                key={l.slug}
                onPress={() => setLeagueSlug(l.slug)}
                style={[styles.leaguePill, active && styles.leaguePillActive]}
              >
                <Text style={[styles.leagueText, active && styles.leagueTextActive]}>
                  {l.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={colors.lime} />
            <Text style={styles.mutedText}>Loading table…</Text>
          </View>
        ) : error ? (
          <View style={styles.panel}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={loadStandings} style={styles.retryBtn}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : groups.length === 0 ? (
          <View style={styles.panel}>
            <Text style={styles.mutedText}>No standings available for this competition.</Text>
          </View>
        ) : (
          groups.map((group, gIdx) => (
            <View key={`grp-${gIdx}`} style={styles.panel}>
              {group.group ? <Text style={styles.groupTitle}>{group.group}</Text> : null}
              <View style={styles.tableHeader}>
                <Text style={[styles.th, { width: 26 }]}>#</Text>
                <Text style={[styles.th, { flex: 1 }]}>Team</Text>
                <Text style={[styles.th, styles.numCol]}>P</Text>
                <Text style={[styles.th, styles.numCol]}>W</Text>
                <Text style={[styles.th, styles.numCol]}>PTS</Text>
              </View>

              {group.rows.map((row) => (
                <Pressable
                  key={`${row.pos}-${row.team}`}
                  onPress={() => {
                    if (row.team_slug) {
                      router.push({
                        pathname: '/team/[slug]',
                        params: { slug: row.team_slug, sport, name: row.team },
                      });
                    }
                  }}
                  style={styles.tableRow}
                >
                  <Text style={styles.pos}>{row.pos}</Text>
                  <View style={styles.teamCell}>
                    <TeamBadge name={row.team} logo={row.team_logo} size={24} darkBg />
                    <Text style={styles.teamName} numberOfLines={1}>
                      {row.team}
                    </Text>
                  </View>
                  <Text style={styles.numCell}>{row.p ?? '-'}</Text>
                  <Text style={styles.numCell}>{row.w ?? '-'}</Text>
                  <Text style={styles.ptsCell}>{row.pts ?? '-'}</Text>
                </Pressable>
              ))}
            </View>
          ))
        )}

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
    paddingTop: spacing.md,
    paddingBottom: layout.tabBarSpace,
    gap: spacing.md,
    maxWidth: layout.maxWidth,
    width: '100%',
    alignSelf: 'center',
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
    fontSize: 34,
    letterSpacing: -0.6,
  },
  sportRow: {
    flexDirection: 'row',
    gap: spacing.sm,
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
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
    gap: spacing.xs,
  },
  groupTitle: {
    color: colors.lime,
    fontFamily: fonts.bold,
    fontSize: 13,
    marginBottom: spacing.xs,
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineStrong,
  },
  th: {
    color: colors.muted,
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  numCol: {
    width: 32,
    textAlign: 'right',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  pos: {
    width: 26,
    color: colors.lime,
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  teamCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingRight: spacing.sm,
  },
  teamName: {
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 13,
    flex: 1,
  },
  numCell: {
    width: 32,
    color: colors.textDim,
    fontFamily: fonts.body,
    fontSize: 12,
    textAlign: 'right',
  },
  ptsCell: {
    width: 32,
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 13,
    textAlign: 'right',
  },
  errorText: {
    color: colors.red,
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  retryBtn: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    backgroundColor: colors.lime,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  retryText: {
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  attributionWrap: {
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
});
