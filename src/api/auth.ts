"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { ApiResponse, AuthUser } from "@/lib/types";
import { clearAuth, setStoredUser, setToken, setRefreshToken } from "@/lib/auth";

export function useLogin() {
  return useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      const res = await api.post<ApiResponse<{ user: AuthUser; accessToken: string; refreshToken: string }>>("/auth/login", data);
      return res.data.data;
    },
    onSuccess: (data) => {
      setToken(data.accessToken);
      setRefreshToken(data.refreshToken);
      setStoredUser(data.user);
    },
  });
}

export function useRegisterCustomer() {
  return useMutation({
    mutationFn: async (data: { name: string; email: string; password: string }) => {
      const res = await api.post<ApiResponse<{ user: AuthUser; accessToken: string; refreshToken: string }>>("/auth/register-customer", data);
      return res.data.data;
    },
    onSuccess: (data) => {
      setToken(data.accessToken);
      setRefreshToken(data.refreshToken);
      setStoredUser(data.user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      try {
        await api.post("/auth/logout", {});
      } catch {
        // ignore - logout is best-effort on the server
      }
    },
    onSettled: () => {
      clearAuth();
      queryClient.clear();
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    },
  });
}

export function useMe(enabled: boolean = true) {
  return useQuery({
    queryKey: ["me"],
    enabled,
    queryFn: async () => {
      const res = await api.get<ApiResponse<AuthUser>>("/auth/me");
      return res.data.data;
    },
  });
}

export { getApiErrorMessage, getValidationErrors };
