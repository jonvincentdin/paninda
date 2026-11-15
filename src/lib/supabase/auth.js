const appUrl = (route) => {
  if (typeof window === "undefined") return undefined;
  return `${window.location.origin}${window.location.pathname}#/${route}`;
};

const result = ({ data, error }, message) => {
  if (error) throw new Error(message, { cause: error });
  return data;
};

export async function signUp(client, { email, password }) {
  return result(
    await client.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: appUrl("login") },
    }),
    "Account creation failed.",
  );
}

export async function signIn(client, { email, password }) {
  return result(
    await client.auth.signInWithPassword({ email: email.trim(), password }),
    "Sign in failed.",
  );
}

export async function requestPasswordReset(client, email) {
  return result(
    await client.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: appUrl("set-password"),
    }),
    "Password recovery could not be started.",
  );
}

export async function updatePassword(client, password) {
  return result(
    await client.auth.updateUser({ password }),
    "Password update failed.",
  );
}

export async function signOut(client) {
  return result(
    await client.auth.signOut({ scope: "local" }),
    "Sign out failed.",
  );
}

export async function getSession(client) {
  return result(await client.auth.getSession(), "Session could not be loaded.")
    .session;
}

export function observeSession(client, callback) {
  const { data } = client.auth.onAuthStateChange((event, session) => {
    callback({ event, session });
  });
  return () => data.subscription.unsubscribe();
}

export async function loadProfile(client, userId) {
  const { data, error } = await client
    .from("profiles")
    .select("id,display_name")
    .eq("id", userId)
    .single();
  if (error || !data) throw new Error("Profile unavailable.", { cause: error });
  return data;
}

export async function updateDisplayName(client, userId, displayName) {
  const name = displayName.trim();
  if (!name || name.length > 80) throw new Error("Enter a valid display name.");
  const { data, error } = await client
    .from("profiles")
    .update({ display_name: name })
    .eq("id", userId)
    .select("id,display_name")
    .single();
  if (error || !data)
    throw new Error("Profile update failed.", { cause: error });
  return data;
}
