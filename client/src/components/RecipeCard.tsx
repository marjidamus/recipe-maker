import { Link } from "react-router-dom";
import { Clock, Users, Sparkles } from "lucide-react";
import type { Difficulty, Recipe } from "../types";
import { DIFFICULTY_LABELS, CATEGORY_LABELS } from "../types";

const DIFFICULTY_PILL: Record<Difficulty, string> = {
  EASY: "bg-accent/10 text-accent",
  MEDIUM: "bg-gold/15 text-gold",
  HARD: "bg-primary/10 text-primary",
};

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
  return (
    <Link
      to={`/recipes/${recipe.id}`}
      className="block overflow-hidden rounded-card border border-line bg-surface shadow-sm transition hover:shadow-md"
    >
      <div className="aspect-video w-full bg-bg">
        {recipe.photoUrl ? (
          <img
            src={recipe.photoUrl}
            alt={recipe.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-line">
            <Clock className="h-8 w-8" aria-hidden />
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="mb-1 text-xs font-medium uppercase tracking-wide text-primary">
          {CATEGORY_LABELS[recipe.category]}
        </div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-semibold leading-tight text-ink">
            {recipe.title}
          </h3>
          {recipe.source === "AI" && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">
              <Sparkles className="h-3 w-3" aria-hidden /> AI
            </span>
          )}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-4 w-4" aria-hidden /> {recipe.prepMinutes} мин
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-4 w-4" aria-hidden /> {recipe.servings} порции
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
      </div>
    </Link>
  );
}
