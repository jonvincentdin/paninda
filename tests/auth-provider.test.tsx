import { act, render, screen, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';
import { AuthProvider, useAuth } from '../src/lib/auth/provider';
import { getAuthClient } from '../src/lib/auth/client';

jest.mock('../src/lib/auth/client', () => ({ getAuthClient: jest.fn() }));
const getClient = jest.mocked(getAuthClient);
function State() {
  const state = useAuth();
  return (
    <Text>
      {state.status}:{state.session?.user.id ?? 'guest'}
    </Text>
  );
}
test('no configuration remains a guest without a backend', async () => {
  getClient.mockReturnValue(null);
  await render(
    <AuthProvider>
      <State />
    </AuthProvider>,
  );
  await waitFor(() =>
    expect(screen.getByText('unconfigured:guest')).toBeTruthy(),
  );
});
test('a late restoration cannot resurrect a signed-out session; subscriptions clean up', async () => {
  let listener!: (event: string, session: unknown) => void;
  let resolve!: (value: unknown) => void;
  const unsubscribe = jest.fn();
  getClient.mockReturnValue({
    auth: {
      onAuthStateChange: (callback: typeof listener) => {
        listener = callback;
        return { data: { subscription: { unsubscribe } } };
      },
      getSession: () =>
        new Promise((done) => {
          resolve = done;
        }),
      startAutoRefresh: jest.fn(),
      stopAutoRefresh: jest.fn(),
    },
  } as unknown as NonNullable<ReturnType<typeof getAuthClient>>);
  const view = await render(
    <AuthProvider>
      <State />
    </AuthProvider>,
  );
  await act(async () => {
    listener('SIGNED_OUT', null);
  });
  await act(async () => {
    resolve({ data: { session: { user: { id: 'stale-user' } } }, error: null });
  });
  expect(screen.getByText('ready:guest')).toBeTruthy();
  await view.unmount();
  expect(unsubscribe).toHaveBeenCalledTimes(1);
});
test('restoration failure exposes recovery rather than a signed-in account', async () => {
  getClient.mockReturnValue({
    auth: {
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: jest.fn() } },
      }),
      getSession: async () => {
        throw new Error('storage failure');
      },
      startAutoRefresh: jest.fn(),
      stopAutoRefresh: jest.fn(),
    },
  } as unknown as NonNullable<ReturnType<typeof getAuthClient>>);
  await render(
    <AuthProvider>
      <State />
    </AuthProvider>,
  );
  await waitFor(() => expect(screen.getByText('error:guest')).toBeTruthy());
});
