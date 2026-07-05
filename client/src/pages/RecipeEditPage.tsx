import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import RecipeForm from "../components/RecipeForm";
import { useRecipe, useUpdateRecipe } from "../hooks/useRecipes";
import type { RecipeInput } from "../types";

export default function RecipeEditPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: recipe, isLoading, isError } = useRecipe(id);
  const updateRecipe = useUpdateRecipe(id);

  if (isLoading) return <p className="text-muted">Зареждане…</p>;
  if (isError || !recipe)
    return <p className="text-primary">Рецептата не е намерена.</p>;

  const initialValues: RecipeInput = {
    title: recipe.title,
    description: recipe.description ?? undefined,
    photoUrl: recipe.photoUrl ?? undefined,
    servings: recipe.servings,
    prepMinutes: recipe.prepMinutes,
    difficulty: recipe.difficulty,
    category: recipe.category,
    tags: recipe.tags,
    source: recipe.source,
    steps: recipe.steps,
    ingredients: recipe.ingredients.map((ing) => ({
      name: ing.name,
      quantity: ing.quantity,
      unit: ing.unit,
    })),
  };

  const handleSubmit = (input: RecipeInput) => {
    updateRecipe.mutate(input, {
      onSuccess: () => navigate(`/recipes/${id}`),
    });
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        to={`/recipes/${id}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" /> Обратно към рецептата
      </Link>
      <h1 className="mb-6 font-display text-3xl font-semibold text-ink">
        Редакция на рецепта
      </h1>
      <RecipeForm
        initialValues={initialValues}
        onSubmit={handleSubmit}
        submitting={updateRecipe.isPending}
        submitLabel="Запази промените"
        error={updateRecipe.isError ? "Запазването се провали. Опитай пак." : null}
      />
    </div>
  );
}
