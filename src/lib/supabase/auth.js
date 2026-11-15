const appUrl = (route) => {
  if (typeof window === "undefined") return undefined;
  return `${window.location.origin}${window.location.pathname}#/${route}`;
};

const result = ({ data, error }, message) => {
  if (error) throw new Error(message, { cause: error });
  return data;
};

const accountRole = value => value === "customer" || value === "seller" ? value : null;

export async function signUp(client, { email, password, role }) {
  const selectedRole = accountRole(role);
  if (!selectedRole) throw new Error("Choose Customer or Seller before creating your account.");
  const response = await client.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {account_role: selectedRole},
      emailRedirectTo: appUrl("login"),
    },
  });
  if (response.error) {
    const duplicate = /already|registered|exists/i.test(response.error.message || "");
    throw new Error(duplicate
      ? "An account already uses this email. Sign in with its registered account type, or use a different email."
      : "Account creation failed.", {cause: response.error});
  }
  if (!response.data.session) {
    try {
      const signedIn = await signIn(client, {email, password, role: selectedRole});
      return {...signedIn, existingAccount: true};
    } catch (problem) {
      if (response.data.user?.identities?.length === 0) throw problem;
      throw new Error("Paninda could not start your new account session.", {cause: problem});
    }
  }
  return response.data;
}

export async function signIn(client, { email, password, role }) {
  const selectedRole = accountRole(role);
  if (!selectedRole) throw new Error("Choose Customer or Seller before signing in.");
  const data = result(
    await client.auth.signInWithPassword({ email: email.trim(), password }),
    "Sign in failed.",
  );
  try {
    const profile = await loadProfile(client, data.user.id);
    if (profile.account_role !== selectedRole) {
      const registered = profile.account_role === "seller" ? "Seller" : "Customer";
      throw new Error(`This email belongs to a ${registered} account. Select ${registered} to sign in, or use a different email.`);
    }
    return {...data, profile};
  } catch (problem) {
    await client.auth.signOut({scope: "local"});
    throw problem;
  }
}

export async function requestPasswordReset(client, email) {
  return result(
    await client.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: appUrl("set-password"),
    }),
    "Password recovery could not be started.",
  );
}

export async function requestEmailVerification(client, email) {
  return result(
    await client.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: false,
        emailRedirectTo: appUrl("settings?verify_email=1"),
      },
    }),
    "Verification email could not be sent.",
  );
}

export async function confirmEmailVerification(client) {
  const { data, error } = await client.rpc("confirm_own_email_access");
  if (error)
    throw new Error(
      error.message === "recent_email_proof_required"
        ? "Open the newest verification link from your email and try again."
        : "Email verification could not be completed.",
      { cause: error },
    );
  return data;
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
    .select("id,display_name,email_verified_at,account_role")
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
    .select("id,display_name,email_verified_at,account_role")
    .single();
  if (error || !data)
    throw new Error("Profile update failed.", { cause: error });
  return data;
}
