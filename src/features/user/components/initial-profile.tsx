import { AppFooter } from "@/components/appfooter";
import { AppHeader } from "@/components/appheader";
import { LoadingScreen } from "@/components/loading-screen";
import { Head } from "@/components/seo/head";
import { paths } from "@/config/path";
import { useState } from "react";
import { useNavigate } from "react-router";
import { Typography } from "@/components/ui/typography";
import { Form, FormField } from "@/components/form"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input";
import type { SignupOnboardingState } from "@/features/auth/types";
import { currencies, dummyUsername, saveDummyProfile, type DummyProfile } from "@/lib/dummy";
import { CurrencyPreferenceField } from "@/features/user/components/currency-preference-field";
import * as z from "zod"

const initialFormSchema = z.object({
  firstName: z.string().nonempty("field is required").min(4, "name length at least 4 charachters"),
  lastName: z.string().optional(),
  currencyCode: z.string().min(1, "Please choose a currency"),
})
const signupProfileSchema = initialFormSchema.extend({ firstName: z.string().min(1) })
type InitalProfileFormValues = z.infer<typeof initialFormSchema>;

export const InitialProfile = ({ signup }: { signup?: SignupOnboardingState }) => {
  const navigate = useNavigate();
  const [pendingProfile, setPendingProfile] = useState<DummyProfile | null>(null);

  const handleSubmit = (values: InitalProfileFormValues) => {
    const currency = currencies.find((item) => item.code === values.currencyCode);
    if (!currency) return;

    setPendingProfile({
      firstName: values.firstName,
      lastName: values.lastName,
      username: signup?.username ?? dummyUsername,
      currency,
    });
  };

  if (pendingProfile) {
    return <LoadingScreen message="Opening your dashboard…" onComplete={() => {
      saveDummyProfile(pendingProfile);
      void navigate(paths.app.root.path, { replace: !!signup });
    }} />;
  }

  return <div className="flex flex-col min-w-4xs min-h-dvh overflow-x-clip">
    <Head title="Profile" />
    <AppHeader isLanding={false} />

    <main className="mx-auto mt-10 w-full min-w-0 max-w-md flex-1 px-4">
      <Card>
        <CardHeader>
          <CardTitle><Typography as="h1" variant="heading-lg">Let's get Started!</Typography></CardTitle>
          <Typography as="p" variant="body-lg">Tell us a little about yourself to personalize your financial experience</Typography>
        </CardHeader>
        <CardContent>
          <Form
            id="initial-profile-form"
            schema={signup ? signupProfileSchema : initialFormSchema}
            onSubmit={handleSubmit}
            defaultValues={signup && { firstName: signup.firstName, lastName: signup.lastName ?? "" }}
          >
            {({ register, errors }) => (
              <>
                {!signup && (
                  <FormField label="First Name" error={errors.firstName}>
                    <Input placeholder="example: Jhon" type="text" {...register("firstName")} />
                  </FormField>
                )}
                <FormField label="Last Name (optional)" error={errors.lastName}>
                  <Input placeholder="Doe" type="text" {...register("lastName")} />
                </FormField>
                <CurrencyPreferenceField />
              </>
            )}
          </Form>
        </CardContent>

        <CardFooter>
          <Button type="submit" form="initial-profile-form">Continue</Button>
        </CardFooter>
      </Card>
    </main>
    <AppFooter className="mt-10" />
  </div>
}
