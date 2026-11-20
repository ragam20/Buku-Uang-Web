import { useState } from "react"
import * as z from "zod"

import { Form, FormField, PasswordFormField } from "@/components/form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Typography } from "@/components/ui/typography"

const registerSchema = z.object({
  username: z.string().min(4, "Username is required"),
  email: z.email().optional().or(z.literal("")),
  password: z.string().min(6, "Password is required"),
  confirmPassword: z.string().min(6, "Please confirm your password"),
}).refine((values) => values.password === values.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
})

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const onSubmit = () => { }

  return (
    <Card className="w-full min-w-0">
      <CardHeader>
        <Typography as="h1" variant="heading-lg">Create your account</Typography>
        <Typography variant="body-md">Start managing your money with Buku Uang.</Typography>
      </CardHeader>
      <CardContent>
        <Form id="register-form" schema={registerSchema} onSubmit={onSubmit}>
          {({ register, errors }) => (
            <>
              <FormField label="Username" error={errors.username}>
                <Input id="register-username" autoComplete="username" placeholder="Username" {...register("username")} />
              </FormField>
              <FormField label="Email" error={errors.email}>
                <Input id="register-username" autoComplete="email" placeholder="example@gmail.com (optional)" {...register("email")} />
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
      </CardContent>
      <CardFooter className="flex-col gap-3">
        <Button type="submit" form="register-form" className="w-full">Create Account</Button>
        <Typography variant="body-sm">Already have an account? <Typography as="a" variant="label-md" className="border-b" href="/auth/login">Login</Typography></Typography>
      </CardFooter>
    </Card>
  )
}
