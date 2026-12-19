import { Typography } from "@/components/ui/typography";
import { useFormContext, useWatch } from "react-hook-form";

import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { currencies } from "@/lib/dummy";
import { WarningPopover } from "@/components/warning-popover";

type ProfileFormValues = {
  currencyCode: string;
};

export function CurrencyPreferenceField() {
  const { control, getFieldState, setValue } = useFormContext<ProfileFormValues>();
  const currencyCode = useWatch({ name: "currencyCode", control });
  const currencyError = getFieldState("currencyCode").error;

  return (
    <div className="grid grid-cols-1 gap-2">
      <div className="flex items-center justify-between gap-2">
        <Typography as="label" variant="label-md" htmlFor="profile-currency" className="block">Preferred Currency</Typography>
        <WarningPopover className="size-10" message="Choose your currency carefully. This selection will be permanent." />
      </div>
      <Select value={currencyCode || null} onValueChange={(value) => setValue("currencyCode", value ?? "", { shouldDirty: true, shouldTouch: true, shouldValidate: true })}>
        <SelectTrigger
          id="profile-currency"
          className="w-full"
          aria-invalid={currencyError ? "true" : "false"}
        >
          <SelectValue placeholder="Choose currency" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {currencies.map((currency) => (
              <SelectItem key={currency.code} value={currency.code}>
                {currency.name} ({currency.code})
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {currencyError?.message && <Typography as="p" variant="body-sm" className="mt-1 text-destructive">{currencyError.message}</Typography>}
    </div>
  );
}
