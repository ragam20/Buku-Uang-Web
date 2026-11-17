import type { Account, Category, Currency } from "./entity";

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
  lastName?: string;
  currency: Currency;
};

let dummyProfile: DummyProfile | null = null;
const profileListeners = new Set<() => void>();

export function loadDummyProfile(): DummyProfile | null {
  return dummyProfile;
}

export function saveDummyProfile(profile: DummyProfile): void {
  dummyProfile = profile;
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
        id: 21,
        parentId: "2",
        name: "Books & Learning Materials",
        type: "expense",
      },
      {
        id: 22,
        parentId: "2",
        name: "Courses & Training",
        type: "expense",
      },
      {
        id: 23,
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
        id: 31,
        parentId: "3",
        name: "Entertainment",
        type: "expense",
      },
      {
        id: 32,
        parentId: "3",
        name: "Shopping",
        type: "expense",
      },
      {
        id: 33,
        parentId: "3",
        name: "Travel",
        type: "expense",
      },
    ],
  },
];

