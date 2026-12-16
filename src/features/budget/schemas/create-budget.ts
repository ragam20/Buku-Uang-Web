import * as z from "zod";
import { isSupportedCurrencyCode } from "@/config/currencies";
import { budgetDateSchema, budgetPeriodSchema, budgetScopeSchema } from "@/types/response";

const amountSchema = z.string()
  .regex(/^(?:\d{1,16}(?:\.\d{1,4})?|\.\d{1,4})$/, "Enter an amount with up to four decimal places.")
  .regex(/[1-9]/, "Amount must be greater than zero.")
  .refine((value) => {
    const [whole, fraction = ""] = value.split(".");
    const digits = whole.replace(/^0+/, "");
    return digits.length < 10 || (digits === "1000000000" && !/[1-9]/.test(fraction));
  }, "Amount cannot exceed 1,000,000,000.");

export const createBudgetFormSchema = z.object({
  name: z.string().trim().min(1, "Enter a budget name.").refine((name) => !name.includes("\0"), "Enter a valid name."),
  description: z.string().trim().refine((description) => !description.includes("\0"), "Enter a valid description."),
  scope: budgetScopeSchema,
  categoryIds: z.array(z.uuid()),
  amount: amountSchema,
  currency: z.string().refine(isSupportedCurrencyCode, "Choose a supported currency."),
  periodType: budgetPeriodSchema,
  startDate: z.string().refine((date) => budgetDateSchema.safeParse(date).success, "Choose a valid start date."),
  endDate: z.string(),
}).superRefine(({ scope, categoryIds, periodType, startDate, endDate }, context) => {
  if (scope === "category" && (categoryIds.length === 0 || new Set(categoryIds).size !== categoryIds.length)) {
    context.addIssue({ code: "custom", path: ["categoryIds"], message: "Choose one or more distinct expense categories." });
  }

  if (periodType === "custom") {
    if (!budgetDateSchema.safeParse(endDate).success) {
      context.addIssue({ code: "custom", path: ["endDate"], message: "Choose a valid end date." });
    } else if (startDate > endDate) {
      context.addIssue({ code: "custom", path: ["endDate"], message: "End date must be on or after the start date." });
    }
  }
}).transform(({ description, scope, categoryIds, periodType, endDate, ...values }) => {
  const common = {
    ...values,
    scope,
    ...(description && { description }),
    ...(scope === "category" && { categoryIds }),
  };
  return periodType === "custom" ? { ...common, periodType, endDate } : { ...common, periodType };
});

export type BudgetFormValues = z.input<typeof createBudgetFormSchema>;
export type CreateBudgetInput = z.output<typeof createBudgetFormSchema>;
