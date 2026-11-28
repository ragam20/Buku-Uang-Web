import * as z from "zod";

const name = z.string().trim().min(1, "Enter an account name").max(100)
  .refine((value) => !value.includes("\0"), "Enter a valid account name");
const balance = z.string().trim().regex(/^-?\d{1,16}(?:\.\d{1,4})?$/,
  "Enter a balance with up to 16 whole digits and four fractional digits");

export const accountFieldsSchema = z.object({ name, balance });

export const accountSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  balance,
  currency: z.object({
    id: z.string(),
    code: z.string(),
    name: z.string(),
    symbol: z.string(),
    decimalPlaces: z.int().min(0).max(100),
  }),
});

export type AccountRecord = z.infer<typeof accountSchema>;
