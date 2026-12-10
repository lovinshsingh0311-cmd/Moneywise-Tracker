export const categories = [
  "Pocket Money",
  "Food & Snacks",
  "Travel",
  "Books",
  "Entertainment",
  "Other",
] as const;
export type Category = (typeof categories)[number];
export type Transaction = {
  id: string;
  date: string;
  type: "in" | "out";
  category: Category;
  amount: number;
  note?: string;
};
export type Goal = { targetAmount: number; targetDate: string };
export type Filters = { category: string; from: string; to: string; search: string };
export type SavedData = { transactions: Transaction[]; goal: Goal | null };
export const STORAGE_KEY = "moneywise-v1";
export const rupees = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function offsetDate(date: string, offset: number) {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function validDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const d = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === date;
}
export function validateTransaction(
  t: { date: string; type: string; category: string; amount: number },
  today: string,
) {
  if (!validDate(t.date)) return "Please choose a valid date.";
  if (t.date > today) return "Date cannot be in the future.";
  if (t.type !== "in" && t.type !== "out") return "Please select In or Out.";
  if (!categories.some((c) => c === t.category)) return "Please choose a category.";
  if (!Number.isFinite(t.amount) || t.amount <= 0)
    return "Amount must be a valid number greater than ₹0.";
  if (Math.round(t.amount * 100) / 100 !== t.amount) return "Use no more than two decimal places.";
  return null;
}
export function validateGoal(goal: Goal) {
  if (!Number.isFinite(goal.targetAmount) || goal.targetAmount <= 0)
    return "Target amount must be greater than ₹0.";
  if (Math.round(goal.targetAmount * 100) / 100 !== goal.targetAmount)
    return "Use no more than two decimal places.";
  if (!validDate(goal.targetDate)) return "Please choose a valid target date.";
  return null;
}
export function filterTransactions(transactions: Transaction[], f: Filters) {
  return transactions
    .filter(
      (t) =>
        (f.category === "All" || t.category === f.category) &&
        (!f.from || t.date >= f.from) &&
        (!f.to || t.date <= f.to) &&
        `${t.note ?? ""} ${t.category}`.toLowerCase().includes(f.search.toLowerCase().trim()),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
}
export function summarize(transactions: Transaction[], goal: Goal | null, today: string) {
  const receivedCents = transactions
    .filter((t) => t.type === "in")
    .reduce((s, t) => s + Math.round(t.amount * 100), 0);
  const spentCents = transactions
    .filter((t) => t.type === "out")
    .reduce((s, t) => s + Math.round(t.amount * 100), 0);
  const received = receivedCents / 100,
    spent = spentCents / 100,
    balance = (receivedCents - spentCents) / 100;
  const spending = categories
    .map((category) => ({
      category,
      amount:
        transactions
          .filter((t) => t.type === "out" && t.category === category)
          .reduce((s, t) => s + Math.round(t.amount * 100), 0) / 100,
    }))
    .filter((t) => t.amount > 0);
  const highest = [...spending].sort((a, b) => b.amount - a.amount)[0];
  const days = goal
    ? Math.max(
        0,
        Math.round(
          (Date.parse(`${goal.targetDate}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) /
            86400000,
        ),
      )
    : null;
  const remaining = goal ? Math.max(0, Math.round((goal.targetAmount - balance) * 100) / 100) : 0;
  const progress = goal ? Math.max(0, Math.min(100, (balance / goal.targetAmount) * 100)) : 0;
  let dateAlert = "Set a savings goal to start planning your next big thing.";
  if (goal) {
    if (remaining === 0) dateAlert = "Goal achieved! You’ve saved enough to reach your target.";
    else if (goal.targetDate < today)
      dateAlert = `Your target date has passed. You still need ${rupees(remaining)} — set a new date.`;
    else if (days === 0) dateAlert = `Your goal is due today. You still need ${rupees(remaining)}.`;
    else
      dateAlert = `Save ${rupees(Math.ceil((remaining / (days ?? 1)) * 100) / 100)} a day to reach your goal in ${days} days.`;
  }
  const categoryAlert = highest
    ? `${highest.category} ${highest.category === "Food & Snacks" || highest.category === "Books" ? "are" : "is"} ${Math.round((highest.amount / spent) * 100)}% of your spending.`
    : "No expenses yet. Your next expense will appear here.";
  return {
    received,
    spent,
    balance,
    spending,
    days,
    remaining,
    progress,
    dateAlert,
    categoryAlert,
    highest,
  };
}
export function makeSample(today: string): SavedData {
  return {
    goal: { targetAmount: 5000, targetDate: offsetDate(today, 30) },
    transactions: [
      {
        id: "sample-1",
        date: offsetDate(today, -8),
        type: "in",
        category: "Pocket Money",
        amount: 3500,
        note: "Monthly pocket money",
      },
      {
        id: "sample-2",
        date: offsetDate(today, -6),
        type: "out",
        category: "Books",
        amount: 450,
        note: "New semester essentials",
      },
      {
        id: "sample-3",
        date: offsetDate(today, -5),
        type: "out",
        category: "Travel",
        amount: 180,
        note: "Metro card recharge",
      },
      {
        id: "sample-4",
        date: offsetDate(today, -4),
        type: "out",
        category: "Food & Snacks",
        amount: 320,
        note: "Lunch with friends",
      },
      {
        id: "sample-5",
        date: offsetDate(today, -3),
        type: "in",
        category: "Pocket Money",
        amount: 1000,
        note: "A little extra from home",
      },
      {
        id: "sample-6",
        date: offsetDate(today, -2),
        type: "out",
        category: "Entertainment",
        amount: 250,
        note: "Movie night",
      },
      {
        id: "sample-7",
        date: offsetDate(today, -1),
        type: "out",
        category: "Food & Snacks",
        amount: 180,
        note: "Coffee & canteen snacks",
      },
      {
        id: "sample-8",
        date: today,
        type: "out",
        category: "Other",
        amount: 120,
        note: "Stationery supplies",
      },
    ],
  };
}
export function parseSaved(raw: string): SavedData {
  const data: unknown = JSON.parse(raw);
  if (
    !data ||
    typeof data !== "object" ||
    !("transactions" in data) ||
    !Array.isArray(data.transactions) ||
    !("goal" in data)
  )
    throw new Error("Invalid saved data");
  const transactions: Transaction[] = data.transactions.map((t: unknown) => {
    if (
      !t ||
      typeof t !== "object" ||
      !("id" in t) ||
      typeof t.id !== "string" ||
      !("date" in t) ||
      typeof t.date !== "string" ||
      !("type" in t) ||
      (t.type !== "in" && t.type !== "out") ||
      !("category" in t) ||
      !categories.some((c) => c === t.category) ||
      !("amount" in t) ||
      typeof t.amount !== "number" ||
      validateTransaction(
        { date: t.date, type: t.type, category: String(t.category), amount: t.amount },
        "9999-12-31",
      )
    )
      throw new Error("Invalid transaction");
    return {
      id: t.id,
      date: t.date,
      type: t.type,
      category: t.category as Category,
      amount: t.amount,
      ...("note" in t && typeof t.note === "string" ? { note: t.note } : {}),
    };
  });
  let goal: Goal | null = null;
  if (data.goal !== null) {
    const g = data.goal;
    if (
      !g ||
      typeof g !== "object" ||
      !("targetAmount" in g) ||
      typeof g.targetAmount !== "number" ||
      !("targetDate" in g) ||
      typeof g.targetDate !== "string"
    )
      throw new Error("Invalid goal");
    goal = { targetAmount: g.targetAmount, targetDate: g.targetDate };
    if (validateGoal(goal)) throw new Error("Invalid goal");
  }
  return { transactions, goal };
}
