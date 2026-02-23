import { Link, useRouterState } from '@tanstack/react-router';
import { LayoutDashboard, MapPin, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Navigation() {
  const router = useRouterState();
  const currentPath = router.location.pathname;

  const links = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/add-visit', label: 'Add Visit', icon: Plus },
    { to: '/map', label: 'Map', icon: MapPin },
  ];

  return (
    <nav className="border-b bg-card">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg">P</span>
              </div>
              <span className="font-bold text-xl hidden sm:inline">Party Hub</span>
            </Link>

            <div className="flex gap-1">
              {links.map((link) => {
                const Icon = link.icon;
                const isActive = currentPath === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{link.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
