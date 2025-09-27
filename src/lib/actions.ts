'use server';

import { z } from 'zod';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { promises as fs } from 'fs';
import path from 'path';
import { format } from 'date-fns';

import { getUser, getUsers, saveUsers } from '@/lib/users';
import { getRegistrationAssistance } from '@/ai/flows/registration-form-error-assistance';

export type AuthState = {
  error?: string;
  success?: boolean;
};

export type UploadState = {
  error?: string;
  success?: boolean;
  imageUrl?: string | null;
};

const LoginSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export async function authenticate(_: unknown, formData: FormData) {
  const parsed = LoginSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return { error: 'Invalid form data.' };
  }

  const { email, password } = parsed.data;
  const user = await getUser(email);

  if (!user) {
    return { error: 'Invalid email or password.' };
  }

  // In a real app, you'd compare hashed passwords
  if (user.password !== password) {
    return { error: 'Invalid email or password.' };
  }

  cookies().set('session', user.email, { httpOnly: true, path: '/', sameSite: 'strict' });

  // Instead of redirecting here, we'll let the middleware handle it
  // after the client page reloads.
  revalidatePath('/');
  return { success: true };
}

const RegisterSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters.'),
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export async function register(_: unknown, formData: FormData): Promise<AuthState> {
  const parsed = RegisterSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    const formattedErrors = parsed.error.format();
    const firstError = Object.values(formattedErrors)[0]?._errors[0] || 'Invalid data.';
    return { error: firstError };
  }

  const { username, email, password } = parsed.data;

  const users = await getUsers();
  if (users.some(user => user.email === email)) {
    return { error: 'A user with this email already exists.' };
  }

  const newUser = {
    id: String(Date.now()),
    username,
    email,
    password, // Passwords should be hashed in a real application
    imageUrl: null,
  };

  users.push(newUser);
  await saveUsers(users);

  cookies().set('session', newUser.email, { httpOnly: true, path: '/', sameSite: 'strict' });
  
  redirect('/dashboard');
}

export async function getAIHelpForRegistration(
  field: string,
  error: string,
  formData: { username?: string; email?: string }
) {
  try {
    const result = await getRegistrationAssistance({
      field,
      error,
      username: formData.username,
      email: formData.email,
    });
    return result.suggestion;
  } catch (e) {
    console.error('AI assistance failed:', e);
    return null;
  }
}

export async function uploadImage(_: unknown, formData: FormData): Promise<UploadState> {
  const session = cookies().get('session')?.value;
  if (!session) {
    return { error: 'You must be logged in to upload an image.' };
  }

  const user = await getUser(session);
  if (!user) {
    return { error: 'User not found.' };
  }

  const file = formData.get('image') as File | null;
  if (!file || file.size === 0) {
    return { error: 'Please select an image to upload.' };
  }
  
  if (!file.type.startsWith('image/')) {
    return { error: 'Only image files are allowed.' };
  }

  const uploadsDir = path.join(process.cwd(), 'public/uploads');
  await fs.mkdir(uploadsDir, { recursive: true });

  const timestamp = format(new Date(), 'yyyyMMdd-HHmmss');
  const filename = `${timestamp}-${user.id}-${file.name}`;
  const imagePath = `/uploads/${filename}`;
  const filePath = path.join(uploadsDir, filename);

  try {
    const bytes = await file.arrayBuffer();
    await fs.writeFile(filePath, Buffer.from(bytes));

    const users = await getUsers();
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      users[userIndex].imageUrl = imagePath;
      await saveUsers(users);
    }

    revalidatePath('/dashboard');
    return { success: true, imageUrl: imagePath };
  } catch (error) {
    console.error('Failed to upload image:', error);
    return { error: 'Failed to upload image. Please try again.' };
  }
}
