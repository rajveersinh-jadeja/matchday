import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MatchCard } from '../../components/MatchCard';
import { SportScoreStatFooter } from '../../components/SportScoreAttribution';
import { useFavorites } from '../../hooks/useFavorites';
import { fetchTeamFixtures } from '../../lib/api';
import { MatchSummary, Sport } from '../../lib/types';
import { colors, fonts, layout, spacing } from '../../theme';

export default function TeamScreen() {
  const params = useLocalSearchParams<{
    slug: string;
    sport?: Sport;
    name?: string;
  }>();

  const sport: Sport = (params.sport as Sport) || 'football';
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isFavorite, toggleFavorite } = useFavorites();

  const loadTeam = useCallback(async () => {
    if (!params.slug) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchTeamFixtures(sport, params.slug, 15);
      setMatches(res.matches || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load team fixtures.');
    } finally {
      setLoading(false);
    }
  }, [sport, params.slug]);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <FlatList
        data={matches}
        keyExtractor={(item, idx) => item.id || item.url || `${idx}`}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
              <Text style={styles.backText}>←</Text>
            </Pressable>
            <View>
              <Text style={styles.eyebrow}>Team Fixtures</Text>
              <Text style={styles.displayTitle} numberOfLines={1}>
                {params.name || params.slug}
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <MatchCard
            match={item}
            sport={sport}
            isFavorite={isFavorite(sport, item)}
            onToggleFavorite={() => toggleFavorite(sport, item)}
            onPress={() => {
              const matchId = item.id || item.url.split('/').filter(Boolean).pop() || '';
              router.push({
                pathname: '/match/[id]',
                params: {
                  id: matchId,
                  sport,
                  slug: item.url,
                  home: item.home,
                  away: item.away,
                  comp: item.competition,
                  compSlug: item.competition_slug,
                },
              });
            }}
          />
        )}
        ListEmptyComponent={
          loading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="large" color={colors.lime} />
            </View>
          ) : error ? (
            <View style={styles.centerBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : (
            <View style={styles.centerBox}>
              <Text style={styles.mutedText}>No fixtures found for this team.</Text>
            </View>
          )
        }
        ListFooterComponent={<SportScoreStatFooter />}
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
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
    maxWidth: layout.maxWidth,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    gap: spacing.md,
    marginBottom: spacing.xs,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    color: colors.text,
    fontSize: 16,
  },
  eyebrow: {
    color: colors.textDim,
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  displayTitle: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 28,
    letterSpacing: -0.5,
  },
  centerBox: {
    paddingVertical: spacing.xxxl,
    alignItems: 'center',
  },
  errorText: {
    color: colors.red,
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  mutedText: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 13,
  },
});
