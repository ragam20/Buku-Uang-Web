import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import bklogo from "@/assets/book-header.svg"
import googleIcon from "@/assets/google.svg"
import { Form, FormField, PasswordFormField } from "@/components/form"
import * as z from "zod"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Typography } from "@/components/ui/typography"

const loginFormSchema = z.object({
  identifier: z.string().nonempty("field is required"),
  password: z.string(),
})
export const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = () => { };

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
      <Form id="login-form" schema={loginFormSchema} onSubmit={onSubmit}>
        {({ register, errors }) => (
          <>
            <FormField label="Email or Username" error={errors.identifier}>
              <Input placeholder="example@mail.com or username" type="text" {...register("identifier")} />
            </FormField>

            <PasswordFormField label="Password" error={errors.password} showPassword={showPassword} setShowPassword={setShowPassword}>
              <Input id="login-password" placeholder="password" type={showPassword ? "text" : "password"} {...register("password")} />
            </PasswordFormField>
          </>
        )}
      </Form>
    </CardContent>

    <CardFooter className="flex-col gap-3">
      <Button type="submit" form="register-form" className="w-full">Login</Button>
      <Button type="button" variant="outline" className="w-full">
        <img src={googleIcon} alt="" className="size-5" />
        Login with Google
      </Button>

      <Typography variant="body-sm">Don't have account? <Typography as="span" variant="label-md" className="cursor-pointer border-b">Sign up</Typography></Typography>
    </CardFooter>

  </Card>
}
