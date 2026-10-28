import { render, screen } from '@testing-library/react-native';

import { FoundationScreen } from '../src/components/foundation-screen';
import { readPublicConfig } from '../src/lib/config/public-config';

describe('foundation preview', () => {
  it('opens with missing configuration and provides a setup guide', async () => {
    await render(<FoundationScreen config={readPublicConfig({})} />);
    expect(screen.getByText('Paninda')).toBeTruthy();
    expect(screen.getByText(/Supabase is not configured/)).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'Open the setup guide' }),
    ).toBeTruthy();
  });

  it('does not represent configuration as a verified backend connection', async () => {
    await render(
      <FoundationScreen
        config={{
          status: 'ready',
          supabaseUrl: 'https://example.supabase.co',
          supabasePublishableKey: 'sb_publishable_test_fixture_only',
        }}
      />,
    );
    expect(
      screen.getByText(/A backend connection has not been tested/),
    ).toBeTruthy();
    expect(screen.queryByText(/sb_publishable_/)).toBeNull();
    expect(screen.queryByText('https://example.supabase.co')).toBeNull();
  });
});
