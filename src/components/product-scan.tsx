import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { AppText, styles } from '@/components/ui';
import { Button } from '@/components/design-system/controls';
import { ProductCamera } from '@/components/product-camera';
import { useAuth } from '@/lib/auth/provider';
import {
  recognitionUrl,
  recognizeProduct,
  type ProductPhoto,
} from '@/lib/recognition/client';

export function ProductScan({
  onResult,
  shopId,
}: {
  onResult: (title: string) => void;
  shopId?: string;
}) {
  const { session } = useAuth();
  const [photo, setPhoto] = useState<ProductPhoto | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);
  useFocusEffect(
    useCallback(
      () => () => {
        request.current?.abort();
        request.current = null;
        setPhoto(null);
        setBusy(false);
      },
      [],
    ),
  );
  useEffect(
    () => () => {
      request.current?.abort();
      request.current = null;
      setPhoto(null);
      setBusy(false);
    },
    [session?.user.id],
  );
  async function identify() {
    if (!photo || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    const timeout = setTimeout(() => controller.abort(), 90_000);
    setBusy(true);
    setError('');
    try {
      const result = await recognizeProduct(
        photo,
        controller.signal,
        session?.access_token,
        shopId,
      );
      if (request.current === controller && !controller.signal.aborted) {
        setPhoto(null);
        onResult(result);
      }
    } catch (problem) {
      if (request.current === controller)
        setError(
          controller.signal.aborted
            ? 'Photo search took too long. Try again or search by name.'
            : problem instanceof Error
              ? problem.message
              : 'Recognition failed. Please try again.',
        );
    } finally {
      clearTimeout(timeout);
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }
  if (!recognitionUrl())
    return (
      <AppText>
        Photo search is not connected yet. Search by typing a product name.
      </AppText>
    );
  return (
    <View style={styles.section}>
      <AppText>
        Center one product in the photo. Photo search matches existing reference
        images; products without a reference photo may not be recognized. Your
        photo is sent when you select Find matching product.
      </AppText>
      {photo ? (
        <>
          <Image
            source={{ uri: photo.uri }}
            accessibilityLabel="Product photo to identify"
            style={{ width: '100%', height: 300 }}
            resizeMode="contain"
          />
          <Button busy={busy} onPress={() => void identify()}>
            Find matching product
          </Button>
          <Button
            variant="secondary"
            disabled={busy}
            onPress={() => {
              setPhoto(null);
              setError('');
            }}
          >
            Retake photo
          </Button>
        </>
      ) : (
        <ProductCamera onPhoto={setPhoto} />
      )}
      {!!error && <AppText accessibilityRole="alert">{error}</AppText>}
    </View>
  );
}
