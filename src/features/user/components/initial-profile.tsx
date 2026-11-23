import { AppFooter } from "@/components/appfooter";
import { AppHeader } from "@/components/appheader";
import { Head } from "@/components/seo/head";
import { useRef, useState } from "react";
import { Typography } from "@/components/ui/typography";
import { Form, FormField } from "@/components/form"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input";
import { clearAuthSession, getAuthSession, saveAuthSession } from "@/features/auth/session";
import { completeOnboarding, onboardingRequestSchema, type OnboardingRequest } from "@/features/user/api/complete-onboarding";
import { CurrencyPreferenceField } from "@/features/user/components/currency-preference-field";
import { ApiErrorResponse } from "@/types/api-response";
import type { AuthSession } from "@/types/response";

export const InitialProfile = ({ session }: { session: AuthSession }) => {
  const submitting = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);

  const handleSubmit = async (values: OnboardingRequest) => {
    if (submitting.current) return;
    submitting.current = true;
    setIsSubmitting(true);
    setRequestError(null);

    try {
      const user = await completeOnboarding(values, session.accessToken);
      if (getAuthSession() === session) saveAuthSession({ user, accessToken: session.accessToken });
    } catch (error) {
      if (getAuthSession() !== session) return;
      if (error instanceof ApiErrorResponse && error.httpStatus === 401) {
        clearAuthSession();
        return;
      }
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

    <main className="mx-auto mt-10 w-full min-w-0 max-w-md flex-1 px-4">
      <Card>
        <CardHeader>
          <CardTitle><Typography as="h1" variant="heading-lg">Let's get Started!</Typography></CardTitle>
          <Typography as="p" variant="body-lg">Tell us a little about yourself to personalize your financial experience</Typography>
        </CardHeader>
        <CardContent>
          <Form
            id="initial-profile-form"
            schema={onboardingRequestSchema}
            onSubmit={handleSubmit}
            defaultValues={{
              firstName: session.user.firstName ?? "",
              lastName: session.user.lastName ?? "",
              currencyCode: session.user.baseCurrency?.code ?? "",
            }}
          >
            {({ register, errors }) => (
              <>
                <FormField label="First name" error={errors.firstName}>
                  <Input id="onboarding-first-name" autoComplete="given-name" {...register("firstName")} />
                </FormField>
                <FormField label="Last name (optional)" error={errors.lastName}>
                  <Input id="onboarding-last-name" autoComplete="family-name" {...register("lastName")} />
                </FormField>
                <CurrencyPreferenceField />
              </>
            )}
          </Form>
          {requestError && (
            <Typography variant="body-md" role="alert" className="text-destructive">{requestError}</Typography>
          )}
        </CardContent>

        <CardFooter>
          <Button type="submit" form="initial-profile-form" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : "Continue"}
          </Button>
        </CardFooter>
      </Card>
    </main>
    <AppFooter className="mt-10" />
  </div>
}
