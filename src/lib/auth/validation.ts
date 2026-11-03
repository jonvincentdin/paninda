export function validateCredentials(
  email: string,
  password: string,
  registering: boolean,
) {
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    email.trim().length > 254
  )
    return 'Enter a valid email address.';
  if (!password) return 'Enter your password.';
  if (registering && password.length < 12)
    return 'Use at least 12 characters for your password.';
  if (password.length > 128)
    return 'Use a password of 128 characters or fewer.';
  return null;
}

export function authErrorMessage(error: unknown): string {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? error.code
      : undefined;
  switch (code) {
    case 'invalid_credentials':
      return 'The email or password is incorrect. Check both and try again.';
    case 'email_not_confirmed':
      return 'Confirm your email before signing in. Check your inbox for the confirmation message.';
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'Too many attempts. Wait a few minutes, then try again.';
    case 'weak_password':
      return 'Choose a stronger password with at least 12 characters.';
    default:
      return 'We couldn’t complete that request. Check your connection and try again.';
  }
}
