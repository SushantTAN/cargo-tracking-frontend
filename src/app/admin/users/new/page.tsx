"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FormInput } from "@/components/common/FormInput";
import { FormSelect } from "@/components/common/FormSelect";
import { FormCheckbox } from "@/components/common/FormCheckbox";
import { createUserSchema, CreateUserInput } from "@/validations/user";
import { useCreateUser, useAllPermissions, getApiErrorMessage, getValidationErrors } from "@/api/users";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ArrowLeft, UserPlus, Shield, Check } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/ui/toaster";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Permission } from "@/lib/types";

function NewUserForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const { toast } = useToast();
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  const { register, handleSubmit, formState: { errors }, setError, setValue, watch } = useForm<CreateUserInput>({
    resolver: yupResolver(createUserSchema),
    defaultValues: { name: "", email: "", password: "", role: "STAFF", isActive: true },
  });

  const { data: permissions } = useAllPermissions();
  const createMutation = useCreateUser();
  const roleValue = watch("role");
  const isActiveValue = watch("isActive");

  const permsList: Permission[] = permissions ?? [];
  const groupedPermissions: Record<string, Permission[]> = permsList.reduce((acc, p) => {
    const [resource] = p.name.split(":");
    if (!acc[resource]) acc[resource] = [];
    acc[resource].push(p);
    return acc;
  }, {} as Record<string, Permission[]>);

  const togglePermission = (id: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const selectAllPermissions = () => setSelectedPermissions(permsList.map((p) => p.id));
  const clearPermissions = () => setSelectedPermissions([]);

  const onSubmit = async (data: CreateUserInput) => {
    setServerError(null);
    try {
      const payload: any = {
        name: data.name,
        email: data.email,
        contact: data.contact || undefined,
        password: data.password,
        role: data.role,
        isActive: data.isActive ?? true,
      };
      if (data.role === "STAFF") {
        payload.permissionIds = selectedPermissions;
      }
      await createMutation.mutateAsync(payload);
      toast("success", "User created successfully");
      router.push("/admin/users");
    } catch (error: any) {
      const validationErrors = getValidationErrors(error);
      Object.entries(validationErrors).forEach(([field, msgs]) => {
        setError(field as keyof CreateUserInput, { message: (msgs as string[])[0] });
      });
      setServerError(getApiErrorMessage(error));
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <Link href="/admin/users" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground w-fit">
        <ArrowLeft className="h-4 w-4" />
        Back to Users
      </Link>

      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-primary" />
            Create New User
          </CardTitle>
          <CardDescription>
            Admins automatically receive all permissions. Assign specific permissions to STAFF users below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {serverError && <ErrorMessage message={serverError} />}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput label="Full Name" placeholder="e.g. Jane Doe" {...register("name")} error={errors.name} />
              <FormInput label="Email" type="email" placeholder="user@example.com" {...register("email")} error={errors.email} />
            </div>

            <FormInput
              label="Contact (phone)"
              placeholder="e.g. +1-555-0123"
              {...register("contact")}
              error={errors.contact}
              helperText="Required for staff and customer roles"
            />

            <FormInput
              label="Password"
              type="password"
              placeholder="Minimum 8 characters"
              {...register("password")}
              error={errors.password}
              helperText="At least 8 characters with one letter and one number"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormSelect
                label="Role"
                name="role"
                value={roleValue}
                onValueChange={(value) => {
                  setValue("role", value as CreateUserInput["role"]);
                  setSelectedPermissions([]);
                }}
                options={[
                  { label: "Admin (full access)", value: "ADMIN" },
                  { label: "Staff (assign permissions below)", value: "STAFF" },
                  { label: "Customer", value: "CUSTOMER" },
                ]}
                error={errors.role}
              />
              <div className="space-y-2 pt-6">
                <FormCheckbox
                  label="Account is active"
                  checked={isActiveValue === true}
                  onCheckedChange={(v) => setValue("isActive", v)}
                />
              </div>
            </div>

            {roleValue === "STAFF" && (
              <div className="space-y-3 border rounded-lg p-4 bg-accent/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-primary" />
                    <Label className="text-sm font-semibold">Select Permissions for Staff</Label>
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" variant="ghost" size="sm" onClick={selectAllPermissions}>
                      Select all
                    </Button>
                    <Button type="button" variant="ghost" size="sm" onClick={clearPermissions}>
                      Clear
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  {selectedPermissions.length} of {permsList.length} selected
                </p>
                <div className="space-y-4 pt-2">
                  {Object.entries(groupedPermissions).map(([resource, perms]) => (
                    <div key={resource} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="font-mono text-xs">{resource}</Badge>
                        <span className="text-xs text-muted-foreground">{perms.length} permission(s)</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-2">
                        {perms.map((p) => {
                          const checked = selectedPermissions.includes(p.id);
                          return (
                            <button
                              type="button"
                              key={p.id}
                              onClick={() => togglePermission(p.id)}
                              className={cn(
                                "flex items-start gap-3 rounded-md border p-3 text-left transition-all hover:border-primary/40",
                                checked ? "border-primary bg-primary/5" : "border-border bg-card"
                              )}
                            >
                              <div className={cn(
                                "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border",
                                checked ? "bg-primary border-primary text-primary-foreground" : "border-input"
                              )}>
                                {checked && <Check className="h-3 w-3" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="font-mono text-xs font-medium">{p.name}</div>
                                {p.description && (
                                  <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                    {p.description}
                                  </div>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {roleValue === "ADMIN" && (
              <div className="space-y-2 border rounded-lg p-4 bg-accent/30">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-primary" />
                  <Label className="text-sm font-semibold">Admin Permissions</Label>
                </div>
                <p className="text-xs text-muted-foreground">
                  Admin users automatically receive every permission. No selection needed.
                </p>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={createMutation.isPending} className="bg-brand-gradient hover:opacity-90 border-0">
                {createMutation.isPending ? <LoadingSpinner /> : (
                  <><UserPlus className="mr-2 h-4 w-4" /> Create User</>
                )}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.push("/admin/users")}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function NewUserPage() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <NewUserForm />
    </ProtectedRoute>
  );
}
