"use client";
import { CustomerSidebar } from "@/components/layout/CustomerSidebar";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { MobileAdminNav } from "@/components/layout/MobileAdminNav";
import { MobileCustomerNav } from "@/components/layout/MobileCustomerNav";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={["CUSTOMER"]}>
      <div className="flex min-h-screen bg-muted/30">
        <CustomerSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <MobileCustomerNav />
          <main className="flex-1 p-4 md:p-6 overflow-x-hidden" data-testid="customer-main">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
