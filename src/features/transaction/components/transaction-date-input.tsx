import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "cn";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

type TransactionDateInputProps = {
  id?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

export function TransactionDateInput({ id, label, value, onChange, className }: TransactionDateInputProps) {
  const [open, setOpen] = useState(false);
  const today = new Date();
  const selected = value ? new Date(`${value}T00:00:00`) : undefined;
  const displayDate = selected ? format(selected, "dd MMM yyyy") : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        id={id}
        type="button"
        aria-label={label}
        aria-description={displayDate}
        className={cn("flex w-full cursor-pointer items-center justify-between gap-2 whitespace-nowrap border-[1.5px] border-ink bg-white px-2 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink", className)}
      >
        <span>{displayDate ?? "Choose date"}</span>
        <CalendarIcon aria-hidden="true" className="size-4 shrink-0" />
      </PopoverTrigger>
      <PopoverContent side="bottom" sideOffset={4} aria-label="Calendar" className="max-h-(--available-height) max-w-(--available-width) w-auto overflow-auto overscroll-contain rounded-none border-2 border-ink p-2">
        <Calendar
          mode="single"
          required
          selected={selected}
          defaultMonth={selected}
          endMonth={today}
          disabled={{ after: today }}
          onSelect={(date) => {
            onChange(format(date, "yyyy-MM-dd"));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
