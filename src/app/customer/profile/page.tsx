"use client";
import { useCustomerProfile } from "@/api/customer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SkeletonCard } from "@/components/ui/skeleton";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { formatDate } from "@/lib/utils";
import { User, Mail, Calendar, Package } from "lucide-react";

export default function CustomerProfilePage() {
  const { data: profile, isLoading, isError } = useCustomerProfile();

  if (isLoading) return <SkeletonCard />;
  if (isError || !profile) return <ErrorMessage message="Failed to load profile" />;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {profile.name}
          </CardTitle>
          <CardDescription>Customer account</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-start gap-2">
              <Mail className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div>
                <div className="font-medium text-muted-foreground">Email</div>
                <div>{profile.email}</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <User className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div>
                <div className="font-medium text-muted-foreground">Role</div>
                <div>{profile.role}</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Package className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div>
                <div className="font-medium text-muted-foreground">Total Cargo</div>
                <div>{profile.totalCargo}</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Calendar className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div>
                <div className="font-medium text-muted-foreground">Member Since</div>
                <div>{formatDate(profile.createdAt)}</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
