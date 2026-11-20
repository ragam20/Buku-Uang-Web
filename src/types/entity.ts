type BaseEntity = {
  id: number | string;
}

export type User = BaseEntity & {
  username: string | null;
  firstName: string;
  imgUrl: string | null;
  lastName?: string | null;
  email?: string | null;
  isEmailVerified: boolean;
  onBoarding: boolean;
}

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
  currencyCode: "IDR";
  date: string;
  description?: string;
}

export type Transaction = TransactionBase & (
  | { type: "income" | "expense"; accountId: string; categoryId: string }
  | { type: "transfer"; sourceAccountId: string; destinationAccountId: string }
)

export type NewTransaction = Transaction extends infer T
  ? T extends BaseEntity
  ? Omit<T, "id">
  : never
  : never;
