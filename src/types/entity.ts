type BaseEntity = {
  id: number | string;
}

export type Category = BaseEntity & {
  name: string;
  type: string;
}

export type Account = BaseEntity & {
  name: string;
  balance: number;
}
