import type { z } from "zod";
import type { CurrencyCode } from "@/config/currencies";
import type { accountSchema, categoryFolderSchema, categoryTypeSchema, childCategorySchema, getMeSchema, ledgerEntrySchema, ledgerEntryTypeSchema } from "./response";

type BaseEntity = {
  id: number | string;
}

export type User = z.infer<typeof getMeSchema>;

export type AccountRecord = z.infer<typeof accountSchema>;

export type LedgerEntry = z.infer<typeof ledgerEntrySchema>;
export type LedgerEntryType = z.infer<typeof ledgerEntryTypeSchema>;

export type CategoryType = z.infer<typeof categoryTypeSchema>;
export type CategoryFolder = z.infer<typeof categoryFolderSchema>;
export type CategoryRecord = CategoryFolder | z.infer<typeof childCategorySchema>;

export type CategoryOption = {
  value: string;
  label: string;
}

export type Category = BaseEntity & {
  parentId: string | null;
  name: string;
  type?: string;
  children?: Category[];
}

export type Currency = BaseEntity & {
  name: string;
  symbol: string;
  decimalPlaces: number;
  code: string;
}

type TransactionBase = BaseEntity & {
  name?: string;
  amount: number;
  currencyCode: CurrencyCode;
  date: string;
  description?: string;
}

export type TransferConversion = {
  exchangeRate: string;
  destinationCurrencyCode: CurrencyCode;
  destinationAmount: number;
};

export type Transaction = TransactionBase & (
  | { type: "income" | "expense"; accountId: string; categoryId: string; categoryName?: string }
  | { type: "transfer"; sourceAccountId: string; destinationAccountId: string; conversion?: TransferConversion }
)
