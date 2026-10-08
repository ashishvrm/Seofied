import type { AuthError } from '@supabase/supabase-js';
import { routes } from '@/domain/navigation/routes';
import { clientLogger } from '@/lib/logging/ClientLogger';
import type { BrowserSupabase } from '@/lib/supabase/browserSupabase';

export type OAuthProvider = 'google' | 'azure';

/** Outcome of a password sign-in: done, or a second factor is still required. */
export type PasswordSignInResult = { status: 'signed_in' } | { status: 'needs_second_factor' };

/** A sign-in problem the person can act on; its message is safe to show. */
export class AuthFlowError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthFlowError';
  }
}

const ALREADY_REGISTERED_MESSAGE = 'You already have an account. Sign in with your password instead.';

const FRIENDLY_MESSAGES: Array<[RegExp, string]> = [
  [/invalid login credentials/i, 'That email and password don’t match.'],
  [/email not confirmed/i, 'Confirm your email first — we sent you a link when you signed up.'],
  [/user already registered/i, ALREADY_REGISTERED_MESSAGE],
  [/password should be at least/i, 'Passwords need at least 8 characters.'],
  [/rate limit|too many/i, 'Too many attempts. Wait a minute and try again.'],
  [/auth session missing/i, 'Open the link from your email to continue.'],
];

/** Every Supabase Auth operation the app uses, with errors turned into plain language. */
export class AuthService {
  constructor(private readonly supabase: BrowserSupabase) {}

  /** The single sign-on URL for the email's company, or null when it has none. */
  async findSingleSignOnUrl(email: string): Promise<string | null> {
    const domain = email.split('@')[1]?.toLowerCase();
    if (!domain) return null;
    const { data } = await this.supabase.auth.signInWithSSO({ domain, options: { redirectTo: this.callbackUrl(routes.portfolio()) } });
    return data?.url ?? null;
  }

  async signInWithPassword(email: string, password: string): Promise<PasswordSignInResult> {
    const { error } = await this.supabase.auth.signInWithPassword({ email, password });
    if (error) throw this.toFlowError('Password sign-in', error);
    const { data: assurance } = await this.supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    const needsSecondFactor = assurance?.nextLevel === 'aal2' && assurance.currentLevel !== 'aal2';
    return needsSecondFactor ? { status: 'needs_second_factor' } : { status: 'signed_in' };
  }

  /** Creates an account. Returns true when the email must be confirmed before signing in. */
  async signUp(email: string, password: string, fullName: string): Promise<boolean> {
    const { data, error } = await this.supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName }, emailRedirectTo: this.callbackUrl(routes.portfolio()) },
    });
    if (error) throw this.toFlowError('Sign-up', error);
    // Supabase answers a sign-up for an existing email with an identity-less user (so emails
    // can't be probed) and sends nothing; tell the person to sign in instead of waiting.
    if (data.user && data.user.identities?.length === 0) throw new AuthFlowError(ALREADY_REGISTERED_MESSAGE);
    return !data.session;
  }

  async sendPasswordReset(email: string): Promise<void> {
    const { error } = await this.supabase.auth.resetPasswordForEmail(email, { redirectTo: this.callbackUrl(routes.invite()) });
    if (error) throw this.toFlowError('Password reset', error);
  }

  /** Google or Microsoft sign-in; the provider must be enabled in Supabase Auth. */
  async signInWithProvider(provider: OAuthProvider): Promise<void> {
    const { error } = await this.supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: this.callbackUrl(routes.portfolio()), scopes: provider === 'azure' ? 'email' : undefined },
    });
    if (error) {
      clientLogger.warn('OAuth sign-in unavailable', { provider, reason: error.message });
      throw new AuthFlowError(`${provider === 'google' ? 'Google' : 'Microsoft'} sign-in isn’t set up for this workspace yet.`);
    }
  }

  /** Verifies a code from the person's authenticator app. */
  async verifySecondFactor(code: string): Promise<void> {
    const { data: factors, error: listError } = await this.supabase.auth.mfa.listFactors();
    if (listError) throw this.toFlowError('List second factors', listError);
    const authenticator = factors.totp[0];
    if (!authenticator) return;
    const { error } = await this.supabase.auth.mfa.challengeAndVerify({ factorId: authenticator.id, code });
    if (error) throw new AuthFlowError('That code didn’t work. Try the newest one from your app.');
  }

  /** The person's verified authenticator apps (Settings → Profile). */
  async listAuthenticators(): Promise<{ id: string; name: string; createdAt: string }[]> {
    const { data, error } = await this.supabase.auth.mfa.listFactors();
    if (error) throw this.toFlowError('List second factors', error);
    return data.totp.map((factor) => ({ id: factor.id, name: factor.friendly_name || 'Authenticator app', createdAt: factor.created_at }));
  }

  /** Starts adding an authenticator app: returns the QR code to scan and the setup key to type instead. */
  async enrollAuthenticator(): Promise<{ factorId: string; qrCode: string; secret: string }> {
    await this.removeUnverifiedAuthenticators();
    const { data, error } = await this.supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: `Authenticator ${new Date().toISOString().slice(0, 10)}` });
    if (error) throw this.toFlowError('Enroll second factor', error);
    return { factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret };
  }

  /** Finishes adding the app with the first code it shows. */
  async confirmAuthenticator(factorId: string, code: string): Promise<void> {
    const { error } = await this.supabase.auth.mfa.challengeAndVerify({ factorId, code });
    if (error) throw new AuthFlowError('That code didn’t work. Try the newest one from your app.');
  }

  async removeAuthenticator(factorId: string): Promise<void> {
    const { error } = await this.supabase.auth.mfa.unenroll({ factorId });
    if (error) throw this.toFlowError('Remove second factor', error);
  }

  async changePassword(password: string): Promise<void> {
    const { error } = await this.supabase.auth.updateUser({ password });
    if (error) throw this.toFlowError('Change password', error);
  }

  /** An abandoned setup leaves an unverified factor behind, which would block starting a new one. */
  private async removeUnverifiedAuthenticators(): Promise<void> {
    const { data } = await this.supabase.auth.mfa.listFactors();
    const unverified = (data?.all ?? []).filter((factor) => factor.factor_type === 'totp' && factor.status === 'unverified');
    await Promise.all(unverified.map((factor) => this.supabase.auth.mfa.unenroll({ factorId: factor.id })));
  }

  /** Sets the password (and name) for someone arriving from an invite or reset link. */
  async completeAccount(password: string, fullName: string): Promise<void> {
    const { data, error } = await this.supabase.auth.updateUser({ password, data: fullName ? { full_name: fullName } : undefined });
    if (error) throw this.toFlowError('Complete account', error);
    if (fullName) await this.supabase.from('profiles').upsert({ user_id: data.user.id, full_name: fullName });
  }

  /** Stores a session delivered in an email link's URL fragment (invite and magic links). */
  async acceptSessionFromLink(accessToken: string, refreshToken: string): Promise<void> {
    const { error } = await this.supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
    if (error) throw new AuthFlowError('This link has expired. Ask your admin to send a new invite.');
  }

  async signOut(): Promise<void> {
    await this.supabase.auth.signOut();
  }

  private callbackUrl(next: string): string {
    return `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
  }

  private toFlowError(operation: string, error: AuthError): AuthFlowError {
    const friendly = FRIENDLY_MESSAGES.find(([pattern]) => pattern.test(error.message));
    if (!friendly) clientLogger.warn(`${operation} failed`, { reason: error.message, status: error.status });
    return new AuthFlowError(friendly ? friendly[1] : error.message);
  }
}
