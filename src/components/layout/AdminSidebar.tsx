"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Package, Users, Shield, LogOut, Package2, ChevronRight,
  ChevronLeft, Menu, X, Settings as SettingsIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { clearAuth, getStoredUser } from "@/lib/auth";
import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { Separator } from "@/components/ui/separator";
import { useMounted } from "@/hooks/useMounted";
import { useLogout } from "@/api/auth";
import { LogoutConfirmDialog } from "@/components/common/LogoutConfirmDialog";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true, testId: "nav-dashboard" },
  { href: "/admin/cargo", label: "Cargo", icon: Package, permission: "cargo:read", testId: "nav-cargo" },
  { href: "/admin/users", label: "Users", icon: Users, permission: "users:read", testId: "nav-users" },
  { href: "/admin/permissions", label: "Permissions", icon: Shield, permission: "permissions:manage", testId: "nav-permissions" },
  { href: "/admin/settings", label: "Settings", icon: SettingsIcon, testId: "nav-settings" },
];

const COLLAPSED_KEY = "cargo_sidebar_collapsed";

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const mounted = useMounted();
  const user = mounted ? getStoredUser() : null;
  const logoutMutation = useLogout();
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Desktop collapse state (persisted to localStorage)
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem(COLLAPSED_KEY);
    if (stored === "true") setCollapsed(true);
  }, []);
  const toggleCollapsed = () => {
    setCollapsed((c) => {
      const next = !c;
      if (typeof window !== "undefined") window.localStorage.setItem(COLLAPSED_KEY, String(next));
      return next;
    });
  };

  // Mobile sheet state - close on route change
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => { setMobileOpen(false); }, [pathname]);
  // Close on Escape for accessibility
  useEffect(() => {
    if (!mobileOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setMobileOpen(false); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [mobileOpen]);
  // Lock body scroll while open
  useEffect(() => {
    if (mobileOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const handleConfirmLogout = async () => {
    setConfirmOpen(false);
    await logoutMutation.mutate();
  };

  const renderLink = (item: typeof navItems[number], onClick?: () => void) => {
    const Icon = item.icon;
    const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
    const link = (
      <Link
        key={item.href}
        href={item.href}
        onClick={onClick}
        data-testid={item.testId}
        title={collapsed ? item.label : undefined}
        className={cn(
          "flex items-center gap-3 rounded-md text-sm font-medium transition-colors",
          collapsed ? "justify-center px-2 py-2.5" : "px-3 py-2",
          isActive
            ? "bg-primary text-primary-foreground shadow-soft"
            : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        )}
      >
        <Icon className="h-4 w-4 shrink-0" />
        {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
        {!collapsed && isActive && <ChevronRight className="h-3.5 w-3.5" />}
      </Link>
    );
    if (item.permission) {
      return (
        <PermissionGuard key={item.href} permission={item.permission}>
          {link}
        </PermissionGuard>
      );
    }
    return link;
  };

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden sticky top-0 z-30 border-b bg-card">
        <div className="flex items-center justify-between px-4 h-14">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-brand-gradient p-1.5 rounded-md">
              <Package2 className="h-4 w-4 text-white" />
            </div>
            <span className="font-display font-bold">Cargo Tracker</span>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            data-testid="mobile-menu-button"
          >
            <Menu className="h-5 w-5 mr-1" />
            Menu
          </Button>
        </div>
      </div>

      {/* Mobile sheet overlay + panel */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50" data-testid="mobile-sheet">
          <div
            className="absolute inset-0 bg-black/50 animate-in fade-in-0"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside
            className="absolute left-0 top-0 bottom-0 w-[85%] max-w-sm bg-card shadow-elevated flex flex-col animate-in slide-in-from-left-full"
            role="dialog"
            aria-label="Navigation menu"
          >
            <div className="flex items-center justify-between px-4 h-14 border-b shrink-0">
              <div className="flex items-center gap-2">
                <div className="bg-brand-gradient p-1.5 rounded-md">
                  <Package2 className="h-4 w-4 text-white" />
                </div>
                <span className="font-display font-bold">Cargo Tracker</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                data-testid="mobile-sheet-close"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {navItems.map((item) => renderLink(item, () => setMobileOpen(false)))}
            </nav>
            <div className="border-t p-4 bg-card shrink-0" data-testid="sidebar-footer">
              {user && (
                <div className="mb-3 text-sm space-y-0.5">
                  <div className="font-medium truncate" data-testid="sidebar-user-name">{user.name}</div>
                  <div className="text-xs text-muted-foreground truncate" data-testid="sidebar-user-email">{user.email}</div>
                  <div className="inline-flex items-center gap-1 mt-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded">
                      {user.role}
                    </span>
                  </div>
                </div>
              )}
              <Separator className="my-2" />
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setConfirmOpen(true)}
                data-testid="sidebar-logout-button"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop sidebar (sticky, collapsible) */}
      <aside
        className={cn(
          "hidden md:flex shrink-0 flex-col border-r bg-card sticky top-0 h-screen transition-[width] duration-200",
          collapsed ? "w-16" : "w-64"
        )}
        data-testid="admin-sidebar"
      >
        <div className="flex items-center gap-2 px-4 h-16 border-b shrink-0">
          <div className="bg-brand-gradient p-2 rounded-lg shadow-soft shrink-0">
            <Package2 className="h-5 w-5 text-white" />
          </div>
          {!collapsed && <span className="font-display font-bold text-lg truncate">Cargo Tracker</span>}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleCollapsed}
            className={cn("ml-auto h-8 w-8", collapsed && "ml-0")}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            data-testid="sidebar-collapse-button"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
          {navItems.map((item) => renderLink(item))}
        </nav>

        <div className="border-t bg-card p-3 shrink-0" data-testid="sidebar-footer">
          {user && !collapsed && (
            <div className="mb-3 text-sm space-y-0.5">
              <div className="font-medium truncate" data-testid="sidebar-user-name">{user.name}</div>
              <div className="text-xs text-muted-foreground truncate" data-testid="sidebar-user-email">{user.email}</div>
              <div className="inline-flex items-center gap-1 mt-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded">
                  {user.role}
                </span>
              </div>
            </div>
          )}
          <Separator className="my-2" />
          <Button
            variant="ghost"
            size={collapsed ? "icon" : "default"}
            className={cn("w-full", !collapsed && "justify-start")}
            onClick={() => setConfirmOpen(true)}
            data-testid="sidebar-logout-button"
            title="Logout"
          >
            <LogOut className={cn("h-4 w-4", !collapsed && "mr-2")} />
            {!collapsed && "Logout"}
          </Button>
        </div>
      </aside>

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
