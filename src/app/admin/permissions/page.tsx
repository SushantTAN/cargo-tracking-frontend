"use client";
import { useState } from "react";
import { useAllPermissions, useCreatePermission, getApiErrorMessage, getValidationErrors } from "@/api/users";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FormInput } from "@/components/common/FormInput";
import { FormTextarea } from "@/components/common/FormTextarea";
import { DataTable, Column } from "@/components/common/DataTable";
import { SkeletonTable } from "@/components/ui/skeleton";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Plus, Shield, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { createPermissionSchema, CreatePermissionInput } from "@/validations/permission";
import { Permission } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/components/ui/toaster";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

function PermissionsPage() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { data, isLoading, isError, refetch } = useAllPermissions();
  const createMutation = useCreatePermission();

  const { register, handleSubmit, formState: { errors }, setError, reset } = useForm<CreatePermissionInput>({
    resolver: yupResolver(createPermissionSchema),
    defaultValues: { name: "", description: "" },
  });

  const onSubmit = async (formData: CreatePermissionInput) => {
    try {
      await createMutation.mutateAsync({
        name: formData.name,
        description: formData.description || undefined,
      });
      toast("success", "Permission created");
      reset();
      setOpen(false);
    } catch (error: any) {
      const validationErrors = getValidationErrors(error);
      Object.entries(validationErrors).forEach(([field, msgs]) => {
        setError(field as keyof CreatePermissionInput, { message: (msgs as string[])[0] });
      });
      toast("error", getApiErrorMessage(error));
    }
  };

  const columns: Column<Permission>[] = [
    { header: "Name", accessor: (row) => <span className="font-mono text-sm">{row.name}</span> },
    { header: "Description", accessor: (row) => row.description || "—" },
    { header: "Created", accessor: (row) => formatDate(row.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Shield className="h-7 w-7" />
            Permissions
          </h1>
          <p className="text-muted-foreground mt-1">Manage the permission catalog used across the system</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Permission
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Permission</DialogTitle>
              <DialogDescription>
                Permission names follow the format <code className="text-xs">resource:action</code> (e.g. <code>cargo:read</code>).
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <FormInput
                label="Name"
                placeholder="e.g. cargo:export"
                {...register("name")}
                error={errors.name}
              />
              <FormTextarea
                label="Description (optional)"
                placeholder="What this permission allows"
                {...register("description")}
                error={errors.description}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Permissions</CardTitle>
          <CardDescription>{data?.length || 0} permission(s) defined</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <SkeletonTable rows={5} columns={3} />
          ) : isError ? (
            <ErrorMessage message="Failed to load permissions" onRetry={() => refetch()} />
          ) : (
            <DataTable
              data={data || []}
              columns={columns}
              rowKey={(row) => row.id}
              emptyMessage="No permissions defined."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function PermissionsPageWrapper() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <PermissionsPage />
    </ProtectedRoute>
  );
}
