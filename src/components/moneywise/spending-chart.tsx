import { useEffect, useRef } from "react";
import { Chart, ArcElement, Tooltip, DoughnutController } from "chart.js";
import { type Category, categories } from "@/lib/moneywise";
export const categoryClass: Record<Category, string> = {
  "Pocket Money": "category-pocket",
  "Food & Snacks": "category-food",
  Travel: "category-travel",
  Books: "category-books",
  Entertainment: "category-entertainment",
  Other: "category-other",
};
export function SpendingChart({
  spending,
}: {
  spending: { category: Category; amount: number }[];
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || spending.length === 0) return;
    Chart.register(ArcElement, Tooltip, DoughnutController);
    const css = getComputedStyle(document.documentElement);
    const chart = new Chart(canvas, {
      type: "doughnut",
      data: {
        labels: spending.map((s) => s.category),
        datasets: [
          {
            data: spending.map((s) => s.amount),
            backgroundColor: spending.map((s) =>
              css.getPropertyValue(`--category-${categories.indexOf(s.category)}`).trim(),
            ),
            borderColor: css.getPropertyValue("--card").trim(),
            borderWidth: 4,
            hoverOffset: 5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "76%",
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: { label: (ctx) => ` ₹${Number(ctx.raw).toLocaleString("en-IN")}` },
          },
        },
        animation: {
          duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450,
        },
      },
    });
    return () => chart.destroy();
  }, [spending]);
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={`Spending by category: ${spending.map((s) => `${s.category} ₹${s.amount}`).join(", ")}`}
    />
  );
}
