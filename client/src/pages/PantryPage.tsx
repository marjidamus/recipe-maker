import { useState } from "react";
import { Plus, Pencil, Trash2, Check, X } from "lucide-react";
import {
  usePantry,
  useCreatePantryItem,
  useUpdatePantryItem,
  useDeletePantryItem,
} from "../hooks/usePantry";
import { UNITS, UNIT_LABELS } from "../types";
import type { PantryInput, PantryItem, Unit } from "../types";
import { Button, Input, Select } from "../components/ui";
import ConfirmDialog from "../components/ConfirmDialog";

type UnitChoice = Unit | "";

const onlyNumber = (v: string) => /^[0-9]*[.,]?[0-9]*$/.test(v);
const toQuantity = (v: string): number | null =>
  v.trim() === "" ? null : Number(v.replace(",", ".")) || 0;

function UnitSelect({
  value,
  onChange,
  className,
}: {
  value: UnitChoice;
  onChange: (u: UnitChoice) => void;
  className?: string;
}) {
  return (
    <Select
      className={className}
      value={value}
      onChange={(e) => onChange(e.target.value as UnitChoice)}
    >
      <option value="">—</option>
      {UNITS.map((u) => (
        <option key={u} value={u}>
          {UNIT_LABELS[u]}
        </option>
      ))}
    </Select>
  );
}

function PantryRow({ item }: { item: PantryItem }) {
  const updateItem = useUpdatePantryItem();
  const deleteItem = useDeletePantryItem();
  const [editing, setEditing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [name, setName] = useState(item.name);
  const [quantity, setQuantity] = useState(
    item.quantity === null ? "" : String(item.quantity),
  );
  const [unit, setUnit] = useState<UnitChoice>(item.unit ?? "");

  const complete = name.trim() !== "" && quantity.trim() !== "" && unit !== "";

  const save = () => {
    if (!complete) return; 
    const input: PantryInput = {
      name: name.trim(),
      quantity: toQuantity(quantity),
      unit,
    };
    updateItem.mutate({ id: item.id, input }, { onSuccess: () => setEditing(false) });
  };

  const cancel = () => {
    setName(item.name);
    setQuantity(item.quantity === null ? "" : String(item.quantity));
    setUnit(item.unit ?? "");
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex items-center gap-2 border-b border-line py-2">
        <Input
          className="grow basis-40"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Продукт"
        />
        <Input
          className="grow-0 shrink-0 basis-16 px-2"
          inputMode="decimal"
          placeholder="кол."
          value={quantity}
          onChange={(e) => onlyNumber(e.target.value) && setQuantity(e.target.value)}
        />
        <UnitSelect
          className="grow-0 shrink-0 basis-24 px-1"
          value={unit}
          onChange={setUnit}
        />
        <button
          type="button"
          onClick={save}
          disabled={!complete}
          title={!complete ? "Попълни всички полета" : undefined}
          className="px-1 text-accent hover:opacity-70 disabled:opacity-30"
          aria-label="Запази"
        >
          <Check className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={cancel}
          className="px-1 text-muted hover:text-ink"
          aria-label="Откажи"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 border-b border-line py-2.5">
      <span className="grow text-ink">{item.name}</span>
      <span className="text-sm text-muted">
        {item.quantity !== null && item.quantity}
        {item.unit && ` ${UNIT_LABELS[item.unit]}`}
      </span>
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="px-1 text-muted hover:text-primary"
        aria-label="Редакция"
      >
        <Pencil className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        className="px-1 text-muted hover:text-primary"
        aria-label="Триене"
      >
        <Trash2 className="h-4 w-4" />
      </button>
      <ConfirmDialog
        open={confirmOpen}
        title="Изтриване на продукт"
        message={`Изтриване на „${item.name}" от шкафа?`}
        loading={deleteItem.isPending}
        onConfirm={() => deleteItem.mutate(item.id)}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}

export default function PantryPage() {
  const { data: items, isLoading, isError } = usePantry();
  const createItem = useCreatePantryItem();

  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState<UnitChoice>("");

  const complete = name.trim() !== "" && quantity.trim() !== "" && unit !== "";

  const add = () => {
    if (!complete) return; 
    createItem.mutate(
      {
        name: name.trim(),
        quantity: toQuantity(quantity),
        unit,
      },
      {
        onSuccess: () => {
          setName("");
          setQuantity("");
          setUnit("");
        },
      },
    );
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 font-display text-3xl font-semibold text-ink">Шкаф</h1>
      <p className="mb-6 text-muted">
        Продуктите тук ги подаваш на AI помощника при генериране на рецепта.
      </p>

      {/* Add */}
      <div className="mb-6 flex items-center gap-2">
        <Input
          className="grow basis-40"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="Продукт (напр. брашно)"
        />
        <Input
          className="grow-0 shrink-0 basis-16 px-2"
          inputMode="decimal"
          placeholder="кол."
          value={quantity}
          onChange={(e) => onlyNumber(e.target.value) && setQuantity(e.target.value)}
        />
        <UnitSelect
          className="grow-0 shrink-0 basis-24 px-1"
          value={unit}
          onChange={setUnit}
        />
        <Button
          onClick={add}
          disabled={!complete || createItem.isPending}
          title={!complete ? "Попълни всички полета" : undefined}
        >
          <Plus className="h-4 w-4" /> Добави
        </Button>
      </div>

      {isLoading && <p className="text-muted">Зареждане…</p>}
      {isError && (
        <p className="text-primary">Грешка при зареждане на шкафа.</p>
      )}
      {items && items.length === 0 && (
        <div className="rounded-card border border-dashed border-line bg-surface p-8 text-center text-muted">
          Шкафът е празен. Добави продукти отгоре.
        </div>
      )}
      {items && items.length > 0 && (
        <div className="rounded-card border border-line bg-surface px-4">
          {items.map((item) => (
            <PantryRow key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
