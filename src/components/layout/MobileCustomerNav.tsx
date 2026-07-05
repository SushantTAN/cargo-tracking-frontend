"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Package,
  User,
  LogOut,
  Package2,
  Settings as SettingsIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { getStoredUser } from "@/lib/auth";
import { useMounted } from "@/hooks/useMounted";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useLogout } from "@/api/auth";
import { LogoutConfirmDialog } from "@/components/common/LogoutConfirmDialog";

const navItems = [
  {
    href: "/customer",
    label: "Dashboard",
    icon: LayoutDashboard,
    exact: true,
    testId: "mobile-nav-dashboard",
  },
  {
    href: "/customer/cargo",
    label: "My Cargo",
    icon: Package,
    testId: "mobile-nav-cargo",
  },
  {
    href: "/customer/profile",
    label: "Profile",
    icon: User,
    testId: "mobile-nav-profile",
  },
  {
    href: "/customer/settings",
    label: "Settings",
    icon: SettingsIcon,
    testId: "mobile-nav-settings",
  },
];

export function MobileCustomerNav() {
  const pathname = usePathname();
  const mounted = useMounted();
  const user = mounted ? getStoredUser() : null;

  const logoutMutation = useLogout();

  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleConfirmLogout = async () => {
    setConfirmOpen(false);
    await logoutMutation.mutate();
  };

  return (
    <>
      <div className="md:hidden border-b bg-card sticky top-0 z-30">
        <div className="flex items-center justify-between px-4 py-3">
          <Link href="/customer" className="flex items-center gap-2">
            <div className="bg-brand-gradient p-1.5 rounded-md">
              <Package2 className="h-4 w-4 text-white" />
            </div>
            <span className="font-display font-bold">Cargo Tracker</span>
          </Link>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setOpen((prev) => !prev)}
            data-testid="mobile-customer-menu-button"
          >
            {open ? "Close" : "Menu"}
          </Button>
        </div>

        {open && (
          <nav className="border-t px-2 py-2 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  data-testid={item.testId}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-soft"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}

            {user && (
              <div
                className="px-3 py-2 text-xs text-muted-foreground border-t mt-2 pt-2"
                data-testid="mobile-customer-user"
              >
                <div className="font-medium text-foreground truncate">
                  {user.name}
                </div>
                <div className="truncate">{user.email}</div>
                <div className="mt-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded">
                    {user.role}
                  </span>
                </div>
              </div>
            )}

            <Separator className="my-2" />

            <Button
              variant="outline"
              className="w-full mt-2 justify-start"
              onClick={() => {
                setOpen(false);
                setConfirmOpen(true);
              }}
              disabled={logoutMutation.isPending}
              data-testid="mobile-customer-logout-button"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </nav>
        )}
      </div>

      <LogoutConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        onConfirm={handleConfirmLogout}
        isLoading={logoutMutation.isPending}
        userName={user?.name}
      />
    </>
  );
}