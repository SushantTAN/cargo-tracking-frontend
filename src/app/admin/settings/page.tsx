"use client";
import { useEffect, useState } from "react";
import { useMounted } from "@/hooks/useMounted";
import { getStoredUser } from "@/lib/auth";
import { useTheme } from "@/components/ThemeProvider";
import { useLogout } from "@/api/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Sun, Moon, LogOut, User, Settings as SettingsIcon, Mail, Phone, Shield, Calendar } from "lucide-react";
import { SkeletonCard } from "@/components/ui/skeleton";
import { LogoutConfirmDialog } from "@/components/common/LogoutConfirmDialog";
import { Badge } from "@/components/ui/badge";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

function SettingsContent() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const mounted = useMounted();
  const user = mounted ? getStoredUser() : null;
  const { theme, setTheme } = useTheme();
  const logoutMutation = useLogout();

  useEffect(() => { document.title = "Settings · Cargo Tracker"; }, []);

  if (!mounted) {
    return (
      <div className="space-y-6" data-testid="settings-loading">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  const handleLogout = async () => {
    setConfirmOpen(false);
    await logoutMutation.mutate();
  };

  return (
    <div className="space-y-6 max-w-3xl" data-testid="settings-page">
      <div>
        <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight flex items-center gap-2">
          <SettingsIcon className="h-7 w-7 text-primary" />
          Settings
        </h1>
        <p className="text-muted-foreground mt-1">Manage your account and appearance</p>
      </div>

      {/* Profile */}
      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            Profile
          </CardTitle>
          <CardDescription>Your account information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3" data-testid="settings-profile-section">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Name</Label>
              <p className="font-medium mt-1" data-testid="settings-profile-name">{user?.name}</p>
            </div>
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Email</Label>
              <p className="font-medium mt-1 flex items-center gap-1.5" data-testid="settings-profile-email">
                <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                {user?.email}
              </p>
            </div>
            {user?.contact && (
              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Contact</Label>
                <p className="font-medium mt-1 flex items-center gap-1.5" data-testid="settings-profile-contact">
                  <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                  {user.contact}
                </p>
              </div>
            )}
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Role</Label>
              <p className="mt-1">
                <Badge variant={user?.role === "ADMIN" ? "default" : "info"} data-testid="settings-profile-role">
                  <Shield className="mr-1 h-3 w-3" />
                  {user?.role}
                </Badge>
              </p>
            </div>
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Account Status</Label>
              <p className="mt-1">
                <Badge variant={user?.isActive ? "success" : "destructive"} data-testid="settings-profile-active">
                  {user?.isActive ? "Active" : "Inactive"}
                </Badge>
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Appearance / Dark mode */}
      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {theme === "dark" ? <Moon className="h-5 w-5 text-primary" /> : <Sun className="h-5 w-5 text-primary" />}
            Appearance
          </CardTitle>
          <CardDescription>Choose your preferred color theme</CardDescription>
        </CardHeader>
        <CardContent data-testid="settings-appearance-section">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 border rounded-lg">
            <div className="flex items-center gap-3">
              {theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              <div>
                <p className="font-medium">Dark mode</p>
                <p className="text-xs text-muted-foreground">
                  {theme === "dark" ? "Currently using dark theme" : "Currently using light theme"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={theme === "light" ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("light")}
                data-testid="theme-light-button"
              >
                <Sun className="mr-2 h-4 w-4" />
                Light
              </Button>
              <Button
                variant={theme === "dark" ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("dark")}
                data-testid="theme-dark-button"
              >
                <Moon className="mr-2 h-4 w-4" />
                Dark
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Logout */}
      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <LogOut className="h-5 w-5" />
            Session
          </CardTitle>
          <CardDescription>End your current session on this device</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="destructive"
            onClick={() => setConfirmOpen(true)}
            disabled={logoutMutation.isPending}
            data-testid="settings-logout-button"
          >
            <LogOut className="mr-2 h-4 w-4" />
            {logoutMutation.isPending ? "Logging out..." : "Logout"}
          </Button>
        </CardContent>
      </Card>

      <LogoutConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        onConfirm={handleLogout}
        isLoading={logoutMutation.isPending}
        userName={user?.name}
      />
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN", "STAFF"]}>
      <SettingsContent />
    </ProtectedRoute>
  );
}
