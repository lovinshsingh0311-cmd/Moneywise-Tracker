# MoneyWise – Pocket Money and Savings Tracker

A simple and beautiful browser-based app that helps students track their pocket money, expenses, and savings goals.

**Built for IAIB 2026**

## Live Demo
[Click here to open the live app](https://moneywise-tracker-one.vercel.app/)
## Features

- Add income (pocket money) and expenses
- Edit and delete any transaction
- Filter transactions by category and date range
- Set a savings goal with target amount and date
- Visual progress bar toward the savings goal
- Spending breakdown chart by category
- Smart alerts:
  - How much to save per day to reach the goal
  - Which category is taking the highest percentage of spending
- Fully responsive (works on mobile and laptop)
- Data is saved in the browser (localStorage) – no login required

## Tech Stack

- React + TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Chart.js
- localStorage
- Built with Lovable

## How to Run Locally

1. Clone the repository
2. Run `npm install`
3. Run `npm run dev`
4. Open the local URL shown in the terminal

## Project Structure

- `src/routes/index.tsx` → Main application page
- `src/lib/moneywise.ts` → Core logic and calculations
- `src/components/moneywise/` → Custom components (Entry Form, Chart, etc.)

## Author
Lovinsh Singh

