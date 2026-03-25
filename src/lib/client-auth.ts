import jwt, { type SignOptions } from 'jsonwebtoken';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET || 'development-secret-key';
const JWT_EXPIRY = process.env.JWT_EXPIRY || '7d';
const CLIENT_AUTH_COOKIE = process.env.CLIENT_AUTH_COOKIE_NAME || 'client_auth_token';

export interface ClientJWTPayload {
  userId: string;
  email: string;
  fullName: string;
  iat?: number;
  exp?: number;
}

export const createClientToken = (payload: Omit<ClientJWTPayload, 'iat' | 'exp'>): string => {
  const options: SignOptions = { expiresIn: JWT_EXPIRY as SignOptions['expiresIn'] };
  return jwt.sign(payload, JWT_SECRET, options);
};

export const verifyClientToken = (token: string): ClientJWTPayload | null => {
  try {
    return jwt.verify(token, JWT_SECRET) as ClientJWTPayload;
  } catch {
    return null;
  }
};

export const setClientAuthCookie = async (token: string) => {
  const cookieStore = await cookies();
  cookieStore.set(CLIENT_AUTH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60,
    path: '/',
  });
};

export const clearClientAuthCookie = async () => {
  const cookieStore = await cookies();
  cookieStore.delete(CLIENT_AUTH_COOKIE);
};

export const getClientAuthCookie = async (): Promise<string | null> => {
  const cookieStore = await cookies();
  return cookieStore.get(CLIENT_AUTH_COOKIE)?.value || null;
};

export const verifyClientAuth = async (): Promise<ClientJWTPayload | null> => {
  const token = await getClientAuthCookie();
  if (!token) return null;
  return verifyClientToken(token);
};
