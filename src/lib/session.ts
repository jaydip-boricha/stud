import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { User } from '@/lib/definitions';
import { getUser } from '@/lib/users';

export async function getSession(): Promise<User | null> {
  const session = cookies().get('session')?.value;
  if (!session) return null;

  // The 'users.json' file logic cannot run in the Edge runtime.
  // We need to dynamically check the runtime environment.
  if (typeof process.env.VERCEL === 'undefined') {
    return await getUser(session);
  }

  return null;
}

export async function logout() {
  'use server';
  cookies().delete('session');
  redirect('/login');
}
