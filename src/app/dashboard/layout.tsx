
'use client';

import { useState, cloneElement, Children, isValidElement } from 'react';
import { UserNav } from '@/components/user-nav';
import { FridgeIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Assistant } from '@/components/assistant';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Bot,
  LayoutGrid,
  MapPin,
  Package,
  PanelLeft,
  Power,
  Settings,
  Thermometer,
  TriangleAlert,
  DoorOpen,
  Snowflake,
  Lightbulb,
  ShoppingCart,
  Database,
} from 'lucide-react';
import type { Alert } from '@/lib/types';
import { AlertsProvider } from '@/context/alerts-context';


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const navItems = [
    {
      href: '/dashboard',
      label: 'Dashboard',
      icon: LayoutGrid,
    },
    {
      href: '/dashboard/inventory',
      label: 'Inventory',
      icon: Package,
    },
    {
      href: '/dashboard/food-locations',
      label: 'Food Locations',
      icon: MapPin,
    },
    {
      href: '/dashboard/shopping-list',
      label: 'Shopping List',
      icon: ShoppingCart,
    },
    {
      href: '/dashboard/temperature',
      label: 'Temperature',
      icon: Thermometer,
    },
    {
      href: '/dashboard/energy',
      label: 'Energy',
      icon: Power,
    },
    {
      href: '/dashboard/health-hub',
      label: 'Health Hub',
      icon: Bot,
    },
    {
      href: '/dashboard/alerts',
      label: 'System Alerts',
      icon: TriangleAlert,
    },
    {
      href: '/dashboard/settings',
      label: 'Settings',
      icon: Settings,
    },
  ];

  return (
    <AlertsProvider>
        <div className="grid min-h-screen w-full">
          <div className="flex flex-col">
            <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
              <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    className="shrink-0"
                  >
                     <FridgeIcon className="h-6 w-6 text-primary" />
                     <span className="ml-2 font-semibold">FridgeFriend</span>
                    <span className="sr-only">Toggle navigation menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="flex flex-col">
                  <SheetHeader>
                      <SheetTitle>
                         <Link
                            href="#"
                            className="flex items-center gap-2 text-lg font-semibold mb-4"
                          >
                            <FridgeIcon className="h-6 w-6 text-primary" />
                            <span>FridgeFriend</span>
                          </Link>
                      </SheetTitle>
                  </SheetHeader>
                  <nav className="grid gap-2 text-lg font-medium">
                    {navItems.map(({ href, label, icon: Icon }) => (
                      <Link
                        key={label}
                        href={href}
                        onClick={() => setIsSheetOpen(false)}
                        className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
                      >
                        <Icon className="h-5 w-5" />
                        {label}
                      </Link>
                    ))}
                  </nav>
                </SheetContent>
              </Sheet>

              <div className="w-full flex-1"></div>

              <UserNav />
            </header>
            <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-background">
              {children}
            </main>
          </div>
          <Assistant />
        </div>
    </AlertsProvider>
  );
}
