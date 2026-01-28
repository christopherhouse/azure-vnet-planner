'use client';

import Link from 'next/link';
import { Network } from 'lucide-react';
import { ThemeToggle } from './theme-toggle';

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <Link href="/" className="flex items-center space-x-2">
          <Network className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg">Azure VNet Planner</span>
        </Link>
        
        <div className="flex flex-1 items-center justify-end space-x-2">
          <nav className="flex items-center space-x-4">
            <Link 
              href="/" 
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              Projects
            </Link>
            <Link 
              href="/docs" 
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              Docs
            </Link>
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
