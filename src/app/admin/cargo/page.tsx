"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMemo, useEffect, useState } from "react";
import { useAllCargo, CargoFilters } from "@/api/cargo";
import { DataTable, Column } from "@/components/common/DataTable";
import { SkeletonTable, SkeletonStatsGrid } from "@/components/ui/skeleton";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Button } from "@/components/ui/button";
import { CargoStatusBadge } from "@/components/cargo/CargoStatusBadge";
import { Cargo } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Plus, Package, Weight, Filter, Calendar, DollarSign, Phone, Mail } from "lucide-react";
import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useFilterSearchParams } from "@/hooks/useFilterSearchParams";
import { FilterBar } from "@/components/common/FilterBar";
import { CARGO_STATUS_LABELS } from "@/lib/cargo-constants";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { DashboardPeriod } from "@/lib/types";

const ENTRY_DATE_PERIODS: Array<{ value: DashboardPeriod; label: string }> = [
  { value: "all_time", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "this_week", label: "This Week" },
  { value: "last_week", label: "Last Week" },
  { value: "this_month", label: "This Month" },
  { value: "last_month", label: "Last Month" },
  { value: "last_30_days", label: "Last 30 Days" },
];

function periodToRange(period: DashboardPeriod): { startDate?: string; endDate?: string } {
  if (period === "all_time") return {};
  const now = new Date();
  const startOfDay = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const endOfDay = (d: Date) => { const x = new Date(d); x.setHours(23, 59, 59, 999); return x; };
  switch (period) {
    case 'today':
      return { startDate: startOfDay(now).toISOString(), endDate: endOfDay(now).toISOString() };
    case 'this_week': {
      const d = new Date(now);
      const day = (d.getDay() + 6) % 7;
      const s = new Date(d); s.setDate(d.getDate() - day); s.setHours(0, 0, 0, 0);
      return { startDate: s.toISOString(), endDate: endOfDay(now).toISOString() };
    }
    case 'last_week': {
      const d = new Date(now);
      const day = (d.getDay() + 6) % 7;
      const s = new Date(d); s.setDate(d.getDate() - day - 7); s.setHours(0, 0, 0, 0);
      const e = new Date(s); e.setDate(e.getDate() + 6); e.setHours(23, 59, 59, 999);
      return { startDate: s.toISOString(), endDate: e.toISOString() };
    }
    case 'this_month':
      return { startDate: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(), endDate: endOfDay(now).toISOString() };
    case 'last_month':
      return { startDate: new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString(), endDate: new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999).toISOString() };
    case 'last_30_days': {
      const s = new Date(now); s.setDate(s.getDate() - 29); s.setHours(0, 0, 0, 0);
      return { startDate: s.toISOString(), endDate: endOfDay(now).toISOString() };
    }
    default:
      return {};
  }
}

export default function CargoListPage() {
  const router = useRouter();
  const { values, setValues, clearAll } = useFilterSearchParams<{
    status: string[];
    search: string;
    entryDatePeriod: string;
  }>({ status: [], search: "", entryDatePeriod: "all_time" });

  // Local state for the input + debounced sync to URL/API
  const [searchInput, setSearchInput] = useState(values.search);
  useEffect(() => { setSearchInput(values.search); }, [values.search]);
  const debouncedSearch = useDebouncedValue(searchInput, 350);
  useEffect(() => {
    if (debouncedSearch !== values.search) setValues({ search: debouncedSearch });
  }, [debouncedSearch, values.search, setValues]);

  const range = useMemo(
    () => periodToRange(values.entryDatePeriod as DashboardPeriod),
    [values.entryDatePeriod]
  );

  const filters: CargoFilters = useMemo(
    () => ({
      status: values.status,
      search: values.search,
      dateField: "entryDate",
      startDate: range.startDate,
      endDate: range.endDate,
    }),
    [values.status, values.search, range.startDate, range.endDate]
  );

  const { data, isLoading, isError, refetch } = useAllCargo(filters);

  const aggregates = useMemo(() => {
    const list = data || [];
    const byStatus: Record<string, number> = {};
    let totalWeight = 0;
    let totalPrice = 0;
    for (const c of list) {
      byStatus[c.currentStatus] = (byStatus[c.currentStatus] || 0) + 1;
      totalWeight += c.weight || 0;
      totalPrice += c.price || 0;
    }
    return {
      total: list.length,
      inTransit: (byStatus.IN_TRANSIT || 0) + (byStatus.OUT_FOR_DELIVERY || 0),
      delivered: byStatus.DELIVERED || 0,
      totalWeight: Math.round(totalWeight * 100) / 100,
      totalPrice: Math.round(totalPrice * 100) / 100,
    };
  }, [data]);

  const columns: Column<Cargo>[] = [
    {
      header: "Tracking #", sticky: true,
      accessor: (row) => <span className="font-mono text-xs" data-testid={`cargo-row-${row.id}-tracking`}>{row.trackingNumber}</span>,
    },
    { header: "Title", accessor: "title" },
    { header: "Receiver", accessor: "receiverName" },
    {
      header: "Route",
      accessor: (row) => (
        <span className="text-xs">
          <span className="text-muted-foreground">{row.origin}</span>
          {" → "}
          <span>{row.destination}</span>
        </span>
      ),
    },
    {
      header: "Wt",
      accessor: (row) => row.weight != null ? (
        <span className="inline-flex items-center gap-1 text-xs">
          <Weight className="h-3 w-3 text-muted-foreground" />
          {row.weight} kg
        </span>
      ) : <span className="text-xs text-muted-foreground">—</span>,
    },
    {
      header: "Price",
      accessor: (row) => row.price != null ? (
        <span className="inline-flex items-center gap-1 text-xs font-medium">
          <DollarSign className="h-3 w-3 text-muted-foreground" />
          {row.price.toLocaleString()}
        </span>
      ) : <span className="text-xs text-muted-foreground">—</span>,
    },
    { header: "Status", accessor: (row) => <CargoStatusBadge status={row.currentStatus} /> },
    {
      header: "Entry Date",
      accessor: (row) => (
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Calendar className="h-3 w-3" />
          {formatDate(row.entryDate)}
        </span>
      ),
    },
    {
      header: "",
      accessor: (row) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="sm" onClick={() => router.push(`/admin/cargo/${row.id}`)} data-testid={`cargo-row-${row.id}-view`}>
            View
          </Button>
          {row.currentStatus === "PENDING" && (
            <PermissionGuard permission="cargo:update">
              <Button
                asChild
                variant="ghost"
                size="sm"
                data-testid={`cargo-row-${row.id}-edit`}
              >
                <Link href={`/admin/cargo/${row.id}/edit`}>Edit</Link>
              </Button>
            </PermissionGuard>
          )}
        </div>
      ),
      className: "text-right",
    },
  ];

  const statusOptions = (Object.keys(CARGO_STATUS_LABELS) as Array<keyof typeof CARGO_STATUS_LABELS>).map((s) => ({
    label: CARGO_STATUS_LABELS[s], value: s,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight flex items-center gap-2">
            <Package className="h-7 w-7 text-primary" />
            Cargo
          </h1>
          <p className="text-muted-foreground mt-1">All shipments in the system</p>
        </div>
        <PermissionGuard permission="cargo:create">
          <Button asChild className="bg-brand-gradient hover:opacity-90 border-0" data-testid="cargo-new-button">
            <Link href="/admin/cargo/new">
              <Plus className="mr-2 h-4 w-4" />
              New Cargo
            </Link>
          </Button>
        </PermissionGuard>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3" data-testid="cargo-summary-cards">
        <Link href="/admin/cargo" className="block">
          <Card className="shadow-soft hover:shadow-elevated transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total</div>
              <div className="text-2xl font-display font-bold">{aggregates.total}</div>
              <div className="text-xs text-muted-foreground">matching filters</div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/cargo?status=IN_TRANSIT%2COUT_FOR_DELIVERY" className="block">
          <Card className="shadow-soft hover:shadow-elevated transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">In Transit</div>
              <div className="text-2xl font-display font-bold text-indigo-600">{aggregates.inTransit}</div>
              <div className="text-xs text-muted-foreground">moving now</div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/cargo?status=DELIVERED" className="block">
          <Card className="shadow-soft hover:shadow-elevated transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Delivered</div>
              <div className="text-2xl font-display font-bold text-green-600">{aggregates.delivered}</div>
              <div className="text-xs text-muted-foreground">completed</div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/cargo?status=PENDING" className="block">
          <Card className="shadow-soft hover:shadow-elevated transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pending</div>
              <div className="text-2xl font-display font-bold text-orange-600">
                {(data || []).filter((c) => c.currentStatus === "PENDING").length}
              </div>
              <div className="text-xs text-muted-foreground">awaiting pickup</div>
            </CardContent>
          </Card>
        </Link>
        <Card className="shadow-soft">
          <CardContent className="p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Value</div>
            <div className="text-2xl font-display font-bold flex items-center gap-1">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              {aggregates.totalPrice.toLocaleString()}
            </div>
            <div className="text-xs text-muted-foreground">{aggregates.totalWeight.toLocaleString()} kg total</div>
          </CardContent>
        </Card>
      </div>

      <FilterBar
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        searchPlaceholder="Search by tracking #, title, sender, receiver..."
        selects={[
          { key: "status", label: "Status", options: statusOptions },
          { key: "entryDatePeriod", label: "Entry date", single: true, options: ENTRY_DATE_PERIODS.map((p) => ({ label: p.label, value: p.value })) },
        ]}
        selectedValues={{ status: values.status, entryDatePeriod: values.entryDatePeriod ? [values.entryDatePeriod] : [] }}
        onSelectChange={(key, v) => {
          if (key === "entryDatePeriod") setValues({ entryDatePeriod: v[0] || "all_time" });
          else setValues({ [key]: v } as any);
        }}
        onClear={clearAll}
        testId="cargo-filter-bar"
      />

      <Card className="shadow-soft">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span data-testid="cargo-count">{data?.length ?? 0}</span> shipment{(data?.length ?? 0) === 1 ? "" : "s"}
            {aggregates.totalPrice > 0 && (
              <span className="text-xs font-normal text-muted-foreground ml-2">
                · ${aggregates.totalPrice.toLocaleString()} total value
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <SkeletonTable rows={6} columns={9} />
          ) : isError ? (
            <ErrorMessage message="Failed to load cargo" onRetry={() => refetch()} />
          ) : (
            <DataTable
              data={data || []}
              columns={columns}
              rowKey={(row) => row.id}
              emptyMessage={
                values.status.length > 0 || values.search || values.entryDatePeriod !== "all_time"
                  ? "No cargo matches your filters. Try clearing them."
                  : "No cargo records. Create your first shipment."
              }
              pageSize={10}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
