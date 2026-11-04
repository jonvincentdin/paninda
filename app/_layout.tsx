import { Link, Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppFonts } from '@/theme/fonts';
import { AuthProvider } from '@/lib/auth/provider';
import { publicConfig } from '@/lib/config/environment';
import { colors, layout } from '@/theme/tokens';
import {
  ActionLink,
  AppText,
  Brand,
  Page,
  styles as shared,
} from '@/components/ui';

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <SafeAreaView style={styles.root}>
      <Page
        title="Something didn’t load"
        description="Your action could not be completed. Try loading this screen again."
      >
        <Pressable
          accessibilityRole="button"
          onPress={retry}
          style={shared.action}
        >
          <AppText variant="label">Try again</AppText>
        </Pressable>
        <ActionLink href="/" secondary>
          Back to Home
        </ActionLink>
      </Page>
    </SafeAreaView>
  );
}

export default function RootLayout() {
  return (
    <AppFonts>
      <AuthProvider>
        <SafeAreaView edges={['top', 'left', 'right']} style={styles.root}>
          <StatusBar style="dark" />
          <View style={styles.header}>
            <Link href="/" asChild>
              <Pressable
                accessibilityLabel="Paninda Home"
                style={styles.brandLink}
              >
                <Brand />
              </Pressable>
            </Link>
            <AppText variant="caption" style={shared.secondary}>
              Neighborhood marketplace
            </AppText>
          </View>
          {publicConfig.status === 'invalid' && (
            <View style={styles.configNotice}>
              <AppText accessibilityRole="alert">
                Connection setup needs attention. You can still explore this
                preview.
              </AppText>
              <ActionLink href="/settings" secondary>
                Review setup
              </ActionLink>
            </View>
          )}
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.canvas },
              animation: 'none',
            }}
          >
            <Stack.Screen name="(main)" />
            <Stack.Screen name="about" />
            <Stack.Screen name="design-system" />
            <Stack.Screen name="account" />
            <Stack.Screen name="shop" />
            <Stack.Screen name="product" />
            <Stack.Screen name="scan" />
          </Stack>
        </SafeAreaView>
      </AuthProvider>
    </AppFonts>
  );
}

const styles = StyleSheet.create({
  configNotice: { padding: 16, gap: 12, backgroundColor: colors.subtle },
  root: { flex: 1, backgroundColor: colors.canvas },
  header: {
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  brandLink: { minHeight: 48, justifyContent: 'center' },
});
