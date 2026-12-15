/**
 * Admin accounts use username+password in the UI, mapped to a deterministic
 * internal email for Supabase Auth (which requires an email).
 */
export const ADMIN_EMAIL_DOMAIN = 'admins.bbc.local';

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export function isValidUsername(username: string): boolean {
  return /^[a-z0-9._-]{3,32}$/.test(normalizeUsername(username));
}

export function usernameToEmail(username: string): string {
  return `${normalizeUsername(username)}@${ADMIN_EMAIL_DOMAIN}`;
}

export function emailToUsername(email: string | null | undefined): string {
  if (!email) return 'unknown';
  const at = email.indexOf('@');
  return at > 0 ? email.slice(0, at) : email;
}
