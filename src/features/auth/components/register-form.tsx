import { useState } from "react"
import * as z from "zod"

import { Form, FormField, PasswordFormField } from "@/components/form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

const registerSchema = z.object({
  username: z.string().min(4, "Username is required"),
  email: z.email().optional().or(z.literal("")),
  password: z.string().min(6, "Password is required"),
  confirmPassword: z.string().min(6, "Please confirm your password"),
}).refine((values) => values.password === values.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
})

type RegisterFormValues = z.infer<typeof registerSchema>

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const onSubmit = (_data: RegisterFormValues) => { }

  return (
    <Card className="w-full min-w-0">
      <CardHeader>
        <h1 className="text-lg font-extrabold md:text-2xl">Create your account</h1>
        <p className="text-sm sm:text-md md:text-xl">Start managing your money with Buku Uang.</p>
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
        <p className="text-sm">Already have an account? <a className="border-b font-bold" href="/auth/login">Login</a></p>
      </CardFooter>
    </Card>
  )
}
