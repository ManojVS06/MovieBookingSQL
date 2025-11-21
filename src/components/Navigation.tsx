'use client';

import Link from 'next/link';
import { useUser, UserButton } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import { Film, Search, User } from 'lucide-react';

export function Navigation() {
  const { isSignedIn } = useUser();

  return (
    <nav className="bg-slate-900 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center space-x-2">
            <Film className="h-8 w-8 text-blue-400" />
            <span className="text-xl font-bold">MovieBook</span>
          </Link>

          <div className="flex items-center space-x-6">
            <Link href="/movies" className="hover:text-blue-400 transition-colors">
              Movies
            </Link>
            
            {isSignedIn && (
              <Link href="/bookings" className="hover:text-blue-400 transition-colors">
                My Bookings
              </Link>
            )}

            {isSignedIn && (
              <Link href="/admin" className="hover:text-blue-400 transition-colors">
                Admin
              </Link>
            )}

            <div className="flex items-center space-x-2">
              {isSignedIn ? (
                <UserButton />
              ) : (
                <>
                  <Link href="/sign-in">
                    <Button variant="outline" size="sm">
                      Sign In
                    </Button>
                  </Link>
                  <Link href="/sign-up">
                    <Button size="sm">
                      Sign Up
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}