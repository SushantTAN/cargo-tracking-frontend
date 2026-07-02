"use client";
import { Badge } from "@/components/ui/badge";
import { CARGO_STATUS_COLORS, CARGO_STATUS_LABELS } from "@/lib/cargo-constants";
import { CargoStatus } from "@/lib/types";

export function CargoStatusBadge({ status }: { status: CargoStatus }) {
  const variantMap: Record<CargoStatus, "default" | "secondary" | "destructive" | "success" | "warning" | "info" | "outline"> = {
    PENDING: "warning",           // orange-ish
    PICKED_UP: "info",            // blue
    IN_TRANSIT: "default",        // primary
    ARRIVED_AT_HUB: "default",    // primary
    OUT_FOR_DELIVERY: "warning",  // yellow
    DELIVERED: "success",         // green
    CANCELLED: "destructive",     // red
  };
  return (
    <Badge
      variant={variantMap[status]}
      className={`${CARGO_STATUS_COLORS[status]} text-white border-transparent`}
      data-testid={`status-badge-${status}`}
    >
      {CARGO_STATUS_LABELS[status]}
    </Badge>
  );
}
