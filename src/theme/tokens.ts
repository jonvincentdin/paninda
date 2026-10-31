export const colors = {
  plum: '#211B2B',
  tangerine: '#FF8748',
  ivory: '#FFF7EC',
  gold: '#F2C078',
  sage: '#B9C9A8',
  lavender: '#E9E2EB',
  white: '#FFFFFF',
  neutral: '#F5F5F0',
  ink: '#28232D',
  muted: '#746C77',
  border: '#E7E0D9',
  danger: '#B42318',
  success: '#386641',
  warning: '#925B12',
  // Darker than the supplied muted swatch for body copy on warm/tinted surfaces.
  secondary: '#625967',
} as const;

export const layout = {
  maxWidth: 1100,
  proseWidth: 600,
  railWidth: 224,
  wide: 900,
  touch: 48,
  gutter: 24,
} as const;
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;
export const radii = { control: 12, surface: 16 } as const;
export const controls = {
  inputMinHeight: 48,
  borderWidth: 1,
  focusWidth: 2,
  disabledOpacity: 0.5,
  pressedOpacity: 0.7,
  hoverOpacity: 0.9,
} as const;
// Flat tonal surfaces are intentional; only overlays obscure the previous context.
export const elevation = { surface: 0, overlay: 0 } as const;
export const motion = { feedbackMs: 0, navigation: 'none' } as const;
export const statusColors = {
  neutral: { background: colors.neutral, foreground: colors.secondary },
  info: { background: colors.lavender, foreground: colors.plum },
  success: { background: colors.sage, foreground: colors.plum },
  warning: { background: colors.gold, foreground: colors.plum },
  danger: { background: colors.white, foreground: colors.danger },
} as const;
export const typography = {
  title: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '700',
    family: 'Manrope',
  },
  heading: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
    family: 'Manrope',
  },
  body: {
    fontSize: 16,
    lineHeight: 26,
    fontWeight: '400',
    family: 'Inter',
  },
  label: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
    family: 'Inter',
  },
  caption: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '400',
    family: 'Inter',
  },
} as const;
