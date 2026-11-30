import { Typography } from "@/components/ui/typography";
import { useState, type FormEvent } from "react";
import { CalendarInput } from "@/components/calendar-input";
import { CurrencyInput } from "@/components/currency-input";
import { SpacerY } from "@/components/space";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supportedCurrencies } from "@/config/currencies";
import { useUser } from "@/hooks/use-user";
import { categories } from "@/lib/dummy";
import type { Category } from "@/types/entity";

function getExpenseCategories(categories: Category[]): Category[] {
  return categories.flatMap((category) => [
    ...(category.type === "expense" ? [category] : []),
    ...getExpenseCategories(category.children ?? []),
  ]);
}

export const AddBudget = () => {
  const { data: user } = useUser();
  const [open, setOpen] = useState(false);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();

  const expenseCategories = getExpenseCategories(categories);
  const savedCurrencyCode = user?.settings[0]?.baseCurrency;
  const baseCurrency = supportedCurrencies.find(({ code }) => code === savedCurrencyCode);
  const numericAmount = Number(amount);
  const invalidDateRange = Boolean(startDate && endDate && startDate > endDate);
  const canSubmit = Boolean(
    baseCurrency && categoryId && Number.isFinite(numericAmount) && numericAmount > 0 &&
    startDate && endDate && !invalidDateRange
  );

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setCategoryId(null);
      setAmount("");
      setStartDate(undefined);
      setEndDate(undefined);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    handleOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button className="w-full sm:w-fit" />}>Add Budget</DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <div className="pt-2">
            <DialogTitle><Typography as="span" variant="title-md">Add new budget</Typography></DialogTitle>

            <div className="mt-4">
              <div className="flex flex-col gap-2">
                <Typography as="label" variant="label-md" htmlFor="budget-category">Category</Typography>
                <Select
                  items={expenseCategories.map((category) => ({
                    label: category.name,
                    value: String(category.id),
                  }))}
                  value={categoryId}
                  onValueChange={setCategoryId}
                >
                  <SelectTrigger id="budget-category" className="w-full">
                    <SelectValue placeholder="Choose an expense category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {expenseCategories.map((category) => (
                        <SelectItem key={category.id} value={String(category.id)}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <SpacerY />

              <div className="flex flex-col gap-2">
                <Typography as="label" variant="label-md" htmlFor="budget-amount">Amount</Typography>
                <CurrencyInput
                  id="budget-amount"
                  currencyCode={baseCurrency?.code}
                  placeholder="0"
                  value={amount}
                  onValueChange={setAmount}
                  aria-describedby={baseCurrency ? undefined : "budget-currency-unavailable"}
                  required
                />
                {!baseCurrency && (
                  <Typography as="p" id="budget-currency-unavailable" variant="body-sm" className="text-destructive">
                    Base currency unavailable
                  </Typography>
                )}
              </div>

              <SpacerY />

              <div className="flex flex-col gap-2">
                <Typography as="label" variant="label-md" htmlFor="budget-start-date">Start date</Typography>
                <CalendarInput
                  value={startDate}
                  onChange={setStartDate}
                  placeholder="Choose start date"
                  className="w-full"
                />
              </div>

              <SpacerY />

              <div className="flex flex-col gap-2">
                <Typography as="label" variant="label-md" htmlFor="budget-end-date">End date</Typography>
                <CalendarInput
                  value={endDate}
                  onChange={setEndDate}
                  placeholder="Choose end date"
                  className="w-full"
                />
              </div>

              {invalidDateRange && (
                <Typography as="p" variant="body-sm" className="mt-2 text-destructive" role="alert">
                  End date must be on or after the start date.
                </Typography>
              )}
            </div>

            <SpacerY />

            <div className="flex w-full items-center justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!canSubmit}>Add</Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
