import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import bklogo from "@/assets/book-header.svg"
import googleIcon from "@/assets/google.svg"
import { Form, FormField, PasswordFormField } from "@/components/form"
import * as z from "zod"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { Button } from "@/components/ui/button"

const loginFormSchema = z.object({
  identifier: z.string().nonempty("field is required"),
  password: z.string(),
})
type LoginFormValues = z.infer<typeof loginFormSchema>;

export const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = (_data: LoginFormValues) => { };

  return <Card className="w-full min-w-0">
    <CardHeader>
      <div className="flex items-center">
        <img src={bklogo} alt="app-logo" className="size-8" />
        <h1 className="font-extrabold text-lg sm:text-2xl md:text-3xl">Buku Uang</h1>
      </div>
      <h1 className="font-extrabold text-lg md:text-2xl">Welcome Back</h1>
      <p className="text-sm sm:text-md">Take control of your finances, track every expense, and make smarter decisions with your money.</p>
    </CardHeader>

    <CardContent>
      <Form id="login-form" schema={loginFormSchema} onSubmit={onSubmit}>
        {({ register, errors }) => (
          <>
            <FormField label="Email or Username" error={errors.identifier}>
              <Input placeholder="example@mail.com or username" type="text" className="md:text-lg" {...register("identifier")} />
            </FormField>

            <PasswordFormField label="Password" error={errors.password} showPassword={showPassword} setShowPassword={setShowPassword}>
              <Input className="md:text-lg" id="login-password" placeholder="password" type={showPassword ? "text" : "password"} {...register("password")} />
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

      <p className="text-sm md:text-lg">Don't have account? <span className="cursor-pointer border-b font-bold">Sign up</span></p>
    </CardFooter>

  </Card>
}
