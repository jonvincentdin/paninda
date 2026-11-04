import { useCallback, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { ActionLink, AppText, Page, styles } from '@/components/ui';
import { Button, Field } from '@/components/design-system/controls';
import { CodeCamera } from '@/components/code-camera';
import { parseCode } from '@/lib/discovery/codes';
import { findBarcode } from '@/lib/discovery/data';
import { useAuth } from '@/lib/auth/provider';

export function ScanScreen() {
  const router = useRouter();
  const { client } = useAuth();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const generation = useRef(0);
  useFocusEffect(
    useCallback(() => {
      generation.current++;
      pending.current = false;
      setBusy(false);
      return () => {
        generation.current++;
      };
    }, []),
  );
  async function open(input: string) {
    if (pending.current) return;
    setError('');
    const origin =
      Platform.OS === 'web' && typeof window !== 'undefined'
        ? window.location.origin
        : undefined;
    const target = parseCode(input, origin);
    if (!target) {
      setError(
        'Enter a valid Paninda store/product code or a supported barcode. External links and payment codes cannot be opened here.',
      );
      return;
    }
    if (target.kind === 'shop' || target.kind === 'product') {
      router.push({
        pathname: target.kind === 'shop' ? '/shop' : '/product',
        params: { id: target.id },
      });
      return;
    }
    if (!client) {
      setError(
        'Connect this build before looking up a barcode. Review connection setup in Settings.',
      );
      return;
    }
    pending.current = true;
    const requestGeneration = generation.current;
    setBusy(true);
    try {
      const id = await findBarcode(client, target.barcode);
      if (generation.current !== requestGeneration) return;
      if (id) router.push({ pathname: '/product', params: { id } });
      else
        setError(
          'No published product matches this barcode. Check the number or browse products.',
        );
    } catch {
      if (generation.current !== requestGeneration) return;
      setError(
        'The barcode lookup failed. Check your connection and try again.',
      );
    } finally {
      if (generation.current === requestGeneration) {
        pending.current = false;
        setBusy(false);
      }
    }
  }
  return (
    <Page
      title="Scan or enter a code"
      description="Open a store or find a product by its identifier."
    >
      <CodeCamera
        onCode={(code) => {
          setValue(code);
          void open(code);
        }}
      />
      <View style={styles.section}>
        <Field
          label="Store, product or barcode code"
          value={value}
          onChangeText={setValue}
          maxLength={512}
          autoCapitalize="none"
          autoCorrect={false}
          disabled={busy}
          hint="Paninda codes begin with paninda://. Barcodes contain 8, 12, 13 or 14 digits."
          onSubmitEditing={() => {
            void open(value);
          }}
        />
        <Button
          busy={busy}
          onPress={() => {
            void open(value);
          }}
        >
          Open code
        </Button>
        {!!error && <AppText accessibilityRole="alert">{error}</AppText>}
      </View>
      <ActionLink href="/" secondary>
        Browse stores
      </ActionLink>
    </Page>
  );
}
