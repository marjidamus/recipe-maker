import { useAuth } from "@clerk/clerk-react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { apiFetch } from "../lib/api";
import type { PantryInput, PantryItem } from "../types";

export function usePantry() {
  const { getToken } = useAuth();
  return useQuery({
    queryKey: ["pantry"],
    queryFn: () => apiFetch<PantryItem[]>("/api/pantry", getToken),
  });
}

export function useCreatePantryItem() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PantryInput) =>
      apiFetch<PantryItem>("/api/pantry", getToken, {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["pantry"] }),
  });
}

export function useUpdatePantryItem() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: PantryInput }) =>
      apiFetch<PantryItem>(`/api/pantry/${id}`, getToken, {
        method: "PATCH",
        body: JSON.stringify(input),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["pantry"] }),
  });
}

export function useDeletePantryItem() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<void>(`/api/pantry/${id}`, getToken, { method: "DELETE" }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["pantry"] }),
  });
}
