import { useRef, useState, type ComponentRef } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import {
  ActionLink,
  AppText,
  Icon,
  Page,
  styles as shared,
} from '@/components/ui';
import { SearchField } from '@/components/design-system/controls';
import { colors, layout, radii } from '@/theme/tokens';
import { useAppDimensions } from '@/theme/responsive';
import { useAuth } from '@/lib/auth/provider';
import { DiscoveryScreen } from '@/screens/discovery';
import {
  categories,
  sampleProducts,
  filterSampleProducts,
} from '@/lib/catalog-preview';

export function HomeScreen() {
  const { status } = useAuth();
  return status === 'unconfigured' ? <PreviewHome /> : <DiscoveryScreen />;
}

function PreviewHome() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All products');
  const [selected, setSelected] = useState<string | null>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const detailRef = useRef<ComponentRef<typeof View>>(null);
  const cardRefs = useRef(new Map<string, ComponentRef<typeof View>>());
  const catalogTop = useRef(0);
  const { width } = useAppDimensions();
  const products = filterSampleProducts(query, category);
  const detail = sampleProducts.find((product) => product.id === selected);
  const columns = width >= 1000 ? 4 : 2;
  const reset = () => {
    setQuery('');
    setCategory('All products');
    setSelected(null);
  };

  return (
    <Page
      compact
      scrollRef={scrollRef}
      title="Everyday finds, close by."
      description="A fresh way to browse your neighborhood."
    >
      <View style={styles.searchArea}>
        <SearchField
          label="Search sample products"
          placeholder="Try rice, coffee or bread"
          value={query}
          onChangeText={(value) => {
            setQuery(value);
            setSelected(null);
          }}
          style={styles.searchInput}
          containerStyle={{ maxWidth: '100%' }}
        />
        <View style={styles.categories} accessibilityLabel="Product categories">
          {categories.map((item) => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: category === item }}
              aria-pressed={category === item}
              onPress={() => {
                setCategory(item);
                setSelected(null);
              }}
              style={({ pressed }) => [
                styles.category,
                category === item && styles.categorySelected,
                pressed && shared.pressed,
              ]}
            >
              <AppText
                variant="label"
                style={
                  category === item ? styles.selectedText : shared.secondary
                }
              >
                {item}
              </AppText>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={styles.previewNotice}>
        <AppText variant="caption" style={shared.secondary}>
          Design preview · Sample products and AI-generated images. Shopping and
          checkout aren’t available yet. Open Account in Settings for sign-in.
        </AppText>
      </View>
      <View
        style={styles.catalog}
        onLayout={(event) => {
          catalogTop.current = event.nativeEvent.layout.y;
        }}
      >
        <View style={styles.sectionHeading}>
          <AppText accessibilityRole="header" aria-level={2} variant="heading">
            Browse everyday essentials
          </AppText>
          <AppText
            variant="caption"
            accessibilityLiveRegion="polite"
            style={shared.secondary}
          >
            {products.length} {products.length === 1 ? 'sample' : 'samples'}
          </AppText>
        </View>
        {products.length > 0 ? (
          <View style={styles.grid}>
            {products.map((product) => (
              <View
                key={product.id}
                style={{ width: columns === 4 ? '25%' : '50%', padding: 8 }}
              >
                <Pressable
                  ref={(node) => {
                    if (node) cardRefs.current.set(product.id, node);
                    else cardRefs.current.delete(product.id);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`View ${product.name} sample`}
                  accessibilityState={{ expanded: selected === product.id }}
                  aria-expanded={selected === product.id}
                  onPress={() =>
                    setSelected(selected === product.id ? null : product.id)
                  }
                  style={({ pressed }) => [
                    styles.product,
                    pressed && shared.pressed,
                  ]}
                >
                  <View style={styles.productImage}>
                    <Image
                      source={product.image}
                      resizeMode="contain"
                      style={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                      }}
                      accessible={false}
                    />
                  </View>
                  <View style={styles.productCopy}>
                    <AppText variant="caption" style={shared.secondary}>
                      {product.category}
                    </AppText>
                    <AppText variant="label">{product.name}</AppText>
                    <View style={styles.detailLink}>
                      <AppText variant="caption">View sample</AppText>
                      <Icon name="arrow" size={16} />
                    </View>
                  </View>
                </Pressable>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.empty}>
            <AppText variant="heading">No matching samples</AppText>
            <AppText style={shared.secondary}>
              Try a different name or browse all categories.
            </AppText>
            <Pressable
              accessibilityRole="button"
              onPress={reset}
              style={styles.reset}
            >
              <AppText variant="label" style={styles.onDark}>
                Clear filters
              </AppText>
            </Pressable>
          </View>
        )}
        {detail && (
          <View
            key={detail.id}
            ref={detailRef}
            nativeID="sample-details"
            tabIndex={-1}
            accessibilityLabel={`${detail.name} sample details`}
            style={styles.detail}
            onLayout={(event) => {
              const top = catalogTop.current + event.nativeEvent.layout.y;
              requestAnimationFrame(() => {
                detailRef.current?.focus();
                scrollRef.current?.scrollTo({
                  y: Math.max(0, top - 16),
                  animated: false,
                });
              });
            }}
          >
            <View style={{ flex: 1, gap: 8 }}>
              <AppText
                accessibilityRole="header"
                aria-level={3}
                variant="heading"
              >
                {detail.name}
              </AppText>
              <AppText>{detail.description}</AppText>
              <AppText variant="caption" style={shared.secondary}>
                Illustrative sample only. Store, price and availability are not
                connected.
              </AppText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close sample details"
              onPress={() => {
                setSelected(null);
                cardRefs.current.get(detail.id)?.focus();
              }}
              style={styles.close}
            >
              <Icon name="close" />
            </Pressable>
          </View>
        )}
      </View>
      <View style={styles.visitRow}>
        <View style={styles.visitCopy}>
          <Icon name="saved" size={24} />
          <View style={{ flex: 1, gap: 6 }}>
            <AppText
              accessibilityRole="header"
              aria-level={2}
              variant="heading"
            >
              Your familiar stores, together.
            </AppText>
            <AppText style={shared.secondary}>
              Saved Stores will keep your neighborhood favorites within reach.
            </AppText>
          </View>
        </View>
        <ActionLink href="/saved-stores" secondary>
          Explore Saved Stores
        </ActionLink>
      </View>
      <View style={styles.footer}>
        <AppText variant="caption" style={shared.secondary}>
          Made for neighborhood shopping.
        </AppText>
        <ActionLink href="/about" secondary>
          What’s in this preview
        </ActionLink>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  searchArea: { gap: 14 },
  searchInput: {
    minHeight: 56,
    backgroundColor: colors.neutral,
    borderColor: colors.border,
    fontSize: 16,
  },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  category: {
    minHeight: layout.touch,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: radii.control,
    backgroundColor: colors.white,
  },
  categorySelected: { backgroundColor: colors.neutral },
  selectedText: { color: colors.accent },
  previewNotice: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  catalog: { gap: 16 },
  sectionHeading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -8 },
  product: {
    gap: 0,
    borderRadius: radii.surface,
    overflow: 'hidden',
    backgroundColor: colors.white,
    flex: 1,
  },
  productImage: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: colors.neutral,
    borderRadius: radii.surface,
  },
  productCopy: {
    paddingTop: 14,
    paddingBottom: 12,
    paddingHorizontal: 4,
    gap: 5,
  },
  detailLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    minHeight: 28,
  },
  detail: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    padding: 20,
    borderRadius: radii.surface,
    backgroundColor: colors.neutral,
  },
  close: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { paddingVertical: 32, gap: 12, alignItems: 'flex-start' },
  reset: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    minHeight: 48,
    backgroundColor: colors.ink,
    borderRadius: radii.control,
  },
  onDark: { color: colors.white },
  visitRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.neutral,
    padding: 24,
    borderRadius: radii.surface,
  },
  visitCopy: { flexDirection: 'row', gap: 16, flex: 1, minWidth: 200 },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingBottom: 8,
  },
});
