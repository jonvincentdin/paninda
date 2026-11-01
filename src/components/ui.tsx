import { Link, type Href } from 'expo-router';
import {
  forwardRef,
  type ComponentRef,
  type PropsWithChildren,
  type Ref,
} from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
  type TextProps,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useFontsReady } from '@/theme/fonts';
import { colors, layout, radii, typography } from '@/theme/tokens';
import { useAppDimensions } from '@/theme/responsive';

const typeStyles = new Map<
  string,
  (typeof typography)[keyof typeof typography]
>(Object.entries(typography));

export function AppText({
  variant = 'body',
  style,
  ...props
}: TextProps & { variant?: keyof typeof typography }) {
  const ready = useFontsReady();
  const { family, ...typeStyle } = typeStyles.get(variant) ?? typography.body;
  return (
    <Text
      {...props}
      style={[
        { color: colors.ink },
        typeStyle,
        variant === 'body' && { maxWidth: layout.proseWidth },
        {
          fontFamily: ready
            ? Platform.OS === 'web'
              ? `${family}, system-ui, sans-serif`
              : family
            : Platform.select({
                ios: 'System',
                android: 'sans-serif',
                web: 'system-ui',
              }),
          fontWeight: typeStyle.fontWeight,
        },
        style,
      ]}
    />
  );
}

const iconPaths = {
  home: 'M3 10 12 3l9 7M5 9v12h5v-7h4v7h5V9',
  saved: 'M6 3h12v18l-6-4-6 4V3Z',
  store: 'M3 9h18l-2-6H5L3 9ZM5 9v12h14V9M9 21v-7h6v7',
  settings: 'M4 7h16M4 17h16M9 4v6M15 14v6',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  back: 'M19 12H5m6-6-6 6 6 6',
  search: 'M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15ZM16 16l5 5',
  close: 'm6 6 12 12M18 6 6 18',
} as const;
export type IconName = keyof typeof iconPaths;
const paths = new Map<string, string>(Object.entries(iconPaths));
export function Icon({
  name,
  color = colors.strong,
  size = 22,
}: {
  name: IconName;
  color?: string;
  size?: number;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessible={false}
    >
      <Path d={paths.get(name) ?? iconPaths.home} />
    </Svg>
  );
}

export function Brand() {
  return (
    <View style={styles.brand}>
      <Image
        source={require('../../assets/branding/mark.png')}
        style={styles.mark}
        accessible={false}
      />
      <AppText variant="heading">Paninda</AppText>
    </View>
  );
}

export function Page({
  title,
  description,
  children,
  compact = false,
  scrollRef,
}: PropsWithChildren<{
  title: string;
  description?: string;
  compact?: boolean;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
}>) {
  const { width } = useAppDimensions();
  return (
    <ScrollView
      ref={scrollRef}
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={[styles.page, compact && { gap: 20, paddingTop: 16 }]}>
        <View style={styles.pageHeading}>
          <AppText
            accessibilityRole="header"
            aria-level={1}
            variant="title"
            style={width < 600 ? styles.phoneTitle : undefined}
          >
            {title}
          </AppText>
          {description && (
            <AppText style={styles.secondary}>{description}</AppText>
          )}
        </View>
        {children}
      </View>
    </ScrollView>
  );
}

// Link's Slot flattens child styles. Keep the state callback inside this wrapper.
const LinkSurface = forwardRef<
  ComponentRef<typeof Pressable>,
  PressableProps & { baseStyle: StyleProp<ViewStyle> }
>(function LinkSurface({ baseStyle, style, ...props }, ref) {
  return (
    <Pressable
      {...props}
      ref={ref}
      style={(state) => [
        baseStyle,
        typeof style === 'function' ? style(state) : style,
        state.pressed && styles.pressed,
      ]}
    />
  );
});

export function ActionLink({
  href,
  children,
  secondary = false,
}: PropsWithChildren<{ href: Href; secondary?: boolean }>) {
  return (
    <Link href={href} asChild>
      <LinkSurface
        baseStyle={[styles.action, secondary && styles.actionSecondary]}
      >
        <AppText
          variant="label"
          style={{ color: secondary ? colors.ink : colors.white }}
        >
          {children}
        </AppText>
        <Icon
          name="arrow"
          size={18}
          color={secondary ? colors.ink : colors.white}
        />
      </LinkSurface>
    </Link>
  );
}

export function Destination({
  href,
  title,
  description,
}: {
  href: Href;
  title: string;
  description: string;
}) {
  return (
    <Link href={href} asChild>
      <LinkSurface baseStyle={styles.destination}>
        <View style={styles.destinationCopy}>
          <AppText variant="heading">{title}</AppText>
          <AppText style={styles.secondary}>{description}</AppText>
        </View>
        <Icon name="arrow" />
      </LinkSurface>
    </Link>
  );
}

export const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mark: { width: 40, height: 40 },
  scroll: { flex: 1, backgroundColor: colors.canvas },
  scrollContent: { flexGrow: 1 },
  // Centered 1200px canvas with equal 24px gutters; no desktop rail.
  page: {
    width: '100%',
    maxWidth: layout.maxWidth,
    padding: layout.gutter,
    paddingBottom: 40,
    alignSelf: 'center',
    gap: 28,
  },
  pageHeading: { gap: 8 },
  phoneTitle: { fontSize: 24, lineHeight: 32 },
  secondary: { color: colors.secondary },
  panel: {
    padding: 24,
    borderRadius: radii.surface,
    backgroundColor: colors.neutral,
    gap: 16,
  },
  notice: { backgroundColor: colors.subtle },
  section: { gap: 16 },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'flex-start',
    gap: 16,
    backgroundColor: colors.action,
    minHeight: layout.touch,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: radii.control,
  },
  actionSecondary: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
  },
  pressed: { opacity: 0.72 },
  destination: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
    minHeight: 96,
    paddingVertical: 18,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  destinationCopy: { flex: 1, gap: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: 24,
  },
  mainColumn: { flex: 2, minWidth: 240, gap: 16 },
  sideColumn: { flex: 1, minWidth: 240, gap: 16 },
});
