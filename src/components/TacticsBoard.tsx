import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LineupPlayer } from '../lib/types';
import { colors, fonts, radius, spacing } from '../theme';

interface TacticsBoardProps {
  homeTeam: string;
  awayTeam: string;
  homeFormation?: string | null;
  awayFormation?: string | null;
  homeXi?: LineupPlayer[];
  awayXi?: LineupPlayer[];
}

function parseFormation(formation?: string | null): number[] {
  if (!formation) return [4, 3, 3];
  const parts = formation
    .split('-')
    .map((n) => parseInt(n.trim(), 10))
    .filter((n) => !Number.isNaN(n) && n > 0);
  return parts.length >= 2 ? parts : [4, 3, 3];
}

function splitIntoRows(players: LineupPlayer[], formation?: string | null): LineupPlayer[][] {
  if (!players.length) return [];
  const gk = players[0];
  const outfield = players.slice(1);
  const counts = parseFormation(formation);
  const rows: LineupPlayer[][] = [[gk]];
  let idx = 0;
  for (const count of counts) {
    if (idx >= outfield.length) break;
    rows.push(outfield.slice(idx, idx + count));
    idx += count;
  }
  if (idx < outfield.length) {
    rows.push(outfield.slice(idx));
  }
  return rows;
}

export function TacticsBoard({
  homeTeam,
  awayTeam,
  homeFormation,
  awayFormation,
  homeXi = [],
  awayXi = [],
}: TacticsBoardProps) {
  const [selected, setSelected] = useState<{ player: LineupPlayer; side: 'home' | 'away' } | null>(
    null,
  );

  const awayRows = useMemo(() => splitIntoRows(awayXi, awayFormation), [awayXi, awayFormation]);
  const homeRows = useMemo(
    () => splitIntoRows(homeXi, homeFormation).slice().reverse(),
    [homeXi, homeFormation],
  );

  const hasLineups = homeXi.length > 0 || awayXi.length > 0;

  return (
    <View style={styles.container}>
      <View style={styles.pitch}>
        {/* Pitch Markings */}
        <View style={styles.topBox} />
        <View style={styles.halfLine} />
        <View style={styles.centerCircle} />
        <View style={styles.bottomBox} />

        {!hasLineups ? (
          <View style={styles.emptyPitch}>
            <Text style={styles.emptyTitle}>Tactics &amp; Lineups</Text>
            <Text style={styles.emptySub}>
              Confirmed starting XI and formation positions will appear here once published.
            </Text>
          </View>
        ) : (
          <View style={styles.playersLayer}>
            {/* Away team (top half) */}
            <View style={styles.halfPitch}>
              {awayRows.map((row, rIdx) => (
                <View key={`away-r-${rIdx}`} style={styles.row}>
                  {row.map((p, pIdx) => (
                    <Pressable
                      key={`away-${p.number}-${pIdx}`}
                      onPress={() => setSelected({ player: p, side: 'away' })}
                      style={styles.node}
                    >
                      <View style={[styles.jersey, styles.jerseyAway]}>
                        <Text style={styles.jerseyNum}>{p.number || '•'}</Text>
                      </View>
                      <Text style={styles.playerName} numberOfLines={1}>
                        {p.name.split(' ').slice(-1)[0]}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ))}
            </View>

            {/* Home team (bottom half) */}
            <View style={styles.halfPitch}>
              {homeRows.map((row, rIdx) => (
                <View key={`home-r-${rIdx}`} style={styles.row}>
                  {row.map((p, pIdx) => (
                    <Pressable
                      key={`home-${p.number}-${pIdx}`}
                      onPress={() => setSelected({ player: p, side: 'home' })}
                      style={styles.node}
                    >
                      <View style={[styles.jersey, styles.jerseyHome]}>
                        <Text style={styles.jerseyNum}>{p.number || '•'}</Text>
                      </View>
                      <Text style={styles.playerName} numberOfLines={1}>
                        {p.name.split(' ').slice(-1)[0]}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ))}
            </View>
          </View>
        )}
      </View>

      {/* Formation legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.lime }]} />
          <Text style={styles.legendText} numberOfLines={1}>
            {homeTeam} {homeFormation ? `(${homeFormation})` : ''}
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.white }]} />
          <Text style={styles.legendText} numberOfLines={1}>
            {awayTeam} {awayFormation ? `(${awayFormation})` : ''}
          </Text>
        </View>
      </View>

      {selected ? (
        <View style={styles.selectedCard}>
          <View style={styles.selectedLeft}>
            <View
              style={[
                styles.jersey,
                selected.side === 'home' ? styles.jerseyHome : styles.jerseyAway,
              ]}
            >
              <Text style={styles.jerseyNum}>{selected.player.number || '•'}</Text>
            </View>
            <View>
              <Text style={styles.selectedName}>{selected.player.name}</Text>
              <Text style={styles.selectedMeta}>
                {selected.player.position || 'Player'}
                {selected.player.captain ? ' · Captain' : ''}
              </Text>
            </View>
          </View>
          {selected.player.rating ? (
            <View style={styles.ratingPill}>
              <Text style={styles.ratingText}>{selected.player.rating}</Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  pitch: {
    backgroundColor: colors.pitch,
    borderRadius: radius.xxl,
    borderWidth: 1.5,
    borderColor: colors.pitchLine,
    height: 460,
    overflow: 'hidden',
    position: 'relative',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  topBox: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    width: '46%',
    height: 54,
    borderBottomWidth: 1.5,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: colors.pitchLine,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  bottomBox: {
    position: 'absolute',
    bottom: 0,
    alignSelf: 'center',
    width: '46%',
    height: 54,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: colors.pitchLine,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  halfLine: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: 1.5,
    backgroundColor: colors.pitchLine,
  },
  centerCircle: {
    position: 'absolute',
    top: '50%',
    alignSelf: 'center',
    width: 76,
    height: 76,
    marginTop: -38,
    borderRadius: 38,
    borderWidth: 1.5,
    borderColor: colors.pitchLine,
  },
  playersLayer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  halfPitch: {
    flex: 1,
    justifyContent: 'space-around',
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  node: {
    alignItems: 'center',
    width: 58,
    gap: 3,
  },
  jersey: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jerseyHome: {
    backgroundColor: colors.lime,
  },
  jerseyAway: {
    backgroundColor: colors.white,
  },
  jerseyNum: {
    color: colors.ink,
    fontFamily: fonts.displayBold,
    fontSize: 11,
  },
  playerName: {
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 10,
    textAlign: 'center',
  },
  emptyPitch: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.xs,
  },
  emptyTitle: {
    color: colors.text,
    fontFamily: fonts.displayBold,
    fontSize: 16,
  },
  emptySub: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  legendItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    color: colors.textDim,
    fontFamily: fonts.medium,
    fontSize: 12,
    flexShrink: 1,
  },
  selectedCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  selectedName: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 14,
  },
  selectedMeta: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  ratingPill: {
    backgroundColor: colors.lime,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  ratingText: {
    color: colors.ink,
    fontFamily: fonts.displayBold,
    fontSize: 12,
  },
});
