import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatTime, isFinished, isLive, isValidScore, scoreLabel } from '../lib/format';
import { MatchSummary, Sport } from '../lib/types';
import { colors, fonts, radius, shadows, spacing } from '../theme';
import { TeamBadge } from './TeamBadge';

interface MatchCardProps {
  match: MatchSummary;
  sport: Sport;
  featured?: boolean;
  isFavorite?: boolean;
  onPress: () => void;
  onToggleFavorite?: () => void;
}

export function MatchCard({
  match,
  featured = false,
  isFavorite = false,
  onPress,
  onToggleFavorite,
}: MatchCardProps) {
  const live = isLive(match);
  const finished = isFinished(match);
  const hasScore = isValidScore(match.home_score) && isValidScore(match.away_score);
  const home = scoreLabel(match.home_score);
  const away = scoreLabel(match.away_score);
  const timeText = formatTime(match.time);

  if (featured) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.featuredWrap, shadows.card, pressed && styles.pressed]}
      >
        {/* Lime Top Half */}
        <View style={styles.featuredTop}>
          <View style={styles.featuredTeam}>
            <TeamBadge name={match.home} logo={match.home_logo} size={46} />
            <Text style={styles.featuredTeamName} numberOfLines={2}>
              {match.home}
            </Text>
          </View>

          <View style={styles.centerCol}>
            <View style={styles.vsPill}>
              <Text style={styles.vsText}>{hasScore ? `${home} - ${away}` : 'VS'}</Text>
            </View>
            {live ? (
              <View style={styles.liveChip}>
                <View style={styles.liveDot} />
                <Text style={styles.liveChipText}>
                  {match.live_minute ? `${match.live_minute}'` : 'LIVE'}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.featuredTeam}>
            <TeamBadge name={match.away} logo={match.away_logo} size={46} />
            <Text style={styles.featuredTeamName} numberOfLines={2}>
              {match.away}
            </Text>
          </View>

          {onToggleFavorite ? (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                onToggleFavorite();
              }}
              hitSlop={10}
              style={styles.favBtnTop}
            >
              <Text style={[styles.favIcon, isFavorite && styles.favIconActive]}>
                {isFavorite ? '★' : '☆'}
              </Text>
            </Pressable>
          ) : null}
        </View>

        {/* Cream Bottom Half */}
        <View style={styles.featuredBottom}>
          <View style={styles.bottomBox}>
            <Text style={styles.bottomLabel} numberOfLines={1}>
              {match.competition.split(' ')[0].toUpperCase()}
            </Text>
          </View>

          <View style={styles.bottomCenter}>
            <Text style={styles.featuredTime}>
              {hasScore ? `${home} : ${away}` : timeText}
            </Text>
            <Text style={[styles.featuredStatus, live && styles.featuredStatusLive]} numberOfLines={1}>
              {live
                ? `● LIVE ${match.live_minute ? `${match.live_minute}'` : ''}`
                : match.status_text || (finished ? 'Full Time' : 'Scheduled')}
            </Text>
          </View>

          <View style={styles.bottomBox}>
            <Text style={styles.bottomTag}>{live ? 'LIVE' : finished ? 'FT' : '1X2'}</Text>
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.cardWrap, shadows.soft, pressed && styles.pressed]}
    >
      <View style={styles.cardRow}>
        <View style={styles.cardTeam}>
          <TeamBadge name={match.home} logo={match.home_logo} size={38} />
          <Text style={styles.cardTeamName} numberOfLines={2}>
            {match.home}
          </Text>
        </View>

        <View style={styles.cardCenter}>
          <View style={[styles.vsPill, live && styles.vsPillLive]}>
            <Text style={[styles.vsText, live && styles.vsTextLive]}>
              {hasScore ? `${home} - ${away}` : 'VS'}
            </Text>
          </View>
          <Text style={[styles.cardStatus, live && styles.cardStatusLive]} numberOfLines={1}>
            {live
              ? match.live_minute
                ? `${match.live_minute}' LIVE`
                : 'LIVE'
              : finished
                ? match.status_text || 'FT'
                : timeText}
          </Text>
        </View>

        <View style={styles.cardTeam}>
          <TeamBadge name={match.away} logo={match.away_logo} size={38} />
          <Text style={styles.cardTeamName} numberOfLines={2}>
            {match.away}
          </Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.cardComp} numberOfLines={1}>
          {match.competition}
        </Text>
        {onToggleFavorite ? (
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
            hitSlop={10}
          >
            <Text style={[styles.favIcon, isFavorite && styles.favIconActive]}>
              {isFavorite ? '★' : '☆'}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  featuredWrap: {
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: colors.white,
    padding: 8,
  },
  featuredTop: {
    backgroundColor: colors.lime,
    borderRadius: 22,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'relative',
  },
  featuredTeam: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  featuredTeamName: {
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 15,
  },
  centerCol: {
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
  },
  vsPill: {
    backgroundColor: colors.ink,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    minWidth: 44,
    alignItems: 'center',
  },
  vsPillLive: {
    backgroundColor: colors.lime,
  },
  vsText: {
    color: colors.white,
    fontFamily: fonts.displayBold,
    fontSize: 12,
    letterSpacing: 0.5,
  },
  vsTextLive: {
    color: colors.ink,
  },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.ink,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.red,
  },
  liveChipText: {
    color: colors.lime,
    fontFamily: fonts.bold,
    fontSize: 10,
  },
  favBtnTop: {
    position: 'absolute',
    top: 10,
    right: 12,
  },
  favIcon: {
    fontSize: 18,
    color: colors.inkMuted,
  },
  favIconActive: {
    color: colors.amberDeep,
  },
  featuredBottom: {
    backgroundColor: colors.white,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bottomBox: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.cardLine,
    minWidth: 64,
    alignItems: 'center',
  },
  bottomLabel: {
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  bottomCenter: {
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  featuredTime: {
    color: colors.ink,
    fontFamily: fonts.display,
    fontSize: 22,
    letterSpacing: -0.5,
  },
  featuredStatus: {
    color: colors.inkMuted,
    fontFamily: fonts.medium,
    fontSize: 11,
  },
  featuredStatusLive: {
    color: colors.red,
    fontFamily: fonts.bold,
  },
  bottomTag: {
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  cardWrap: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTeam: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  cardTeamName: {
    color: colors.ink,
    fontFamily: fonts.semibold,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 15,
  },
  cardCenter: {
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
  },
  cardStatus: {
    color: colors.inkMuted,
    fontFamily: fonts.semibold,
    fontSize: 11,
  },
  cardStatusLive: {
    color: colors.red,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.cardLine,
    paddingTop: spacing.sm,
  },
  cardComp: {
    flex: 1,
    color: colors.inkMuted,
    fontFamily: fonts.medium,
    fontSize: 11,
    marginRight: spacing.sm,
  },
});
