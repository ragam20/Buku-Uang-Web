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
      className="space-y-4"
    >
      {({ register, errors }) => (
        <>
          <div>
            <label htmlFor="profile-first-name" className="mb-1 block font-semibold">First name</label>
            <Input id="profile-first-name" autoComplete="given-name" {...register("firstName")} aria-invalid={!!errors.firstName} />
            {errors.firstName?.message && <p className="mt-1 text-sm text-destructive">{errors.firstName.message}</p>}
          </div>
          <div>
            <label htmlFor="profile-last-name" className="mb-1 block font-semibold">Last name</label>
            <Input id="profile-last-name" autoComplete="family-name" {...register("lastName")} aria-invalid={!!errors.lastName} />
            {errors.lastName?.message && <p className="mt-1 text-sm text-destructive">{errors.lastName.message}</p>}
          </div>
          <div className="flex gap-4">
            <Button variant="outline" onClick={() => { onCancel() }}>cancel</Button>
            <Button type="submit" form="edit-profile-form">Save</Button>
          </div>
        </>
      )}
    </Form>
  );
};
