import { Typography } from "@/components/ui/typography";
import { Form } from "@/components/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerRequestSchema } from "@/features/auth/api/register";
import { queryClient, userQueryKey } from "@/lib/react-query";
import type { User } from "@/types/entity";
import * as z from "zod";

const editProfileSchema = z.object({
  firstName: z.string().nonempty("Field is required").min(4, "Name must be at least 4 characters"),
  lastName: z.string().optional(),
});

type EditProfileProps = {
  profile: User;
  onClose: () => void;
};

export const EditProfile = ({ profile, onClose }: EditProfileProps) => {
  const currentUsername = profile.username ?? "";
  const schema = editProfileSchema.extend({
    username: z.union([z.literal(currentUsername), registerRequestSchema.shape.username]),
  });

  const handleSubmit = (values: z.infer<typeof schema>) => {
    queryClient.setQueryData<User | null>(userQueryKey, (user) =>
      user?.id === profile.id
        ? {
          ...user,
          firstName: values.firstName,
          lastName: values.lastName || null,
          username: values.username || null,
        }
        : user,
    );
    onClose();
  };

  return (
    <Form
      id="edit-profile-form"
      schema={schema}
      defaultValues={{
        firstName: profile.firstName,
        lastName: profile.lastName ?? "",
        username: currentUsername,
      }}
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      {({ register, errors }) => (
        <>
          <div className="grid gap-6 sm:grid-cols-2 sm:gap-8">
            <div className="min-w-0">
              <Typography as="label" variant="label-lg" htmlFor="profile-first-name" className="mb-1 block">First name</Typography>
              <Input
                id="profile-first-name"
                autoFocus
                autoComplete="given-name"
                className="min-h-12"
                {...register("firstName")}
                aria-invalid={!!errors.firstName}
                aria-describedby={errors.firstName ? "profile-first-name-error" : undefined}
              />
              {errors.firstName?.message && (
                <Typography as="p" variant="body-sm" id="profile-first-name-error" className="mt-2 text-destructive">{errors.firstName.message}</Typography>
              )}
            </div>
            <div className="min-w-0">
              <Typography as="label" variant="label-lg" htmlFor="profile-last-name" className="mb-1 block">Last name</Typography>
              <Input
                id="profile-last-name"
                autoComplete="family-name"
                className="min-h-12"
                {...register("lastName")}
                aria-invalid={!!errors.lastName}
                aria-describedby={errors.lastName ? "profile-last-name-error" : undefined}
              />
              {errors.lastName?.message && (
                <Typography as="p" variant="body-sm" id="profile-last-name-error" className="mt-2 text-destructive">{errors.lastName.message}</Typography>
              )}
            </div>
            <div className="min-w-0">
              <Typography as="label" variant="label-lg" htmlFor="profile-username" className="mb-1 block">Username</Typography>
              <Input
                id="profile-username"
                autoComplete="username"
                className="min-h-12"
                {...register("username")}
                aria-invalid={!!errors.username}
                aria-describedby="profile-username-help"
              />
              <Typography
                as="p"
                variant="body-sm"
                id="profile-username-help"
                className={errors.username ? "mt-2 text-destructive" : "mt-2"}
              >
                {errors.username?.message ?? "Username changes apply until you reload."}
              </Typography>
            </div>
          </div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end sm:gap-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" form="edit-profile-form">Save changes</Button>
          </div>
        </>
      )}
    </Form>
  );
};
