import { cookies } from 'next/headers';
import { verifyToken, COOKIE_NAME } from './token';

export function verifyCredentials(username: string, password: string): boolean {
  const validUser = process.env.ADMIN_USERNAME || 'admin';
  const validPass = process.env.ADMIN_PASSWORD || 'grillshack2024';
  return username === validUser && password === validPass;
}

export async function getAdminSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  return (await verifyToken(token)) !== null;
}
