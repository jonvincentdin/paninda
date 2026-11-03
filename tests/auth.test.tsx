import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { AccountScreen } from '../src/screens/account';
import { useAuth } from '../src/lib/auth/provider';
import {
  authErrorMessage,
  validateCredentials,
} from '../src/lib/auth/validation';

jest.mock('../src/lib/auth/provider', () => ({ useAuth: jest.fn() }));
const mockedAuth = jest.mocked(useAuth);
const signIn = jest.fn();
const signUp = jest.fn();
const signOut = jest.fn();
function ready(session: unknown = null) {
  mockedAuth.mockReturnValue({
    status: 'ready',
    session,
    client: { auth: { signInWithPassword: signIn, signUp, signOut } },
    retry: jest.fn(),
  } as unknown as ReturnType<typeof useAuth>);
}

beforeEach(() => {
  ready();
  signIn.mockReset();
  signUp.mockReset();
  signOut.mockReset();
});

test('credentials validate without trimming or mutating the password', () => {
  expect(validateCredentials('bad', 'long-password', true)).toMatch(/email/);
  expect(validateCredentials('person@example.com', '', false)).toMatch(
    /password/,
  );
  expect(validateCredentials('person@example.com', 'short', true)).toMatch(
    /12/,
  );
  expect(
    validateCredentials(' person@example.com ', ' long password ', true),
  ).toBeNull();
  expect(authErrorMessage(new Error('private server detail'))).not.toMatch(
    /private/,
  );
});

test('unconfigured account has recovery and no credential form', async () => {
  mockedAuth.mockReturnValue({
    status: 'unconfigured',
    session: null,
    client: null,
    retry: jest.fn(),
  });
  await render(<AccountScreen />);
  expect(screen.queryByLabelText('Password')).toBeNull();
  expect(screen.getByRole('link', { name: /Review connection/ })).toBeTruthy();
});

test('sign-in prevents duplicate submission and renders safe errors', async () => {
  let resolve!: (result: unknown) => void;
  signIn.mockReturnValue(
    new Promise((done) => {
      resolve = done;
    }),
  );
  await render(<AccountScreen />);
  await fireEvent.changeText(
    screen.getByLabelText('Email'),
    ' person@example.com ',
  );
  await fireEvent.changeText(
    screen.getByLabelText('Password'),
    'a test password',
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  await fireEvent(screen.getByLabelText('Password'), 'submitEditing');
  expect(signIn).toHaveBeenCalledTimes(1);
  expect(signIn).toHaveBeenCalledWith({
    email: 'person@example.com',
    password: 'a test password',
  });
  resolve({
    error: { code: 'invalid_credentials', message: 'private detail' },
  });
  await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy());
  expect(screen.queryByText(/private detail/)).toBeNull();
});

test('registration without a session requests email confirmation and clears password', async () => {
  signUp.mockResolvedValue({ data: { session: null }, error: null });
  await render(<AccountScreen />);
  await fireEvent.press(screen.getByRole('button', { name: /New to Paninda/ }));
  await fireEvent.changeText(
    screen.getByLabelText('Email'),
    'person@example.com',
  );
  await fireEvent.changeText(
    screen.getByLabelText('Password'),
    'a test password',
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Create account' }));
  await waitFor(() =>
    expect(screen.getByText(/Check your inbox to confirm/)).toBeTruthy(),
  );
  expect(screen.getByLabelText('Password').props.value).toBe('');
});

test('sign-out failures do not claim success', async () => {
  ready({ user: { email: 'person@example.com' } });
  signOut.mockResolvedValue({ error: { code: 'network' } });
  await render(<AccountScreen />);
  await fireEvent.press(
    screen.getByRole('button', { name: 'Sign out of this device' }),
  );
  await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy());
  expect(signOut).toHaveBeenCalledWith({ scope: 'local' });
  expect(screen.getByText('Signed in')).toBeTruthy();
});
