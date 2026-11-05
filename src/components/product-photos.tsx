import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, View } from 'react-native';
import { AppText, styles } from '@/components/ui';
import { Button } from '@/components/design-system/controls';
import { ProductCamera } from '@/components/product-camera';
import { Problem } from '@/components/discovery';
import { useAuth } from '@/lib/auth/provider';
import { useResource } from '@/lib/discovery/resource';
import type { Client } from '@/lib/discovery/data';
import { recognitionUrl, type ProductPhoto } from '@/lib/recognition/client';

export function ProductPhotos({
  client,
  productId,
}: {
  client: Client;
  productId: string;
}) {
  const { session } = useAuth();
  const [photo, setPhoto] = useState<ProductPhoto | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [notice, setNotice] = useState(''),
    [confirm, setConfirm] = useState<string | null>(null),
    [version, setVersion] = useState(0);
  const request = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      request.current?.abort();
      request.current = null;
    },
    [productId, session?.user.id],
  );
  const load = useCallback(
    async (signal: AbortSignal) => {
      const { data, error } = await client
        .from('product_photos')
        .select('id,object_path,bytes,width,height')
        .eq('product_id', productId)
        .order('created_at')
        .limit(8)
        .abortSignal(signal);
      if (error) throw error;
      return Promise.all(
        (data ?? []).map(async (row) => {
          const signed = await client.storage
            .from('product-photos')
            .createSignedUrl(row.object_path, 60);
          if (signed.error) throw signed.error;
          return { ...row, url: signed.data.signedUrl };
        }),
      );
    },
    [client, productId],
  );
  const resource = useResource(
    `${session?.user.id}:${productId}:${version}`,
    load,
  );
  async function change(remove?: string) {
    const base = recognitionUrl();
    if (!base || !session || request.current || (!remove && !photo)) return;
    const controller = new AbortController();
    request.current = controller;
    const timer = setTimeout(() => controller.abort(), 90_000);
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const url = new URL(`photos/${remove ?? productId}`, new URL('.', base));
      const result = await fetch(url, {
        method: remove ? 'DELETE' : 'POST',
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        ...(remove ? {} : { body: JSON.stringify({ image: photo!.base64 }) }),
      });
      if (!result.ok)
        throw new Error(
          result.status === 409
            ? 'Photo was not saved. Check the eight-photo limit and refresh your permissions.'
            : result.status === 429
              ? 'Photo processing is busy. Try again shortly.'
              : 'The photo change failed. Refresh the photos and try again.',
        );
      const response = await result.json();
      if (request.current !== controller) return;
      setPhoto(null);
      setConfirm(null);
      setVersion((v) => v + 1);
      setNotice(
        remove
          ? response.cleanup_pending
            ? 'Photo removed from search. Storage cleanup needs attention.'
            : 'Photo removed from the product and search.'
          : response.duplicate
            ? 'This photo is already in the gallery.'
            : 'Photo compressed, saved and added to photo search.',
      );
    } catch (problem) {
      if (request.current === controller)
        setError(
          controller.signal.aborted
            ? 'The result is not confirmed. Refresh the photos before retrying.'
            : problem instanceof Error
              ? problem.message
              : 'The photo change failed. Try again.',
        );
    } finally {
      clearTimeout(timer);
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }
  return (
    <View style={styles.section}>
      <AppText variant="heading" accessibilityRole="header" aria-level={3}>
        Product photos
      </AppText>
      <AppText>
        Add up to eight clear views of this product. Every saved photo helps
        photo search recognize it. Use different angles and keep one product
        centered.
      </AppText>
      <AppText variant="caption">
        Photos are resized and compressed to at most 160 KB each. Originals and
        location metadata are not saved.
      </AppText>
      {resource.loading ? (
        <AppText>Loading photos…</AppText>
      ) : resource.error ? (
        <Problem retry={resource.retry} />
      ) : (
        <>
          <AppText>{resource.data?.length ?? 0} of 8 photos</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
            {resource.data?.map((row, index) => (
              <View
                key={row.id}
                style={{ width: 240, maxWidth: '100%', gap: 8 }}
              >
                <Image
                  source={{ uri: row.url }}
                  accessibilityLabel={`Product reference photo ${index + 1}`}
                  style={{ width: '100%', height: 200 }}
                  resizeMode="contain"
                />
                <AppText variant="caption">
                  {Math.ceil(row.bytes / 1000)} KB · {row.width} × {row.height}{' '}
                  px
                </AppText>
                {confirm === row.id ? (
                  <>
                    <AppText>
                      Remove this photo from the product and photo search?
                    </AppText>
                    <Button
                      variant="danger"
                      busy={busy}
                      onPress={() => void change(row.id)}
                    >
                      Remove photo
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={busy}
                      onPress={() => setConfirm(null)}
                    >
                      Keep photo
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="secondary"
                    disabled={busy || !recognitionUrl()}
                    onPress={() => setConfirm(row.id)}
                  >
                    Remove
                  </Button>
                )}
              </View>
            ))}
          </View>
          <Button variant="secondary" disabled={busy} onPress={resource.retry}>
            Refresh photos
          </Button>
          {!recognitionUrl() ? (
            <AppText>Photo uploads are not connected in this build.</AppText>
          ) : (
            (resource.data?.length ?? 0) < 8 && (
              <>
                {photo ? (
                  <>
                    <Image
                      source={{ uri: photo.uri }}
                      accessibilityLabel="New reference photo preview"
                      style={{ width: '100%', height: 280 }}
                      resizeMode="contain"
                    />
                    <Button busy={busy} onPress={() => void change()}>
                      Save reference photo
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={busy}
                      onPress={() => setPhoto(null)}
                    >
                      Choose another photo
                    </Button>
                  </>
                ) : (
                  <ProductCamera onPhoto={setPhoto} />
                )}
              </>
            )
          )}
        </>
      )}
      {!!error && <AppText accessibilityRole="alert">{error}</AppText>}
      {!!notice && <AppText accessibilityLiveRegion="polite">{notice}</AppText>}
    </View>
  );
}
