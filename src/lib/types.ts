export type Role = "ADMIN" | "STAFF" | "CUSTOMER";

export type CargoStatus =
  | "PENDING" | "PICKED_UP" | "IN_TRANSIT" | "ARRIVED_AT_HUB"
  | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  contact?: string | null;
  role: Role;
  isActive: boolean;
  permissions?: string[];
}

export interface Permission {
  id: string;
  name: string;
  description?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  contact?: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  permissions: string[];
}

export interface Cargo {
  id: string;
  trackingNumber: string;
  title: string;
  description?: string | null;
  weight?: number | null;
  price?: number | null;
  senderName: string;
  senderEmail?: string | null;
  senderContact?: string | null;
  receiverName: string;
  receiverEmail?: string | null;
  receiverContact?: string | null;
  origin: string;
  destination: string;
  currentStatus: CargoStatus;
  entryDate: string;
  customerId?: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  customer?: { id: string; name: string; email: string; contact?: string | null } | null;
  createdBy?: { id: string; name: string; email: string } | null;
  statusUpdates?: CargoStatusUpdate[];
}

export interface CargoStatusUpdate {
  id: string;
  cargoId: string;
  status: CargoStatus;
  note?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  locationText?: string | null;
  updatedById: string;
  createdAt: string;
  updatedBy?: { id: string; name: string } | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors?: Record<string, string[]>;
}

export type DashboardPeriod =
  | 'today' | 'yesterday'
  | 'this_week' | 'last_week'
  | 'this_month' | 'last_month'
  | 'last_7_days' | 'last_30_days' | 'last_90_days'
  | 'this_year' | 'all_time';

export interface DashboardStats {
  period: DashboardPeriod;
  range: { start: string; end: string } | null;
  totalCargo: number;
  totalWeightKg: number;
  statusCounts: Record<string, number>;
  daily: Array<{ date: string; count: number }>;
  weekly: Array<{ week: string; count: number }>;
  monthly: Array<{ month: string; count: number }>;
}
