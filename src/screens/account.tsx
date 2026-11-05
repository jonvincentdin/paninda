import { useRef, useState } from 'react';
import { View } from 'react-native';
import { ActionLink, AppText, Page, styles } from '@/components/ui';
import { Button, Field } from '@/components/design-system/controls';
import { useAuth } from '@/lib/auth/provider';
import { authErrorMessage, validateCredentials } from '@/lib/auth/validation';
import { colors, layout } from '@/theme/tokens';

export function AccountScreen() {
  const { status, session, client, retry } = useAuth();
  const [registering, setRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);

  async function submit() {
    if (!client || status !== 'ready' || pending.current) return;
    const validation = validateCredentials(email, password, registering);
    setMessage('');
    setError(validation ?? '');
    if (validation) return;
    pending.current = true;
    setBusy(true);
    try {
      const credentials = { email: email.trim(), password };
      const result = registering
        ? await client.auth.signUp(credentials)
        : await client.auth.signInWithPassword(credentials);
      if (result.error) throw result.error;
      setPassword('');
      if (registering && !result.data.session) {
        setMessage(
          'Check your inbox to confirm your email, then return here to sign in. If you already have an account, sign in instead.',
        );
        setRegistering(false);
      }
    } catch (caught) {
      setError(authErrorMessage(caught));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  async function signOut() {
    if (!client || pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const result = await client.auth.signOut({ scope: 'local' });
      if (result.error) throw result.error;
      setPassword('');
      setEmail('');
    } catch (caught) {
      setError(authErrorMessage(caught));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <Page
      title={
        session ? 'Your account' : registering ? 'Create an account' : 'Sign in'
      }
      description="Your Paninda account works across your devices."
    >
      <View
        style={[styles.section, { width: '100%', maxWidth: layout.proseWidth }]}
      >
        {status === 'loading' && (
          <AppText accessibilityLiveRegion="polite">
            Restoring your session…
          </AppText>
        )}
        {status === 'unconfigured' && (
          <>
            <AppText>
              Account access isn’t configured for this build yet. You can still
              explore the marketplace preview.
            </AppText>
            <ActionLink href="/settings" secondary>
              Review connection setup
            </ActionLink>
          </>
        )}
        {status === 'error' && (
          <>
            <AppText accessibilityRole="alert">
              Your session couldn’t be restored. Check your connection and try
              again.
            </AppText>
            <Button onPress={retry}>Try again</Button>
          </>
        )}
        {status === 'ready' &&
          (session ? (
            <>
              <AppText variant="heading">Signed in</AppText>
              <AppText>{session.user.email ?? 'Paninda account'}</AppText>
              <AppText variant="caption">Your account ID</AppText>
              <AppText selectable>{session.user.id}</AppText>
              <AppText>
                Shop access depends on your memberships. Signing in does not
                create a seller workspace. Share your account ID with a shop
                owner when they need to add you to their team.
              </AppText>
              <Button
                busy={busy}
                variant="secondary"
                onPress={() => {
                  void signOut();
                }}
              >
                Sign out of this device
              </Button>
            </>
          ) : (
            <>
              <Field
                label="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                disabled={busy}
              />
              <Field
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete={registering ? 'new-password' : 'current-password'}
                textContentType={registering ? 'newPassword' : 'password'}
                hint={
                  registering
                    ? 'Use at least 12 characters. You’ll confirm your email before signing in.'
                    : undefined
                }
                disabled={busy}
                onSubmitEditing={() => {
                  void submit();
                }}
                returnKeyType="go"
              />
              <Button
                busy={busy}
                onPress={() => {
                  void submit();
                }}
              >
                {registering ? 'Create account' : 'Sign in'}
              </Button>
              <Button
                disabled={busy}
                variant="secondary"
                onPress={() => {
                  setRegistering((value) => !value);
                  setError('');
                  setMessage('');
                  setPassword('');
                }}
              >
                {registering
                  ? 'Already have an account? Sign in'
                  : 'New to Paninda? Create an account'}
              </Button>
            </>
          ))}
        {!!error && (
          <AppText accessibilityRole="alert" style={{ color: colors.danger }}>
            {error}
          </AppText>
        )}
        {!!message && (
          <AppText accessibilityLiveRegion="polite">{message}</AppText>
        )}
      </View>
      <ActionLink href="/" secondary>
        Back to Home
      </ActionLink>
    </Page>
  );
}
