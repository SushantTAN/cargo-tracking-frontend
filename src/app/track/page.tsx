"use client";
import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/common/FormInput";
import { trackCargoSchema, TrackCargoInput } from "@/validations/auth";
import { useCargoByTracking } from "@/api/cargo";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { CargoStatusBadge } from "@/components/cargo/CargoStatusBadge";
import { Search, ArrowLeft, Package, MapPin, Calendar } from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import { CARGO_STATUS_LABELS } from "@/lib/cargo-constants";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function TrackPage() {
  const [searchTerm, setSearchTerm] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<TrackCargoInput>({
    resolver: yupResolver(trackCargoSchema),
    defaultValues: { trackingNumber: "" },
  });

  const { data, isLoading, isError, error, refetch } = useCargoByTracking(searchTerm || undefined, !!searchTerm);

  const onSubmit = (data: TrackCargoInput) => {
    setSearchTerm(data.trackingNumber.trim());
  };

  return (
    <div className="min-h-screen bg-muted/30 py-8 px-4">
      <div className="container mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link href="/login" className="text-sm text-primary hover:underline">
            Sign In
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Track Your Cargo
            </CardTitle>
            <CardDescription>Enter your tracking number to see the current status</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="flex gap-2" data-testid="track-form">
              <div className="flex-1">
                <FormInput
                  label="Tracking Number"
                  placeholder="e.g. CT-DEMO-001"
                  {...register("trackingNumber")}
                  error={errors.trackingNumber}
                />
              </div>
              <div className="pt-8">
                <Button type="submit" disabled={isLoading} data-testid="track-submit">
                  {isLoading ? <LoadingSpinner /> : "Track"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {searchTerm && isLoading && (
          <Card>
            <CardContent className="py-10">
              <LoadingSpinner label="Searching..." />
            </CardContent>
          </Card>
        )}

        {searchTerm && isError && (
          <ErrorMessage
            title="Cargo not found"
            message={`No cargo found with tracking number "${searchTerm}". Please check the number and try again.`}
            onRetry={() => refetch()}
          />
        )}

        {data && (
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    {data.title}
                  </CardTitle>
                  <CardDescription className="font-mono mt-1">
                    {data.trackingNumber}
                  </CardDescription>
                </div>
                <CargoStatusBadge status={data.currentStatus} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.description && (
                <p className="text-sm text-muted-foreground">{data.description}</p>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="font-medium">Sender</div>
                  <div className="text-muted-foreground">{data.senderName}</div>
                </div>
                <div>
                  <div className="font-medium">Receiver</div>
                  <div className="text-muted-foreground">{data.receiverName}</div>
                </div>
                <div>
                  <div className="font-medium">Origin</div>
                  <div className="text-muted-foreground">{data.origin}</div>
                </div>
                <div>
                  <div className="font-medium">Destination</div>
                  <div className="text-muted-foreground">{data.destination}</div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">Status History</h3>
                {data.statusUpdates && data.statusUpdates.length > 0 ? (
                  <div className="space-y-3">
                    {data.statusUpdates.map((u, idx) => (
                      <div key={u.id} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className={`w-3 h-3 rounded-full ${idx === 0 ? "bg-primary" : "bg-muted"}`} />
                          {idx < data.statusUpdates!.length - 1 && (
                            <div className="w-0.5 flex-1 bg-border my-1" />
                          )}
                        </div>
                        <div className="flex-1 pb-3">
                          <div className="flex items-center gap-2">
                            <CargoStatusBadge status={u.status} />
                            <span className="text-xs text-muted-foreground">
                              {formatDateTime(u.createdAt)}
                            </span>
                          </div>
                          {u.note && <p className="text-sm mt-1">{u.note}</p>}
                          {u.locationText && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                              <MapPin className="h-3 w-3" />
                              {u.locationText}
                              {u.latitude != null && u.longitude != null && (
                                <span className="ml-2 font-mono">
                                  ({u.latitude.toFixed(4)}, {u.longitude.toFixed(4)})
                                </span>
                              )}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Alert>
                    <Calendar className="h-4 w-4" />
                    <AlertDescription>No status updates yet for this cargo.</AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
