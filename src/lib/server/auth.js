const COOKIE_NAME = 'humsurf_auth';

async function tokenFor(password) {
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(password),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('humsurf-session-v2'));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return mismatch === 0;
}

export async function isAuthenticated(cookies, password) {
  if (!password) return false;
  const actual = cookies.get(COOKIE_NAME);
  if (!actual) return false;
  return safeEqual(actual, await tokenFor(password));
}

export async function setAuthCookie(cookies, password, secure) {
  cookies.set(COOKIE_NAME, await tokenFor(password), {
    path: '/', httpOnly: true, sameSite: 'lax', secure,
    maxAge: 60 * 60 * 24, // 24 hours; session is reissued on next login.
  });
}

export function clearAuthCookie(cookies) {
  cookies.delete(COOKIE_NAME, { path: '/' });
}

export { COOKIE_NAME };
