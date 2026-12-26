import { jwtVerify, SignJWT } from 'jose';

// The license key opens the admin panel and signs its sessions, so the site
// needs no other secret. Without a key nobody gets in.
export const ADMIN_KEY = process.env.LICENSE_KEY?.trim();

export const ADMIN_SESSION_COOKIE_NAME = 'admin_session';
// 7 days in seconds
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 24 * 7;

const signature = () => new TextEncoder().encode(ADMIN_KEY);

export async function signAdminSession(): Promise<string> {
  return new SignJWT({ admin: true })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${ADMIN_SESSION_MAX_AGE}s`)
    .sign(signature());
}

export async function verifyAdminSession(token: string): Promise<boolean> {
  if (!ADMIN_KEY) return false;

  try {
    const { payload } = await jwtVerify(token, signature());
    return payload.admin === true;
  } catch {
    return false;
  }
}
