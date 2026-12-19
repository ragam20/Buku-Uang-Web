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
  longLabel?: string;
};

export function DateInput({ id, label, value, onChange, className, maxDate, longLabel }: DateInputProps) {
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
        className={cn("flex min-h-12 w-full cursor-pointer items-center justify-between gap-2 whitespace-nowrap border-[1.5px] border-ink bg-card px-3 py-2 text-base focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink", className)}
      >
        <span className={longLabel ? "@md:hidden" : undefined}>{displayDate ?? "Choose date"}</span>
        {longLabel && <span className="hidden @md:inline">{longLabel}</span>}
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
