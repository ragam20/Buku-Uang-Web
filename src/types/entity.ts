type BaseEntity = {
  id: number | string;
}

export type Category = BaseEntity & {
  name: string;
  type: string;
}
