"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useCustomerCargoById } from "@/api/customer";
import { SkeletonDetailPage } from "@/components/ui/skeleton";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CargoStatusBadge } from "@/components/cargo/CargoStatusBadge";
import { ArrowLeft, MapPin, Calendar, User } from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

export default function CustomerCargoDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { data: cargo, isLoading, isError, refetch } = useCustomerCargoById(id);

  if (isLoading) return <SkeletonDetailPage />;
  if (isError || !cargo) return <ErrorMessage message="Cargo not found" onRetry={() => refetch()} />;

  return (
    <div className="space-y-6">
      <Link href="/customer/cargo" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground w-fit">
        <ArrowLeft className="h-4 w-4" />
        Back to My Cargo
      </Link>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle>{cargo.title}</CardTitle>
              <CardDescription className="font-mono">{cargo.trackingNumber}</CardDescription>
            </div>
            <CargoStatusBadge status={cargo.currentStatus} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {cargo.description && (
            <p className="text-sm text-muted-foreground">{cargo.description}</p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <div className="font-medium text-muted-foreground">Sender</div>
              <div>{cargo.senderName}</div>
            </div>
            <div>
              <div className="font-medium text-muted-foreground">Receiver</div>
              <div>{cargo.receiverName}</div>
            </div>
            <div>
              <div className="font-medium text-muted-foreground">Origin</div>
              <div>{cargo.origin}</div>
            </div>
            <div>
              <div className="font-medium text-muted-foreground">Destination</div>
              <div>{cargo.destination}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Status History
          </CardTitle>
          <CardDescription>Track how your shipment has progressed</CardDescription>
        </CardHeader>
        <CardContent>
          {cargo.statusUpdates && cargo.statusUpdates.length > 0 ? (
            <div className="space-y-3">
              {cargo.statusUpdates.map((u, idx) => (
                <div key={u.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full ${idx === 0 ? "bg-primary" : "bg-muted"}`} />
                    {idx < cargo.statusUpdates!.length - 1 && (
                      <div className="w-0.5 flex-1 bg-border my-1" />
                    )}
                  </div>
                  <div className="flex-1 pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <CargoStatusBadge status={u.status} />
                      <span className="text-xs text-muted-foreground">{formatDateTime(u.createdAt)}</span>
                    </div>
                    {u.note && <p className="text-sm mt-1">{u.note}</p>}
                    {u.updatedBy && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        <User className="h-3 w-3" />
                        Updated by {u.updatedBy.name}
                      </p>
                    )}
                    {(u.locationText || (u.latitude != null && u.longitude != null)) && (
                      <>
                        <Separator className="my-2" />
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {u.locationText || `${u.latitude?.toFixed(4)}, ${u.longitude?.toFixed(4)}`}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No status updates yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
