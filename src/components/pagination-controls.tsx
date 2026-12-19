import { Button } from "@/components/ui/button"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@/components/ui/pagination"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

type PaginationControlsProps = {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  siblingCount?: number
  previousLabel?: string
  nextLabel?: string
  className?: string
}

function PaginationControls({
  currentPage,
  totalPages,
  onPageChange,
  siblingCount = 1,
  previousLabel = "Previous",
  nextLabel = "Next",
  className,
}: PaginationControlsProps) {
  if (totalPages <= 1) return null

  const page = Math.min(Math.max(currentPage, 1), totalPages)
  const siblings = Math.max(0, Math.floor(siblingCount))
  const pages: (number | "ellipsis-start" | "ellipsis-end")[] = []

  if (totalPages <= siblings * 2 + 5) {
    pages.push(...Array.from({ length: totalPages }, (_, index) => index + 1))
  } else {
    const start = Math.max(2, page - siblings)
    const end = Math.min(totalPages - 1, page + siblings)
    const showStartEllipsis = start > 2
    const showEndEllipsis = end < totalPages - 1

    pages.push(1)

    if (!showStartEllipsis && showEndEllipsis) {
      pages.push(...Array.from({ length: end - 1 }, (_, index) => index + 2))
      pages.push("ellipsis-end")
    } else if (showStartEllipsis && !showEndEllipsis) {
      pages.push("ellipsis-start")
      pages.push(...Array.from(
        { length: totalPages - start - 1 },
        (_, index) => start + index
      ))
    } else if (showStartEllipsis && showEndEllipsis) {
      pages.push("ellipsis-start")
      pages.push(...Array.from({ length: end - start + 1 }, (_, index) => start + index))
      pages.push("ellipsis-end")
    } else {
      pages.push(...Array.from({ length: end - start + 1 }, (_, index) => start + index))
    }

    pages.push(totalPages)
  }

  return (
    <Pagination className={className}>
      <PaginationContent className="@max-sm:gap-0 @max-sm:[&_button]:w-9">
        <PaginationItem>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="@xl:w-auto @xl:px-3"
            aria-label="Go to previous page"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeftIcon data-icon="inline-start" />
            <span className="hidden @xl:block">{previousLabel}</span>
          </Button>
        </PaginationItem>
        {pages.map((item) => item === "ellipsis-start" || item === "ellipsis-end" ? (
          <PaginationItem key={item}>
            <PaginationEllipsis />
          </PaginationItem>
        ) : (
          <PaginationItem key={item}>
            <Button
              type="button"
              variant={item === page ? "outline" : "ghost"}
              size="icon-sm"
              aria-label={`Go to page ${item}`}
              aria-current={item === page ? "page" : undefined}
              data-slot="pagination-link"
              data-active={item === page}
              onClick={() => onPageChange(item)}
            >
              {item}
            </Button>
          </PaginationItem>
        ))}
        <PaginationItem>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="@xl:w-auto @xl:px-3"
            aria-label="Go to next page"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            <span className="hidden @xl:block">{nextLabel}</span>
            <ChevronRightIcon data-icon="inline-end" />
          </Button>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

export { PaginationControls }
