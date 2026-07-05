import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Loader2, RotateCcw } from "lucide-react";
import RecipeForm from "../components/RecipeForm";
import { Button, Label, Textarea } from "../components/ui";
import { useGenerateRecipe } from "../hooks/useGenerateRecipe";
import { useCreateRecipe } from "../hooks/useRecipes";
import type { RecipeInput } from "../types";

export default function AIGeneratePage() {
  const navigate = useNavigate();
  const generate = useGenerateRecipe();
  const createRecipe = useCreateRecipe();

  const [prompt, setPrompt] = useState("");
  const [usePantry, setUsePantry] = useState(false);
  const [draft, setDraft] = useState<RecipeInput | null>(null);

  const handleGenerate = () => {
    if (prompt.trim().length < 3) return;
    generate.mutate(
      { prompt: prompt.trim(), usePantry },
      { onSuccess: (data) => setDraft(data) },
    );
  };

  const handleSave = (input: RecipeInput) => {
    createRecipe.mutate(
      { ...input, source: "AI" },
      { onSuccess: (recipe) => navigate(`/recipes/${recipe.id}`) },
    );
  };

  if (draft) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h1 className="font-display text-3xl font-semibold text-ink">
            Прегледай и запази
          </h1>
          <Button
            variant="ghost"
            onClick={() => setDraft(null)}
            disabled={createRecipe.isPending}
          >
            <RotateCcw className="h-4 w-4" /> Пробвай пак
          </Button>
        </div>
        <div className="mb-4 flex items-center gap-2 rounded-card border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-accent">
          <Sparkles className="h-4 w-4" />
          Черновата е генерирана от AI. Прегледай я и я коригирай преди запис.
        </div>
        <RecipeForm
          initialValues={draft}
          onSubmit={handleSave}
          submitting={createRecipe.isPending}
          submitLabel="Запази рецептата"
          error={
            createRecipe.isError ? "Запазването се провали. Опитай пак." : null
          }
        />
      </div>
    );
  }

  // Phase 1 — prompt.
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 font-display text-3xl font-semibold text-ink">
        Генерирай рецепта с AI
      </h1>
      <p className="mb-6 text-muted">
        Опиши какво искаш да сготвиш — AI ще предложи рецепта, която можеш да
        коригираш и запазиш.
      </p>

      <div>
        <Label>Какво да сготвим?</Label>
        <Textarea
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="напр. лек обяд с пиле и лимон за 2 порции"
        />
      </div>

      <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          className="h-4 w-4 accent-primary"
          checked={usePantry}
          onChange={(e) => setUsePantry(e.target.checked)}
        />
        Използвай моя шкаф
      </label>

      {generate.isError && (
        <p className="mt-4 text-sm text-primary">
          AI помощникът не успя да генерира рецепта. Опитай пак.
        </p>
      )}

      <div className="mt-6">
        <Button
          onClick={handleGenerate}
          disabled={prompt.trim().length < 3 || generate.isPending}
        >
          {generate.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Генериране…
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" /> Генерирай
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
