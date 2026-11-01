export const colors = {
  strong: '#202723',
  action: '#202723',
  canvas: '#FFFFFF',
  warningSurface: '#FFF0CC',
  successSurface: '#E8F2EC',
  subtle: '#F3F5F4',
  accent: '#246647',
  white: '#FFFFFF',
  neutral: '#F3F5F4',
  ink: '#202723',
  muted: '#68716C',
  border: '#DCE2DE',
  danger: '#B42318',
  success: '#386641',
  warning: '#925B12',
  secondary: '#59645D',
} as const;

export const layout = {
  maxWidth: 1200,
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
export const radii = { control: 8, surface: 12 } as const;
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
  info: { background: colors.subtle, foreground: colors.strong },
  success: { background: colors.successSurface, foreground: colors.strong },
  warning: { background: colors.warningSurface, foreground: colors.strong },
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
