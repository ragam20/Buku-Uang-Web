import { useFormContext, useWatch } from "react-hook-form";

import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { currencies } from "@/types/dummy";
import { WarningPopover } from "@/components/warning-popover";

type ProfileFormValues = {
  currencyCode: string;
};

export function CurrencyPreferenceField() {
  const { control, getFieldState, setValue } = useFormContext<ProfileFormValues>();
  const currencyCode = useWatch({ name: "currencyCode", control });
  const currencyError = getFieldState("currencyCode").error;

  return (
    <div className="my-4">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor="profile-currency" className="my-2 block md:text-xl">Preferred Currency</Label>
        <WarningPopover className="size-3" contentClassName="font-bold" message="Choose your currency carefully. This selection will be permanent." />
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
      {currencyError?.message && <p className="mt-1 text-xs text-red-600 md:text-sm">{currencyError.message}</p>}
    </div>
  );
}
