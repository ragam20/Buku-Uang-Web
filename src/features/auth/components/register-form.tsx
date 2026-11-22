import { useState } from "react"
import { useNavigate } from "react-router"
import * as z from "zod"

import { Form, FormField, PasswordFormField } from "@/components/form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Typography } from "@/components/ui/typography"
import { paths } from "@/config/path"
import { requestDemoOtp } from "@/features/auth/api/demo-otp"
import type { OtpRouteState, SignupOnboardingState } from "@/features/auth/types"

const emailAddress = z.email()
const registerSchema = z.object({
  username: z.string().min(4, "Username is required"),
  email: z.string().trim().refine(
    (email) => email === "" || emailAddress.safeParse(email).success,
    "Enter a valid email address",
  ),
  password: z.string().min(6, "Password is required"),
  confirmPassword: z.string().min(6, "Please confirm your password"),
}).refine((values) => values.password === values.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
})

export function RegisterForm() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [requestingCode, setRequestingCode] = useState(false)
  const [requestFailed, setRequestFailed] = useState(false)

  const onSubmit = async ({ username, email }: z.output<typeof registerSchema>) => {
    if (requestingCode) return
    if (!import.meta.env.DEV) {
      setRequestFailed(true)
      return
    }

    if (!email) {
      navigate(paths.auth.onboarding.path, { state: { username } satisfies SignupOnboardingState })
      return
    }

    setRequestFailed(false)
    setRequestingCode(true)

    try {
      const challenge = await requestDemoOtp(email)
      navigate(paths.auth.otp.path, { state: { ...challenge, purpose: "registration", username } satisfies OtpRouteState })
    } catch {
      setRequestFailed(true)
    } finally {
      setRequestingCode(false)
    }
  }

  return (
    <Card className="w-full min-w-0">
      <CardHeader>
        <Typography as="h1" variant="heading-lg">Create your account</Typography>
        <Typography variant="body-md">Start managing your money with Buku Uang.</Typography>
      </CardHeader>
      <CardContent>
        <Form id="register-form" schema={registerSchema} onSubmit={onSubmit} defaultValues={{ email: "" }}>
          {({ register, errors }) => (
            <>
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
        {requestFailed && (
          <Typography variant="body-md" role="alert" className="text-destructive">
            Sign-up is currently unavailable. Try again later.
          </Typography>
        )}
      </CardContent>
      <CardFooter className="flex-col gap-3">
        <Button type="submit" form="register-form" className="w-full" disabled={requestingCode}>
          {requestingCode ? "Requesting code…" : "Create Account"}
        </Button>
        <Typography variant="body-sm">Already have an account? <Typography as="a" variant="label-md" className="border-b" href="/auth/login">Login</Typography></Typography>
      </CardFooter>
    </Card>
  )
}
