'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Film, Calendar, Ticket, BarChart3, Settings } from 'lucide-react';

const adminRoutes = [
  {
    name: 'Dashboard',
    href: '/admin',
    icon: BarChart3,
  },
  {
    name: 'Movies',
    href: '/admin/movies',
    icon: Film,
  },
  {
    name: 'Shows',
    href: '/admin/shows',
    icon: Calendar,
  },
  {
    name: 'Bookings',
    href: '/admin/bookings',
    icon: Ticket,
  },
  {
    name: 'Settings',
    href: '/admin/settings',
    icon: Settings,
  },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white shadow-sm border-r">
      <div className="p-6">
        <h2 className="text-lg font-semibold text-gray-800">Admin Panel</h2>
      </div>
      
      <nav className="px-4 pb-6">
        <ul className="space-y-2">
          {adminRoutes.map((route) => {
            const isActive = pathname === route.href;
            
            return (
              <li key={route.href}>
                <Link
                  href={route.href}
                  className={cn(
                    'flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors',
                    isActive
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                  )}
                >
                  <route.icon className="h-5 w-5" />
                  <span>{route.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}