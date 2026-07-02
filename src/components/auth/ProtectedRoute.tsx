"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useMe } from "@/api/auth";
import { getHomePathForRole, getStoredUser } from "@/lib/auth";
import { FullPageLoader } from "@/components/common/LoadingSpinner";
import { useMounted } from "@/hooks/useMounted";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Array<"ADMIN" | "STAFF" | "CUSTOMER">;
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const router = useRouter();
  const mounted = useMounted();

  // Read stored user ONLY after mount to keep server and first client
  // render identical (no hydration mismatch).
  const stored = mounted ? getStoredUser() : null;

  // Only enable the auth check after we know the localStorage value.
  const { data, isLoading, isError } = useMe(!!stored);

  useEffect(() => {
    if (!mounted) return; // wait until we know what's in localStorage

    if (!stored) {
      router.replace("/login");
      return;
    }

    if (isError) {
      router.replace("/login");
      return;
    }

    if (data && allowedRoles && !allowedRoles.includes(data.role)) {
      router.replace(getHomePathForRole(data.role));
    }
  }, [mounted, data, isError, stored, allowedRoles, router]);

  // Before mount: identical to server render (just a loader, no role text).
  if (!mounted) return <FullPageLoader />;

  if (!stored) return <FullPageLoader />;
  if (isLoading) return <FullPageLoader label="Verifying session..." />;
  if (!data) return <FullPageLoader />;
  if (allowedRoles && !allowedRoles.includes(data.role)) return <FullPageLoader />;

  return <>{children}</>;
}
