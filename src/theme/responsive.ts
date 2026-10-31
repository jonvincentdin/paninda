import { useSyncExternalStore } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function useClientReady() {
  const ready = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  return Platform.OS !== 'web' || ready;
}

export function useAppDimensions() {
  const dimensions = useWindowDimensions();
  const ready = useClientReady();
  // Match the exported compact shell during hydration, then adapt to the viewport.
  return ready ? dimensions : { ...dimensions, width: 0, fontScale: 1 };
}
