import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { User } from '@/lib/definitions';
import { getUser } from '@/lib/users';

export async function getSession(): Promise<User | null> {
  const session = cookies().get('session')?.value;
  if (!session) return null;

  try {
    const user = await getUser(session);
    return user;
  } catch (error) {
    console.error('Failed to get session:', error);
    return null;
  }
}

export async function logout() {
  'use server';
  cookies().delete('session');
  redirect('/login');
}
