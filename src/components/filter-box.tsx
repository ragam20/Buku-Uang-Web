import { useState, type ReactNode } from "react"
import { Check, Funnel } from "lucide-react"
import { SearchField } from "./search-field"
import { Button } from "./ui/button"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog"

interface FilterBoxProps {
  children?: ReactNode
  onApply?: (query: string) => void
  onReset?: () => void
  triggerClassName?: string
  searchLabel?: string
  active?: boolean
}

export const FilterBox = ({
  children,
  onApply,
  onReset,
  triggerClassName = "w-full",
  searchLabel,
  active = false,
}: FilterBoxProps) => {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")

  const handleApply = (nextQuery = query) => {
    setQuery(nextQuery)
    onApply?.(nextQuery)
    setOpen(false)
  }

  const handleReset = () => {
    setQuery("")
    onReset?.()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" aria-label={active ? "Filter, filters active" : "Filter"} className={triggerClassName} />}>
        <Funnel aria-hidden="true" className="size-5 shrink-0" />
        <span className="sr-only @xl:not-sr-only">Filter</span>
        {active && <Check aria-hidden="true" className="size-4 shrink-0 text-success" />}
      </DialogTrigger>
      <DialogContent>
        <div className="grid grid-cols-1 gap-4">
          <DialogTitle>Filters</DialogTitle>
          <div className="flex flex-col gap-4">
            <SearchField
              label={searchLabel}
              value={query}
              showSearchButton={false}
              onChange={setQuery}
              onSearch={handleApply}
            />
            {children}
          </div>
          <div className="flex w-full items-center justify-end gap-2">
            <Button type="button" variant="outline" onClick={handleReset}>
              Reset
            </Button>
            <Button type="button" onClick={() => handleApply()}>
              Apply
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
