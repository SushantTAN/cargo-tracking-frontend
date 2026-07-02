"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMemo, useEffect, useState } from "react";
import { useAllUsers, UserFilters } from "@/api/users";
import { DataTable, Column } from "@/components/common/DataTable";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Plus, Users as UsersIcon, Filter, Shield } from "lucide-react";
import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useFilterSearchParams } from "@/hooks/useFilterSearchParams";
import { FilterBar } from "@/components/common/FilterBar";
import { SkeletonTable, SkeletonStatsGrid } from "@/components/ui/skeleton";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

export default function UsersListPage() {
  const router = useRouter();
  const { values, setValues, clearAll } = useFilterSearchParams<{
    role: string[];
    search: string;
  }>({ role: [], search: "" });

  // Local state for input + debounced sync to URL/API
  const [searchInput, setSearchInput] = useState(values.search);
  useEffect(() => { setSearchInput(values.search); }, [values.search]);
  const debouncedSearch = useDebouncedValue(searchInput, 350);
  useEffect(() => {
    if (debouncedSearch !== values.search) setValues({ search: debouncedSearch });
  }, [debouncedSearch, values.search, setValues]);

  const filters: UserFilters = useMemo(
    () => ({ role: values.role, search: values.search }),
    [values.role, values.search]
  );

  const { data, isLoading, isError, refetch } = useAllUsers(filters);

  const aggregates = useMemo(() => {
    const list = data || [];
    return {
      total: list.length,
      admins: list.filter((u) => u.role === "ADMIN").length,
      staff: list.filter((u) => u.role === "STAFF").length,
      customers: list.filter((u) => u.role === "CUSTOMER").length,
      active: list.filter((u) => u.isActive).length,
    };
  }, [data]);

  const columns: Column<User>[] = [
    { header: "Name", accessor: "name" },
    { header: "Email", accessor: "email" },
    {
      header: "Contact",
      accessor: (row) => row.contact ? (
        <span className="text-xs">{row.contact}</span>
      ) : <span className="text-xs text-muted-foreground">—</span>,
    },
    {
      header: "Role",
      accessor: (row) => (
        <Badge variant={row.role === "ADMIN" ? "default" : row.role === "STAFF" ? "info" : "secondary"}>
          {row.role}
        </Badge>
      ),
    },
    {
      header: "Status",
      accessor: (row) => (
        <Badge variant={row.isActive ? "success" : "destructive"}>
          {row.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      header: "Permissions",
      accessor: (row) => row.permissions?.length || 0,
    },
    { header: "Created", accessor: (row) => formatDate(row.createdAt) },
    {
      header: "",
      accessor: (row) => (
        <Button variant="ghost" size="sm" onClick={() => router.push(`/admin/users/${row.id}`)} data-testid={`user-row-${row.id}-edit`}>
          Edit
        </Button>
      ),
      className: "text-right",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight flex items-center gap-2">
            <UsersIcon className="h-7 w-7 text-primary" />
            Users
          </h1>
          <p className="text-muted-foreground mt-1">Manage admins, staff, and customers</p>
        </div>
        <PermissionGuard permission="users:create">
          <Button asChild className="bg-brand-gradient hover:opacity-90 border-0" data-testid="users-new-button">
            <Link href="/admin/users/new">
              <Plus className="mr-2 h-4 w-4" />
              New User
            </Link>
          </Button>
        </PermissionGuard>
      </div>

      {/* Clickable summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3" data-testid="users-summary-cards">
        <Link href="/admin/users" className="block">
          <Card className="shadow-soft hover:shadow-elevated transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total</div>
              <div className="text-2xl font-display font-bold">{aggregates.total}</div>
              <div className="text-xs text-muted-foreground">matching filters</div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/users?role=ADMIN" className="block">
          <Card className="shadow-soft hover:shadow-elevated transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Admins</div>
              <div className="text-2xl font-display font-bold">{aggregates.admins}</div>
              <div className="text-xs text-muted-foreground">full access</div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/users?role=STAFF" className="block">
          <Card className="shadow-soft hover:shadow-elevated transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Staff</div>
              <div className="text-2xl font-display font-bold">{aggregates.staff}</div>
              <div className="text-xs text-muted-foreground">assigned permissions</div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/users?role=CUSTOMER" className="block">
          <Card className="shadow-soft hover:shadow-elevated transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Customers</div>
              <div className="text-2xl font-display font-bold">{aggregates.customers}</div>
              <div className="text-xs text-muted-foreground">{aggregates.active} active</div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Filters */}
      <FilterBar
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        searchPlaceholder="Search by name or email..."
        selects={[
          {
            key: "role",
            label: "Role",
            options: [
              { label: "Admin", value: "ADMIN" },
              { label: "Staff", value: "STAFF" },
              { label: "Customer", value: "CUSTOMER" },
            ],
          },
        ]}
        selectedValues={{ role: values.role }}
        onSelectChange={(key, v) => setValues({ [key]: v } as any)}
        onClear={clearAll}
        testId="users-filter-bar"
      />

      <Card className="shadow-soft">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span data-testid="users-count">{data?.length ?? 0}</span> user{(data?.length ?? 0) === 1 ? "" : "s"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingSpinner label="Loading users..." />
          ) : isError ? (
            <ErrorMessage message="Failed to load users" onRetry={() => refetch()} />
          ) : isLoading ? (
            <SkeletonTable rows={6} columns={7} />
          ) : (
            <DataTable
              data={data || []}
              columns={columns}
              rowKey={(row) => row.id}
              emptyMessage={
                values.role.length > 0 || values.search
                  ? "No users match your filters. Try clearing them."
                  : "No users yet."
              }
              pageSize={10}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
