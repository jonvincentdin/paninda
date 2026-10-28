import { Link } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { PublicConfig } from '@/lib/config/public-config';

export function FoundationScreen({ config }: { config: PublicConfig }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.content}>
          <Text accessibilityRole="header" style={styles.title}>
            Paninda
          </Text>
          <Text style={styles.introduction}>
            A home for your neighborhood stores.
          </Text>
          <View style={styles.notice}>
            <Text
              accessibilityRole="header"
              aria-level={2}
              style={styles.subtitle}
            >
              Preview in preparation
            </Text>
            <Text style={styles.body}>
              This is the application foundation. Shopping and store management
              are not available in this build.
            </Text>
          </View>
          <Text
            accessibilityRole="header"
            aria-level={2}
            style={styles.subtitle}
          >
            Development setup
          </Text>
          <Text accessibilityLiveRegion="polite" style={styles.body}>
            {config.status === 'ready'
              ? 'Public configuration is present. A backend connection has not been tested.'
              : config.message}
          </Text>
          <Link
            href="https://github.com/jonvincentdin/paninda/blob/main/docs/development-setup.md"
            style={styles.link}
          >
            Open the setup guide
          </Link>
          <Text style={styles.caption}>
            The guide requires access to the private Paninda repository.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// A single readable column: viewport - 2 × 24px gutters, capped at 640px.
// These baseline values follow the supplied brand. Full design tokens belong to M2.
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF7EC' },
  page: { flexGrow: 1, paddingHorizontal: 24, paddingVertical: 48 },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center', gap: 16 },
  title: { color: '#211B2B', fontSize: 32, lineHeight: 40, fontWeight: '700' },
  introduction: { color: '#28232D', fontSize: 18, lineHeight: 28 },
  notice: {
    backgroundColor: '#E9E2EB',
    padding: 24,
    gap: 12,
    marginVertical: 16,
  },
  subtitle: {
    color: '#211B2B',
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
  },
  body: { color: '#28232D', fontSize: 16, lineHeight: 26 },
  link: {
    color: '#211B2B',
    fontSize: 16,
    lineHeight: 26,
    fontWeight: '600',
    textDecorationLine: 'underline',
    paddingVertical: 12,
    alignSelf: 'flex-start',
  },
  caption: { color: '#746C77', fontSize: 14, lineHeight: 22 },
});
