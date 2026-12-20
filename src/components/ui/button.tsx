/* eslint-disable react-refresh/only-export-components */
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const press = "motion-safe:hover:translate-x-0.5 motion-safe:hover:translate-y-0.5 hover:shadow-pressed motion-safe:active:translate-x-[3px] motion-safe:active:translate-y-[3px] active:shadow-none"

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-none border-2 border-ink text-center text-base/5 font-bold shadow-control transition-[background-color,box-shadow,translate] focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4 disabled:pointer-events-none disabled:opacity-60 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default: [press, "bg-primary text-ink hover:bg-primary-hover"],
        outline: [press, "bg-card text-ink hover:bg-ink/5"],
        secondary: [press, "bg-secondary text-ink hover:bg-secondary"],
        ghost:
          "border-transparent bg-transparent text-ink shadow-none hover:bg-ink/5 hover:shadow-none",
        destructive: [press, "bg-destructive text-white hover:bg-destructive/90"],
        link: "border-transparent bg-transparent text-primary underline underline-offset-4 shadow-none hover:bg-transparent hover:text-primary-hover hover:shadow-none",
      },
      size: {
        default: "h-12 px-4",
        xs: "h-10 px-3",
        sm: "h-10 px-4",
        lg: "h-12 px-6",
        icon: "size-12 p-0",
        "icon-xs": "size-10 p-0",
        "icon-sm": "size-10 p-0",
        "icon-lg": "size-12 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
