import { useState } from "react";
import { Plus, Trash2, Upload, X, Loader2 } from "lucide-react";
import {
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  CATEGORIES,
  CATEGORY_LABELS,
  UNITS,
  UNIT_LABELS,
} from "../types";
import type { Category, Difficulty, RecipeInput, Unit } from "../types";
import { cloudinaryConfigured, uploadImage } from "../lib/cloudinary";
import { Button, Input, Label, Select, Textarea } from "./ui";

interface Props {
  initialValues?: Partial<RecipeInput>;
  onSubmit: (input: RecipeInput) => void;
  submitting?: boolean;
  submitLabel?: string;
  error?: string | null;
}

// In state, quantity is a string so the field can be empty; it's converted
// to a number only on save.
interface IngredientRow {
  name: string;
  quantity: string;
  unit: Unit;
}

const emptyIngredient = (): IngredientRow => ({
  name: "",
  quantity: "",
  unit: "G",
});

export default function RecipeForm({
  initialValues,
  onSubmit,
  submitting = false,
  submitLabel = "Запази рецептата",
  error,
}: Props) {
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [description, setDescription] = useState(
    initialValues?.description ?? "",
  );
  const [photoUrl, setPhotoUrl] = useState(initialValues?.photoUrl ?? "");
  // Numeric fields are strings in state so they can be empty and be
  // validated on save.
  const [servings, setServings] = useState(
    String(initialValues?.servings ?? 2),
  );
  const [prepMinutes, setPrepMinutes] = useState(
    String(initialValues?.prepMinutes ?? 30),
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    initialValues?.difficulty ?? "EASY",
  );
  const [category, setCategory] = useState<Category>(
    initialValues?.category ?? "MAIN",
  );
  const [tags, setTags] = useState<string[]>(initialValues?.tags ?? []);
  const [tagDraft, setTagDraft] = useState("");
  const [steps, setSteps] = useState<string[]>(
    initialValues?.steps?.length ? initialValues.steps : [""],
  );
  const [ingredients, setIngredients] = useState<IngredientRow[]>(
    initialValues?.ingredients?.length
      ? initialValues.ingredients.map((ing) => ({
          name: ing.name,
          quantity: String(ing.quantity),
          unit: ing.unit,
        }))
      : [emptyIngredient()],
  );

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // ---- tags ----
  const addTag = () => {
    const t = tagDraft.trim();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagDraft("");
  };

  // ---- ingredients ----
  const updateIngredient = (i: number, patch: Partial<IngredientRow>) => {
    setIngredients((prev) =>
      prev.map((ing, idx) => (idx === i ? { ...ing, ...patch } : ing)),
    );
  };

  // Each ingredient is filled in (name + quantity). Unit always has a value.
  const ingredientComplete = (ing: IngredientRow) =>
    ing.name.trim() !== "" && ing.quantity.trim() !== "";
  const allIngredientsComplete = ingredients.every(ingredientComplete);
  const allStepsFilled = steps.every((s) => s.trim() !== "");

  // ---- photo ----
  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setPhotoUrl(url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Грешка при качване.");
    } finally {
      setUploading(false);
    }
  };

  // ---- submit ----
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const servingsNum = Number(servings);
    const prepNum = Number(prepMinutes);

    if (!title.trim()) return setFormError("Въведи заглавие.");
    if (!Number.isInteger(servingsNum) || servingsNum < 1)
      return setFormError("Въведи брой порции (цяло число, поне 1).");
    if (!Number.isInteger(prepNum) || prepNum < 1)
      return setFormError("Въведи време за приготвяне (поне 1 минута).");
    if (!allIngredientsComplete)
      return setFormError(
        "Попълни всички полета за съставките (име и количество).",
      );
    if (!allStepsFilled)
      return setFormError("Попълни всички стъпки (или премахни празните).");

    setFormError(null);
    onSubmit({
      title: title.trim(),
      description: description.trim() || undefined,
      photoUrl: photoUrl || undefined,
      servings: servingsNum,
      prepMinutes: prepNum,
      difficulty,
      category,
      tags,
      steps: steps.map((s) => s.trim()),
      ingredients: ingredients.map((ing) => ({
        name: ing.name.trim(),
        quantity: Number(ing.quantity.replace(",", ".")) || 0,
        unit: ing.unit,
      })),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <Label>Заглавие *</Label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="напр. Пилешка супа с лимон"
        />
      </div>

      <div>
        <Label>Описание</Label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          placeholder="Кратко описание (по избор)"
        />
      </div>

      {/* Photo */}
      <div>
        <Label>Снимка</Label>
        {photoUrl ? (
          <div className="relative w-full max-w-sm overflow-hidden rounded-card border border-line">
            <img
              src={photoUrl}
              alt="Преглед"
              className="aspect-video w-full object-cover"
            />
            <button
              type="button"
              onClick={() => setPhotoUrl("")}
              className="absolute right-2 top-2 rounded-full bg-ink/70 p-1 text-white"
              aria-label="Премахни снимката"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <label className="flex w-full max-w-sm cursor-pointer items-center justify-center gap-2 rounded-card border border-dashed border-line bg-surface px-4 py-6 text-sm text-muted hover:border-primary">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {uploading ? "Качване…" : "Качи снимка"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading || !cloudinaryConfigured}
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </label>
        )}
        {!cloudinaryConfigured && (
          <p className="mt-1 text-xs text-muted">
            Cloudinary не е конфигуриран — снимката е по избор.
          </p>
        )}
        {uploadError && (
          <p className="mt-1 text-xs text-primary">{uploadError}</p>
        )}
      </div>

      {/* Category (meal type) */}
      <div>
        <Label>Категория *</Label>
        <Select
          value={category}
          onChange={(e) => setCategory(e.target.value as Category)}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </option>
          ))}
        </Select>
      </div>

      {/* Servings / time / difficulty */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <Label>Порции *</Label>
          <Input
            type="text"
            inputMode="numeric"
            value={servings}
            onChange={(e) => {
              if (/^[0-9]*$/.test(e.target.value)) setServings(e.target.value);
            }}
          />
        </div>
        <div>
          <Label>Време (мин) *</Label>
          <Input
            type="text"
            inputMode="numeric"
            value={prepMinutes}
            onChange={(e) => {
              if (/^[0-9]*$/.test(e.target.value))
                setPrepMinutes(e.target.value);
            }}
          />
        </div>
        <div>
          <Label>Трудност *</Label>
          <Select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {DIFFICULTY_LABELS[d]}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Tags */}
      <div>
        <Label>Тагове</Label>
        <div className="flex gap-2">
          <Input
            value={tagDraft}
            onChange={(e) => setTagDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                addTag();
              }
            }}
            placeholder="напр. веган, десерт — Enter за добавяне"
          />
          <Button type="button" variant="ghost" onClick={addTag}>
            Добави
          </Button>
        </div>
        {tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/5 px-2 py-0.5 text-xs text-accent"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => setTags(tags.filter((t) => t !== tag))}
                  aria-label={`Премахни ${tag}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Ingredients */}
      <div>
        <Label>Съставки *</Label>
        <div className="space-y-2">
          {ingredients.map((ing, i) => (
            <div key={i} className="flex items-center gap-2">
              {}
              <Input
                className="grow basis-48"
                type="text"
                value={ing.name}
                onChange={(e) => updateIngredient(i, { name: e.target.value })}
                placeholder="Съставка"
              />
              {}
              <Input
                className="grow-0 shrink-0 basis-16 px-2"
                type="text"
                inputMode="decimal"
                placeholder="кол."
                value={ing.quantity}
                onChange={(e) => {
                  // numbers only (digits + one decimal comma/dot)
                  const v = e.target.value;
                  if (/^[0-9]*[.,]?[0-9]*$/.test(v)) {
                    updateIngredient(i, { quantity: v });
                  }
                }}
              />
              <Select
                className="grow-0 shrink-0 basis-24 px-1"
                value={ing.unit}
                onChange={(e) =>
                  updateIngredient(i, { unit: e.target.value as Unit })
                }
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {UNIT_LABELS[u]}
                  </option>
                ))}
              </Select>
              <button
                type="button"
                onClick={() =>
                  setIngredients(ingredients.filter((_, idx) => idx !== i))
                }
                disabled={ingredients.length === 1}
                className="px-1 text-muted hover:text-primary disabled:opacity-30"
                aria-label="Премахни съставка"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="ghost"
          className="mt-2"
          disabled={!allIngredientsComplete}
          title={
            !allIngredientsComplete
              ? "Попълни всички полета на текущите съставки"
              : undefined
          }
          onClick={() => setIngredients([...ingredients, emptyIngredient()])}
        >
          <Plus className="h-4 w-4" /> Добави съставка
        </Button>
      </div>

      {/* Steps */}
      <div>
        <Label>Стъпки *</Label>
        <div className="space-y-2">
          {steps.map((step, i) => (
            <div key={i} className="flex gap-2">
              <span className="mt-2 w-5 shrink-0 text-sm font-medium text-muted">
                {i + 1}.
              </span>
              <Textarea
                rows={2}
                value={step}
                onChange={(e) =>
                  setSteps(
                    steps.map((s, idx) => (idx === i ? e.target.value : s)),
                  )
                }
                placeholder={`Стъпка ${i + 1}`}
              />
              <button
                type="button"
                onClick={() => setSteps(steps.filter((_, idx) => idx !== i))}
                disabled={steps.length === 1}
                className="px-1 text-muted hover:text-primary disabled:opacity-30"
                aria-label="Премахни стъпка"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="ghost"
          className="mt-2"
          disabled={!allStepsFilled}
          title={
            !allStepsFilled ? "Попълни текущите стъпки" : undefined
          }
          onClick={() => setSteps([...steps, ""])}
        >
          <Plus className="h-4 w-4" /> Добави стъпка
        </Button>
      </div>

      {(formError || error) && (
        <p className="text-sm text-primary">{formError ?? error}</p>
      )}

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={submitting || uploading}>
          {submitting ? "Запазване…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
