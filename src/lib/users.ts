import type { User } from '@/lib/definitions';

// These modules are not available in the edge runtime.
// We will import them dynamically within functions that need them.
// import { promises as fs } from 'fs';
// import path from 'path';

const usersFileName = 'users.json';

async function getUsersFilePath() {
  const path = (await import('path')).default;
  return path.join(process.cwd(), usersFileName);
}

export async function getUsers(): Promise<User[]> {
  const fs = (await import('fs')).promises;
  const usersFilePath = await getUsersFilePath();
  try {
    const data = await fs.readFile(usersFilePath, 'utf-8');
    return JSON.parse(data) as User[];
  } catch (error) {
    // If the file doesn't exist, return an empty array
    if (isNodeError(error) && error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

export async function saveUsers(users: User[]): Promise<void> {
  const fs = (await import('fs')).promises;
  const usersFilePath = await getUsersFilePath();
  await fs.writeFile(usersFilePath, JSON.stringify(users, null, 2), 'utf-8');
}

export async function getUser(email: string): Promise<User | null> {
  const users = await getUsers();
  return users.find(user => user.email === email) || null;
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error;
}
