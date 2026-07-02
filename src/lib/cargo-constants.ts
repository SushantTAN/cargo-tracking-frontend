import { CargoStatus } from "./types";

export const CARGO_STATUSES: CargoStatus[] = [
  "PENDING",
  "PICKED_UP",
  "IN_TRANSIT",
  "ARRIVED_AT_HUB",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

export const CARGO_STATUS_LABELS: Record<CargoStatus, string> = {
  PENDING: "Pending",
  PICKED_UP: "Picked Up",
  IN_TRANSIT: "In Transit",
  ARRIVED_AT_HUB: "Arrived at Hub",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

// Tailwind class names for status accent color
export const CARGO_STATUS_COLORS: Record<CargoStatus, string> = {
  PENDING: "bg-orange-500",
  PICKED_UP: "bg-blue-500",
  IN_TRANSIT: "bg-indigo-500",
  ARRIVED_AT_HUB: "bg-purple-500",
  OUT_FOR_DELIVERY: "bg-yellow-500",
  DELIVERED: "bg-green-500",
  CANCELLED: "bg-red-500",
};
