import jwt, { type SignOptions } from 'jsonwebtoken';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET || 'development-secret-key';
const JWT_EXPIRY = process.env.JWT_EXPIRY || '7d';

export type UserRole = 'admin' | 'sales' | 'viewer';

export interface JWTPayload {
  username: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export const createToken = (username: string, role: UserRole): string => {
  const options: SignOptions = { expiresIn: JWT_EXPIRY as SignOptions['expiresIn'] };
  return jwt.sign(
    { username, role },
    JWT_SECRET,
    options
  );
};

export const verifyToken = (token: string): JWTPayload | null => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
    return decoded;
  } catch {
    return null;
  }
};

export const setAuthCookie = async (token: string) => {
  const cookieStore = await cookies();
  cookieStore.set('auth_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60, // 7 days
    path: '/',
  });
};

export const getAuthCookie = async (): Promise<string | null> => {
  const cookieStore = await cookies();
  return cookieStore.get('auth_token')?.value || null;
};

export const clearAuthCookie = async () => {
  const cookieStore = await cookies();
  cookieStore.delete('auth_token');
};

export const verifyAuth = async (): Promise<JWTPayload | null> => {
  const token = await getAuthCookie();
  if (!token) return null;
  return verifyToken(token);
};

export const hasRoleAccess = (
  currentRole: UserRole,
  requiredRole: UserRole
): boolean => {
  const rank: Record<UserRole, number> = {
    viewer: 1,
    sales: 2,
    admin: 3,
  };
  return rank[currentRole] >= rank[requiredRole];
};
