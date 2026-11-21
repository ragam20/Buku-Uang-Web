import type { Account, Category, Currency, NewTransaction, Transaction } from "@/types/entity";

const rupiah: Currency = {
  id: "1",
  name: "Indonesian Rupiah",
  symbol: "Rp",
  decimalPlaces: 0,
  code: "IDR",
};

const usDollar: Currency = {
  id: "2",
  name: "US Dollar",
  symbol: "$",
  decimalPlaces: 2,
  code: "USD",
};

export const currencies: Currency[] = [rupiah, usDollar];

export type DummyProfile = {
  firstName: string;
  lastName?: string | null;
  username?: string | null;
  email?: string | null;
  imgUrl?: string | null;
  isEmailVerified?: boolean;
  currency: Currency;
};

export const dummyUsername = "sylla88";

let dummyProfile: DummyProfile | null = null;
const profileListeners = new Set<() => void>();

export function loadDummyProfile(): DummyProfile | null {
  return dummyProfile;
}

export function saveDummyProfile(profile: DummyProfile): void {
  dummyProfile = profile;
  profileListeners.forEach((listener) => listener());
}

export function clearDummyProfile(): void {
  dummyProfile = null;
  profileListeners.forEach((listener) => listener());
}

export function subscribeToDummyProfile(listener: () => void): () => void {
  profileListeners.add(listener);
  return () => profileListeners.delete(listener);
}

export const initialAccounts: Account[] = [
  { id: 1, name: "BCA", balance: 4000000, currency: rupiah },
  { id: 2, name: "BRI", balance: 4200000, currency: rupiah },
  { id: 3, name: "Dana", balance: 3040000, currency: rupiah },
  { id: 4, name: "Gopay", balance: 1200000, currency: rupiah },
];

const accountsStorageKey = "buku-uang:accounts";

export function loadDummyAccounts(): Account[] {
  if (typeof window === "undefined") return initialAccounts;

  try {
    const storedAccounts = window.localStorage.getItem(accountsStorageKey);
    if (storedAccounts === null) return initialAccounts;

    const parsedAccounts: unknown = JSON.parse(storedAccounts);
    if (!Array.isArray(parsedAccounts)) return initialAccounts;

    const restoredAccounts = parsedAccounts.flatMap((value): Account[] => {
      if (typeof value !== "object" || value === null) return [];

      const candidate = value as Partial<Account>;
      if (
        (typeof candidate.id !== "string" && typeof candidate.id !== "number") ||
        typeof candidate.name !== "string" ||
        typeof candidate.balance !== "number" ||
        !Number.isFinite(candidate.balance)
      ) return [];

      const storedCurrencyCode = candidate.currency?.code;
      const currency = storedCurrencyCode
        ? currencies.find((item) => item.code === storedCurrencyCode)
        : rupiah;
      if (!currency) return [];

      return [{
        id: candidate.id,
        name: candidate.name,
        balance: candidate.balance,
        currency,
      }];
    });

    return parsedAccounts.length > 0 && restoredAccounts.length === 0
      ? initialAccounts
      : restoredAccounts;
  } catch {
    return initialAccounts;
  }
}

export function createDummyAccount(account: Omit<Account, "id">): Account {
  return { ...account, id: window.crypto.randomUUID() };
}

export function saveDummyAccounts(accounts: Account[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(accountsStorageKey, JSON.stringify(accounts));
}

const transactionsStorageKey = "buku-uang:transactions";

function getInitialTransactions(): Transaction[] {
  const today = new Date();
  const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const expenses: Transaction[] = [
    { id: "sample-1", type: "expense", accountId: "1", categoryId: "11", amount: 85000, currencyCode: "IDR", date, description: "Groceries" },
    { id: "sample-2", type: "expense", accountId: "2", categoryId: "12", amount: 25000, currencyCode: "IDR", date, description: "Bus fare" },
    { id: "sample-3", type: "expense", accountId: "3", categoryId: "25", amount: 64000, currencyCode: "IDR", date, description: "Lunch" },
    { id: "sample-4", type: "expense", accountId: "1", categoryId: "14", amount: 175000, currencyCode: "IDR", date, description: "Electricity bill" },
    { id: "sample-5", type: "expense", accountId: "4", categoryId: "52", amount: 120000, currencyCode: "IDR", date, description: "Household items" },
    { id: "sample-6", type: "expense", accountId: "2", categoryId: "27", amount: 50000, currencyCode: "IDR", date, description: "Fuel" },
    { id: "sample-7", type: "expense", accountId: "1", categoryId: "13", amount: 250000, currencyCode: "IDR", date, description: "Home supplies" },
    { id: "sample-8", type: "expense", accountId: "3", categoryId: "26", amount: 32000, currencyCode: "IDR", date, description: "Coffee" },
    { id: "sample-9", type: "expense", accountId: "4", categoryId: "51", amount: 90000, currencyCode: "IDR", date, description: "Movie tickets" },
  ];
  const transfers: Transaction[] = [
    { id: "sample-10", type: "transfer", sourceAccountId: "1", destinationAccountId: "2", amount: 300000, currencyCode: "IDR", date, description: "Move to savings" },
    { id: "sample-11", type: "transfer", sourceAccountId: "2", destinationAccountId: "3", amount: 100000, currencyCode: "IDR", date, description: "Wallet top-up" },
  ];
  return [...transfers, ...expenses];
}

export function loadDummyTransactions(): Transaction[] {
  if (typeof window === "undefined") return [];

  try {
    const storedTransactions = window.localStorage.getItem(transactionsStorageKey);
    if (storedTransactions === null) return getInitialTransactions();

    const parsedTransactions: unknown = JSON.parse(storedTransactions);
    if (!Array.isArray(parsedTransactions)) return [];

    return parsedTransactions.filter((value): value is Transaction => {
      if (typeof value !== "object" || value === null) return false;
      const candidate = value as Record<string, unknown>;
      const hasBaseFields =
        (typeof candidate.id === "string" || typeof candidate.id === "number") &&
        typeof candidate.amount === "number" && Number.isFinite(candidate.amount) &&
        candidate.currencyCode === "IDR" && typeof candidate.date === "string";
      if (!hasBaseFields) return false;

      if (candidate.type === "transfer") {
        return typeof candidate.sourceAccountId === "string" &&
          typeof candidate.destinationAccountId === "string" &&
          candidate.sourceAccountId !== candidate.destinationAccountId;
      }

      return (candidate.type === "income" || candidate.type === "expense") &&
        typeof candidate.accountId === "string" && typeof candidate.categoryId === "string";
    });
  } catch {
    return [];
  }
}

function saveDummyTransactions(transactions: Transaction[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(transactionsStorageKey, JSON.stringify(transactions));
}

export function addDummyTransaction(transactions: Transaction[], values: NewTransaction): Transaction[] {
  const nextTransactions = [{ ...values, id: window.crypto.randomUUID() }, ...transactions];
  saveDummyTransactions(nextTransactions);
  return nextTransactions;
}

export function editDummyTransaction(transactions: Transaction[], id: Transaction["id"], values: NewTransaction): Transaction[] {
  const nextTransactions = transactions.map((transaction) => transaction.id === id ? { ...values, id } : transaction);
  saveDummyTransactions(nextTransactions);
  return nextTransactions;
}

export function deleteDummyTransaction(transactions: Transaction[], id: Transaction["id"]): Transaction[] {
  const nextTransactions = transactions.filter((transaction) => transaction.id !== id);
  saveDummyTransactions(nextTransactions);
  return nextTransactions;
}

export const categories: Category[] = [
  {
    id: 1,
    parentId: null,
    name: "Needs",
    children: [
      {
        id: 11,
        parentId: "1",
        name: "Food & Groceries",
        type: "expense",
      },
      {
        id: 12,
        parentId: "1",
        name: "Transportation",
        type: "expense",
      },
      {
        id: 13,
        parentId: "1",
        name: "Housing",
        type: "expense",
      },
      {
        id: 14,
        parentId: "1",
        name: "Utilities",
        type: "expense",
      },
      {
        id: 15,
        parentId: "1",
        name: "Healthcare",
        type: "expense",
      },
      {
        id: 16,
        parentId: "1",
        name: "Education Expenses",
        type: "expense",
      },
      {
        id: 17,
        parentId: "1",
        name: "Childcare",
        type: "expense",
      },
      {
        id: 18,
        parentId: "1",
        name: "Personal Care",
        type: "expense",
      },
      {
        id: 19,
        parentId: "1",
        name: "Clothing",
        type: "expense",
      },
      {
        id: 20,
        parentId: "1",
        name: "Phone & Internet",
        type: "expense",
      },
      {
        id: 21,
        parentId: "1",
        name: "Insurance",
        type: "expense",
      },
      {
        id: 22,
        parentId: "1",
        name: "Debt Payments",
        type: "expense",
      },
      {
        id: 23,
        parentId: "1",
        name: "Savings",
        type: "expense",
      },
      {
        id: 24,
        parentId: "1",
        name: "Household Supplies",
        type: "expense",
      },
      {
        id: 25,
        parentId: "1",
        name: "Dining Out",
        type: "expense",
      },
      {
        id: 26,
        parentId: "1",
        name: "Coffee & Snacks",
        type: "expense",
      },
      {
        id: 27,
        parentId: "1",
        name: "Fuel",
        type: "expense",
      },
      {
        id: 28,
        parentId: "1",
        name: "Public Transit",
        type: "expense",
      },
      {
        id: 29,
        parentId: "1",
        name: "Vehicle Maintenance",
        type: "expense",
      },
      {
        id: 30,
        parentId: "1",
        name: "Parking & Tolls",
        type: "expense",
      },
      {
        id: 31,
        parentId: "1",
        name: "Rent",
        type: "expense",
      },
      {
        id: 32,
        parentId: "1",
        name: "Electricity",
        type: "expense",
      },
      {
        id: 33,
        parentId: "1",
        name: "Water",
        type: "expense",
      },
      {
        id: 34,
        parentId: "1",
        name: "Gas",
        type: "expense",
      },
      {
        id: 35,
        parentId: "1",
        name: "Home Maintenance",
        type: "expense",
      },
      {
        id: 36,
        parentId: "1",
        name: "Doctor Visits",
        type: "expense",
      },
      {
        id: 37,
        parentId: "1",
        name: "Pharmacy",
        type: "expense",
      },
      {
        id: 38,
        parentId: "1",
        name: "Fitness",
        type: "expense",
      },
      {
        id: 39,
        parentId: "1",
        name: "Pet Care",
        type: "expense",
      },
      {
        id: 40,
        parentId: "1",
        name: "Gifts & Donations",
        type: "expense",
      },
    ],
  },
  {
    id: 2,
    parentId: null,
    name: "Education",
    children: [
      {
        id: 61,
        parentId: "2",
        name: "Books & Learning Materials",
        type: "expense",
      },
      {
        id: 62,
        parentId: "2",
        name: "Courses & Training",
        type: "expense",
      },
      {
        id: 63,
        parentId: "2",
        name: "Certifications",
        type: "expense",
      },
    ],
  },
  {
    id: 3,
    parentId: null,
    name: "Lifestyle",
    children: [
      {
        id: 51,
        parentId: "3",
        name: "Entertainment",
        type: "expense",
      },
      {
        id: 52,
        parentId: "3",
        name: "Shopping",
        type: "expense",
      },
      {
        id: 53,
        parentId: "3",
        name: "Travel",
        type: "expense",
      },
    ],
  },
  {
    id: 4,
    parentId: null,
    name: "Income",
    children: [
      {
        id: 41,
        parentId: "4",
        name: "Salary",
        type: "income",
      },
    ],
  },
];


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

// Replace this session adapter with the API request when photo uploads are available.
export async function saveSessionProfilePhoto(file: File | null): Promise<void> {
  const imgUrl = file === null ? null : await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("The photo could not be read."));
    };
    reader.onerror = () => reject(new Error("The photo could not be read."));
    reader.onabort = () => reject(new Error("Reading the photo was interrupted."));
    reader.readAsDataURL(file);
  });

  const profile = loadDummyProfile();
  if (!profile) throw new Error("There is no active profile.");
  saveDummyProfile({ ...profile, imgUrl });
}
