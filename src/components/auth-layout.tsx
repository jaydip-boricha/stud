import type { ReactNode } from 'react';
import { AppLogo } from '@/components/app-logo';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8">
          <AppLogo />
        </div>
        {children}
      </div>
    </main>
  );
}
