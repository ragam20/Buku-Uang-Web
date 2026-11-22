import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import bklogo from "@/assets/book-header.svg"
import googleIcon from "@/assets/google.svg"
import { Form, FormField, PasswordFormField } from "@/components/form"
import * as z from "zod"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { useNavigate } from "react-router"
import { Button } from "@/components/ui/button"
import { Typography } from "@/components/ui/typography"
import { paths } from "@/config/path"
import { initializeDemoProfile } from "@/features/auth/api/demo-login"
import { requestDemoOtp } from "@/features/auth/api/demo-otp"
import type { OtpRouteState } from "@/features/auth/types"
import { getLoginIdentifierType } from "@/lib/utils"

const loginFormSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your email or username"),
  password: z.string().min(1, "Enter your password"),
})
export const LoginForm = () => {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [requestingCode, setRequestingCode] = useState(false)
  const [requestFailed, setRequestFailed] = useState(false)

  const onSubmit = async ({ identifier }: z.output<typeof loginFormSchema>) => {
    if (requestingCode) return
    if (!import.meta.env.DEV) {
      setRequestFailed(true)
      return
    }

    setRequestFailed(false)
    const type = getLoginIdentifierType(identifier)
    if (type === "username") {
      initializeDemoProfile(identifier, type)
      navigate(paths.app.root.path, { replace: true })
      return
    }

    setRequestingCode(true)
    try {
      const challenge = await requestDemoOtp(identifier)
      navigate(paths.auth.otp.path, { state: { ...challenge, purpose: "login" } satisfies OtpRouteState })
    } catch {
      setRequestFailed(true)
    } finally {
      setRequestingCode(false)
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
      {requestFailed && (
        <Typography variant="body-md" role="alert" className="text-destructive">
          Login is currently unavailable. Try again later.
        </Typography>
      )}
    </CardContent>

    <CardFooter className="flex-col gap-3">
      <Button type="submit" form="login-form" className="w-full" disabled={requestingCode}>
        {requestingCode ? "Requesting code…" : "Login"}
      </Button>
      <Button type="button" variant="outline" className="w-full">
        <img src={googleIcon} alt="" className="size-5" />
        Login with Google
      </Button>

      <Typography variant="body-sm">Don't have account? <Typography as="span" variant="label-md" className="cursor-pointer border-b">Sign up</Typography></Typography>
    </CardFooter>

  </Card>
}
