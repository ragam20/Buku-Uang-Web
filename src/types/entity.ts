type BaseEntity = {
  id: number | string;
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
