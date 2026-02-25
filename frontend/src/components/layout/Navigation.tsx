import { useState } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { LayoutDashboard, MapPin, Plus, Settings, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import AddPartyDrawer from '../party/AddPartyDrawer';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';

export default function Navigation() {
  const router = useRouterState();
  const currentPath = router.location.pathname;
  const [isAddPartyOpen, setIsAddPartyOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const links = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/add-visit', label: 'Add Visit', icon: Plus },
    { to: '/map', label: 'Map', icon: MapPin },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <>
      <button
        onClick={() => {
          setIsAddPartyOpen(true);
          if (mobile) setIsMobileMenuOpen(false);
        }}
        className={cn(
          'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors min-h-[44px] bg-green-600 hover:bg-green-700 text-white',
          mobile && 'w-full justify-start'
        )}
      >
        <Plus className="h-4 w-4" />
        <span>Add Party</span>
      </button>
      {links.map((link) => {
        const Icon = link.icon;
        const isActive = currentPath === link.to;
        return (
          <Link
            key={link.to}
            to={link.to}
            onClick={() => mobile && setIsMobileMenuOpen(false)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors min-h-[44px]',
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-accent',
              mobile && 'w-full justify-start'
            )}
          >
            <Icon className="h-4 w-4" />
            <span>{link.label}</span>
          </Link>
        );
      })}
    </>
  );

  return (
    <>
      <nav className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary text-primary-foreground font-bold text-lg">
                P
              </div>
              <span className="hidden sm:inline-block font-bold text-lg">Party Hub</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-2">
              <NavLinks />
            </div>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden min-h-[44px] min-w-[44px]"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Sheet */}
      <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
        <SheetContent side="right" className="w-[280px] sm:w-[320px]">
          <SheetHeader>
            <SheetTitle>Menu</SheetTitle>
          </SheetHeader>
          <div className="flex flex-col space-y-3 mt-6">
            <NavLinks mobile />
          </div>
        </SheetContent>
      </Sheet>

      <AddPartyDrawer open={isAddPartyOpen} onOpenChange={setIsAddPartyOpen} />
    </>
  );
}
