"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/common/FormInput";
import { FormTextarea } from "@/components/common/FormTextarea";
import { FormSelect } from "@/components/common/FormSelect";
import { updateCargoSchema, UpdateCargoInput } from "@/validations/cargo";
import { useCargoById, useUpdateCargo, getApiErrorMessage, getValidationErrors } from "@/api/cargo";
import { useAllUsers } from "@/api/users";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { SkeletonDetailPage } from "@/components/ui/skeleton";
import { ArrowLeft, Save, Package } from "lucide-react";
import { useToast } from "@/components/ui/toaster";

export default function CargoEditPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: cargo, isLoading, isError } = useCargoById(id);
  const { data: users } = useAllUsers();
  const updateMutation = useUpdateCargo(id || "");

  const { register, handleSubmit, formState: { errors }, setError, setValue, watch } = useForm<UpdateCargoInput>({
    resolver: yupResolver(updateCargoSchema),
  });

  useEffect(() => {
    if (cargo) {
      setValue("title", cargo.title);
      setValue("description", cargo.description ?? "");
      setValue("weight", cargo.weight ?? undefined);
      setValue("senderName", cargo.senderName);
      setValue("receiverName", cargo.receiverName);
      setValue("receiverEmail", cargo.receiverEmail ?? "");
      setValue("receiverContact", cargo.receiverContact ?? "");
      setValue("origin", cargo.origin);
      setValue("destination", cargo.destination);
      setValue("entryDate", cargo.entryDate ? new Date(cargo.entryDate) : undefined);
      setValue("customerId", cargo.customerId ?? "");
    }
  }, [cargo, setValue]);

  if (isLoading) return <SkeletonDetailPage />;
  if (isError || !cargo) return <ErrorMessage message="Cargo not found" />;

  if (cargo.currentStatus !== "PENDING") {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <Link href={`/admin/cargo/${id}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground w-fit">
          <ArrowLeft className="h-4 w-4" />
          Back to Cargo
        </Link>
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-destructive">Cannot edit cargo</CardTitle>
            <CardDescription>
              Cargo can only be edited while it is in PENDING status. This cargo is currently: <strong>{cargo.currentStatus}</strong>.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href={`/admin/cargo/${id}`}>Back to Cargo</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const customerIdValue = watch("customerId");

  const onSubmit = async (data: UpdateCargoInput) => {
    setServerError(null);
    try {
      const payload: any = {
        title: data.title || undefined,
        description: data.description || undefined,
        weight: typeof data.weight === "number" ? data.weight : undefined,
        senderName: data.senderName || undefined,
        receiverName: data.receiverName || undefined,
        receiverEmail: data.receiverEmail || undefined,
        receiverContact: data.receiverContact || undefined,
        origin: data.origin || undefined,
        destination: data.destination || undefined,
        entryDate: data.entryDate ? new Date(data.entryDate).toISOString() : undefined,
        customerId: data.customerId || undefined,
      };
      await updateMutation.mutateAsync(payload);
      toast("success", "Cargo updated successfully");
      router.push(`/admin/cargo/${id}`);
    } catch (error: any) {
      const validationErrors = getValidationErrors(error);
      Object.entries(validationErrors).forEach(([field, msgs]) => {
        setError(field as keyof UpdateCargoInput, { message: (msgs as string[])[0] });
      });
      setServerError(getApiErrorMessage(error));
    }
  };

  const customerOptions = (users || [])
    .filter((u) => u.role === "CUSTOMER")
    .map((u) => ({ label: `${u.name} (${u.email})`, value: u.id }));

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <Link href={`/admin/cargo/${id}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground w-fit">
        <ArrowLeft className="h-4 w-4" />
        Back to Cargo
      </Link>

      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            Edit Cargo (Pending only)
          </CardTitle>
          <CardDescription>
            Tracking number <span className="font-mono">{cargo.trackingNumber}</span> cannot be changed.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {serverError && <ErrorMessage message={serverError} />}

            <FormInput
              label="Title"
              placeholder="e.g. Electronics Shipment"
              {...register("title")}
              error={errors.title}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Weight (kg) — optional"
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g. 12.5"
                {...register("weight")}
                error={errors.weight}
              />
              <FormInput
                label="Entry date — optional"
                type="date"
                {...register("entryDate")}
                error={errors.entryDate as any}
              />
            </div>

            <FormTextarea
              label="Description (optional)"
              placeholder="Additional details about this shipment..."
              {...register("description")}
              error={errors.description}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput label="Sender Name" {...register("senderName")} error={errors.senderName} />
              <FormInput label="Receiver Name" {...register("receiverName")} error={errors.receiverName} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Receiver Email (optional)"
                type="email"
                {...register("receiverEmail")}
                error={errors.receiverEmail}
              />
              <FormInput
                label="Receiver Contact (optional)"
                placeholder="e.g. +1-555-0123"
                {...register("receiverContact")}
                error={errors.receiverContact}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Origin"
                placeholder="e.g. New York, NY"
                {...register("origin")}
                error={errors.origin}
              />
              <FormInput
                label="Destination"
                placeholder="e.g. Los Angeles, CA"
                {...register("destination")}
                error={errors.destination}
              />
            </div>

            <FormSelect
              label="Assign to Customer (optional)"
              name="customerId"
              value={customerIdValue || ""}
              onValueChange={(v) => setValue("customerId", v)}
              options={[{ label: "— No customer assigned —", value: "" }, ...customerOptions]}
              placeholder="Select customer"
            />

            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={updateMutation.isPending} className="bg-brand-gradient hover:opacity-90 border-0">
                {updateMutation.isPending ? "Saving..." : (<><Save className="mr-2 h-4 w-4" /> Save Changes</>)}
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
