import { render, screen } from '@testing-library/react-native';
import { HomeScreen } from '../src/screens/home';
import { PreviewDestination } from '../src/screens/preview-destination';
import { SettingsScreen } from '../src/screens/settings';
import { readPublicConfig } from '../src/lib/config/public-config';

describe('M1 preview boundaries', () => {
  it('offers working destinations and does not claim live shopping', async () => {
    await render(<HomeScreen />);
    expect(
      screen.getByRole('header', { name: 'Your neighborhood, closer.' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('link', { name: /What’s in this preview/ }),
    ).toBeTruthy();
    expect(
      screen.getByText(/shopping and sign-in aren’t available/),
    ).toBeTruthy();
  });
  it('distinguishes unavailable saving from an empty signed-in collection', async () => {
    await render(<PreviewDestination />);
    expect(
      screen.getByText(/does not load or save a personal store list/),
    ).toBeTruthy();
    expect(screen.getByRole('link', { name: /Back to Home/ })).toBeTruthy();
  });
  it('does not create or impersonate a seller workspace', async () => {
    await render(<PreviewDestination seller />);
    expect(
      screen.getByText(/No shop or seller account has been created/),
    ).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: /sale|payment|inventory/i }),
    ).toBeNull();
  });
  it('keeps invalid configuration values out of rendered settings', async () => {
    await render(
      <SettingsScreen
        config={readPublicConfig({
          supabaseUrl: 'https://example.supabase.co/private',
          supabasePublishableKey: 'sb_secret_test_fixture_only',
        })}
      />,
    );
    expect(screen.queryByText(/sb_secret_test_fixture_only/)).toBeNull();
    expect(screen.queryByText(/example.supabase.co/)).toBeNull();
    expect(
      screen.getByRole('link', { name: /Open the setup guide/ }),
    ).toBeTruthy();
  });
});
