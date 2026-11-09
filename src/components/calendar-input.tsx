import { useState } from "react"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "cn"

type CalendarInputProps = {
  variant?: "date" | "month" | "year"
  value?: Date
  onChange: (date: Date | undefined) => void
  className?: string
  placeholder?: string
}

function CalendarInput({
  variant = "date",
  value,
  onChange,
  className,
  placeholder,
}: CalendarInputProps) {
  const [open, setOpen] = useState(false)
  const displayValue = value
    ? format(value, variant === "date" ? "dd/MM/yyyy" : variant === "month" ? "MMMM yyyy" : "yyyy")
    : ""

  const selectMonth = (month: number) => {
    const selected = value ?? new Date()
    const year = selected.getFullYear()
    const day = selected.getDate()
    const lastDay = new Date(year, month + 1, 0).getDate()
    onChange(new Date(year, month, Math.min(day, lastDay)))
    setOpen(false)
  }

  const selectYear = (year: number) => {
    const selected = value ?? new Date()
    const month = selected.getMonth()
    const day = selected.getDate()
    const lastDay = new Date(year, month + 1, 0).getDate()
    onChange(new Date(year, month, Math.min(day, lastDay)))
    setOpen(false)
  }

  const year = value?.getFullYear() ?? new Date().getFullYear()
  const months = Array.from({ length: 12 }, (_, index) =>
    format(new Date(year, index, 1), "MMMM")
  )
  const years = Array.from({ length: 12 }, (_, index) => year - 5 + index)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className={cn("relative", className)}>
        <Input
          readOnly
          value={displayValue}
          placeholder={placeholder ?? (variant === "date" ? "DD/MM/YYYY" : variant === "month" ? "Month YYYY" : "Year")}
          className="pr-10"
          aria-label={variant === "date" ? "Selected date" : variant === "month" ? "Selected month" : "Selected year"}
        />
        <PopoverTrigger
          render={
            <button
              type="button"
              aria-label="Open calendar"
              className="absolute top-1/2 right-1 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-muted-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
            >
              <CalendarIcon aria-hidden="true" className="size-4" />
            </button>
          }
        />
      </div>
      <PopoverContent
        className="w-auto rounded-none border-2 border-solid border-ink p-2 shadow-[3px_3px_0px_var(--ink)]"
        align="start"
      >
        {variant === "date" ? (
          <Calendar
            mode="single"
            selected={value}
            onSelect={(date) => {
              onChange(date)
              if (date) setOpen(false)
            }}
          />
        ) : variant === "month" ? (
          <div className="grid w-64 grid-cols-3 gap-2">
            {months.map((month, index) => (
              <Button key={month} type="button" variant={value?.getMonth() === index ? "outline" : "ghost"} onClick={() => selectMonth(index)}>
                {month.slice(0, 3)}
              </Button>
            ))}
          </div>
        ) : (
          <div className="grid w-64 grid-cols-3 gap-2">
            {years.map((yearOption) => (
              <Button key={yearOption} type="button" variant={value?.getFullYear() === yearOption ? "outline" : "ghost"} onClick={() => selectYear(yearOption)}>
                {yearOption}
              </Button>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

export { CalendarInput }
