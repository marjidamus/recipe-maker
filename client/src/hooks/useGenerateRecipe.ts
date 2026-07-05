import { useAuth } from "@clerk/clerk-react";
import { useMutation } from "@tanstack/react-query";
import { apiFetch } from "../lib/api";
import type { RecipeInput } from "../types";

interface GenerateArgs {
  prompt: string;
  usePantry: boolean;
}

// The AI draft comes in the same shape as manual creation (no photo/source).
export function useGenerateRecipe() {
  const { getToken } = useAuth();
  return useMutation({
    mutationFn: ({ prompt, usePantry }: GenerateArgs) =>
      apiFetch<RecipeInput>("/api/ai/generate", getToken, {
        method: "POST",
        body: JSON.stringify({ prompt, usePantry }),
      }),
  });
}
