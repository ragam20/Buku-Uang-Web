import { useId } from "react";
import { cn } from "cn";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type SortByOption<Value extends string = string> = {
  label: string;
  value: Value;
};

type SortByProps<Value extends string> = {
  options: readonly SortByOption<Value>[];
  value: Value | null;
  onChange: (value: Value) => void;
  label?: string;
  className?: string;
};

export function SortBy<Value extends string>({
  options,
  value,
  onChange,
  label = "Sort by",
  className = "w-full",
}: SortByProps<Value>) {
  const triggerId = useId();
  const items = options.map((option) => ({
    label: option.label,
    value: option.value,
  }));

  return (
    <div className="min-w-0 flex-1">
      <label htmlFor={triggerId} className="sr-only">{label}</label>
      <Select
        items={items}
        value={value}
        onValueChange={(nextValue) => {
          if (nextValue !== null) onChange(nextValue as Value);
        }}
      >
        <SelectTrigger id={triggerId} className={cn("@xl:min-w-44", className)}>
          <SelectValue placeholder={label} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
