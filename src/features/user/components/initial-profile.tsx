import { AppFooter } from "@/components/appfooter";
import { AppHeader } from "@/components/appheader";
import { Head } from "@/components/seo/head";
import { useRef, useState } from "react";
import { Typography } from "@/components/ui/typography";
import { Form, FormField } from "@/components/form"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input";
import { queryClient, userQueryKey } from "@/lib/react-query";
import { useAuthStore } from "@/lib/stores/auth.store";
import { completeOnboarding, onboardingRequestSchema, type OnboardingRequest } from "@/features/user/api/complete-onboarding";
import { CurrencyPreferenceField } from "@/features/user/components/currency-preference-field";
import { ApiErrorResponse } from "@/types/api-response";
import type { User } from "@/types/entity";

const newCurrencySchema = onboardingRequestSchema.required({ currencyCode: true });

export const InitialProfile = ({ user }: { user: User }) => {
  const savedCurrency = user.settings[0]?.baseCurrency;
  const submitting = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);

  const handleSubmit = async (values: OnboardingRequest) => {
    if (submitting.current) return;
    submitting.current = true;
    setIsSubmitting(true);
    setRequestError(null);

    const { sessionVersion } = useAuthStore.getState();
    try {
      const updatedUser = await completeOnboarding(values);
      if (useAuthStore.getState().sessionVersion === sessionVersion) {
        queryClient.setQueryData(userQueryKey, updatedUser);
      }
    } catch (error) {
      if (useAuthStore.getState().sessionVersion !== sessionVersion) return;
      const message = error instanceof ApiErrorResponse && error.httpStatus === 400 ? error.error?.message : null;
      setRequestError(message || "Could not save your profile. Try again.");
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  };

  return <div className="flex flex-col min-w-4xs min-h-dvh overflow-x-clip">
    <Head title="Profile" />
    <AppHeader isLanding={false} />

    <main className="mx-auto mt-6 w-full min-w-0 max-w-lg flex-1 px-4 md:mt-12 md:px-6">
      <Card className="w-full min-w-0 gap-6">
        <CardHeader className="border-b border-ink/20">
          <CardTitle><Typography as="h1" variant="heading-lg">Let's get started</Typography></CardTitle>
          <Typography as="p" variant="body-md">Tell us a little about yourself to personalize your financial experience.</Typography>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4">
          <Form
            id="initial-profile-form"
            schema={savedCurrency ? onboardingRequestSchema : newCurrencySchema}
            onSubmit={handleSubmit}
            defaultValues={{
              firstName: user.firstName,
              lastname: user.lastName ?? "",
              currencyCode: savedCurrency ? undefined : "",
            }}
          >
            {({ register, errors }) => (
              <>
                <FormField label="First name" error={errors.firstName}>
                  <Input id="onboarding-first-name" autoComplete="given-name" {...register("firstName")} />
                </FormField>
                <FormField label="Last name (optional)" error={errors.lastname}>
                  <Input id="onboarding-last-name" autoComplete="family-name" {...register("lastname")} />
                </FormField>
                {savedCurrency ? (
                  <div className="min-w-0">
                    <Typography as="p" variant="label-md">Preferred Currency</Typography>
                    <Typography as="p" variant="body-md">{savedCurrency}</Typography>
                  </div>
                ) : <CurrencyPreferenceField />}
              </>
            )}
          </Form>
          {requestError && (
            <Typography variant="body-md" role="alert" className="text-destructive">{requestError}</Typography>
          )}
        </CardContent>

        <CardFooter>
          <Button type="submit" form="initial-profile-form" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : "Continue"}
          </Button>
        </CardFooter>
      </Card>
    </main>
    <AppFooter className="mt-10" />
  </div>
}
