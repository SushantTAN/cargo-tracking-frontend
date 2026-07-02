"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { clearAuth, getStoredUser } from "@/lib/auth";
import { LayoutDashboard, Package, Users, Shield, LogOut, Package2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useMounted } from "@/hooks/useMounted";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/cargo", label: "Cargo", icon: Package },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/permissions", label: "Permissions", icon: Shield },
];

export function MobileAdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const mounted = useMounted();
  const [open, setOpen] = useState(false);
  const user = mounted ? getStoredUser() : null;

  return (
    <div className="md:hidden border-b bg-card">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <Package2 className="h-5 w-5" />
          <span className="font-bold">Cargo Tracker</span>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </Button>
      </div>
      {open && (
        <nav className="border-t px-2 py-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium",
                  isActive ? "bg-primary text-primary-foreground" : "hover:bg-accent"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
          {user && (
            <div className="px-3 py-2 text-xs text-muted-foreground border-t mt-2 pt-2">
              {user.name} &middot; {user.role}
            </div>
          )}
          <Button
            variant="outline"
            className="w-full mt-2"
            onClick={() => { clearAuth(); router.push("/login"); }}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </nav>
      )}
    </div>
  );
}
