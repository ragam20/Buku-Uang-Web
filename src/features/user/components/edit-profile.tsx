import { Form } from "@/components/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DummyProfile } from "@/types/dummy";
import * as z from "zod";

const editProfileSchema = z.object({
  firstName: z.string().nonempty("Field is required").min(4, "Name must be at least 4 characters"),
  lastName: z.string().optional(),
});

type EditProfileProps = {
  profile: DummyProfile;
  onSave: (names: Pick<DummyProfile, "firstName" | "lastName">) => void;
  onCancel: () => void;
};

export const EditProfile = ({ profile, onSave, onCancel }: EditProfileProps) => {
  return (
    <Form
      id="edit-profile-form"
      schema={editProfileSchema}
      defaultValues={{
        firstName: profile.firstName,
        lastName: profile.lastName ?? "",
      }}
      onSubmit={(values) => onSave(values)}
      className="space-y-6"
    >
      {({ register, errors }) => (
        <>
          <div className="grid gap-6 sm:grid-cols-2 sm:gap-8">
            <div className="min-w-0">
              <label htmlFor="profile-first-name" className="mb-1 block font-semibold">First name</label>
              <Input
                id="profile-first-name"
                autoFocus
                autoComplete="given-name"
                className="min-h-12 text-lg"
                {...register("firstName")}
                aria-invalid={!!errors.firstName}
                aria-describedby={errors.firstName ? "profile-first-name-error" : undefined}
              />
              {errors.firstName?.message && (
                <p id="profile-first-name-error" className="mt-2 text-base text-destructive">{errors.firstName.message}</p>
              )}
            </div>
            <div className="min-w-0">
              <label htmlFor="profile-last-name" className="mb-1 block font-semibold">Last name</label>
              <Input
                id="profile-last-name"
                autoComplete="family-name"
                className="min-h-12 text-lg"
                {...register("lastName")}
                aria-invalid={!!errors.lastName}
                aria-describedby={errors.lastName ? "profile-last-name-error" : undefined}
              />
              {errors.lastName?.message && (
                <p id="profile-last-name-error" className="mt-2 text-base text-destructive">{errors.lastName.message}</p>
              )}
            </div>
          </div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end sm:gap-4">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit" form="edit-profile-form">Save changes</Button>
          </div>
        </>
      )}
    </Form>
  );
};
