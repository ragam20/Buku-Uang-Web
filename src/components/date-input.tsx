import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "cn";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

type DateInputProps = {
  id?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  maxDate?: string;
};

export function DateInput({ id, label, value, onChange, className, maxDate }: DateInputProps) {
  const [open, setOpen] = useState(false);
  const lastDate = maxDate ? new Date(`${maxDate}T00:00:00`) : new Date();
  const selected = value ? new Date(`${value}T00:00:00`) : undefined;
  const displayDate = selected ? format(selected, "dd MMM yyyy") : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        id={id}
        type="button"
        aria-label={label}
        aria-description={displayDate}
        className={cn("flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-2 whitespace-nowrap border-[1.5px] border-ink bg-white px-2 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink", className)}
      >
        <span>{displayDate ?? "Choose date"}</span>
        <CalendarIcon aria-hidden="true" className="size-4 shrink-0" />
      </PopoverTrigger>
      <PopoverContent side="bottom" sideOffset={4} aria-label="Calendar" className="max-h-(--available-height) max-w-(--available-width) w-auto overflow-auto overscroll-contain p-2">
        <Calendar
          mode="single"
          required
          selected={selected}
          defaultMonth={selected}
          endMonth={lastDate}
          disabled={{ after: lastDate }}
          onSelect={(date) => {
            onChange(format(date, "yyyy-MM-dd"));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
