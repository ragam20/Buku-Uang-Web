import { useRef, useState } from "react"
import { useNavigate } from "react-router"

import { Form, FormField, PasswordFormField } from "@/components/form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Typography } from "@/components/ui/typography"
import { paths } from "@/config/path"
import { register as registerAccount, registerRequestSchema, type RegisterRequest } from "@/features/auth/api/register"
import type { SignupOnboardingState } from "@/features/auth/types"
import { ApiErrorResponse } from "@/types/api-response"

export function RegisterForm() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const submitting = useRef(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [requestError, setRequestError] = useState<string | null>(null)

  const onSubmit = async (request: RegisterRequest) => {
    if (submitting.current) return

    submitting.current = true
    setIsSubmitting(true)
    setRequestError(null)

    try {
      const { user } = await registerAccount(request)
      navigate(paths.auth.onboarding.path, {
        replace: true,
        state: {
          username: request.username,
          firstName: user.firstName,
          lastName: user.lastName ?? request.lastname,
        } satisfies SignupOnboardingState,
      })
    } catch (error) {
      const info = error instanceof ApiErrorResponse ? error.error : null
      const message = info?.code === "BAD_REQUEST"
        || info?.code === "USERNAME_ALREADY_IN_USE"
        || info?.code === "EMAIL_ALREADY_IN_USE"
        ? info.message
        : undefined
      setRequestError(message || "Sign-up is currently unavailable. Try again later.")
    } finally {
      submitting.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="w-full min-w-0">
      <CardHeader>
        <Typography as="h1" variant="heading-lg">Create your account</Typography>
        <Typography variant="body-md">Start managing your money with Buku Uang.</Typography>
      </CardHeader>
      <CardContent>
        <Form id="register-form" schema={registerRequestSchema} onSubmit={onSubmit}>
          {({ register, errors }) => (
            <>
              <FormField label="First name" error={errors.firstName}>
                <Input id="register-first-name" autoComplete="given-name" {...register("firstName")} />
              </FormField>
              <FormField label="Last name (optional)" error={errors.lastname}>
                <Input id="register-last-name" autoComplete="family-name" {...register("lastname")} />
              </FormField>
              <FormField label="Username" error={errors.username}>
                <Input id="register-username" autoComplete="username" placeholder="Username" {...register("username")} />
              </FormField>
              <FormField label="Email (optional)" error={errors.email}>
                <Input id="register-email" inputMode="email" autoComplete="email" placeholder="example@gmail.com" {...register("email")} />
              </FormField>
              <PasswordFormField label="Password" error={errors.password} showPassword={showPassword} setShowPassword={setShowPassword}>
                <Input id="register-password" autoComplete="new-password" type={showPassword ? "text" : "password"} {...register("password")} />
              </PasswordFormField>
              <PasswordFormField label="Confirm Password" error={errors.confirmPassword} showPassword={showConfirmPassword} setShowPassword={setShowConfirmPassword}>
                <Input id="register-confirm-password" autoComplete="new-password" type={showConfirmPassword ? "text" : "password"} {...register("confirmPassword")} />
              </PasswordFormField>
            </>
          )}
        </Form>
        {requestError && (
          <Typography variant="body-md" role="alert" className="text-destructive">
            {requestError}
          </Typography>
        )}
      </CardContent>
      <CardFooter className="flex-col gap-3">
        <Button type="submit" form="register-form" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating account…" : "Create Account"}
        </Button>
        <Typography variant="body-sm">Already have an account? <Typography as="a" variant="label-md" className="border-b" href="/auth/login">Login</Typography></Typography>
      </CardFooter>
    </Card>
  )
}
