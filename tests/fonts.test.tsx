import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { useFonts } from 'expo-font';
import { AppFonts } from '../src/theme/fonts';
import { AppText } from '../src/components/ui';

jest.mock('expo-font', () => ({
  useFonts: jest.fn(),
  FontDisplay: { SWAP: 'swap' },
}));
const mockFonts = jest.mocked(useFonts);

describe('font loading resilience', () => {
  it.each([
    ['loading', false, null],
    ['failed', false, new Error('font unavailable')],
  ] as const)(
    'keeps content readable when fonts are %s',
    async (_state, loaded, error) => {
      mockFonts.mockReturnValue([loaded, error]);
      await render(
        <AppFonts>
          <AppText variant="title">Paninda stays readable</AppText>
        </AppFonts>,
      );
      const text = screen.getByText('Paninda stays readable');
      expect(StyleSheet.flatten(text.props.style).fontFamily).not.toBe(
        'Manrope',
      );
      expect(text.props.allowFontScaling).not.toBe(false);
    },
  );
  it('uses the bundled heading face after loading', async () => {
    mockFonts.mockReturnValue([true, null]);
    await render(
      <AppFonts>
        <AppText variant="title">Paninda</AppText>
      </AppFonts>,
    );
    expect(
      StyleSheet.flatten(screen.getByText('Paninda').props.style).fontFamily,
    ).toBe('Manrope');
  });
});
