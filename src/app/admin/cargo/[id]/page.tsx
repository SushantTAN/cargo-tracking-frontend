"use client";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useCargoById, useStatusUpdates } from "@/api/cargo";
import { SkeletonDetailPage } from "@/components/ui/skeleton";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CargoStatusBadge } from "@/components/cargo/CargoStatusBadge";
import { ArrowLeft, MapPin, Calendar, User, Pencil, Weight, Mail, Phone, Package, DollarSign } from "lucide-react";
import { formatDateTime, formatDate } from "@/lib/utils";
import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { Separator } from "@/components/ui/separator";

export default function CargoDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();

  const { data: cargo, isLoading, isError, refetch } = useCargoById(id);
  const { data: statusUpdates } = useStatusUpdates(id);

  if (isLoading) return <SkeletonDetailPage />;
  if (isError || !cargo) return <ErrorMessage message="Cargo not found" onRetry={() => refetch()} />;

  const isPending = cargo.currentStatus === "PENDING";

  return (
    <div className="space-y-6">
      <Link href="/admin/cargo" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground w-fit">
        <ArrowLeft className="h-4 w-4" />
        Back to Cargo
      </Link>

      <Card className="shadow-soft overflow-hidden">
        <div className="h-1 bg-brand-gradient" />
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle className="font-display">{cargo.title}</CardTitle>
              <CardDescription className="font-mono">{cargo.trackingNumber}</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <CargoStatusBadge status={cargo.currentStatus} />
              {isPending && (
                <PermissionGuard permission="cargo:update">
                  <Button
                    onClick={() => router.push(`/admin/cargo/${cargo.id}/edit`)}
                    variant="outline"
                    size="sm"
                    data-testid="cargo-edit-button"
                  >
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit (Pending only)
                  </Button>
                </PermissionGuard>
              )}
              <PermissionGuard permission="cargo:update">
                <Button asChild variant="default" size="sm">
                  <Link href={`/admin/cargo/${cargo.id}/status`} data-testid="cargo-update-status-button">
                    Update Status
                  </Link>
                </Button>
              </PermissionGuard>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {cargo.description && (
            <p className="text-sm text-muted-foreground">{cargo.description}</p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="font-medium text-muted-foreground text-xs uppercase tracking-wider">Sender</div>
              <div className="mt-1">{cargo.senderName}</div>
              {cargo.senderEmail && (
                <div className="text-muted-foreground text-xs flex items-center gap-1 mt-0.5">
                  <Mail className="h-3 w-3" /> {cargo.senderEmail}
                </div>
              )}
              {cargo.senderContact && (
                <div className="text-muted-foreground text-xs flex items-center gap-1 mt-0.5">
                  <Phone className="h-3 w-3" /> {cargo.senderContact}
                </div>
              )}
            </div>
            <div>
              <div className="font-medium text-muted-foreground text-xs uppercase tracking-wider">Receiver</div>
              <div className="mt-1">{cargo.receiverName}</div>
              {cargo.receiverEmail && (
                <div className="text-muted-foreground text-xs flex items-center gap-1 mt-0.5">
                  <Mail className="h-3 w-3" /> {cargo.receiverEmail}
                </div>
              )}
              {cargo.receiverContact && (
                <div className="text-muted-foreground text-xs flex items-center gap-1 mt-0.5">
                  <Phone className="h-3 w-3" /> {cargo.receiverContact}
                </div>
              )}
            </div>
            <div>
              <div className="font-medium text-muted-foreground text-xs uppercase tracking-wider">Weight / Price</div>
              <div className="mt-1 flex items-center gap-3">
                {cargo.weight != null ? (
                  <span className="inline-flex items-center gap-1"><Weight className="h-3.5 w-3.5 text-muted-foreground" /> {cargo.weight} kg</span>
                ) : (
                  <span className="text-muted-foreground">No weight</span>
                )}
                {cargo.price != null ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-green-700 dark:text-green-400">
                    <DollarSign className="h-3.5 w-3.5" /> {cargo.price.toLocaleString()}
                  </span>
                ) : (
                  <span className="text-muted-foreground">No price</span>
                )}
              </div>
            </div>
            <div>
              <div className="font-medium text-muted-foreground text-xs uppercase tracking-wider">Origin</div>
              <div className="mt-1">{cargo.origin}</div>
            </div>
            <div>
              <div className="font-medium text-muted-foreground text-xs uppercase tracking-wider">Destination</div>
              <div className="mt-1">{cargo.destination}</div>
            </div>
            <div>
              <div className="font-medium text-muted-foreground text-xs uppercase tracking-wider">Customer</div>
              <div className="mt-1">
                {cargo.customer ? `${cargo.customer.name}` : <span className="text-muted-foreground">—</span>}
              </div>
            </div>
            <div>
              <div className="font-medium text-muted-foreground text-xs uppercase tracking-wider">Created By</div>
              <div className="mt-1">{cargo.createdBy ? cargo.createdBy.name : "—"}</div>
            </div>
            <div>
              <div className="font-medium text-muted-foreground text-xs uppercase tracking-wider">Entry Date</div>
              <div className="mt-1 flex items-center gap-1">
                <Package className="h-3 w-3 text-muted-foreground" />
                {formatDate(cargo.entryDate)}
              </div>
            </div>
            <div>
              <div className="font-medium text-muted-foreground text-xs uppercase tracking-wider">Created At</div>
              <div className="mt-1">{formatDateTime(cargo.createdAt)}</div>
            </div>
            <div>
              <div className="font-medium text-muted-foreground text-xs uppercase tracking-wider">Updated At</div>
              <div className="mt-1">{formatDateTime(cargo.updatedAt)}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Status History
          </CardTitle>
          <CardDescription>{statusUpdates?.length || 0} update(s) recorded</CardDescription>
        </CardHeader>
        <CardContent>
          {statusUpdates && statusUpdates.length > 0 ? (
            <div className="space-y-3">
              {statusUpdates.map((u, idx) => (
                <div key={u.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full ${idx === 0 ? "bg-primary" : "bg-muted"}`} />
                    {idx < statusUpdates.length - 1 && (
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
