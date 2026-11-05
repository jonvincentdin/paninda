import { useCallback, useRef, useState } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useFocusEffect } from 'expo-router';
import { View } from 'react-native';
import { AppText, styles } from '@/components/ui';
import { Button } from '@/components/design-system/controls';
import type { ProductPhoto } from '@/lib/recognition/client';

export function ProductCamera({
  onPhoto,
}: {
  onPhoto: (photo: ProductPhoto) => void;
}) {
  const camera = useRef<CameraView>(null);
  const focused = useRef(false);
  const capturing = useRef(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      return () => {
        focused.current = false;
        setActive(false);
        setReady(false);
      };
    }, []),
  );
  async function start() {
    setError('');
    setReady(false);
    try {
      const result = permission?.granted
        ? permission
        : await requestPermission();
      if (focused.current && result.granted) setActive(true);
      else if (focused.current)
        setError(
          'Camera access is needed to take a photo. You can search by typing a product name.',
        );
    } catch {
      if (focused.current)
        setError(
          'The camera could not open. Try again or enter the details manually.',
        );
    }
  }
  async function capture() {
    if (capturing.current || !ready) return;
    capturing.current = true;
    setBusy(true);
    setError('');
    try {
      const photo = await camera.current?.takePictureAsync({
        base64: true,
        quality: 0.6,
      });
      if (focused.current && photo?.base64) {
        setActive(false);
        onPhoto({ uri: photo.uri, base64: photo.base64 });
      } else if (focused.current)
        setError('The photo could not be captured. Try again.');
    } catch {
      if (focused.current)
        setError('The photo could not be captured. Try again.');
    } finally {
      capturing.current = false;
      if (focused.current) setBusy(false);
    }
  }
  return (
    <View style={styles.section}>
      {active ? (
        <>
          <CameraView
            ref={camera}
            facing="back"
            style={{ width: '100%', height: 320 }}
            onCameraReady={() => setReady(true)}
            onMountError={() => {
              setActive(false);
              setError(
                'The camera could not open. Try again or enter the details manually.',
              );
            }}
          />
          <Button disabled={!ready} busy={busy} onPress={() => void capture()}>
            Take photo
          </Button>
          <Button
            variant="secondary"
            disabled={busy}
            onPress={() => setActive(false)}
          >
            Stop camera
          </Button>
        </>
      ) : (
        <Button onPress={() => void start()}>Open camera</Button>
      )}
      {!!error && <AppText accessibilityRole="alert">{error}</AppText>}
    </View>
  );
}
