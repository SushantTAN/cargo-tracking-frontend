"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import { useAllCargo } from "@/api/cargo";
import { useDashboardStats } from "@/api/cargo";
import { useAllUsers } from "@/api/users";
import { DashboardCard } from "@/components/common/DashboardCard";
import { SkeletonStatsGrid, SkeletonTable } from "@/components/ui/skeleton";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { SkeletonCard } from "@/components/ui/skeleton";
import { Package, Truck, Users, CheckCircle2, Clock, XCircle, Weight, Activity } from "lucide-react";
import { CargoStatusBadge } from "@/components/cargo/CargoStatusBadge";
import { DataTable, Column } from "@/components/common/DataTable";
import { Cargo, DashboardPeriod } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { getStoredUser } from "@/lib/auth";
import { StatusPieChart } from "@/components/charts/StatusPieChart";
import { MovementLineChart, Period } from "@/components/charts/MovementLineChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useFilterSearchParams } from "@/hooks/useFilterSearchParams";
import { Select } from "@/components/common/Select";
import { useMounted } from "@/hooks/useMounted";

const PERIOD_OPTIONS: Array<{ value: DashboardPeriod; label: string }> = [
  { value: "today", label: "Today" },
  { value: "this_week", label: "This Week" },
  { value: "last_week", label: "Last Week" },
  { value: "this_month", label: "This Month" },
  { value: "last_month", label: "Last Month" },
  { value: "last_7_days", label: "Last 7 Days" },
  { value: "last_30_days", label: "Last 30 Days" },
  { value: "last_90_days", label: "Last 90 Days" },
  { value: "this_year", label: "This Year" },
  { value: "all_time", label: "All Time" },
];

export default function AdminDashboard() {
  const mounted = useMounted();
  const user = mounted ? getStoredUser() : null;
  const [period, setPeriod] = useState<Period>("daily");
  const { values: rangeValues, setValues: setRangeValues } = useFilterSearchParams<{
    range: string;
  }>({ range: "all_time" });
  const periodKey = (rangeValues.range || "all_time") as DashboardPeriod;

  const { data: cargo, isLoading: cargoLoading, isError: cargoError, refetch: refetchCargo } = useAllCargo();
  const { data: users, isLoading: usersLoading, isError: usersError, refetch: refetchUsers } = useAllUsers();
  const { data: stats, isLoading: statsLoading } = useDashboardStats(periodKey);

  // Hooks must run unconditionally and BEFORE any early `return` statements.
  // Compute `recentCargo` here so the Rules of Hooks are never violated.
  const recentCargo = useMemo(
    () => (cargo ? [...cargo].slice(0, 5) : []),
    [cargo]
  );

  if (cargoLoading || usersLoading || statsLoading) {
    return (
      <div className="space-y-6" data-testid="dashboard-loading">
        <SkeletonStatsGrid count={4} />
        <SkeletonStatsGrid count={4} />
        <SkeletonTable rows={5} columns={6} />
      </div>
    );
  }

  if (cargoError || usersError) {
    return <ErrorMessage message="Failed to load dashboard data" onRetry={() => { refetchCargo(); refetchUsers(); }} />;
  }

  const cargoList = cargo || [];
  const userList = users || [];
  const dashboardStats = stats || {
    period: periodKey,
    range: null,
    totalCargo: cargoList.length,
    totalWeightKg: 0,
    statusCounts: { PENDING: 0, PICKED_UP: 0, IN_TRANSIT: 0, ARRIVED_AT_HUB: 0, OUT_FOR_DELIVERY: 0, DELIVERED: 0, CANCELLED: 0 },
    daily: [], weekly: [], monthly: [],
  };

  const columns: Column<Cargo>[] = [
    {
      header: "Tracking #", sticky: true,
      accessor: (row) => <span className="font-mono text-xs" data-testid={`recent-cargo-${row.id}-tracking`}>{row.trackingNumber}</span>,
    },
    { header: "Title", accessor: "title" },
    { header: "Receiver", accessor: "receiverName" },
    {
      header: "Weight",
      accessor: (row) => row.weight != null ? <span className="text-xs">{row.weight} kg</span> : <span className="text-xs text-muted-foreground">—</span>,
    },
    { header: "Status", accessor: (row) => <CargoStatusBadge status={row.currentStatus} /> },
    { header: "Created", accessor: (row) => formatDate(row.createdAt) },
    {
      header: "",
      accessor: (row) => (
        <Link href={`/admin/cargo/${row.id}`}>
          <Button variant="ghost" size="sm">View</Button>
        </Link>
      ),
      className: "text-right",
    },
  ];

  const periodLabel = PERIOD_OPTIONS.find((p) => p.value === periodKey)?.label || "All Time";
  const rangeParam = `?range=${encodeURIComponent(periodKey)}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight">
            Welcome back, <span className="text-brand-gradient">{user?.name?.split(" ")[0] || "Admin"}</span>
          </h1>
          <p className="text-muted-foreground mt-1">Here&apos;s what&apos;s happening with your shipments · <span data-testid="dashboard-period-label">{periodLabel}</span></p>
        </div>
        {/* Period filter - controls charts AND summary cards via ?range= */}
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

      {/* Clickable summary cards - link to filtered list pages */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" data-testid="dashboard-summary-cards">
        <Link href={`/admin/cargo${rangeParam}`} className="block">
          <DashboardCard
            title="Total Cargo"
            value={dashboardStats.totalCargo}
            icon={Package}
            description={`All in ${periodLabel.toLowerCase()}`}
            gradient
          />
        </Link>
        <Link href={`/admin/cargo${rangeParam}&status=IN_TRANSIT`} className="block">
          <DashboardCard
            title="In Transit"
            value={dashboardStats.statusCounts.IN_TRANSIT || 0}
            icon={Truck}
            description="Currently moving"
          />
        </Link>
        <Link href={`/admin/cargo${rangeParam}&status=DELIVERED`} className="block">
          <DashboardCard
            title="Delivered"
            value={dashboardStats.statusCounts.DELIVERED || 0}
            icon={CheckCircle2}
            description="Successfully delivered"
          />
        </Link>
        <Link href={`/admin/cargo${rangeParam}&status=PENDING`} className="block">
          <DashboardCard
            title="Pending"
            value={dashboardStats.statusCounts.PENDING || 0}
            icon={Clock}
            description="Awaiting pickup"
          />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href={`/admin/cargo${rangeParam}&status=CANCELLED`} className="block">
          <DashboardCard
            title="Cancelled"
            value={dashboardStats.statusCounts.CANCELLED || 0}
            icon={XCircle}
            description="Cancelled in period"
          />
        </Link>
        <Link href="/admin/users" className="block">
          <DashboardCard
            title="Users"
            value={userList.length}
            icon={Users}
            description={`${userList.filter((u) => u.role === "CUSTOMER").length} customers`}
          />
        </Link>
        <DashboardCard
          title="Total Weight"
          value={`${dashboardStats.totalWeightKg.toLocaleString()} kg`}
          icon={Weight}
          description={`Cumulative weight (${periodLabel.toLowerCase()})`}
        />
        <DashboardCard
          title="Arrived at Hub"
          value={dashboardStats.statusCounts.ARRIVED_AT_HUB || 0}
          icon={Activity}
          description="At distribution centers"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-2">
          <StatusPieChart
            data={dashboardStats.statusCounts}
            title={`Cargo by Status · ${periodLabel}`}
            description="Current snapshot for the selected period"
          />
        </div>
        <div className="lg:col-span-3">
          <Card className="shadow-soft">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div>
                <CardTitle className="text-base">Cargo Movements</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">New cargo created over time</p>
              </div>
              <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)}>
                <TabsList className="h-8" data-testid="chart-period-tabs">
                  <TabsTrigger value="daily" className="text-xs h-7" data-testid="chart-tab-daily">Daily</TabsTrigger>
                  <TabsTrigger value="weekly" className="text-xs h-7" data-testid="chart-tab-weekly">Weekly</TabsTrigger>
                  <TabsTrigger value="monthly" className="text-xs h-7" data-testid="chart-tab-monthly">Monthly</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardHeader>
            <CardContent className="pt-0">
              <MovementLineChart
                daily={dashboardStats.daily}
                weekly={dashboardStats.weekly}
                monthly={dashboardStats.monthly}
                period={period}
                title=""
              />
            </CardContent>
          </Card>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-display font-semibold">Recent Cargo</h2>
          <Link href={`/admin/cargo${rangeParam}`}>
            <Button variant="outline" size="sm" data-testid="view-all-cargo">View All</Button>
          </Link>
        </div>
        <DataTable
          data={recentCargo}
          columns={columns}
          rowKey={(row) => row.id}
          emptyMessage="No cargo yet. Create your first shipment."
        />
      </div>
    </div>
  );
}
