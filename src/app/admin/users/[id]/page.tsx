"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useUserById, useUpdateUser, useUpdateUserStatus, useUpdateUserPermissions, useAllPermissions, getApiErrorMessage, getValidationErrors } from "@/api/users";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { FormInput } from "@/components/common/FormInput";
import { FormSelect } from "@/components/common/FormSelect";
import { FormCheckbox } from "@/components/common/FormCheckbox";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { SkeletonCard } from "@/components/ui/skeleton";
import { ArrowLeft, Save, Power, Shield, Check, UserCog, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { updateUserSchema, UpdateUserInput } from "@/validations/user";
import { getStoredUser } from "@/lib/auth";
import { useToast } from "@/components/ui/toaster";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Permission } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useMounted } from "@/hooks/useMounted";

function UserEditForm() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const { toast } = useToast();
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  const mounted = useMounted();
  const currentUser = mounted ? getStoredUser() : null;

  const { data: user, isLoading, refetch } = useUserById(id);
  const { data: permissions } = useAllPermissions();
  const updateMutation = useUpdateUser(id || "");
  const updateStatusMutation = useUpdateUserStatus(id || "");
  const updatePermissionsMutation = useUpdateUserPermissions(id || "");

  const { register, handleSubmit, formState: { errors }, setError, setValue, watch } = useForm<UpdateUserInput>({
    resolver: yupResolver(updateUserSchema),
  });

  const permsList: Permission[] = permissions ?? [];
  const groupedPermissions: Record<string, Permission[]> = permsList.reduce((acc, p) => {
    const [resource] = p.name.split(":");
    if (!acc[resource]) acc[resource] = [];
    acc[resource].push(p);
    return acc;
  }, {} as Record<string, Permission[]>);

  useEffect(() => {
    if (user && permissions) {
      setValue("name", user.name);
      setValue("email", user.email);
      setValue("contact", user.contact ?? "");
      setValue("role", user.role);
      setValue("isActive", user.isActive);
      setSelectedPermissions(
        permissions.filter((p) => user.permissions.includes(p.name)).map((p) => p.id)
      );
    }
  }, [user, permissions, setValue]);

  const togglePermission = (permId: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permId) ? prev.filter((p) => p !== permId) : [...prev, permId]
    );
  };

  const handleSave = async (data: UpdateUserInput) => {
    if (!id) return;
    setServerError(null);
    try {
      await updateMutation.mutateAsync({
        name: data.name || undefined,
        email: data.email || undefined,
        contact: data.contact || undefined,
        role: data.role || undefined,
        isActive: data.isActive ?? undefined,
      });
      toast("success", "User updated successfully");
    } catch (error: any) {
      const validationErrors = getValidationErrors(error);
      Object.entries(validationErrors).forEach(([field, msgs]) => {
        setError(field as keyof UpdateUserInput, { message: (msgs as string[])[0] });
      });
      setServerError(getApiErrorMessage(error));
    }
  };

  const handleSavePermissions = async () => {
    if (!id) return;
    try {
      await updatePermissionsMutation.mutateAsync(selectedPermissions);
      toast("success", "Permissions updated successfully");
    } catch (error: any) {
      toast("error", getApiErrorMessage(error));
    }
  };

  const handleToggleStatus = async () => {
    if (!user) return;
    try {
      await updateStatusMutation.mutateAsync(!user.isActive);
      toast("success", `User ${!user.isActive ? "activated" : "deactivated"}`);
      refetch();
    } catch (error: any) {
      toast("error", getApiErrorMessage(error));
    }
  };

  if (isLoading) return <SkeletonCard />;
  if (!user) return <ErrorMessage message="User not found" />;

  const isSelf = currentUser?.id === user.id;
  const roleValue = watch("role");
  const isActiveValue = watch("isActive");

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <Link href="/admin/users" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground w-fit">
        <ArrowLeft className="h-4 w-4" />
        Back to Users
      </Link>

      <Card className="shadow-soft overflow-hidden">
        <div className="h-1 bg-brand-gradient" />
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <UserCog className="h-5 w-5 text-primary" />
                {user.name}
              </CardTitle>
              <CardDescription>{user.email}</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant={user.role === "ADMIN" ? "default" : user.role === "STAFF" ? "info" : "secondary"}>
                {user.role}
              </Badge>
              <Badge variant={user.isActive ? "success" : "destructive"}>
                {user.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(handleSave)} className="space-y-4">
            {serverError && <ErrorMessage message={serverError} />}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput label="Name" {...register("name")} error={errors.name} />
              <FormInput label="Email" type="email" {...register("email")} error={errors.email} />
            </div>
            <FormInput
              label="Contact (phone)"
              placeholder="e.g. +1-555-0123"
              {...register("contact")}
              error={errors.contact}
              helperText="Required for staff and customer roles"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormSelect
                label="Role"
                name="role"
                value={roleValue}
                onValueChange={(value) => setValue("role", value as UpdateUserInput["role"])}
                options={[
                  { label: "Admin", value: "ADMIN" },
                  { label: "Staff", value: "STAFF" },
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
            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={updateMutation.isPending} className="bg-brand-gradient hover:opacity-90 border-0">
                {updateMutation.isPending ? <LoadingSpinner /> : (
                  <><Save className="mr-2 h-4 w-4" /> Save Changes</>
                )}
              </Button>
              {!isSelf && (
                <Button
                  type="button"
                  variant={user.isActive ? "destructive" : "default"}
                  onClick={handleToggleStatus}
                  disabled={updateStatusMutation.isPending}
                >
                  <Power className="mr-2 h-4 w-4" />
                  {user.isActive ? "Deactivate" : "Activate"}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Permissions
          </CardTitle>
          <CardDescription>
            {user.role === "ADMIN"
              ? "Admins have all permissions automatically."
              : "Select the permissions assigned to this user."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {user.role !== "ADMIN" && permsList.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {selectedPermissions.length} of {permsList.length} selected
                </p>
                <div className="flex gap-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedPermissions(permsList.map((p) => p.id))}>
                    Select all
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedPermissions([])}>
                    Clear
                  </Button>
                </div>
              </div>
              <div className="space-y-4 border rounded-lg p-4 bg-accent/30">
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
              <Button
                onClick={handleSavePermissions}
                disabled={updatePermissionsMutation.isPending}
                className="bg-brand-gradient hover:opacity-90 border-0"
              >
                {updatePermissionsMutation.isPending ? <LoadingSpinner /> : (
                  <><Save className="mr-2 h-4 w-4" /> Save Permissions</>
                )}
              </Button>
            </div>
          )}
          {user.role === "ADMIN" && (
            <div className="rounded-lg border bg-accent/30 p-4">
              <p className="text-sm text-muted-foreground">
                This user has full system access. Admins automatically receive every permission.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function UserEditPage() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <UserEditForm />
    </ProtectedRoute>
  );
}
