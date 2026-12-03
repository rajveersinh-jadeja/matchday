import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius, shadows, spacing } from '../theme';

const TAB_ICONS: Record<string, { icon: string; label: string }> = {
  index: { icon: '⌂', label: 'Matches' },
  standings: { icon: '▤', label: 'Table' },
  favorites: { icon: '★', label: 'Saved' },
};

export function FloatingTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.outer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={[styles.bar, shadows.tabBar]}>
        {state.routes.map((route: { key: string; name: string }, index: number) => {
          const isFocused = state.index === index;
          const { options } = descriptors[route.key];
          const meta = TAB_ICONS[route.name] || {
            icon: '•',
            label: options.title || route.name,
          };

          const onPress = () => {
            if (navigation?.emit) {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            } else if (!isFocused && navigation?.navigate) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              style={[styles.item, isFocused && styles.itemActive]}
            >
              <Text style={[styles.icon, isFocused && styles.iconActive]}>{meta.icon}</Text>
              <Text style={[styles.label, isFocused && styles.labelActive]}>{meta.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    pointerEvents: 'box-none',
  },
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    padding: 6,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    maxWidth: 360,
    width: '100%',
  },
  item: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: radius.pill,
  },
  itemActive: {
    backgroundColor: colors.lime,
  },
  icon: {
    fontSize: 15,
    color: colors.muted,
  },
  iconActive: {
    color: colors.ink,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.muted,
  },
  labelActive: {
    color: colors.ink,
  },
});
