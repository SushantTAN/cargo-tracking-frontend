"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/common/FormInput";
import { FormTextarea } from "@/components/common/FormTextarea";
import { Select } from "@/components/common/Select";
import { DatePicker } from "@/components/common/DatePicker";
import { createCargoSchema, CreateCargoInput } from "@/validations/cargo";
import { useCreateCargo, getApiErrorMessage, getValidationErrors } from "@/api/cargo";
import { useAllUsers } from "@/api/users";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { ArrowLeft, Package, Save, Loader2, User } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/ui/toaster";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

function NewCargoForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const { toast } = useToast();

  const { register, handleSubmit, formState: { errors }, setError, setValue, watch } = useForm<CreateCargoInput>({
    resolver: yupResolver(createCargoSchema),
    defaultValues: {
      trackingNumber: "",
      title: "",
      description: "",
      senderName: "",
      senderEmail: "",
      senderContact: "",
      receiverName: "",
      receiverEmail: "",
      receiverContact: "",
      origin: "",
      destination: "",
      customerId: "",
    },
  });

  const { data: users } = useAllUsers();
  const createMutation = useCreateCargo();
  const customerIdValue = watch("customerId");
  const entryDateValue = watch("entryDate");

  const today = new Date().toISOString().slice(0, 10);

  // Track which fields were auto-filled from customer so we don't clobber user edits.
  const [autoFilled, setAutoFilled] = useState<{ name?: boolean; email?: boolean; contact?: boolean }>({});

  // When the selected customer changes, prefill sender name/email/contact (only
  // if the user hasn't manually edited them).
  useEffect(() => {
    if (!customerIdValue) return;
    const selectedCustomer = (users || []).find((u) => u.id === customerIdValue);
    if (!selectedCustomer) return;
    if (!autoFilled.name) {
      setValue("senderName", selectedCustomer.name);
      setAutoFilled((f) => ({ ...f, name: true }));
    }
    if (selectedCustomer.email && !autoFilled.email) {
      setValue("senderEmail", selectedCustomer.email);
      setAutoFilled((f) => ({ ...f, email: true }));
    }
    if (selectedCustomer.contact && !autoFilled.contact) {
      setValue("senderContact", selectedCustomer.contact);
      setAutoFilled((f) => ({ ...f, contact: true }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerIdValue, users]);

  // If user types into the auto-filled fields manually, mark them as edited so
  // future customer changes don't clobber them.
  const handleSenderNameChange = (v: string) => {
    setValue("senderName", v);
    setAutoFilled((f) => (f.name ? { ...f, name: false } : f));
  };
  const handleSenderEmailChange = (v: string) => {
    setValue("senderEmail", v);
    setAutoFilled((f) => (f.email ? { ...f, email: false } : f));
  };
  const handleSenderContactChange = (v: string) => {
    setValue("senderContact", v);
    setAutoFilled((f) => (f.contact ? { ...f, contact: false } : f));
  };

  const customerOptions = (users || [])
    .filter((u) => u.role === "CUSTOMER")
    .map((u) => ({ label: `${u.name} (${u.email})`, value: u.id }));

  const onSubmit = async (data: CreateCargoInput) => {
    setServerError(null);
    try {
      const payload: any = {
        trackingNumber: data.trackingNumber || undefined,
        title: data.title,
        description: data.description || undefined,
        weight: typeof data.weight === "number" ? data.weight : undefined,
        price: typeof data.price === "number" ? data.price : undefined,
        senderName: data.senderName,
        senderEmail: data.senderEmail || undefined,
        senderContact: data.senderContact || undefined,
        receiverName: data.receiverName,
        receiverEmail: data.receiverEmail || undefined,
        receiverContact: data.receiverContact || undefined,
        origin: data.origin,
        destination: data.destination,
        entryDate: data.entryDate ? new Date(data.entryDate).toISOString() : undefined,
        customerId: data.customerId || undefined,
      };
      const created = await createMutation.mutateAsync(payload);
      toast("success", "Cargo created successfully");
      router.push(`/admin/cargo/${created.id}`);
    } catch (error: any) {
      const validationErrors = getValidationErrors(error);
      Object.entries(validationErrors).forEach(([field, msgs]) => {
        setError(field as keyof CreateCargoInput, { message: (msgs as string[])[0] });
      });
      setServerError(getApiErrorMessage(error));
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <Link href="/admin/cargo" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground w-fit">
        <ArrowLeft className="h-4 w-4" />
        Back to Cargo
      </Link>

      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            Create New Cargo
          </CardTitle>
          <CardDescription>
            Tracking number is auto-generated if left blank. Pick a customer to prefill sender fields.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {serverError && <ErrorMessage message={serverError} />}

            {/* === Row 1: Tracking # + Customer (in 2nd place as requested) === */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Tracking Number (optional)"
                placeholder="Auto-generated if left blank (e.g. CT-LXYZ-A4F2)"
                {...register("trackingNumber")}
                error={errors.trackingNumber}
                helperText="Leave blank to auto-generate. Must be unique."
                data-testid="cargo-tracking-input"
              />
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-muted-foreground" />
                  Assign Customer (optional)
                </label>
                <Select
                  options={[{ label: "— No customer assigned —", value: "" }, ...customerOptions]}
                  value={customerIdValue || ""}
                  onValueChange={(v) => setValue("customerId", v)}
                  placeholder="Select customer"
                  testId="cargo-customer-select"
                />
                <p className="text-xs text-muted-foreground">
                  Selecting a customer prefills sender name, email, and contact below.
                </p>
              </div>
            </div>

            {/* === Row 2: Title === */}
            <FormInput
              label="Title"
              placeholder="e.g. Electronics Shipment"
              {...register("title")}
              error={errors.title}
            />

            {/* === Row 3: Sender (auto-filled from customer) === */}
            <div className="border rounded-lg p-4 bg-accent/20 space-y-3">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-primary" />
                <div className="text-sm font-semibold">Sender Details</div>
                {Object.values(autoFilled).some(Boolean) && (
                  <span className="text-[10px] uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded">
                    Auto-filled from customer
                  </span>
                )}
              </div>
              <FormInput
                label="Sender Name"
                placeholder="e.g. Tech Corp"
                {...register("senderName", {
                  onChange: (e) => handleSenderNameChange(e.target.value),
                })}
                error={errors.senderName}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <FormInput
                  label="Sender Email (optional)"
                  type="email"
                  placeholder="sender@example.com"
                  {...register("senderEmail", {
                    onChange: (e) => handleSenderEmailChange(e.target.value),
                  })}
                  error={errors.senderEmail}
                />
                <FormInput
                  label="Sender Contact (optional)"
                  placeholder="e.g. +1-555-0123"
                  {...register("senderContact", {
                    onChange: (e) => handleSenderContactChange(e.target.value),
                  })}
                  error={errors.senderContact}
                />
              </div>
            </div>

            {/* === Row 4: Receiver === */}
            <div className="border rounded-lg p-4 space-y-3">
              <div className="text-sm font-semibold">Receiver Details</div>
              <FormInput
                label="Receiver Name"
                placeholder="e.g. John Customer"
                {...register("receiverName")}
                error={errors.receiverName}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <FormInput
                  label="Receiver Email (optional)"
                  type="email"
                  placeholder="receiver@example.com"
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
            </div>

            {/* === Row 5: Route + weight + price === */}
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                label="Price — optional"
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g. 250.00"
                {...register("price")}
                error={errors.price}
              />
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none">Entry date (optional)</label>
                <DatePicker
                  value={entryDateValue?.toLocaleDateString()}
                  onChange={(iso) => setValue("entryDate", iso ? new Date(iso) : undefined as any)}
                  max={today}
                  testId="cargo-entry-date"
                />
              </div>
            </div>

            <FormTextarea
              label="Description (optional)"
              placeholder="Additional details about this shipment..."
              {...register("description")}
              error={errors.description}
            />

            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={createMutation.isPending} className="bg-brand-gradient hover:opacity-90 border-0">
                {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                  <><Save className="mr-2 h-4 w-4" /> Create Cargo</>
                )}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.push("/admin/cargo")}>
                Cancel
              </Button>

              <Button type="button" variant="outline" onClick={() => {
                toast("success", "Cargo created successfully");
              }}>
                Test
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function NewCargoPage() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN", "STAFF"]}>
      <NewCargoForm />
    </ProtectedRoute>
  );
}
