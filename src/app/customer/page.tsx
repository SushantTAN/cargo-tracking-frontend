"use client";
import Link from "next/link";
import { useState } from "react";
import { useCustomerCargo, useCustomerProfile } from "@/api/customer";
import { useDashboardStats } from "@/api/cargo";
import { DashboardCard } from "@/components/common/DashboardCard";
import { SkeletonStatsGrid, SkeletonTable } from "@/components/ui/skeleton";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Package, Truck, CheckCircle2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, Column } from "@/components/common/DataTable";
import { CargoStatusBadge } from "@/components/cargo/CargoStatusBadge";
import { Cargo, DashboardPeriod } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { StatusPieChart } from "@/components/charts/StatusPieChart";
import { Card, CardContent } from "@/components/ui/card";
import { useFilterSearchParams } from "@/hooks/useFilterSearchParams";
import { Select } from "@/components/common/Select";

const PERIOD_OPTIONS: Array<{ value: DashboardPeriod; label: string }> = [
  { value: "today", label: "Today" },
  { value: "this_week", label: "This Week" },
  { value: "last_week", label: "Last Week" },
  { value: "this_month", label: "This Month" },
  { value: "last_month", label: "Last Month" },
  { value: "last_7_days", label: "Last 7 Days" },
  { value: "last_30_days", label: "Last 30 Days" },
  { value: "all_time", label: "All Time" },
];

export default function CustomerDashboard() {
  const { data: cargo, isLoading, isError, refetch } = useCustomerCargo();
  const { data: profile } = useCustomerProfile();
  const { values: rangeValues, setValues: setRangeValues } = useFilterSearchParams<{ range: string }>({ range: "all_time" });
  const periodKey = (rangeValues.range || "all_time") as DashboardPeriod;
  const { data: stats } = useDashboardStats(periodKey);

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="customer-dashboard-loading">
        <SkeletonStatsGrid count={3} />
        <SkeletonTable rows={6} columns={6} />
      </div>
    );
  }
  if (isError) return <ErrorMessage message="Failed to load your cargo" onRetry={() => refetch()} />;

  const list = cargo || [];
  const customerStats = stats || {
    period: periodKey, range: null,
    totalCargo: list.length, totalWeightKg: 0,
    statusCounts: { PENDING: 0, PICKED_UP: 0, IN_TRANSIT: 0, ARRIVED_AT_HUB: 0, OUT_FOR_DELIVERY: 0, DELIVERED: 0, CANCELLED: 0 },
    daily: [], weekly: [], monthly: [],
  };

  const columns: Column<Cargo>[] = [
    { header: "Tracking #", sticky: true, accessor: (row) => <span className="font-mono text-xs" data-testid={`customer-cargo-${row.id}-tracking`}>{row.trackingNumber}</span> },
    { header: "Title", accessor: "title" },
    { header: "Route", accessor: (row) => <span className="text-xs"><span className="text-muted-foreground">{row.origin}</span> {" → "} <span>{row.destination}</span></span> },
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

  const periodLabel = PERIOD_OPTIONS.find((p) => p.value === periodKey)?.label || "All Time";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight">
            Welcome, <span className="text-brand-gradient">{profile?.name?.split(" ")[0] || "Customer"}</span>
          </h1>
          <p className="text-muted-foreground mt-1">Track and manage your shipments</p>
        </div>
        <Card className="shadow-soft" data-testid="period-filter-card">
          <CardContent className="p-2">
            <Select
              options={PERIOD_OPTIONS.map((p) => ({ label: p.label, value: p.value }))}
              value={periodKey}
              onValueChange={(v) => setRangeValues({ range: v })}
              placeholder="Select period"
              testId="period-select"
            />
          </CardContent>
        </Card>
      </div>

      {/* Clickable cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" data-testid="customer-summary-cards">
        <Link href="/customer/cargo" className="block">
          <DashboardCard title="Your Shipments" value={customerStats.totalCargo} icon={Package} description={`Total assigned to you`} gradient />
        </Link>
        <Link href="/customer/cargo" className="block">
          <DashboardCard
            title="In Transit"
            value={(customerStats.statusCounts.IN_TRANSIT || 0) + (customerStats.statusCounts.OUT_FOR_DELIVERY || 0)}
            icon={Truck}
            description="On the way"
          />
        </Link>
        <Link href="/customer/cargo" className="block">
          <DashboardCard title="Delivered" value={customerStats.statusCounts.DELIVERED || 0} icon={CheckCircle2} description="Successfully delivered" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <StatusPieChart
          data={customerStats.statusCounts}
          title={`Your Cargo Status · ${periodLabel}`}
          description="Snapshot of your shipments in the selected period"
        />
        <Card className="lg:col-span-2 shadow-soft">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center min-h-[280px]">
            <Search className="h-10 w-10 text-muted-foreground mb-3" />
            <h3 className="font-display font-semibold text-lg mb-1">Track Another Shipment</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Have a tracking number but no account assignment? Look up any shipment.
            </p>
            <Button asChild variant="outline" data-testid="open-tracker">
              <Link href="/track">
                <Search className="mr-2 h-4 w-4" />
                Open Tracker
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-display font-semibold">Your Cargo</h2>
        </div>
        <DataTable
          data={list}
          columns={columns}
          rowKey={(row) => row.id}
          emptyMessage="You don't have any cargo yet."
          pageSize={10}
        />
      </div>
    </div>
  );
}
