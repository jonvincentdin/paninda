import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { AppText, styles } from '@/components/ui';
import { Button } from '@/components/design-system/controls';
import type { ProductPhoto } from '@/lib/recognition/client';

/** The browser file camera also supports desktops and permission-denied fallback. */
export function ProductCamera({
  onPhoto,
}: {
  onPhoto: (photo: ProductPhoto) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const generation = useRef(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(
    () => () => {
      generation.current++;
    },
    [],
  );
  async function choose(file?: File) {
    if (!file) return;
    const current = ++generation.current;
    setError('');
    setBusy(true);
    let bitmap: ImageBitmap | undefined;
    try {
      if (
        !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
        file.size > 12_000_000
      )
        throw new Error('Choose a JPEG, PNG or WebP photo smaller than 12 MB.');
      bitmap = await createImageBitmap(file);
      if (bitmap.width * bitmap.height > 40_000_000)
        throw new Error('This photo is too large. Choose a smaller photo.');
      const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d');
      if (!context)
        throw new Error('The photo could not be opened. Try another photo.');
      context.fillStyle = '#FFFFFF';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const uri = canvas.toDataURL('image/jpeg', 0.82);
      if (current === generation.current)
        onPhoto({ uri, base64: uri.split(',')[1]! });
    } catch (problem) {
      if (current === generation.current)
        setError(
          problem instanceof Error
            ? problem.message
            : 'The photo could not be opened. Try another photo.',
        );
    } finally {
      bitmap?.close();
      if (current === generation.current) setBusy(false);
    }
  }
  return (
    <View style={styles.section}>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          void choose(file);
        }}
      />
      <Button busy={busy} onPress={() => input.current?.click()}>
        Take or choose photo
      </Button>
      <AppText variant="caption">
        On a phone, use the camera or choose a photo. On a computer, choose a
        product photo.
      </AppText>
      {!!error && <AppText accessibilityRole="alert">{error}</AppText>}
    </View>
  );
}
