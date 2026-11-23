import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import bklogo from "@/assets/book-header.svg"
import googleIcon from "@/assets/google.svg"
import { Form, FormField, PasswordFormField } from "@/components/form"
import * as z from "zod"
import { Input } from "@/components/ui/input"
import { useRef, useState } from "react"
import { useNavigate } from "react-router"
import { Button } from "@/components/ui/button"
import { Typography } from "@/components/ui/typography"
import { paths } from "@/config/path"
import { requestDemoOtp } from "@/features/auth/api/demo-otp"
import { loginByUsername } from "@/features/auth/api/login"
import { saveAuthSession } from "@/features/auth/session"
import type { OtpRouteState } from "@/features/auth/types"
import { getLoginIdentifierType } from "@/lib/utils"
import { ApiErrorResponse } from "@/types/api-response"

const loginFormSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your email or username"),
  password: z.string().min(1, "Enter your password"),
})
export const LoginForm = () => {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const submitting = useRef(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [requestError, setRequestError] = useState<string | null>(null)

  const onSubmit = async (request: z.output<typeof loginFormSchema>) => {
    if (submitting.current) return
    submitting.current = true
    setIsSubmitting(true)
    setRequestError(null)

    const canUseDemoOtp = import.meta.env.DEV && getLoginIdentifierType(request.identifier) === "email"
    try {
      const session = await loginByUsername(request).catch((error: unknown) => {
        if (canUseDemoOtp && error instanceof ApiErrorResponse && error.httpStatus === 401) return null
        throw error
      })
      if (session) {
        saveAuthSession(session)
        const destination = session.user.onboardingCompletedAt === null ? paths.auth.onboarding : paths.app.root
        navigate(destination.path, { replace: true })
        return
      }

      const challenge = await requestDemoOtp(request.identifier)
      navigate(paths.auth.otp.path, { state: { ...challenge, purpose: "login" } satisfies OtpRouteState })
    } catch (error) {
      setRequestError(error instanceof ApiErrorResponse && error.httpStatus === 401
        ? "Invalid username or password."
        : "Login is currently unavailable. Try again later.")
    } finally {
      submitting.current = false
      setIsSubmitting(false)
    }
  }

  return <Card className="w-full min-w-0">
    <CardHeader>
      <div className="flex items-center">
        <img src={bklogo} alt="app-logo" className="size-8" />
        <Typography as="span" variant="title-md">Buku Uang</Typography>
      </div>
      <Typography as="h1" variant="heading-lg">Welcome Back</Typography>
      <Typography variant="body-md">Take control of your finances, track every expense, and make smarter decisions with your money.</Typography>
    </CardHeader>

    <CardContent>
      <Form id="login-form" schema={loginFormSchema} onSubmit={onSubmit} defaultValues={{ identifier: "", password: "" }}>
        {({ register, errors }) => (
          <>
            <FormField label="Email or Username" error={errors.identifier}>
              <Input id="login-identifier" autoComplete="username" placeholder="example@mail.com or username" type="text" {...register("identifier")} />
            </FormField>

            <PasswordFormField label="Password" error={errors.password} showPassword={showPassword} setShowPassword={setShowPassword}>
              <Input id="login-password" autoComplete="current-password" placeholder="password" type={showPassword ? "text" : "password"} {...register("password")} />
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
      <Button type="submit" form="login-form" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Signing in…" : "Login"}
      </Button>
      <Button type="button" variant="outline" className="w-full">
        <img src={googleIcon} alt="" className="size-5" />
        Login with Google
      </Button>

      <Typography variant="body-sm">Don't have account? <Typography as="span" variant="label-md" className="cursor-pointer border-b">Sign up</Typography></Typography>
    </CardFooter>

  </Card>
}
