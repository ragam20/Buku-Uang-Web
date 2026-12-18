import { isSupportedCurrencyCode, type CurrencyCode } from "@/config/currencies"
import * as z from "zod"

export type ApiResponse<Data> = {
  success: boolean
  data: Data
  timestamp: string
}

export const accessTokenSchema = z.object({
  accessToken: z.string().min(1),
})

export type AccessTokenResponse = ApiResponse<z.infer<typeof accessTokenSchema>>

const userSettingsSchema = z.object({
  id: z.string(),
  baseCurrency: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const getMeSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string().nullable(),
  username: z.string().nullable(),
  email: z.string().nullable(),
  imgUrl: z.string().nullable(),
  emailVerifiedAt: z.string().nullable(),
  onboardingAt: z.iso.datetime().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  settings: z.array(userSettingsSchema),
})

export const updateProfileResponseSchema = getMeSchema.pick({ firstName: true, lastName: true })
export type UpdateProfileResponse = ApiResponse<z.infer<typeof updateProfileResponseSchema>>

export const onboardingResponseSchema = z.object({
  user: getMeSchema.omit({ settings: true }),
  userSettings: getMeSchema.shape.settings,
})

export type GetMeResponse = ApiResponse<z.infer<typeof getMeSchema>>
export type OnboardingResponse = ApiResponse<z.infer<typeof onboardingResponseSchema>>

const paginationSchema = z.object({
  page: z.int().positive(),
  limit: z.int().positive(),
  total: z.int().nonnegative(),
  totalPages: z.int().nonnegative(),
})

export const budgetScopeSchema = z.enum(["overall", "category"])
export const budgetPeriodSchema = z.enum(["weekly", "monthly", "yearly", "custom"])
export const budgetStatusSchema = z.enum(["upcoming", "active", "completed"])
export const budgetFinancialStatusSchema = z.enum(["on_track", "warning", "reached", "over_budget"])
export const budgetDateSchema = z.iso.date().refine((date) => !date.startsWith("0000-"))

const budgetDecimalSchema = z.string().regex(/^-?\d+(?:\.\d+)?$/).transform((value) => value as Intl.StringNumericLiteral)
const budgetSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
  scope: budgetScopeSchema,
  categoryIds: z.array(z.uuid()),
  amount: budgetDecimalSchema,
  currency: z.string().regex(/^[A-Z]{3}$/),
  periodType: budgetPeriodSchema,
  startDate: budgetDateSchema,
  endDate: budgetDateSchema,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

const listedBudgetSchema = budgetSchema.extend({
  status: budgetStatusSchema,
  financialStatus: budgetFinancialStatusSchema,
  spentAmount: budgetDecimalSchema,
  remainingAmount: budgetDecimalSchema,
  usagePercentage: budgetDecimalSchema,
  daysRemaining: z.int().nonnegative(),
  dailyRemainingAllowance: budgetDecimalSchema.nullable(),
  calculationComplete: z.boolean(),
})

export const budgetPageSchema = z.object({
  success: z.literal(true),
  data: z.array(listedBudgetSchema),
  meta: z.object({ pagination: paginationSchema }),
})

export const createdBudgetSchema = z.object({ success: z.literal(true), data: budgetSchema })
export const budgetDetailSchema = z.object({ success: z.literal(true), data: listedBudgetSchema })
export const deletedBudgetSchema = z.object({ success: z.literal(true), data: z.null() })
export type ListedBudget = z.infer<typeof listedBudgetSchema>
export type ListBudgetsResponse = z.input<typeof budgetPageSchema>
export type CreateBudgetResponse = z.input<typeof createdBudgetSchema>
export type BudgetDetailResponse = z.input<typeof budgetDetailSchema>
export type DeleteBudgetResponse = z.input<typeof deletedBudgetSchema>

export const accountBalanceSchema = z.string().trim().regex(/^-?\d{1,16}(?:\.\d{1,4})?$/,
  "Enter a balance with up to 16 whole digits and four fractional digits")

export const accountSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  balance: accountBalanceSchema,
  currency: z.object({
    id: z.string(),
    code: z.string(),
    name: z.string(),
    symbol: z.string(),
    decimalPlaces: z.int().min(0).max(100),
  }),
})

export const accountPageSchema = z.object({
  success: z.literal(true),
  data: z.array(accountSchema),
  meta: z.object({ pagination: paginationSchema }),
})

export type ListAccountsResponse = z.infer<typeof accountPageSchema>
export type CreateAccountResponse = ApiResponse<unknown>
export type UpdateAccountResponse = ApiResponse<unknown>
export type RemoveAccountResponse = ApiResponse<null>

export const categoryTypeSchema = z.enum(["income", "expense"])

const categorySchema = z.object({ id: z.uuid(), name: z.string() })

export const childCategorySchema = categorySchema.extend({
  parentId: z.uuid(),
  type: categoryTypeSchema,
})

export const categoryFolderSchema = categorySchema.extend({
  parentId: z.null(),
  children: z.array(childCategorySchema),
})

export const categoryPageSchema = z.object({
  success: z.literal(true),
  data: z.array(categoryFolderSchema),
  meta: z.object({
    pagination: paginationSchema.extend({ hasNextPage: z.boolean() }),
  }),
})

export const categoryTypesSchema = z.object({
  success: z.literal(true),
  data: z.array(z.object({ value: categoryTypeSchema, label: z.string() })),
})

export type ListCategoriesResponse = z.infer<typeof categoryPageSchema>
export type ListCategoryTypesResponse = z.infer<typeof categoryTypesSchema>
export type CreateCategoryResponse = ApiResponse<unknown>
export type UpdateCategoryResponse = ApiResponse<unknown>
export type RemoveCategoryResponse = ApiResponse<null>

const transactionAccountSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  currencyCode: z.string(),
})

const listedTransactionSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
  amount: z.custom<`${number}`>((value) =>
    typeof value === "string" && /^-?\d{1,17}(?:\.\d{1,4})?$/.test(value),
  ),
  appliedExchangeRate: z.string().regex(/^\d{1,15}(?:\.\d{1,18})?$/).nullish(),
  exchangeRateCurrency: z.string().nullish(),
  destinationAmount: z.custom<`${number}`>((value) =>
    typeof value === "string" && /^\d{1,16}(?:\.\d{1,4})?$/.test(value),
  ).nullish(),
  type: z.enum(["income", "expense", "transfer", "balance_adjustment"]),
  transactionDate: z.iso.date(),
  category: categorySchema.nullable(),
  account: transactionAccountSchema.nullable(),
  sourceAccount: transactionAccountSchema.nullable(),
  destinationAccount: transactionAccountSchema.nullable(),
})

export const transactionPageSchema = z.object({
  success: z.literal(true),
  data: z.array(listedTransactionSchema),
  meta: z.object({ pagination: paginationSchema }),
})

export type ListedTransaction = z.infer<typeof listedTransactionSchema>
export type ListTransactionsResponse = z.infer<typeof transactionPageSchema>

export const createdTransactionSchema = z.object({
  success: z.literal(true),
  data: z.object({
    type: z.enum(["income", "expense", "transfer"]),
    transactionId: z.uuid(),
  }),
})

export type CreateTransactionResponse = z.infer<typeof createdTransactionSchema>

export const deletedTransactionSchema = z.object({
  success: z.literal(true),
  data: z.object({ id: z.uuid() }),
})

export type DeleteTransactionResponse = z.infer<typeof deletedTransactionSchema>

export const ledgerEntryTypeSchema = z.enum(["income", "expense", "transfer", "balance_adjustment"])

export const ledgerEntrySchema = z.object({
  id: z.uuid(),
  amount: z.string().regex(/^-?\d+(?:\.\d+)?$/),
  account: accountSchema.pick({ name: true }).extend({
    currency: accountSchema.shape.currency.pick({ code: true, decimalPlaces: true }),
  }),
  transaction: z.object({
    type: ledgerEntryTypeSchema,
    transactionDate: z.iso.date(),
  }),
})

export const ledgerEntryPageSchema = z.object({
  success: z.literal(true),
  data: z.array(ledgerEntrySchema),
  meta: z.object({ pagination: paginationSchema }),
})

export type ListLedgerEntriesResponse = z.infer<typeof ledgerEntryPageSchema>

export type GetExchangeRateResponse = ApiResponse<{
  base: "IDR" | "USD"
  quote: "IDR" | "USD"
  rate: string
  rateDate: string | null
  provider: string
  updatedAt: string
}>

const analyticsAmountSchema = z.string().regex(/^-?[0-9]+(?:\.[0-9]+)?$/)
  .refine(value => Number.isFinite(Number(value)))

const transactionSummaryAmountSchema = analyticsAmountSchema.transform((amount) => amount as `${number}`)

export const transactionSummaryResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    currency: z.custom<CurrencyCode>(isSupportedCurrencyCode),
    income: transactionSummaryAmountSchema,
    expense: transactionSummaryAmountSchema,
    netTotal: transactionSummaryAmountSchema,
  }),
  timestamp: z.string(),
})

export type TransactionSummary = z.infer<typeof transactionSummaryResponseSchema>["data"]

const dailyIncomeExpenseSchema = z.object({
  start: z.iso.date(),
  income: analyticsAmountSchema,
  expense: analyticsAmountSchema,
})

export type DailyIncomeExpense = z.infer<typeof dailyIncomeExpenseSchema>

export const incomeExpenseResponseSchema = z.object({
  success: z.literal(true),
  data: z.array(dailyIncomeExpenseSchema),
  timestamp: z.string(),
})

const categoryBreakdownDataSchema = z.object({
  currency: z.string(),
  categories: z.array(z.object({
    id: z.string(),
    name: z.string(),
    amount: analyticsAmountSchema,
  })),
});
export const categoryBreakdownSchema = z.object({
  success: z.literal(true),
  data: categoryBreakdownDataSchema,
  timestamp: z.string(),
});
