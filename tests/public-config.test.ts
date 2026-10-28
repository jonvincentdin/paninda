import { readPublicConfig } from '../src/lib/config/public-config';

const publicKey = 'sb_publishable_test_fixture_only';
const valid = {
  supabaseUrl: 'https://example.supabase.co',
  supabasePublishableKey: publicKey,
};

describe('public configuration boundary', () => {
  it('allows the baseline to open without external credentials', () => {
    expect(readPublicConfig({}).status).toBe('unconfigured');
    expect(
      readPublicConfig({ supabaseUrl: ' ', supabasePublishableKey: ' ' })
        .status,
    ).toBe('unconfigured');
  });

  it.each([
    { supabaseUrl: valid.supabaseUrl },
    { supabasePublishableKey: publicKey },
  ])('reports incomplete configuration without throwing', (input) => {
    expect(readPublicConfig(input).status).toBe('invalid');
  });

  it.each([
    { ...valid, supabaseUrl: 'https://YOUR_PROJECT.supabase.co' },
    { ...valid, supabasePublishableKey: 'YOUR_PUBLISHABLE_KEY' },
  ])('treats example values as unconfigured', (input) => {
    expect(readPublicConfig(input).status).toBe('unconfigured');
  });

  it.each([
    'not a URL',
    'http://example.supabase.co',
    'https://user:password@example.supabase.co',
    'https://example.supabase.co/rest/v1',
    'https://example.supabase.co?key=example',
    'https://example.supabase.co#fragment',
  ])('rejects an unsafe project origin: %s', (supabaseUrl) => {
    expect(readPublicConfig({ ...valid, supabaseUrl }).status).toBe('invalid');
  });

  it.each([
    'sb_secret_rejected_fixture',
    'legacy.jwt.fixture',
    'sb_publishable_',
    'unknown',
  ])(
    'rejects unsupported keys without echoing them',
    (supabasePublishableKey) => {
      const result = readPublicConfig({ ...valid, supabasePublishableKey });
      expect(result.status).toBe('invalid');
      expect(JSON.stringify(result)).not.toContain(supabasePublishableKey);
    },
  );

  it('accepts a publishable key and normalizes the HTTPS origin', () => {
    expect(
      readPublicConfig({
        supabaseUrl: ' https://example.supabase.co/ ',
        supabasePublishableKey: ` ${publicKey} `,
      }),
    ).toEqual({ status: 'ready', ...valid });
  });
});
