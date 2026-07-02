"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ApiResponse, Cargo } from "@/lib/types";

export function useCustomerProfile() {
  return useQuery({
    queryKey: ["customer", "profile"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<any>>("/customer/profile");
      return res.data.data;
    },
  });
}

export function useCustomerCargo() {
  return useQuery({
    queryKey: ["customer", "cargo"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<Cargo[]>>("/customer/cargo");
      return res.data.data;
    },
  });
}

export function useCustomerCargoById(id: string | undefined) {
  return useQuery({
    queryKey: ["customer", "cargo", id],
    enabled: !!id,
    queryFn: async () => {
      const res = await api.get<ApiResponse<Cargo>>(`/customer/cargo/${id}`);
      return res.data.data;
    },
  });
}
