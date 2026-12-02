import * as z from "zod";
import { accountBalanceSchema } from "@/types/response";

const name = z.string().trim().min(1, "Enter an account name").max(100)
  .refine((value) => !value.includes("\0"), "Enter a valid account name");
export const accountFieldsSchema = z.object({ name, balance: accountBalanceSchema });
