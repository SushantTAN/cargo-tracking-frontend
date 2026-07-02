"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { ApiResponse, User, Permission } from "@/lib/types";

export interface UserFilters {
  role?: string[];
  isActive?: boolean;
  search?: string;
}

function buildUserQueryString(filters: UserFilters): string {
  const params = new URLSearchParams();
  if (filters.role && filters.role.length > 0) params.set("role", filters.role.join(","));
  if (filters.isActive !== undefined) params.set("isActive", String(filters.isActive));
  if (filters.search) params.set("search", filters.search);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function useAllUsers(filters: UserFilters = {}, enabled = true) {
  return useQuery({
    queryKey: ["users", "all", filters],
    enabled,
    queryFn: async () => {
      const res = await api.get<ApiResponse<User[]>>(`/users${buildUserQueryString(filters)}`);
      return res.data.data;
    },
  });
}

export function useUserById(id: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ["users", id],
    enabled: !!id && enabled,
    queryFn: async () => {
      const res = await api.get<ApiResponse<User>>(`/users/${id}`);
      return res.data.data;
    },
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<User> & { password: string; permissionIds?: string[] }) => {
      const res = await api.post<ApiResponse<User>>("/users", data);
      return res.data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}

export function useUpdateUser(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<User>) => {
      const res = await api.patch<ApiResponse<User>>(`/users/${id}`, data);
      return res.data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}

export function useUpdateUserPermissions(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (permissionIds: string[]) => {
      const res = await api.patch<ApiResponse<User>>(`/users/${id}/permissions`, { permissionIds });
      return res.data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}

export function useUpdateUserStatus(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (isActive: boolean) => {
      const res = await api.patch<ApiResponse<User>>(`/users/${id}/status`, { isActive });
      return res.data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}

export function useAllPermissions(enabled = true) {
  return useQuery({
    queryKey: ["permissions", "all"],
    enabled,
    queryFn: async () => {
      const res = await api.get<ApiResponse<Permission[]>>("/permissions");
      return res.data.data;
    },
  });
}

export function useCreatePermission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { name: string; description?: string }) => {
      const res = await api.post<ApiResponse<Permission>>("/permissions", data);
      return res.data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["permissions"] }),
  });
}

export { getApiErrorMessage, getValidationErrors };
