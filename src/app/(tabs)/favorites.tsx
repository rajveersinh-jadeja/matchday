import { router } from 'expo-router';
import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MatchCard } from '../../components/MatchCard';
import { SportScoreStatFooter } from '../../components/SportScoreAttribution';
import { useFavorites } from '../../hooks/useFavorites';
import { colors, fonts, layout, spacing } from '../../theme';

export default function FavoritesScreen() {
  const { favorites, loaded, toggleFavorite } = useFavorites();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.key}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.titleBlock}>
            <Text style={styles.eyebrow}>Saved</Text>
            <Text style={styles.displayTitle}>MATCHES</Text>
          </View>
        }
        renderItem={({ item }) => (
          <MatchCard
            match={item.match}
            sport={item.sport}
            isFavorite
            onToggleFavorite={() => toggleFavorite(item.sport, item.match)}
            onPress={() => {
              const matchId =
                item.match.id || item.match.url.split('/').filter(Boolean).pop() || '';
              router.push({
                pathname: '/match/[id]',
                params: {
                  id: matchId,
                  sport: item.sport,
                  slug: item.match.url,
                  home: item.match.home,
                  away: item.match.away,
                  comp: item.match.competition,
                  compSlug: item.match.competition_slug,
                },
              });
            }}
          />
        )}
        ListEmptyComponent={
          loaded ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>No saved matches yet</Text>
              <Text style={styles.emptySub}>
                Tap the ★ icon on any Football, Basketball, or Cricket match to pin it here.
              </Text>
            </View>
          ) : undefined
        }
        ListFooterComponent={<SportScoreStatFooter updatedText="Synced locally" />}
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
    paddingTop: spacing.md,
    paddingBottom: layout.tabBarSpace,
    gap: spacing.md,
    maxWidth: layout.maxWidth,
    width: '100%',
    alignSelf: 'center',
  },
  titleBlock: {
    marginBottom: spacing.xs,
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
  },
  emptyBox: {
    paddingVertical: spacing.xxxl,
    alignItems: 'center',
    gap: spacing.xs,
  },
  emptyTitle: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 16,
  },
  emptySub: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 280,
  },
});
