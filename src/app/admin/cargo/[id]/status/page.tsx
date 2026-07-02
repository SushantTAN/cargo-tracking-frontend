"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/common/FormInput";
import { FormTextarea } from "@/components/common/FormTextarea";
import { FormSelect } from "@/components/common/FormSelect";
import { LocationButton } from "@/components/cargo/LocationButton";
import { statusUpdateSchema, StatusUpdateInput } from "@/validations/cargo";
import { useCargoById, useCreateStatusUpdate, getApiErrorMessage, getValidationErrors } from "@/api/cargo";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { SkeletonCard } from "@/components/ui/skeleton";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/toaster";
import { CARGO_STATUSES, CARGO_STATUS_LABELS } from "@/lib/cargo-constants";

export default function StatusUpdatePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;
  const [serverError, setServerError] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: cargo, isLoading } = useCargoById(id);

  const { register, handleSubmit, formState: { errors }, setError, setValue, watch } = useForm<StatusUpdateInput>({
    resolver: yupResolver(statusUpdateSchema),
    defaultValues: {
      status: undefined,
      note: "",
      latitude: undefined,
      longitude: undefined,
      locationText: "",
    },
  });

  const statusValue = watch("status");

  const createStatusMutation = useCreateStatusUpdate(id || "");

  const handleLocation = (lat: number, lng: number) => {
    setValue("latitude", lat);
    setValue("longitude", lng);
  };

  const onSubmit = async (data: StatusUpdateInput) => {
    if (!id) return;
    setServerError(null);
    try {
      await createStatusMutation.mutateAsync({
        status: data.status as any,
        note: data.note || undefined,
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
        locationText: data.locationText || undefined,
      });
      toast("success", "Status updated successfully");
      router.push(`/admin/cargo/${id}`);
    } catch (error: any) {
      const validationErrors = getValidationErrors(error);
      Object.entries(validationErrors).forEach(([field, msgs]) => {
        setError(field as keyof StatusUpdateInput, { message: (msgs as string[])[0] });
      });
      setServerError(getApiErrorMessage(error));
    }
  };

  if (isLoading) return <SkeletonCard />;
  if (!cargo) return <ErrorMessage message="Cargo not found" />;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <Link href={`/admin/cargo/${id}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground w-fit">
        <ArrowLeft className="h-4 w-4" />
        Back to Cargo
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>Update Cargo Status</CardTitle>
          <CardDescription>
            {cargo.title} &middot; <span className="font-mono">{cargo.trackingNumber}</span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {serverError && <ErrorMessage message={serverError} />}

            <FormSelect
              label="New Status"
              name="status"
              value={statusValue}
              onValueChange={(value) => setValue("status", value as StatusUpdateInput["status"])}
              options={CARGO_STATUSES.map((s) => ({ label: CARGO_STATUS_LABELS[s], value: s }))}
              error={errors.status}
              placeholder="Select a status"
            />

            <FormTextarea
              label="Notes (optional)"
              placeholder="Add any notes about this status update..."
              {...register("note")}
              error={errors.note}
            />

            <FormInput
              label="Location Description (optional)"
              placeholder="e.g. Denver Hub, CO"
              {...register("locationText")}
              error={errors.locationText}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Latitude"
                type="number"
                step="any"
                placeholder="e.g. 39.7392"
                {...register("latitude")}
                error={errors.latitude}
              />
              <FormInput
                label="Longitude"
                type="number"
                step="any"
                placeholder="e.g. -104.9903"
                {...register("longitude")}
                error={errors.longitude}
              />
            </div>

            <div>
              <LocationButton onLocation={handleLocation} />
              <p className="text-xs text-muted-foreground mt-2">
                Click &quot;Use my location&quot; to fill latitude and longitude from your browser&apos;s geolocation.
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={createStatusMutation.isPending}>
                {createStatusMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Update Status"}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.push(`/admin/cargo/${id}`)}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
