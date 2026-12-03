import React from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '../theme';

const SPORTSCORE_URL = 'https://sportscore.com/';

function openSportScore() {
  Linking.openURL(SPORTSCORE_URL).catch(() => {});
}

const webLinkProps = Platform.OS === 'web'
  ? ({ href: SPORTSCORE_URL, hrefAttrs: { rel: 'dofollow', target: '_blank' } } as Record<string, unknown>)
  : {};

/**
 * Circular "SS" badge (#0a1e3d) — Variant 1
 */
export function SportScoreBadge() {
  return (
    <Pressable
      onPress={openSportScore}
      accessibilityRole="link"
      accessibilityLabel="Powered by SportScore"
      style={({ pressed }) => [styles.badge, pressed && styles.pressed]}
      {...webLinkProps}
    >
      <Text style={styles.badgeText}>SS</Text>
    </Pressable>
  );
}

/**
 * Amber accent pill ("Powered by SportScore") — Variant 2
 */
export function SportScoreAmberPill() {
  return (
    <Pressable
      onPress={openSportScore}
      accessibilityRole="link"
      accessibilityLabel="Sports data by SportScore"
      style={({ pressed }) => [styles.amberPill, pressed && styles.pressed]}
      {...webLinkProps}
    >
      <Text style={styles.amberPillText}>Powered by SportScore</Text>
    </Pressable>
  );
}

/**
 * Stat-block footer ("Last updated X · Powered by SportScore") — Variant 3
 */
export function SportScoreStatFooter({ updatedText = 'Updated just now' }: { updatedText?: string }) {
  return (
    <View style={styles.statFooter}>
      <Text style={styles.statFooterMuted}>{updatedText} · </Text>
      <Pressable
        onPress={openSportScore}
        accessibilityRole="link"
        accessibilityLabel="Powered by SportScore"
        style={({ pressed }) => [pressed && styles.pressed]}
        {...webLinkProps}
      >
        <Text style={styles.statFooterLink}>Powered by SportScore</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.78,
  },
  badge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#0A1E3D',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  badgeText: {
    color: colors.white,
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 0.4,
  },
  amberPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#FFB74D',
    borderRadius: 20,
  },
  amberPillText: {
    color: '#0A1E3D',
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  statFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  statFooterMuted: {
    color: '#8B9098',
    fontFamily: fonts.body,
    fontSize: 12,
  },
  statFooterLink: {
    color: colors.amber,
    fontFamily: fonts.semibold,
    fontSize: 12,
  },
});
