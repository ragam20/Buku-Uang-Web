import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react"
import {
  FormProvider,
  useForm,
  type DefaultValues,
  type FieldError,
  type FieldErrors,
  type FieldValues,
  type FormState,
  type Resolver,
  type SubmitHandler,
  type UseFormRegister,
  type UseFormReset,
  type UseFormWatch,
} from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { ZodType, z } from "zod"

import { cn } from "@/lib/utils"
import { Typography } from "@/components/ui/typography"
import { Button } from "@/components/ui/button"
import { Eye, EyeOff } from "lucide-react"

type FormProps<Schema extends ZodType<FieldValues, FieldValues>> = {
  schema: Schema
  onSubmit: SubmitHandler<z.output<Schema>>
  children: (props: {
    register: UseFormRegister<z.input<Schema>>
    errors: FieldErrors<z.input<Schema>>
    watch: UseFormWatch<z.input<Schema>>
    state: FormState<z.input<Schema>>
    reset: UseFormReset<z.input<Schema>>
  }) => ReactNode
  id?: string
  className?: string
  defaultValues?: DefaultValues<z.input<Schema>>
}

export function Form<Schema extends ZodType<FieldValues, FieldValues>>({
  schema,
  onSubmit,
  children,
  id,
  className,
  defaultValues,
}: FormProps<Schema>) {
  const methods = useForm<z.input<Schema>, unknown, z.output<Schema>>({
    resolver: zodResolver(schema) as unknown as Resolver<z.input<Schema>, unknown, z.output<Schema>>,
    criteriaMode: "all",
    mode: "onBlur",
    defaultValues,
  })

  return (
    <FormProvider {...methods}>
      <form id={id} className={className} onSubmit={methods.handleSubmit(onSubmit)}>
        {children({
          register: methods.register,
          errors: methods.formState.errors,
          watch: methods.watch,
          state: methods.formState,
          reset: methods.reset,
        })}
      </form>
    </FormProvider>
  )
}

type FormFieldChild = ReactElement<{
  className?: string
  "aria-invalid"?: "true" | "false"
}>

type FormFieldProps = {
  label: string
  error?: FieldError
  children: ReactNode
}

function withFieldError(children: ReactNode, error?: FieldError) {
  if (!isValidElement<FormFieldChild["props"]>(children)) return children
  return cloneElement(children, {
    "aria-invalid": error ? "true" : "false",
    className: cn(children.props.className, error && "border-red-500 focus-visible:ring-red-200"),
  })
}

export function FormField({ label, error, children }: FormFieldProps) {
  const fieldId = isValidElement<{ id?: string }>(children) ? children.props.id : undefined
  return (
    <div className="my-4">
      <Typography as="label" variant="label-lg" htmlFor={fieldId} className="my-2 block">{label}</Typography>
      {withFieldError(children, error)}
      {error?.message && <Typography variant="body-sm" className="mt-1 text-red-600">{error.message}</Typography>}
    </div>
  )
}

type PasswordFormFieldProps = FormFieldProps & {
  showPassword: boolean
  setShowPassword: (state: boolean) => void
}

export function PasswordFormField({
  label,
  error,
  children,
  showPassword,
  setShowPassword,
}: PasswordFormFieldProps) {
  const fieldId = isValidElement<{ id?: string }>(children) ? children.props.id : undefined
  return (
    <div className="my-4">
      <div className="flex w-full items-center justify-between">
        <Typography as="label" variant="label-lg" htmlFor={fieldId} className="my-2 block">{label}</Typography>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={showPassword ? "Hide password" : "Show password"}
          aria-pressed={showPassword}
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          <span>Show</span>
        </Button>
      </div>
      {withFieldError(children, error)}
      {error?.message && <Typography variant="body-sm" className="mt-1 text-red-600">{error.message}</Typography>}
    </div>
  )
}
