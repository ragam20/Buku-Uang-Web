import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { CurrencyInput } from "@/components/currency-input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Typography } from "@/components/ui/typography";
import { isSupportedCurrencyCode, supportedCurrencies } from "@/config/currencies";
import { useUser } from "@/hooks/use-user";
import { useAuthStore } from "@/lib/stores/auth.store";
import { ApiErrorResponse } from "@/types/api-response";
import type { CategoryOption } from "@/types/entity";
import { createBudget } from "../api/create-budget";
import { budgetQueryKey } from "../api/list-budgets";
import { createBudgetFormSchema, type BudgetFormValues, type CreateBudgetInput } from "../schemas/create-budget";

const currencies = supportedCurrencies.map(({ code, name }) => ({ value: code, label: `${code} · ${name}` }));
const periods: { value: BudgetFormValues["periodType"]; label: string }[] = [
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
  { value: "custom", label: "Custom" },
];
const defaultValues: BudgetFormValues = {
  name: "", description: "", scope: "overall", categoryIds: [], amount: "",
  currency: "", periodType: "monthly", startDate: "", endDate: "",
};

function BudgetField({ name, label, error, children }: {
  name: keyof BudgetFormValues; label: string; error?: string; children: ReactNode;
}) {
  return <Field className="min-w-0">
    <FieldLabel htmlFor={`budget-${name}`}>{label}</FieldLabel>
    {children}
    <FieldError id={`budget-${name}-error`}>{error}</FieldError>
  </Field>;
}

export function AddBudget({ sessionVersion, categories }: {
  sessionVersion: number;
  categories: UseQueryResult<CategoryOption[]>;
}) {
  const [open, setOpen] = useState(false);
  const [createdId, setCreatedId] = useState<string>();
  const submitting = useRef(false);
  const queryClient = useQueryClient();
  const { data: user } = useUser();
  const baseCurrency = user?.settings[0]?.baseCurrency;
  const mutation = useMutation({ mutationFn: createBudget, networkMode: "always" });
  const { control, register, handleSubmit, reset, setError, clearErrors, setValue, formState: { errors, isSubmitting } } =
    useForm<BudgetFormValues, unknown, CreateBudgetInput>({
      resolver: zodResolver(createBudgetFormSchema),
      defaultValues,
    });
  const [scope, periodType, currency] = useWatch({ control, name: ["scope", "periodType", "currency"] });
  const selectedCurrency = supportedCurrencies.find(({ code }) => code === currency);
  const categoryOptions = categories.data ?? [];

  useEffect(() => {
    if (!createdId) return;
    const timer = window.setTimeout(() => setCreatedId(undefined), 5000);
    return () => window.clearTimeout(timer);
  }, [createdId]);

  function changeOpen(nextOpen: boolean) {
    if (submitting.current) return;
    if (nextOpen) reset({ ...defaultValues, currency: isSupportedCurrencyCode(baseCurrency) ? baseCurrency : "" });
    setOpen(nextOpen);
  }

  function fieldAttributes(name: keyof BudgetFormValues) {
    return {
      id: `budget-${name}`,
      "aria-invalid": !!errors[name],
      "aria-describedby": errors[name] ? `budget-${name}-error` : undefined,
    };
  }

  const scopeField = register("scope", {
    onChange: (event) => {
      if (event.target.value === "overall") {
        setValue("categoryIds", []);
        clearErrors("categoryIds");
      }
    },
  });

  async function saveBudget(values: CreateBudgetInput) {
    try {
      const created = await mutation.mutateAsync(values);
      if (useAuthStore.getState().sessionVersion !== sessionVersion) return;
      setOpen(false);
      setCreatedId(created.id);
      const queryKey = budgetQueryKey(sessionVersion);
      void queryClient.cancelQueries({ queryKey }).then(() => queryClient.invalidateQueries({ queryKey }));
    } catch (error) {
      if (error instanceof ApiErrorResponse && error.httpStatus === 400) {
        let hasFieldError = false;
        for (const { field, messages } of error.error?.details ?? []) {
          const name = field.split(".")[0];
          if (!Object.hasOwn(createBudgetFormSchema.in.shape, name) || !messages.length) continue;
          setError(name as keyof BudgetFormValues, { type: "server", message: messages.join(" ") });
          hasFieldError = true;
        }
        if (hasFieldError) return;
        if (error.message === "Unsupported currency code") {
          setError("currency", { type: "server", message: error.message });
          return;
        }
        if (error.message === "Choose valid expense categories you own") {
          setError("categoryIds", { type: "server", message: error.message });
          void categories.refetch();
          return;
        }
        if (error.message === "Budget end date exceeds year 9999") {
          setError("startDate", { type: "server", message: error.message });
          return;
        }
      }

      const message = error instanceof ApiErrorResponse && (error.httpStatus === 400 || error.httpStatus === 409)
        ? error.message
        : "Could not create the budget. Try again.";
      setError("root", { type: "server", message });
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    try {
      await handleSubmit(saveBudget)(event);
    } finally {
      submitting.current = false;
    }
  }

  return <>
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger render={<Button className="w-full sm:w-auto" />}>
        <Plus aria-hidden="true" data-icon="inline-start" /> Create budget
      </DialogTrigger>
      <DialogContent className="max-w-2xl grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-hidden p-0 text-base" showCloseButton={!isSubmitting}>
        <DialogTitle className="border-b-2 border-ink py-4 pr-12 pl-4 sm:pl-6">
          <Typography as="span" variant="heading-sm">Create budget</Typography>
        </DialogTitle>
        <form noValidate onSubmit={submit} className="grid min-h-0 min-w-0 grid-rows-[minmax(0,1fr)_auto]">
          <div className="min-w-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
            <fieldset className="grid min-w-0 gap-4" disabled={isSubmitting}>
              <legend className="mb-3"><Typography as="span" variant="title-md">Budget information</Typography></legend>
              <BudgetField name="name" label="Name" error={errors.name?.message}>
                <Input {...fieldAttributes("name")} {...register("name")} required />
              </BudgetField>
              <BudgetField name="description" label="Description (optional)" error={errors.description?.message}>
                <Textarea {...fieldAttributes("description")} {...register("description")} rows={2} />
              </BudgetField>
              <fieldset className="grid min-w-0 gap-2" aria-describedby={fieldAttributes("scope")["aria-describedby"]}>
                <legend className="mb-2 text-sm font-medium">Expenses to include</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="flex min-h-11 cursor-pointer items-center gap-2 border border-ink px-3 has-checked:bg-accent">
                    <input type="radio" value="overall" required className="accent-ink" {...scopeField} />
                    All expenses
                  </label>
                  <label className="flex min-h-11 cursor-pointer items-center gap-2 border border-ink px-3 has-checked:bg-accent">
                    <input type="radio" value="category" required className="accent-ink" {...scopeField} />
                    Selected categories
                  </label>
                </div>
                <FieldError id="budget-scope-error">{errors.scope?.message}</FieldError>
              </fieldset>

              {scope === "category" && <div className="grid gap-2">
                <BudgetField name="categoryIds" label="Expense categories" error={errors.categoryIds?.message}>
                  <Controller control={control} name="categoryIds" render={({ field }) => (
                    <Select multiple items={categoryOptions} value={field.value} onValueChange={field.onChange}
                      disabled={isSubmitting || categoryOptions.length === 0} required>
                      <SelectTrigger {...fieldAttributes("categoryIds")} ref={field.ref} onBlur={field.onBlur} className="w-full">
                        <SelectValue placeholder="Choose expense categories">
                          {field.value.length ? `${field.value.length} selected` : null}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        {categoryOptions.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  )} />
                </BudgetField>
                {categories.isPending && <p role="status">Loading expense categories…</p>}
                {categories.isSuccess && categoryOptions.length === 0 && <p>No expense categories available.</p>}
                {categories.isError && <div className="flex flex-wrap items-center gap-2">
                  <p role="alert" className="text-destructive">Could not load expense categories.</p>
                  <Button type="button" variant="outline" size="sm" disabled={categories.isFetching} onClick={() => void categories.refetch()}>Try again</Button>
                </div>}
              </div>}
            </fieldset>

            <fieldset className="mt-6 grid min-w-0 gap-4 sm:grid-cols-[2fr_3fr]" disabled={isSubmitting}>
              <legend className="mb-3 w-full border-t border-ink/20 pt-4">
                <Typography as="span" variant="title-md">Spending limit</Typography>
              </legend>
              <BudgetField name="currency" label="Currency" error={errors.currency?.message}>
                <Controller control={control} name="currency" render={({ field }) => (
                  <Select items={currencies} value={field.value || null} onValueChange={(value) => field.onChange(value ?? "")}
                    required disabled={isSubmitting}>
                    <SelectTrigger {...fieldAttributes("currency")} ref={field.ref} onBlur={field.onBlur} className="w-full">
                      <SelectValue placeholder="Choose currency" className="min-w-0 truncate">{field.value || null}</SelectValue>
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      {currencies.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                )} />
              </BudgetField>
              <BudgetField name="amount" label="Amount" error={errors.amount?.message}>
                <Controller control={control} name="amount" render={({ field }) => (
                  <CurrencyInput
                    {...fieldAttributes("amount")}
                    currency={selectedCurrency && { ...selectedCurrency, decimalPlaces: 4 }}
                    ref={field.ref} onBlur={field.onBlur} value={field.value} onValueChange={field.onChange}
                    className="font-[family-name:Geist_Variable,var(--font-mono)] text-lg font-semibold" placeholder="0" disabled={isSubmitting} required
                  />
                )} />
              </BudgetField>
            </fieldset>

            <fieldset className={`mt-6 grid min-w-0 gap-4 ${periodType === "custom" ? "sm:grid-cols-3" : "sm:grid-cols-2"}`} disabled={isSubmitting}>
              <legend className="mb-3 w-full border-t border-ink/20 pt-4">
                <Typography as="span" variant="title-md">Budget period</Typography>
              </legend>
              <BudgetField name="periodType" label="Period type" error={errors.periodType?.message}>
                <Controller control={control} name="periodType" render={({ field }) => (
                  <Select items={periods} value={field.value} onValueChange={(value) => value && field.onChange(value)}
                    required disabled={isSubmitting}>
                    <SelectTrigger {...fieldAttributes("periodType")} ref={field.ref} onBlur={field.onBlur} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      {periods.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                )} />
              </BudgetField>
              <BudgetField name="startDate" label="Start date" error={errors.startDate?.message}>
                <Input type="date" className="min-w-0" max="9999-12-31" {...fieldAttributes("startDate")} {...register("startDate")} required />
              </BudgetField>
              {periodType === "custom" && <BudgetField name="endDate" label="End date" error={errors.endDate?.message}>
                <Input type="date" className="min-w-0" max="9999-12-31" {...fieldAttributes("endDate")} {...register("endDate")} required />
              </BudgetField>}
            </fieldset>
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t-2 border-ink bg-card p-4 sm:px-6">
            <FieldError className="w-full">{errors.root?.message}</FieldError>
            <Button variant="outline" type="button" disabled={isSubmitting} onClick={() => changeOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Creating…" : "Create budget"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
    <div role="status" className="fixed right-4 bottom-4 z-40">
      {createdId && <p className="border-2 border-ink bg-card px-4 py-3 font-semibold text-success shadow-[3px_3px_0px_var(--ink)]">Budget created.</p>}
    </div>
  </>;
}
