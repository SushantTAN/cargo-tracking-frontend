"use client";
import Link from "next/link";
import { useMemo, useEffect, useState } from "react";
import { useAllCargo, CargoFilters } from "@/api/cargo";
import { DataTable, Column } from "@/components/common/DataTable";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Button } from "@/components/ui/button";
import { CargoStatusBadge } from "@/components/cargo/CargoStatusBadge";
import { Cargo } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Package, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useFilterSearchParams } from "@/hooks/useFilterSearchParams";
import { FilterBar } from "@/components/common/FilterBar";
import { SkeletonTable } from "@/components/ui/skeleton";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { CARGO_STATUS_LABELS } from "@/lib/cargo-constants";

export default function CustomerCargoListPage() {
  const { values, setValues, clearAll } = useFilterSearchParams<{
    status: string[];
    search: string;
  }>({ status: [], search: "" });

  const [searchInput, setSearchInput] = useState(values.search);
  useEffect(() => { setSearchInput(values.search); }, [values.search]);
  const debouncedSearch = useDebouncedValue(searchInput, 350);
  useEffect(() => {
    if (debouncedSearch !== values.search) setValues({ search: debouncedSearch });
  }, [debouncedSearch, values.search, setValues]);

  const filters: CargoFilters = useMemo(
    () => ({ status: values.status, search: values.search }),
    [values.status, values.search]
  );

  const { data, isLoading, isError, refetch } = useAllCargo(filters);

  const columns: Column<Cargo>[] = [
    { header: "Tracking #", sticky: true, accessor: (row) => <span className="font-mono text-xs">{row.trackingNumber}</span> },
    { header: "Title", accessor: "title" },
    { header: "Route", accessor: (row) => <span className="text-xs"><span className="text-muted-foreground">{row.origin}</span> {" → "} <span>{row.destination}</span></span> },
    {
      header: "Weight",
      accessor: (row) => row.weight != null ? <span className="text-xs">{row.weight} kg</span> : <span className="text-xs text-muted-foreground">—</span>,
    },
    { header: "Status", accessor: (row) => <CargoStatusBadge status={row.currentStatus} /> },
    { header: "Created", accessor: (row) => formatDate(row.createdAt) },
    {
      header: "",
      accessor: (row) => (
        <Button asChild variant="ghost" size="sm">
          <Link href={`/customer/cargo/${row.id}`}>View</Link>
        </Button>
      ),
      className: "text-right",
    },
  ];

  const statusOptions = (Object.keys(CARGO_STATUS_LABELS) as Array<keyof typeof CARGO_STATUS_LABELS>).map((s) => ({
    label: CARGO_STATUS_LABELS[s], value: s,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight flex items-center gap-2">
          <Package className="h-7 w-7 text-primary" />
          My Cargo
        </h1>
        <p className="text-muted-foreground mt-1">All shipments assigned to you</p>
      </div>

      <FilterBar
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        searchPlaceholder="Search your cargo..."
        selects={[{ key: "status", label: "Status", options: statusOptions }]}
        selectedValues={{ status: values.status }}
        onSelectChange={(key, v) => setValues({ [key]: v } as any)}
        onClear={clearAll}
        testId="customer-cargo-filter-bar"
      />

      <Card className="shadow-soft">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            {data?.length ?? 0} shipment{(data?.length ?? 0) === 1 ? "" : "s"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? <SkeletonTable rows={6} columns={6} /> : isError ? <ErrorMessage message="Failed to load cargo" onRetry={() => refetch()} /> : (
            <DataTable
              data={data || []}
              columns={columns}
              rowKey={(row) => row.id}
              emptyMessage={
                values.status.length > 0 || values.search
                  ? "No cargo matches your filters."
                  : "No cargo assigned to you yet."
              }
              pageSize={10}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
