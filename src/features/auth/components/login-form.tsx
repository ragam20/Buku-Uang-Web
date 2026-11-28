import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import bklogo from "@/assets/book-header.svg"
import { Form, FormField, PasswordFormField } from "@/components/form"
import * as z from "zod"
import { Input } from "@/components/ui/input"
import { useRef, useState } from "react"
import { Link, useNavigate } from "react-router"
import { Button } from "@/components/ui/button"
import { Typography } from "@/components/ui/typography"
import { paths } from "@/config/path"
import { login } from "@/features/auth/api/login"
import { loginByGoogle } from "@/features/auth/api/login-with-google"
import { startAuthSession } from "@/features/auth/session"
import { ApiErrorResponse } from "@/types/api-response"
import { GoogleLoginButton } from "@/components/google-login-btn"

const loginFormSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your email or username"),
  password: z.string().min(1, "Enter your password"),
})
export const LoginForm = () => {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const submitting = useRef(false)
  const [signInMethod, setSignInMethod] = useState<"password" | "google" | null>(null)
  const [requestError, setRequestError] = useState<string | null>(null)

  const submit = async (method: "password" | "google", authenticate: () => Promise<{ accessToken: string }>) => {
    if (submitting.current) return
    submitting.current = true
    setSignInMethod(method)
    setRequestError(null)

    try {
      const { accessToken } = await authenticate()
      await startAuthSession(accessToken)
      navigate(paths.app.root.path, { replace: true })
    } catch (error) {
      const apiError = error instanceof ApiErrorResponse ? error : undefined
      if (method === "google") {
        setRequestError("Google sign-in failed. Try again.")
      } else if (apiError?.httpStatus === 401) {
        setRequestError("Invalid email, username, or password.")
      } else {
        const message = apiError?.httpStatus === 400 ? apiError.error?.message : undefined
        setRequestError(message || "Login is currently unavailable. Try again later.")
      }
    } finally {
      submitting.current = false
      setSignInMethod(null)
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
      <Form id="login-form" schema={loginFormSchema} onSubmit={(request) => submit("password", () => login(request))} defaultValues={{ identifier: "", password: "" }}>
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
      <Button type="submit" form="login-form" className="w-full" disabled={signInMethod !== null}>
        {signInMethod === "password" ? "Signing in…" : "Login"}
      </Button>
      <GoogleLoginButton
        disabled={signInMethod !== null}
        isSubmitting={signInMethod === "google"}
        onSuccess={(code) => submit("google", () => loginByGoogle({ code }))}
      />
      <Typography variant="body-sm">
        Don't have an account? <Link className="border-b font-medium" to={paths.auth.register.path}>Sign up</Link>
      </Typography>
    </CardFooter>

  </Card>
}
