import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import RecipeForm from "../components/RecipeForm";
import { useCreateRecipe } from "../hooks/useRecipes";
import type { RecipeInput } from "../types";

export default function RecipeCreatePage() {
  const navigate = useNavigate();
  const createRecipe = useCreateRecipe();

  const handleSubmit = (input: RecipeInput) => {
    createRecipe.mutate(input, {
      onSuccess: () => navigate("/"),
    });
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        to="/"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" /> Обратно към рецептите
      </Link>
      <h1 className="mb-6 font-display text-3xl font-semibold text-ink">
        Нова рецепта
      </h1>
      <RecipeForm
        onSubmit={handleSubmit}
        submitting={createRecipe.isPending}
        error={
          createRecipe.isError ? "Запазването се провали. Опитай пак." : null
        }
      />
    </div>
  );
}
