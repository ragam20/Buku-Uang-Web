export type BudgetExample = {
  id: string;
  category: string;
  amount: number;
  spent: number;
  startDate: string;
  endDate: string;
};

export const budgetExamples: BudgetExample[] = [
  {
    id: "food-november-2026",
    category: "Food & Groceries",
    amount: 2_000_000,
    spent: 1_250_000,
    startDate: "2026-11-01",
    endDate: "2026-11-30",
  },
  {
    id: "transportation-november-2026",
    category: "Transportation",
    amount: 900_000,
    spent: 450_000,
    startDate: "2026-11-01",
    endDate: "2026-11-30",
  },
  {
    id: "dining-out-november-2026",
    category: "Dining Out",
    amount: 500_000,
    spent: 625_000,
    startDate: "2026-11-01",
    endDate: "2026-11-30",
  },
  {
    id: "housing-november-2026",
    category: "Housing",
    amount: 5_000_000,
    spent: 4_000_000,
    startDate: "2026-11-01",
    endDate: "2026-11-30",
  },
  {
    id: "shopping-november-2026",
    category: "Shopping",
    amount: 1_000_000,
    spent: 350_000,
    startDate: "2026-11-01",
    endDate: "2026-11-30",
  },
  {
    id: "travel-november-2026",
    category: "Travel",
    amount: 3_000_000,
    spent: 1_200_000,
    startDate: "2026-11-01",
    endDate: "2026-11-30",
  },
];
