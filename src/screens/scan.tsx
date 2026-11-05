import { useState } from 'react';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { ActionLink, AppText, Page, styles } from '@/components/ui';
import { Button, Field } from '@/components/design-system/controls';
import { ProductScan } from '@/components/product-scan';

export function ScanScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  function search() {
    if (title.trim())
      router.push({ pathname: '/', params: { q: title.trim().slice(0, 120) } });
  }
  return (
    <Page
      title="Find a product by photo"
      description="Photograph the item, check its title and find similar products nearby."
    >
      <ProductScan onResult={setTitle} />
      <View style={styles.section}>
        <Field
          label="Product title"
          value={title}
          onChangeText={setTitle}
          maxLength={120}
          hint="Check the suggested title, or type a product name. Similar names can match."
          onSubmitEditing={search}
        />
        <Button disabled={!title.trim()} onPress={search}>
          Search products
        </Button>
        <AppText variant="caption">
          A photo suggests a name. It does not confirm the exact variant or
          availability.
        </AppText>
      </View>
      <ActionLink href="/" secondary>
        Back to browsing
      </ActionLink>
    </Page>
  );
}
