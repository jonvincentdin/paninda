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
