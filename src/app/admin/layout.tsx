"use client";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { MobileAdminNav } from "@/components/layout/MobileAdminNav";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={["ADMIN", "STAFF"]}>
      <div className="flex min-h-screen bg-muted/30">
        <AdminSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <MobileAdminNav />
          <main className="flex-1 p-4 md:p-6 overflow-x-hidden" data-testid="admin-main">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
