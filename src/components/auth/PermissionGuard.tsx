"use client";
import { useMe } from "@/api/auth";
import { getStoredUser } from "@/lib/auth";
import { useMounted } from "@/hooks/useMounted";

interface PermissionGuardProps {
  permission: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function PermissionGuard({ permission, fallback = null, children }: PermissionGuardProps) {
  const mounted = useMounted();
  const stored = mounted ? getStoredUser() : null;
  const { data } = useMe(!!stored);

  // Before mount: render children optimistically; once mounted we re-evaluate.
  // (Server and first client render match because both return children.)
  if (!mounted) return <>{children}</>;

  const user = data || stored;
  if (!user) return <>{fallback}</>;

  if (user.role === "ADMIN") return <>{children}</>;

  const permissions = user.permissions || [];
  if (permissions.includes(permission)) return <>{children}</>;

  return <>{fallback}</>;
}
