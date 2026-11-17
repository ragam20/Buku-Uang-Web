import { useController, useFormContext } from "react-hook-form";

import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { currencies } from "@/types/dummy";
import { WarningPopover } from "@/components/warning-popover";

type ProfileFormValues = {
  currencyCode: string;
};

export function CurrencyPreferenceField() {
  const { control } = useFormContext<ProfileFormValues>();
  const { field, fieldState } = useController({ name: "currencyCode", control });

  return (
    <div className="my-4">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor="profile-currency" className="my-2 block md:text-xl">Preferred Currency</Label>
        <WarningPopover className="size-3" contentClassName="font-bold" message="Choose your currency carefully. This selection will be permanent." />
      </div>
      <Select value={field.value || null} onValueChange={(value) => field.onChange(value ?? "")}>
        <SelectTrigger
          id="profile-currency"
          className="w-full"
          aria-invalid={fieldState.error ? "true" : "false"}
          onBlur={field.onBlur}
          ref={field.ref}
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
      {fieldState.error?.message && <p className="mt-1 text-xs text-red-600 md:text-sm">{fieldState.error.message}</p>}
    </div>
  );
}
