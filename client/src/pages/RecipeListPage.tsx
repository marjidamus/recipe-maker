import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Sparkles } from "lucide-react";
import RecipeCard from "../components/RecipeCard";
import { Button, Input, Select } from "../components/ui";
import { useRecipes } from "../hooks/useRecipes";
import {
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  CATEGORIES,
  CATEGORY_LABELS,
} from "../types";
import type { Category, Difficulty } from "../types";

function useDebounced<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export default function RecipeListPage() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  const [difficulty, setDifficulty] = useState<Difficulty | "">("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const debouncedQ = useDebounced(q);

  const { data: recipes, isLoading, isError } = useRecipes({
    q: debouncedQ,
    category,
    difficulty,
    tags: selectedTags,
  });

  // The full tag set comes from an unfiltered list, so all stay visible even
  // with an active filter (otherwise the AND filter would hide them).
  const { data: allRecipes } = useRecipes({});

  // Case/whitespace-insensitive dedup (e.g. "Пиле" and "пиле" = one).
  // Selected tags are always present.
  const availableTags = useMemo(() => {
    const byKey = new Map<string, string>();
    const add = (t: string) => {
      const trimmed = t.trim();
      const key = trimmed.toLowerCase();
      if (trimmed && !byKey.has(key)) byKey.set(key, trimmed);
    };
    selectedTags.forEach(add);
    allRecipes?.forEach((r) => r.tags.forEach(add));
    return [...byKey.values()].sort((a, b) => a.localeCompare(b, "bg"));
  }, [allRecipes, selectedTags]);

  const toggleTag = (tag: string) =>
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="font-caveat text-5xl font-bold text-ink">
          Моите рецепти
        </h1>
        <div className="flex gap-2">
          <Link to="/ai">
            <Button variant="ghost">
              <Sparkles className="h-4 w-4 text-accent" /> Сготви с AI
            </Button>
          </Link>
          <Link to="/recipes/new">
            <Button>
              <Plus className="h-4 w-4" /> Нова рецепта
            </Button>
          </Link>
        </div>
      </div>

      {/* Categories — primary browse axis (single-select) */}
      <div className="mb-4 flex flex-wrap gap-1.5">
        <button
          onClick={() => setCategory("")}
          className={`rounded-full border px-3 py-1 text-sm font-medium transition ${
            category === ""
              ? "border-primary bg-primary text-white"
              : "border-line bg-surface text-muted hover:text-ink"
          }`}
        >
          Всички
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full border px-3 py-1 text-sm font-medium transition ${
              category === c
                ? "border-primary bg-primary text-white"
                : "border-line bg-surface text-muted hover:text-ink"
            }`}
          >
            {CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      {/* Search + filter bar */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input
            className="pl-9"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Търси по заглавие…"
          />
        </div>
        <Select
          className="sm:w-48"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as Difficulty | "")}
        >
          <option value="">Всяка трудност</option>
          {DIFFICULTIES.map((d) => (
            <option key={d} value={d}>
              {DIFFICULTY_LABELS[d]}
            </option>
          ))}
        </Select>
      </div>

      {/* Tag filters — all visible; only the selected ones are highlighted */}
      {availableTags.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-1.5">
          {availableTags.map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "border-accent bg-accent text-white"
                    : "border-accent/40 bg-accent/5 text-accent hover:bg-accent/10"
                }`}
              >
                {tag}
              </button>
            );
          })}
          {selectedTags.length > 0 && (
            <button
              onClick={() => setSelectedTags([])}
              className="ml-1 text-xs text-muted underline hover:text-ink"
            >
              изчисти
            </button>
          )}
        </div>
      )}

      {/* Content */}
      {isLoading && <p className="text-muted">Зареждане…</p>}
      {isError && (
        <p className="text-primary">
          Грешка при зареждане — провери дали сървърът работи.
        </p>
      )}
      {recipes && recipes.length === 0 && (
        <div className="rounded-card border border-dashed border-line bg-surface p-10 text-center">
          <p className="text-muted">
            {q || difficulty || selectedTags.length
              ? "Няма рецепти по този филтър."
              : "Още нямаш рецепти. Създай първата си рецепта!"}
          </p>
        </div>
      )}
      {recipes && recipes.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
}
