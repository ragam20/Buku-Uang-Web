import { useState, type ReactNode } from "react"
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
}

export const FilterBox = ({ children, onApply, onReset }: FilterBoxProps) => {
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
      <DialogTrigger render={<Button variant={"outline"} className={"w-full"} />}>Filter</DialogTrigger>
      <DialogContent className="max-w-md rounded-none border-2 border-ink bg-white p-6 text-ink shadow-[6px_6px_0px_var(--ink)] ring-0 sm:max-w-md">
        <div className="pt-2">
          <DialogTitle className="font-bold text-xl">Filters</DialogTitle>
          <div className="mt-4 flex flex-col gap-4">
            <SearchField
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
            <Button type="button" onClick={() => handleApply()}>
              Apply
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
