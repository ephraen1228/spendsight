'use client';

import { useAuth } from '@/hooks/useAuth';

export function TopBar({ title, description }: { title: string; description?: string }) {
  const { user } = useAuth();
  const email = user?.email ?? '';
  const initials = email.slice(0, 2).toUpperCase() || '?';

  return (
    <header className="flex items-center justify-between gap-4 border-b border-border px-4 py-5 sm:px-6 lg:px-8">
      <div className="pl-12 lg:pl-0">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{title}</h1>
        {description && (
          <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      <span
        aria-label="User account"
        title={email}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-sm font-medium text-secondary-foreground ring-1 ring-border"
      >
        {initials}
      </span>
    </header>
  );
}
