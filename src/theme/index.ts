import { Platform, StyleSheet, TextStyle, ViewStyle } from 'react-native';

export const colors = {
  bg: '#090A0B',
  bgRaised: '#0E0F11',
  surface: '#141517',
  surface2: '#1A1C1F',
  surface3: '#222428',
  card: '#F4F2EA',
  cardMuted: '#E8E5DB',
  cardLine: 'rgba(9,10,11,0.10)',
  ink: '#090A0B',
  inkMuted: '#5A5F66',
  text: '#F7F6F1',
  textDim: '#C9C7BE',
  muted: '#8B9098',
  muted2: '#666B72',
  line: 'rgba(255,255,255,0.08)',
  lineStrong: 'rgba(255,255,255,0.14)',
  amber: '#FFB74D',
  amberDeep: '#F29B2F',
  amberSoft: 'rgba(255,183,77,0.14)',
  lime: '#C9F73C',
  limeDeep: '#A8D91C',
  limeSoft: 'rgba(201,247,60,0.12)',
  limeInk: '#0B1004',
  red: '#FF6B6B',
  redSoft: 'rgba(255,107,107,0.14)',
  blue: '#7CC7FF',
  white: '#FFFFFF',
  black: '#000000',
  pitch: '#0B140E',
  pitchLine: 'rgba(201,247,60,0.22)',
} as const;

export const fonts = {
  display: 'Archivo_900Black',
  displayBold: 'Archivo_800ExtraBold',
  displayMid: 'Archivo_700Bold',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extraBold: 'Inter_800ExtraBold',
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 44,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 30,
  pill: 999,
} as const;

export const layout = {
  pagePadding: 20,
  maxWidth: 560,
  tabBarSpace: 120,
} as const;

export const shadows: Record<'card' | 'soft' | 'lime' | 'tabBar', ViewStyle> = {
  card: {
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.28,
    shadowRadius: 24,
    elevation: 8,
  },
  soft: {
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  lime: {
    shadowColor: colors.lime,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: Platform.OS === 'web' ? 0.25 : 0.18,
    shadowRadius: 14,
    elevation: 4,
  },
  tabBar: {
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 22,
    elevation: 16,
  },
};

export const type = StyleSheet.create<Record<string, TextStyle>>({
  display: {
    fontFamily: fonts.display,
    fontSize: 48,
    lineHeight: 50,
    letterSpacing: -2.4,
    color: colors.text,
  },
  displaySmall: {
    fontFamily: fonts.display,
    fontSize: 38,
    lineHeight: 40,
    letterSpacing: -1.8,
    color: colors.text,
  },
  h1: {
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 31,
    letterSpacing: -1,
    color: colors.text,
  },
  h2: {
    fontFamily: fonts.displayBold,
    fontSize: 22,
    lineHeight: 25,
    letterSpacing: -0.6,
    color: colors.text,
  },
  h3: {
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.3,
    color: colors.text,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textDim,
  },
  bodySmall: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 17,
    color: colors.muted,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 1.35,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  labelLime: {
    fontFamily: fonts.bold,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 1.35,
    textTransform: 'uppercase',
    color: colors.lime,
  },
  button: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.1,
  },
  number: {
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 34,
    letterSpacing: -1,
    color: colors.text,
    fontVariant: ['tabular-nums'],
  },
  caption: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 14,
    color: colors.muted,
  },
  ink: {
    color: colors.ink,
  },
});

export const theme = { colors, fonts, spacing, radius, layout, shadows, type };
