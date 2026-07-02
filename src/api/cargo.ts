"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { ApiResponse, Cargo, CargoStatusUpdate, CargoStatus, DashboardStats } from "@/lib/types";

export interface CargoFilters {
  status?: string[];
  customerId?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  dateField?: 'createdAt' | 'entryDate';
}

function buildQueryString(filters: CargoFilters): string {
  const params = new URLSearchParams();
  if (filters.status && filters.status.length > 0) params.set("status", filters.status.join(","));
  if (filters.customerId) params.set("customerId", filters.customerId);
  if (filters.search) params.set("search", filters.search);
  if (filters.startDate) params.set("startDate", filters.startDate);
  if (filters.endDate) params.set("endDate", filters.endDate);
  if (filters.dateField) params.set("dateField", filters.dateField);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function useAllCargo(filters: CargoFilters = {}, enabled = true) {
  return useQuery({
    queryKey: ["cargo", "all", filters],
    enabled,
    queryFn: async () => {
      const res = await api.get<ApiResponse<Cargo[]>>(`/cargo${buildQueryString(filters)}`);
      return res.data.data;
    },
  });
}

export function useCargoById(id: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ["cargo", id],
    enabled: !!id && enabled,
    queryFn: async () => {
      const res = await api.get<ApiResponse<Cargo>>(`/cargo/${id}`);
      return res.data.data;
    },
  });
}

export function useCargoByTracking(trackingNumber: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ["cargo", "tracking", trackingNumber],
    enabled: !!trackingNumber && enabled,
    queryFn: async () => {
      const res = await api.get<ApiResponse<Cargo>>(`/cargo/tracking/${trackingNumber}`);
      return res.data.data;
    },
  });
}

export function useCreateCargo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Cargo>) => {
      const res = await api.post<ApiResponse<Cargo>>("/cargo", data);
      return res.data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cargo"] }),
  });
}

export function useUpdateCargo(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Cargo>) => {
      const res = await api.patch<ApiResponse<Cargo>>(`/cargo/${id}`, data);
      return res.data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cargo"] }),
  });
}

export function useCreateStatusUpdate(cargoId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      status: CargoStatus; note?: string;
      latitude?: number | null; longitude?: number | null;
      locationText?: string;
    }) => {
      const res = await api.post<ApiResponse<CargoStatusUpdate>>(`/cargo/${cargoId}/status-updates`, data);
      return res.data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cargo"] }),
  });
}

export function useStatusUpdates(cargoId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ["cargo", cargoId, "status-updates"],
    enabled: !!cargoId && enabled,
    queryFn: async () => {
      const res = await api.get<ApiResponse<CargoStatusUpdate[]>>(`/cargo/${cargoId}/status-updates`);
      return res.data.data;
    },
  });
}

export function useDashboardStats(period: string = 'all_time', enabled = true) {
  return useQuery({
    queryKey: ["dashboard", "stats", period],
    enabled,
    queryFn: async () => {
      const res = await api.get<ApiResponse<DashboardStats>>(
        `/cargo/stats/dashboard${period ? `?period=${encodeURIComponent(period)}` : ''}`
      );
      return res.data.data;
    },
    staleTime: 30_000,
  });
}

export { getApiErrorMessage, getValidationErrors };
