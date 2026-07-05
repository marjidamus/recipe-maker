import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Clock, Users, Pencil, Trash2, Sparkles } from "lucide-react";
import { useRecipe, useDeleteRecipe } from "../hooks/useRecipes";
import { DIFFICULTY_LABELS, CATEGORY_LABELS, UNIT_LABELS } from "../types";
import type { Difficulty } from "../types";
import { Button } from "../components/ui";
import ConfirmDialog from "../components/ConfirmDialog";

const DIFFICULTY_PILL: Record<Difficulty, string> = {
  EASY: "bg-accent/10 text-accent",
  MEDIUM: "bg-gold/15 text-gold",
  HARD: "bg-primary/10 text-primary",
};

export default function RecipeDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: recipe, isLoading, isError } = useRecipe(id);
  const deleteRecipe = useDeleteRecipe();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleDelete = () => {
    deleteRecipe.mutate(id, { onSuccess: () => navigate("/") });
  };

  if (isLoading) return <p className="text-muted">Зареждане…</p>;
  if (isError || !recipe)
    return (
      <div>
        <p className="text-primary">Рецептата не е намерена.</p>
        <Link to="/" className="mt-2 inline-block text-sm text-muted hover:text-ink">
          ← Обратно към рецептите
        </Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        to="/"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" /> Обратно към рецептите
      </Link>

      {recipe.photoUrl && (
        <img
          src={recipe.photoUrl}
          alt={recipe.title}
          className="mb-5 aspect-video w-full rounded-card border border-line object-cover"
        />
      )}

      <div className="mb-1 text-xs font-medium uppercase tracking-wide text-primary">
        {CATEGORY_LABELS[recipe.category]}
      </div>
      <div className="flex items-start justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold text-ink">
          {recipe.title}
          {recipe.source === "AI" && (
            <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 align-middle text-xs font-medium text-accent">
              <Sparkles className="h-3 w-3" /> AI
            </span>
          )}
        </h1>
        <div className="flex shrink-0 gap-2">
          <Link to={`/recipes/${recipe.id}/edit`}>
            <Button variant="ghost">
              <Pencil className="h-4 w-4" /> Редакция
            </Button>
          </Link>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            <Trash2 className="h-4 w-4" /> Триене
          </Button>
        </div>
      </div>

      {recipe.description && (
        <p className="mt-2 text-muted">{recipe.description}</p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
        <span className="inline-flex items-center gap-1">
          <Clock className="h-4 w-4" /> {recipe.prepMinutes} мин
        </span>
        <span className="inline-flex items-center gap-1">
          <Users className="h-4 w-4" /> {recipe.servings} порции
        </span>
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${DIFFICULTY_PILL[recipe.difficulty]}`}
        >
          {DIFFICULTY_LABELS[recipe.difficulty]}
        </span>
      </div>

      {recipe.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {recipe.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-accent/40 bg-accent/5 px-2 py-0.5 text-xs text-accent"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <section className="mt-8">
        <h2 className="font-display text-xl font-semibold text-ink">Съставки</h2>
        <ul className="mt-3 space-y-1.5">
          {recipe.ingredients.map((ing) => (
            <li
              key={ing.id}
              className="flex justify-between border-b border-line py-1.5 text-sm"
            >
              <span className="text-ink">{ing.name}</span>
              <span className="text-muted">
                {ing.unit === "TO_TASTE"
                  ? UNIT_LABELS.TO_TASTE
                  : `${ing.quantity} ${UNIT_LABELS[ing.unit]}`}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-xl font-semibold text-ink">Стъпки</h2>
        <ol className="mt-3 space-y-3">
          {recipe.steps.map((step, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                {i + 1}
              </span>
              <p className="pt-0.5 text-ink">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <ConfirmDialog
        open={confirmOpen}
        title="Изтриване на рецепта"
        message={`Сигурен ли си, че искаш да изтриеш „${recipe.title}"?`}
        loading={deleteRecipe.isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
