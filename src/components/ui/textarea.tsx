import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex resize-none min-h-16 w-full rounded-none border-[1.5px] border-solid bg-transparent px-2.5 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus:outline-solid focus:outline-[3px] focus:outline-ink focus:outline-offset-3 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:outline-solid aria-invalid:outline-offset-3 aria-invalid:outline-destructive md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
