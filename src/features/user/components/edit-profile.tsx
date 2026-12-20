import { Typography } from "@/components/ui/typography";
import { Form } from "@/components/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation } from "@tanstack/react-query";
import { ApiErrorResponse } from "@/types/api-response";
import { updateProfile } from "../api/update-profile";
import { queryClient, userQueryKey } from "@/lib/react-query";
import type { User } from "@/types/entity";
import * as z from "zod";

const editProfileSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name").max(40, "First name must be at most 40 characters"),
  lastName: z.string().trim().max(40, "Last name must be at most 40 characters").transform((name) => name || null),
});

type EditProfileProps = {
  profile: User;
  onClose: () => void;
};

export const EditProfile = ({ profile, onClose }: EditProfileProps) => {
  const { mutate, isPending, error } = useMutation({
    mutationFn: updateProfile,
    networkMode: "always",
    onSuccess: (names) => {
      queryClient.setQueryData<User | null>(userQueryKey, (user) =>
        user?.id === profile.id ? { ...user, ...names } : user,
      );
    },
  });

  const handleSubmit = ({ firstName, lastName }: z.output<typeof editProfileSchema>) => {
    if (isPending) return;
    const changes: Partial<z.output<typeof editProfileSchema>> = {};
    if (firstName !== profile.firstName) changes.firstName = firstName;
    if (lastName !== profile.lastName) changes.lastName = lastName;
    if (changes.firstName === undefined && changes.lastName === undefined) return onClose();

    mutate(changes, { onSuccess: onClose });
  };

  return (
    <Form
      id="edit-profile-form"
      schema={editProfileSchema}
      defaultValues={{
        firstName: profile.firstName,
        lastName: profile.lastName ?? "",
      }}
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-6"
    >
      {({ register, errors }) => (
        <>
          <div className="grid gap-4 @xl:grid-cols-2">
            <div className="min-w-0">
              <Typography as="label" variant="label-md" htmlFor="profile-first-name" className="mb-2 block">First name</Typography>
              <Input
                id="profile-first-name"
                autoFocus
                autoComplete="given-name"
                disabled={isPending}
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
              <Typography as="label" variant="label-md" htmlFor="profile-last-name" className="mb-2 block">Last name</Typography>
              <Input
                id="profile-last-name"
                autoComplete="family-name"
                disabled={isPending}
                className="min-h-12"
                {...register("lastName")}
                aria-invalid={!!errors.lastName}
                aria-describedby={errors.lastName ? "profile-last-name-error" : undefined}
              />
              {errors.lastName?.message && (
                <Typography as="p" variant="body-sm" id="profile-last-name-error" className="mt-2 text-destructive">{errors.lastName.message}</Typography>
              )}
            </div>
          </div>
          {error && (
            <Typography as="p" variant="body-sm" role="alert" className="text-destructive">
              {(error instanceof ApiErrorResponse && error.message) || "Could not save your profile. Try again."}
            </Typography>
          )}
          <div className="flex flex-col-reverse gap-3 @xl:flex-row @xl:justify-end @xl:gap-4">
            <Button type="button" variant="outline" disabled={isPending} onClick={onClose}>Cancel</Button>
            <Button type="submit" form="edit-profile-form" disabled={isPending}>{isPending ? "Saving…" : "Save changes"}</Button>
          </div>
        </>
      )}
    </Form>
  );
};
