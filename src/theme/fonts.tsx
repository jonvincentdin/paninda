import { createContext, type PropsWithChildren, useContext } from 'react';
import { FontDisplay, useFonts } from 'expo-font';
import { useClientReady } from './responsive';
import {
  Manrope_600SemiBold,
  Manrope_700Bold,
} from '@expo-google-fonts/manrope';
import { Inter_400Regular, Inter_600SemiBold } from '@expo-google-fonts/inter';

const FontsReady = createContext(false);
export const useFontsReady = () => useContext(FontsReady);

export function AppFonts({ children }: PropsWithChildren) {
  const ready = useClientReady();
  const [loaded] = useFonts([
    {
      fontFamily: 'Manrope',
      fontDefinitions: [
        { path: Manrope_600SemiBold, weight: 600, display: FontDisplay.SWAP },
        { path: Manrope_700Bold, weight: 700, display: FontDisplay.SWAP },
      ],
    },
    {
      fontFamily: 'Inter',
      fontDefinitions: [
        { path: Inter_400Regular, weight: 400, display: FontDisplay.SWAP },
        { path: Inter_600SemiBold, weight: 600, display: FontDisplay.SWAP },
      ],
    },
  ]);
  // Content always renders. A slow/failed font load keeps readable system fonts.
  return (
    <FontsReady.Provider value={ready && loaded}>
      {children}
    </FontsReady.Provider>
  );
}
