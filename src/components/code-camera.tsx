import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Linking, View } from 'react-native';
import { AppText, styles } from '@/components/ui';
import { Button } from '@/components/design-system/controls';

export function CodeCamera({ onCode }: { onCode: (value: string) => void }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [active, setActive] = useState(false);
  const [error, setError] = useState(false);
  const scanned = useRef(false);
  const focused = useRef(false);
  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      return () => {
        focused.current = false;
        setActive(false);
      };
    }, []),
  );
  async function start() {
    setError(false);
    try {
      const result = permission?.granted
        ? permission
        : await requestPermission();
      if (result.granted && focused.current) {
        scanned.current = false;
        setActive(true);
      }
    } catch {
      setError(true);
    }
  }
  return (
    <View style={styles.section}>
      {active && permission?.granted ? (
        <>
          <CameraView
            style={{ width: '100%', height: 280 }}
            facing="back"
            barcodeScannerSettings={{
              barcodeTypes: ['qr', 'ean13', 'ean8', 'upc_a', 'itf14'],
            }}
            onMountError={() => {
              setActive(false);
              setError(true);
            }}
            onBarcodeScanned={({ data }) => {
              if (scanned.current) return;
              scanned.current = true;
              setActive(false);
              onCode(data);
            }}
          />
          <Button variant="secondary" onPress={() => setActive(false)}>
            Stop camera
          </Button>
        </>
      ) : (
        <Button
          variant="secondary"
          onPress={() => {
            void start();
          }}
        >
          Use camera
        </Button>
      )}
      {permission && !permission.granted && permission.status === 'denied' && (
        <>
          <AppText>
            Camera access was denied. Enter or paste the code below instead.
          </AppText>
          {!permission.canAskAgain && (
            <Button
              variant="secondary"
              onPress={() => {
                void Linking.openSettings().catch(() => setError(true));
              }}
            >
              Open device settings
            </Button>
          )}
        </>
      )}
      {error && (
        <AppText accessibilityRole="alert">
          The camera couldn’t open. Enter or paste the code below.
        </AppText>
      )}
    </View>
  );
}
