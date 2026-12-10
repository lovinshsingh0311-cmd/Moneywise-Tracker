import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Plus, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  categories,
  type Category,
  type Transaction,
  todayISO,
  validateTransaction,
} from "@/lib/moneywise";
export function EntryForm({
  editing,
  onSave,
  onCancel,
}: {
  editing: Transaction | null;
  onSave: (t: Transaction) => void;
  onCancel: () => void;
}) {
  const [date, setDate] = useState("");
  const [type, setType] = useState<"in" | "out">("out");
  const [category, setCategory] = useState<Category>("Food & Snacks");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    setDate(editing?.date ?? todayISO());
    setType(editing?.type ?? "out");
    setCategory(editing?.category ?? "Food & Snacks");
    setAmount(editing ? String(editing.amount) : "");
    setNote(editing?.note ?? "");
    setError(null);
  }, [editing]);
  return (
    <section className="panel" id="add-entry">
      <div className="section-heading">
        <div className="flex items-center gap-2.5">
          <span className="heading-icon">
            <Plus size={18} />
          </span>
          <h2>{editing ? "Edit entry" : "Add an entry"}</h2>
        </div>
        <span className="text-xs text-muted-foreground hidden sm:block">
          Every little entry counts.
        </span>
      </div>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const value = amount.trim() === "" ? NaN : Number(amount);
          const problem = validateTransaction({ date, type, category, amount: value }, todayISO());
          if (problem) {
            setError(problem);
            return;
          }
          onSave({
            id: editing?.id ?? crypto.randomUUID(),
            date,
            type,
            category,
            amount: value,
            ...(note.trim() ? { note: note.trim() } : {}),
          });
          setDate(todayISO());
          setAmount("");
          setNote("");
          setError(null);
          setType("out");
          setCategory("Food & Snacks");
        }}
      >
        <div className="entry-grid">
          <label className="field">
            Date
            <input
              aria-label="Entry date"
              type="date"
              value={date}
              max={todayISO()}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <div className="field">
            <span>Type</span>
            <div className="type-switch">
              <Button
                type="button"
                variant="ghost"
                aria-pressed={type === "in"}
                className={type === "in" ? "type-in active" : "type-in"}
                onClick={() => setType("in")}
              >
                <ArrowDownLeft />
                In
              </Button>
              <Button
                type="button"
                variant="ghost"
                aria-pressed={type === "out"}
                className={type === "out" ? "type-out active" : "type-out"}
                onClick={() => setType("out")}
              >
                <ArrowUpRight />
                Out
              </Button>
            </div>
          </div>
          <div className="field">
            <label htmlFor="entry-category">Category</label>
            <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
              <SelectTrigger id="entry-category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem value={c} key={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <label className="field">
            Amount
            <div className="money-input">
              <span>₹</span>
              <input
                aria-label="Entry amount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
          </label>
        </div>
        <div className="mt-4 flex gap-3 items-end flex-wrap">
          <label className="field flex-1 min-w-40">
            Note <span className="optional">(optional)</span>
            <input
              aria-label="Entry note"
              placeholder="What was it for?"
              maxLength={200}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          {editing && (
            <Button type="button" variant="outline" onClick={onCancel}>
              <X />
              Cancel
            </Button>
          )}
          <Button type="submit" className="entry-submit">
            {editing ? <Check /> : <Plus />}
            {editing ? "Save changes" : "Add entry"}
          </Button>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}
