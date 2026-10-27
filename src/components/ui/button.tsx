/* eslint-disable react-refresh/only-export-components */
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-none border-2 border-solid border-[var(--ink)] bg-white px-[18px] py-[9px] text-center text-[1.05rem] font-bold leading-[1.1] text-ink shadow-[3px_3px_0px_var(--ink)] transition-[background-color,box-shadow,transform] duration-[140ms] ease-[ease] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0_var(--ink)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#191919] focus-visible:outline-offset-[4px] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-[3px_3px_0_#191919] motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-ink hover:bg-primary-hover",
        outline: "bg-white text-ink hover:bg-[#efe9de]",
        secondary: "bg-secondary text-ink hover:bg-secondary",
        ghost:
          "border-transparent bg-transparent text-ink shadow-none hover:bg-[#efe9de] hover:shadow-none",
        destructive: "bg-destructive text-[#fff] hover:bg-[#a82d24]",
        link: "border-transparent bg-transparent text-primary underline underline-offset-4 shadow-none hover:bg-transparent hover:text-primary-hover hover:shadow-none",
      },
      size: {
        default: "",
        xs: "min-h-8 px-3 py-1 text-[0.88rem]",
        sm: "min-h-10 px-4 py-2 text-[0.98rem]",
        lg: "min-h-12 px-6 py-3 text-[1.2rem]",
        icon: "size-[46px] min-h-0 p-0",
        "icon-xs":
          "size-6 min-h-0 rounded-none p-0 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7 min-h-0 rounded-none p-0",
        "icon-lg": "size-9 min-h-0 rounded-none p-0",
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
