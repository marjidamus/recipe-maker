import { useAuth } from "@clerk/clerk-react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { apiFetch } from "../lib/api";
import type { Category, Difficulty, Recipe, RecipeInput } from "../types";

export interface RecipeFilters {
  q?: string;
  tags?: string[];
  difficulty?: Difficulty | "";
  category?: Category | "";
}

function buildQuery(filters: RecipeFilters): string {
  const params = new URLSearchParams();
  if (filters.q?.trim()) params.set("q", filters.q.trim());
  if (filters.tags?.length) params.set("tags", filters.tags.join(","));
  if (filters.difficulty) params.set("difficulty", filters.difficulty);
  if (filters.category) params.set("category", filters.category);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function useRecipes(filters: RecipeFilters = {}) {
  const { getToken } = useAuth();
  return useQuery({
    queryKey: ["recipes", filters],
    queryFn: () =>
      apiFetch<Recipe[]>(`/api/recipes${buildQuery(filters)}`, getToken),
  });
}

export function useRecipe(id: string) {
  const { getToken } = useAuth();
  return useQuery({
    queryKey: ["recipe", id],
    queryFn: () => apiFetch<Recipe>(`/api/recipes/${id}`, getToken),
    enabled: Boolean(id),
  });
}

export function useCreateRecipe() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RecipeInput) =>
      apiFetch<Recipe>("/api/recipes", getToken, {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recipes"] });
    },
  });
}

export function useUpdateRecipe(id: string) {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RecipeInput) =>
      apiFetch<Recipe>(`/api/recipes/${id}`, getToken, {
        method: "PATCH",
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recipes"] });
      queryClient.invalidateQueries({ queryKey: ["recipe", id] });
    },
  });
}

export function useDeleteRecipe() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<void>(`/api/recipes/${id}`, getToken, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recipes"] });
    },
  });
}
