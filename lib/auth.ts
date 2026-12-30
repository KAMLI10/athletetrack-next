import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SignJWT, jwtVerify } from 'jose';
import { connectDB } from './db';
import { User } from '../models';

const COOKIE = 'session';
const key = () => {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) throw new Error('JWT_SECRET must be at least 32 characters. Add it to .env.local');
  return new TextEncoder().encode(s);
};
export const home = (role: string) => (role === 'director' ? '/club' : `/${role}`);

export async function createSession(userId: string) {
  const token = await new SignJWT({}).setProtectedHeader({ alg: 'HS256' }).setSubject(userId).setExpirationTime('7d').sign(key());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 604800 });
}
export async function endSession() { (await cookies()).delete(COOKIE); }

// Reads the user from the database each time, so a deleted account loses access at once.
export async function currentUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ['HS256'] });
    await connectDB();
    const u = await User.findById(payload.sub);
    return u && { id: String(u._id), name: u.name, role: u.role };
  } catch { return null; }
}
// Use at the top of every protected page.
export async function requireRole(role: string) {
  const user = await currentUser();
  if (user?.role !== role) redirect('/login');
  return user;
}
