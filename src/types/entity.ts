import type { z } from "zod";
import type { CurrencyCode } from "@/config/currencies";
import type { getMeSchema } from "./response";

type BaseEntity = {
  id: number | string;
}

export type User = z.infer<typeof getMeSchema>;

export type Category = BaseEntity & {
  parentId: string | null;
  name: string;
  type?: string;
  children?: Category[];
}

export type Account = BaseEntity & {
  name: string;
  balance: number;
  currency: Currency
}

export type Currency = BaseEntity & {
  name: string;
  symbol: string;
  decimalPlaces: number;
  code: string;
}

type TransactionBase = BaseEntity & {
  amount: number;
  currencyCode: CurrencyCode;
  date: string;
  description?: string;
}

export type Transaction = TransactionBase & (
  | { type: "income" | "expense"; accountId: string; categoryId: string; categoryName?: string }
  | { type: "transfer"; sourceAccountId: string; destinationAccountId: string }
)

export type NewTransaction = Transaction extends infer T
  ? T extends BaseEntity
  ? Omit<T, "id">
  : never
  : never;
