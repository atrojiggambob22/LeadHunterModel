'use client';

import { useSession, signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { LogOut, Bell } from 'lucide-react';

export function Navbar() {
  const { data: session } = useSession();

  return (
    <header className="flex h-14 items-center border-b bg-card px-6">
      <div className="flex-1" />
      <div className="flex items-center gap-4">
        <ThemeToggle />
        <Button variant="ghost" size="icon" aria-label="Notifications">
          <Bell className="h-5 w-5" />
        </Button>
        {session?.user && (
          <>
            <div className="flex items-center gap-2 text-sm">
              <Avatar
                src={session.user.image || undefined}
                alt={session.user.name || 'User'}
                fallback={session.user.name?.charAt(0) || 'U'}
              />
              <span className="hidden md:inline">{session.user.name}</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => signOut({ callbackUrl: '/login' })}
              aria-label="Sign out"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
