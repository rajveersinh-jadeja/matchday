import { Image } from 'expo-image';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { initials } from '../lib/format';
import { colors, fonts } from '../theme';

interface TeamBadgeProps {
  name: string;
  logo?: string;
  size?: number;
  darkBg?: boolean;
}

export function TeamBadge({ name, logo, size = 44, darkBg = false }: TeamBadgeProps) {
  const [failed, setFailed] = useState(false);

  if (logo && !failed) {
    return (
      <View
        style={[
          styles.wrap,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: darkBg ? 'rgba(255,255,255,0.08)' : 'rgba(9,10,11,0.06)',
          },
        ]}
      >
        <Image
          source={{ uri: logo }}
          style={{ width: size * 0.78, height: size * 0.78 }}
          contentFit="contain"
          onError={() => setFailed(true)}
          transition={150}
        />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: darkBg ? colors.surface2 : colors.ink,
        },
      ]}
    >
      <Text style={[styles.initials, { fontSize: Math.max(11, Math.round(size * 0.34)) }]}>
        {initials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  initials: {
    color: colors.white,
    fontFamily: fonts.displayBold,
    letterSpacing: 0.4,
  },
});
