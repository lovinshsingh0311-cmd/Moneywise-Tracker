import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  CalendarDays,
  Target,
  Pencil,
  Trash2,
  Plus,
  Search,
  SlidersHorizontal,
  ShieldCheck,
  Sprout,
  Lightbulb,
  TrendingUp,
  ArrowRight,
  PiggyBank,
  CheckCircle2,
  X,
  Coffee,
  BookOpen,
  Bus,
  Clapperboard,
  Shapes,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EntryForm } from "@/components/moneywise/entry-form";
import { SpendingChart, categoryClass } from "@/components/moneywise/spending-chart";
import {
  categories,
  filterTransactions,
  makeSample,
  parseSaved,
  rupees,
  STORAGE_KEY,
  summarize,
  todayISO,
  validateGoal,
  type Transaction,
  type Goal,
  type Filters,
} from "@/lib/moneywise";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MoneyWise — Pocket Money & Savings Tracker" },
      {
        name: "description",
        content:
          "Your pocket money, with a plan. Track rupee expenses, understand your spending and reach your savings goals with MoneyWise.",
      },
      { property: "og:title", content: "MoneyWise — Pocket Money & Savings Tracker" },
      {
        property: "og:description",
        content: "A private pocket money and savings tracker for Indian students.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});
const icons = {
  "Pocket Money": Wallet,
  "Food & Snacks": Coffee,
  Travel: Bus,
  Books: BookOpen,
  Entertainment: Clapperboard,
  Other: Shapes,
};
const emptyFilters: Filters = { category: "All", from: "", to: "", search: "" };
function Index() {
  const savedSnapshot = useRef<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [goalOpen, setGoalOpen] = useState(false);
  const [goalAmount, setGoalAmount] = useState("");
  const [goalDate, setGoalDate] = useState("");
  const [goalError, setGoalError] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [today, setToday] = useState("");
  useEffect(() => {
    const date = todayISO();
    setToday(date);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const data = raw === null ? makeSample(date) : parseSaved(raw);
      savedSnapshot.current = raw;
      setTransactions(data.transactions);
      setGoal(data.goal);
    } catch {
      setStorageError("Saved data could not be read. Your existing data has not been overwritten.");
      return;
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      const current = localStorage.getItem(STORAGE_KEY);
      if (current !== savedSnapshot.current) {
        const fresh = current === null ? { transactions: [], goal: null } : parseSaved(current);
        savedSnapshot.current = current;
        setTransactions(fresh.transactions);
        setGoal(fresh.goal);
        setNotice("Updated from another tab. Please try your change again.");
        return;
      }
      const raw = JSON.stringify({ transactions, goal });
      localStorage.setItem(STORAGE_KEY, raw);
      savedSnapshot.current = raw;
      setStorageError("");
    } catch {
      setStorageError(
        "Your browser could not save these changes. Keep this page open to avoid losing them.",
      );
    }
  }, [transactions, goal, ready]);
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      try {
        const data =
          event.newValue === null ? { transactions: [], goal: null } : parseSaved(event.newValue);
        savedSnapshot.current = event.newValue;
        setTransactions(data.transactions);
        setGoal(data.goal);
        setReady(true);
      } catch {
        setReady(false);
        setStorageError(
          "Saved data from another tab could not be read. Editing is paused to protect your data.",
        );
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    const update = () => setToday(todayISO());
    const timer = window.setInterval(update, 60000);
    window.addEventListener("focus", update);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timer);
  }, [notice]);
  const visible = useMemo(() => filterTransactions(transactions, filters), [transactions, filters]);
  const stats = useMemo(
    () => summarize(visible, goal, today || "2026-12-09"),
    [visible, goal, today],
  );
  const filtered =
    filters.category !== "All" || Boolean(filters.from || filters.to || filters.search);
  const invalidRange = Boolean(filters.from && filters.to && filters.from > filters.to);
  const openGoal = () => {
    setGoalAmount(goal ? String(goal.targetAmount) : "");
    setGoalDate(goal?.targetDate ?? "");
    setGoalError(null);
    setGoalOpen(true);
  };
  const displayDate = (date: string) =>
    new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <a href="/" className="brand">
            <span className="brand-mark">
              <Wallet size={23} />
            </span>
            <span>
              Money<span className="text-primary">Wise</span>
              <span className="brand-dot">.</span>
            </span>
          </a>
          <div className="header-nav">
            <span className="nav-active">Overview</span>
            <a href="#history">Transactions</a>
          </div>
          <div className="privacy-label">
            <ShieldCheck size={15} />
            <span>Just you. Just your browser.</span>
          </div>
          <span className="student-avatar" title="Your personal space">
            MW
          </span>
        </div>
      </header>
      <main className="main-container">
        <div className="welcome-row">
          <div>
            <div className="eyebrow">
              <span className="tiny-dot" /> A LITTLE MONEY. A LOT OF POSSIBILITIES.
            </div>
            <h1>
              Your money, with a plan<span className="text-primary">.</span>
            </h1>
            <p>Keep track of today. Save for what’s next.</p>
          </div>
          <div className="today-label">
            <CalendarDays size={16} />
            {today ? displayDate(today) : "Your overview"}
          </div>
        </div>
        {storageError && (
          <div className="storage-error" role="alert">
            <p>{storageError}</p>
            {!ready && (
              <Button
                variant="outline"
                className="mt-3"
                onClick={() => {
                  if (
                    !window.confirm(
                      "Download a backup of your unreadable data and start fresh with sample entries?",
                    )
                  )
                    return;
                  try {
                    const raw = localStorage.getItem(STORAGE_KEY);
                    if (raw) {
                      const url = URL.createObjectURL(
                        new Blob([raw], { type: "application/json" }),
                      );
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "moneywise-backup.json";
                      a.click();
                      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
                    }
                    savedSnapshot.current = raw;
                    const sample = makeSample(todayISO());
                    setTransactions(sample.transactions);
                    setGoal(sample.goal);
                    setReady(true);
                  } catch {
                    setStorageError(
                      "Browser storage is unavailable. Enable local storage in your browser, then refresh this page.",
                    );
                  }
                }}
              >
                Back up & start fresh
              </Button>
            )}
          </div>
        )}
        <div className="summary-grid">
          <Summary
            label="Total received"
            amount={rupees(stats.received)}
            icon={<ArrowDownLeft />}
            tone="received"
            footer="A little boost to your pocket"
          />
          <Summary
            label="Total spent"
            amount={rupees(stats.spent)}
            icon={<ArrowUpRight />}
            tone="spent"
            footer="The little things add up"
          />
          <Summary
            label="Current balance"
            amount={rupees(stats.balance)}
            icon={<Wallet />}
            tone="balance"
            footer={
              stats.balance < 0 ? "You’ve spent more than you received" : "Yours to spend. Or save."
            }
          />
          <Summary
            label="Days left"
            amount={stats.days === null ? "—" : String(stats.days)}
            icon={<CalendarDays />}
            tone="days"
            footer={
              goal ? `Until ${displayDate(goal.targetDate)}` : "Set a goal to start the countdown"
            }
            unit={stats.days === null ? "" : "days"}
          />
        </div>
        {filtered && (
          <div className="filter-notice">
            <SlidersHorizontal size={14} /> Showing totals, goal progress and insights for filtered
            entries.
            <Button variant="link" size="sm" onClick={() => setFilters(emptyFilters)}>
              Clear filters
            </Button>
          </div>
        )}
        <fieldset disabled={!ready} className="contents">
          <div className="dashboard-grid">
            <div className="left-column">
              <section className="insights-section">
                <div className="section-heading unframed">
                  <div className="flex items-center gap-2">
                    <Lightbulb size={18} className="text-primary" />
                    <h2>A little insight</h2>
                  </div>
                  <span className="live-label">
                    <span className="tiny-dot" />
                    LIVE UPDATES
                  </span>
                </div>
                <div className="insight-grid">
                  <div className="insight insight-green">
                    <span className="insight-icon">
                      <Sprout size={21} />
                    </span>
                    <div>
                      <h3>
                        {goal && stats.remaining === 0 ? "You did it!" : "Small steps, big savings"}
                      </h3>
                      <p>{stats.dateAlert}</p>
                    </div>
                  </div>
                  <div className="insight insight-blue">
                    <span className="insight-icon">
                      <TrendingUp size={21} />
                    </span>
                    <div>
                      <h3>Your spending spotlight</h3>
                      <p>{stats.categoryAlert}</p>
                    </div>
                  </div>
                </div>
              </section>
              <EntryForm
                editing={editing}
                onCancel={() => setEditing(null)}
                onSave={(t) => {
                  setTransactions((prev) =>
                    editing ? prev.map((old) => (old.id === t.id ? t : old)) : [t, ...prev],
                  );
                  setEditing(null);
                  setNotice(editing ? "Entry updated" : "Entry added");
                }}
              />
              <section className="panel history-panel" id="history">
                <div className="section-heading">
                  <div className="flex items-center gap-2.5">
                    <h2>Transaction history</h2>
                    <span className="count-badge">{visible.length}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">Newest first</span>
                </div>
                <div className="filter-row">
                  <div className="search-field">
                    <Search size={16} />
                    <input
                      aria-label="Search transactions"
                      placeholder="Search your entries…"
                      value={filters.search}
                      onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    />
                  </div>
                  <Select
                    value={filters.category}
                    onValueChange={(category) => setFilters({ ...filters, category })}
                  >
                    <SelectTrigger aria-label="Filter category" className="category-filter">
                      <SlidersHorizontal size={14} />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["All", ...categories].map((c) => (
                        <SelectItem key={c} value={c}>
                          {c === "All" ? "All categories" : c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="date-filters">
                    <input
                      aria-label="From date"
                      title="From date"
                      type="date"
                      value={filters.from}
                      onChange={(e) => setFilters({ ...filters, from: e.target.value })}
                    />
                    <span>–</span>
                    <input
                      aria-label="To date"
                      title="To date"
                      type="date"
                      value={filters.to}
                      onChange={(e) => setFilters({ ...filters, to: e.target.value })}
                    />
                  </div>
                  {filtered && (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Clear filters"
                      title="Clear filters"
                      onClick={() => setFilters(emptyFilters)}
                    >
                      <X />
                    </Button>
                  )}
                </div>
                {invalidRange && (
                  <p className="form-error px-5" role="alert">
                    From date must be on or before To date.
                  </p>
                )}
                <div className="transaction-table">
                  <div className="table-head">
                    <span>TRANSACTION</span>
                    <span>DATE</span>
                    <span>TYPE</span>
                    <span>AMOUNT</span>
                    <span />
                  </div>
                  {visible.map((t) => {
                    const Icon = icons[t.category];
                    return (
                      <div className="transaction-row" key={t.id}>
                        <div className="transaction-info">
                          <span className={`category-icon ${categoryClass[t.category]}`}>
                            <Icon size={18} />
                          </span>
                          <div className="min-w-0">
                            <h3>{t.category}</h3>
                            <p>{t.note || "—"}</p>
                            <span className="mobile-date">{displayDate(t.date)}</span>
                          </div>
                        </div>
                        <span className="row-date">{displayDate(t.date)}</span>
                        <span
                          className={`type-badge ${t.type === "in" ? "badge-in" : "badge-out"}`}
                        >
                          {t.type === "in" ? (
                            <ArrowDownLeft size={12} />
                          ) : (
                            <ArrowUpRight size={12} />
                          )}{" "}
                          {t.type === "in" ? "In" : "Out"}
                        </span>
                        <strong className={`row-amount ${t.type === "in" ? "text-primary" : ""}`}>
                          {t.type === "in" ? "+" : "−"}
                          {rupees(t.amount)}
                        </strong>
                        <div className="row-actions">
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Edit entry"
                            aria-label={`Edit ${t.note || t.category}`}
                            onClick={() => {
                              setEditing(t);
                              document
                                .getElementById("add-entry")
                                ?.scrollIntoView({
                                  behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                                    .matches
                                    ? "instant"
                                    : "smooth",
                                  block: "center",
                                });
                            }}
                          >
                            <Pencil size={14} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Delete entry"
                            aria-label={`Delete ${t.note || t.category}`}
                            onClick={() => setDeleting(t)}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {visible.length === 0 && (
                  <div className="empty-state">
                    <Wallet size={30} />
                    <h3>{filtered ? "No matching entries" : "A fresh start for your pocket"}</h3>
                    <p>
                      {filtered
                        ? "Try another category, date range or search."
                        : "Add your first pocket money or expense above."}
                    </p>
                  </div>
                )}
                <div className="history-footer">
                  <span>
                    {visible.length} {visible.length === 1 ? "entry" : "entries"}
                    {filtered ? ` of ${transactions.length}` : ""}
                  </span>
                  <span>Little entries. Clearer picture.</span>
                </div>
              </section>
            </div>
            <aside className="right-column">
              <section className="panel goal-panel">
                <div className="section-heading">
                  <div className="flex items-center gap-2">
                    <Target size={19} className="text-primary" />
                    <h2>Your savings goal</h2>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Edit savings goal"
                    title="Edit savings goal"
                    onClick={openGoal}
                  >
                    <Pencil size={15} />
                  </Button>
                </div>
                <div className="goal-art" aria-hidden="true">
                  <div className="goal-art-ring" />
                  <div className="coin coin-one">₹</div>
                  <div className="coin coin-two">₹</div>
                  <PiggyBank className="piggy" strokeWidth={1.3} />
                  <div className="art-spark spark-one">+</div>
                  <div className="art-spark spark-two">+</div>
                </div>
                <div className="goal-copy">
                  <span className="eyebrow">
                    {goal ? "ONE STEP CLOSER" : "DREAM IT. SAVE FOR IT."}
                  </span>
                  <h3>{goal ? rupees(goal.targetAmount) : "What’s your next goal?"}</h3>
                  <p>
                    {goal
                      ? `Target date · ${displayDate(goal.targetDate)}`
                      : "Give your savings something to aim for."}
                  </p>
                </div>
                <div className="progress-label">
                  <span>{rupees(Math.max(0, stats.balance))} saved</span>
                  <strong>{Math.round(stats.progress)}%</strong>
                </div>
                <div
                  className="goal-progress"
                  role="progressbar"
                  aria-label="Savings goal progress"
                  aria-valuenow={Math.round(stats.progress)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <progress max={100} value={stats.progress} />
                </div>
                <p className="goal-remaining">
                  {goal ? (
                    stats.remaining === 0 ? (
                      "Goal reached. Time to celebrate!"
                    ) : (
                      <>
                        <strong>{rupees(stats.remaining)}</strong> more to reach your goal
                      </>
                    )
                  ) : (
                    "Your next big thing starts with a small saving."
                  )}
                </p>
                <Button variant="outline" className="goal-button" onClick={openGoal}>
                  {goal ? "Edit goal" : "Set a savings goal"}
                  <ArrowRight size={15} />
                </Button>
              </section>
              <section className="panel spending-panel">
                <div className="section-heading">
                  <h2>Where it goes</h2>
                  <span className="text-xs text-muted-foreground">
                    {filtered ? "Filtered entries" : "All entries"}
                  </span>
                </div>
                {stats.spent > 0 ? (
                  <>
                    <div className="chart-wrap">
                      <SpendingChart spending={stats.spending} />
                      <div className="chart-center">
                        <span>Total spent</span>
                        <strong>{rupees(stats.spent)}</strong>
                      </div>
                    </div>
                    <div className="chart-legend">
                      {stats.spending.map((s) => (
                        <div key={s.category} className="legend-row">
                          <span className={`legend-dot ${categoryClass[s.category]}`} />
                          <span>{s.category}</span>
                          <strong>{rupees(s.amount)}</strong>
                          <span className="legend-percent">
                            {Math.round((s.amount / stats.spent) * 100)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="empty-state">
                    <TrendingUp size={30} />
                    <h3>No spending yet</h3>
                    <p>Add an expense to see your breakdown.</p>
                  </div>
                )}
              </section>
              <div className="gentle-note">
                <Sprout size={20} />
                <p>
                  It’s not about how much you have.
                  <br />
                  <strong>It’s about what you do with it.</strong>
                </p>
              </div>
            </aside>
          </div>
        </fieldset>
        <footer className="app-footer">
          <span>
            <ShieldCheck size={13} />
            Your money stays your business. Stored only on this device.
          </span>
          <span>
            Made for your next big thing <Sprout size={14} />
          </span>
        </footer>
      </main>
      {notice && (
        <div className="toast-notice" role="status">
          <CheckCircle2 size={18} />
          {notice}
        </div>
      )}
      <Dialog open={goalOpen} onOpenChange={setGoalOpen}>
        <DialogContent>
          <DialogTitle>{goal ? "Edit savings goal" : "Set a savings goal"}</DialogTitle>
          <DialogDescription>
            A little saved today brings your next big thing closer.
          </DialogDescription>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              const next = {
                targetAmount: goalAmount.trim() ? Number(goalAmount) : NaN,
                targetDate: goalDate,
              };
              const problem = validateGoal(next);
              if (problem) {
                setGoalError(problem);
                return;
              }
              setGoal(next);
              setGoalOpen(false);
              setNotice("Savings goal saved");
            }}
          >
            <label className="field mb-4">
              Target amount (₹)
              <input
                aria-label="Goal amount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="5000"
                value={goalAmount}
                onChange={(e) => setGoalAmount(e.target.value)}
              />
            </label>
            <label className="field mb-4">
              Target date
              <input
                aria-label="Goal target date"
                type="date"
                value={goalDate}
                onChange={(e) => setGoalDate(e.target.value)}
              />
            </label>
            {goalError && (
              <p role="alert" className="form-error">
                {goalError}
              </p>
            )}
            <div className="flex gap-2 justify-end">
              {goal && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setGoal(null);
                    setGoalOpen(false);
                    setNotice("Goal removed");
                  }}
                >
                  Remove goal
                </Button>
              )}
              <Button type="button" variant="outline" onClick={() => setGoalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                <Target />
                Save goal
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
      >
        <DialogContent>
          <DialogTitle>Delete this entry?</DialogTitle>
          <DialogDescription>
            {deleting
              ? `${deleting.category} · ${rupees(deleting.amount)}. This cannot be undone.`
              : ""}
          </DialogDescription>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Keep entry
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (!deleting) return;
                setTransactions((prev) => prev.filter((t) => t.id !== deleting.id));
                if (editing?.id === deleting.id) setEditing(null);
                setDeleting(null);
                setNotice("Entry deleted");
              }}
            >
              <Trash2 />
              Delete entry
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
function Summary({
  label,
  amount,
  icon,
  tone,
  footer,
  unit,
}: {
  label: string;
  amount: string;
  icon: React.ReactNode;
  tone: string;
  footer: string;
  unit?: string;
}) {
  return (
    <div className={`summary-card summary-${tone}`}>
      <div className="summary-top">
        <span>{label}</span>
        <span className="summary-icon">{icon}</span>
      </div>
      <div className="summary-value">
        {amount}
        {unit && <span className="summary-unit">{unit}</span>}
      </div>
      <p>{footer}</p>
    </div>
  );
}
