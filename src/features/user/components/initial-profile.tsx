import { Typography } from "@/components/ui/typography";
import { Form, FormField } from "@/components/form"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input";
import { currencies, type DummyProfile } from "@/types/dummy";
import { CurrencyPreferenceField } from "@/features/user/components/currency-preference-field";
import * as z from "zod"

const initialFormSchema = z.object({
  firstName: z.string().nonempty("field is required").min(4, "name length at least 4 charachters"),
  lastName: z.string().optional(),
  currencyCode: z.string().min(1, "Please choose a currency"),
})
type InitalProfileFormValues = z.infer<typeof initialFormSchema>;

type InitialProfileProps = {
  onComplete: (profile: DummyProfile) => void;
};

export const InitialProfile = ({ onComplete }: InitialProfileProps) => {
  const onSubmit = (values: InitalProfileFormValues) => {
    const currency = currencies.find((item) => item.code === values.currencyCode);
    if (!currency) return;

    onComplete({
      firstName: values.firstName,
      lastName: values.lastName,
      username: "sylla88",
      currency,
    });
  };

  return <Card>
    <CardHeader>
      <CardTitle><Typography as="h1" variant="heading-lg">Let's get Started!</Typography></CardTitle>
      <Typography as="p" variant="body-lg">Tell us a little about yourself to personalize your financial experience</Typography>
    </CardHeader>
    <CardContent>
      <Form id="initial-profile-form" schema={initialFormSchema} onSubmit={onSubmit}>
        {({ register, errors }) => (
          <>
            <FormField label="First Name" error={errors.firstName}>
              <Input placeholder="example: Jhon" type="text" {...register("firstName")} />
            </FormField>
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
}
