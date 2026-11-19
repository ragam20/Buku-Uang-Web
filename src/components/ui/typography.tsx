import * as React from "react"
import { cn } from "cn"
import "@fontsource-variable/geist/index.css"

const headingLg = "text-[2rem]/10 font-bold tracking-[-0.015em]"
const bodyMd = "text-base/6 font-normal tracking-normal"
const numericFont = "font-[family-name:Geist_Variable,var(--font-mono)] tabular-nums"

const typographyVariants = {
  "display-lg": ["h1", "text-7xl/20 font-bold tracking-[-0.03em]"],
  "display-md": ["h1", "text-[3.5rem]/16 font-bold tracking-[-0.025em]"],
  "display-sm": ["h1", "text-5xl/14 font-bold tracking-[-0.02em]"],
  "heading-xl": ["h2", "text-[2.5rem]/12 font-bold tracking-[-0.02em]"],
  "heading-lg": ["h2", headingLg],
  "heading-md": ["h2", "text-[1.75rem]/9 font-semibold tracking-[-0.01em]"],
  "heading-sm": ["h2", "text-2xl/8 font-semibold tracking-[-0.01em]"],
  "title-lg": ["h3", "text-[1.375rem]/[1.875rem] font-semibold tracking-normal"],
  "title-md": ["h3", "text-xl/7 font-semibold tracking-normal"],
  "title-sm": ["h3", "text-lg/[1.625rem] font-semibold tracking-normal"],
  "body-lg": ["p", "text-lg/7 font-normal tracking-normal"],
  "body-md": ["p", bodyMd],
  "body-sm": ["p", "text-sm/5 font-normal tracking-normal"],
  "label-lg": ["label", "text-base/6 font-medium tracking-normal"],
  "label-md": ["label", "text-sm/5 font-medium tracking-normal"],
  "label-sm": ["label", "text-xs/4 font-medium tracking-[0.01em]"],
  caption: ["span", "text-xs/4 font-normal tracking-normal"],
  overline: ["span", "text-[0.6875rem]/4 font-semibold tracking-[0.08em] uppercase"],
  "numeric-lg": ["span", `text-4xl/11 font-bold tracking-[-0.02em] ${numericFont}`],
  "numeric-md": ["span", `text-[1.75rem]/9 font-semibold tracking-[-0.01em] ${numericFont}`],
  "hero-heading": [
    "h1",
    `${headingLg} md:text-5xl/14 md:tracking-[-0.02em] lg:text-[3.5rem]/16 lg:tracking-[-0.025em] xl:text-7xl/20 xl:tracking-[-0.03em]`,
  ],
  "hero-body": ["p", `${bodyMd} md:text-lg/7`],
} as const

type TypographyVariant = keyof typeof typographyVariants
type TypographyElement = keyof HTMLElementTagNameMap & keyof React.JSX.IntrinsicElements
type DefaultElement<V extends TypographyVariant> = (typeof typographyVariants)[V][0]
type NativeProps<T extends TypographyElement> = Omit<React.ComponentPropsWithRef<T>, "as" | "variant">

function Typography<T extends TypographyElement>(
  props: { as: T; variant: TypographyVariant } & NativeProps<NoInfer<T>>
): React.ReactElement
function Typography<V extends TypographyVariant>(
  props: { as?: never; variant: V } & NativeProps<DefaultElement<NoInfer<V>>>
): React.ReactElement
function Typography({
  as,
  variant,
  className,
  ...props
}: {
  as?: TypographyElement
  variant: TypographyVariant
  className?: string
}) {
  const [defaultElement, variantClassName] = typographyVariants[variant]

  return React.createElement(as ?? defaultElement, {
    "data-slot": "typography",
    className: cn("font-body", variantClassName, className),
    ...props,
  })
}

export { Typography, type TypographyVariant }
