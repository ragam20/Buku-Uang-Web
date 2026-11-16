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
}
