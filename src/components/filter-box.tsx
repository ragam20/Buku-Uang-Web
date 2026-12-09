import { useState, type ReactNode } from "react"
import { CiFilter } from "react-icons/ci"
import { SearchField } from "./search-field"
import { Button } from "./ui/button"
import { Typography } from "./ui/typography"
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
  showTriggerIcon?: boolean
  searchLabel?: string
  applyDisabled?: boolean
}

export const FilterBox = ({
  children,
  onApply,
  onReset,
  triggerClassName = "w-full",
  showTriggerIcon = false,
  searchLabel,
  applyDisabled = false,
}: FilterBoxProps) => {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")

  const handleApply = (nextQuery = query) => {
    if (applyDisabled) return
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
      <DialogTrigger render={<Button variant="outline" aria-label="Filter" className={triggerClassName} />}>
        <CiFilter aria-hidden="true" className={showTriggerIcon ? "size-5" : "size-5 sm:hidden"} />
        <span className="sr-only sm:not-sr-only">Filter</span>
      </DialogTrigger>
      <DialogContent>
        <div className="pt-2">
          <DialogTitle><Typography as="span" variant="title-md">Filters</Typography></DialogTitle>
          <div className="mt-4 flex flex-col gap-4">
            <SearchField
              label={searchLabel}
              value={query}
              showSearchButton={false}
              onChange={setQuery}
              onSearch={handleApply}
            />
            {children}
          </div>
          <div className="mt-4 flex w-full items-center justify-end gap-2">
            <Button type="button" variant="outline" onClick={handleReset}>
              Reset
            </Button>
            <Button type="button" disabled={applyDisabled} onClick={() => handleApply()}>
              Apply
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
