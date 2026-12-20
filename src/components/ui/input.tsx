import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "w-full min-w-0 min-h-12 text-base rounded-none border-solid border-[1.5px] border-ink px-3 py-2 focus:outline-solid focus:outline-[3px] focus:outline-ink focus:outline-offset-3 aria-invalid:border-destructive aria-invalid:outline-solid aria-invalid:outline-offset-3 aria-invalid:outline-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Input }
