'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { User } from '@/lib/definitions';
import { getUser } from '@/lib/users';

export async function getSession(): Promise<User | null> {
  const session = cookies().get('session')?.value;
  if (!session) return null;
  return await getUser(session);
}

export async function logout() {
  cookies().delete('session');
  redirect('/login');
}
