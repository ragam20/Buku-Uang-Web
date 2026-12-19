import { Typography } from "@/components/ui/typography";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useUser } from "@/hooks/use-user";
import { CheckCircle2, CircleX, Pencil } from "lucide-react";
import { EditProfile } from "./edit-profile";
import { ProfilePhotoEditor } from "./profile-photo-editor";

export const ShowUser = () => {
  const { data: profile } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);

  useEffect(() => {
    if (wasEditing.current && !isEditing) editButtonRef.current?.focus();
    wasEditing.current = isEditing;
  }, [isEditing]);

  if (!profile) return null;

  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(" ");

  return (
    <div className="w-full border-2 bg-card text-card-foreground shadow-card">
      <div className="flex flex-col gap-6 border-b-2 bg-secondary/15 p-4 @xl:flex-row @xl:items-center @xl:p-6">
        <div className="flex min-w-0 flex-1 items-center gap-4 @xl:gap-5">
          <ProfilePhotoEditor user={profile} />
          <div className="min-w-0">
            <Typography as="h2" variant="heading-sm" className="wrap-anywhere">{fullName}</Typography>
            {profile.username && (
              <Typography as="p" variant="body-md" className="mt-1 wrap-anywhere">@{profile.username}</Typography>
            )}
          </div>
        </div>
        {!isEditing && (
          <Button
            ref={editButtonRef}
            type="button"
            variant="outline"
            className="w-full shrink-0 @xl:w-auto"
            onClick={() => setIsEditing(true)}
          >
            <Pencil className="size-5" aria-hidden="true" />
            Edit profile
          </Button>
        )}
      </div>
      <div className="p-4 @xl:p-6">
        {isEditing ? (
          <EditProfile profile={profile} onClose={() => setIsEditing(false)} />
        ) : (
          <dl className="grid gap-6 @xl:grid-cols-2 @xl:gap-8">
            <div>
              <Typography as="dt" variant="label-lg">First name</Typography>
              <Typography as="dd" variant="body-md" className="mt-1 wrap-anywhere">{profile.firstName}</Typography>
            </div>
            <div>
              <Typography as="dt" variant="label-lg">Last name</Typography>
              <Typography as="dd" variant="body-md" className="mt-1 wrap-anywhere">{profile.lastName || "Not provided"}</Typography>
            </div>
          </dl>
        )}
        <dl className="mt-6 space-y-6 border-t pt-6 @xl:mt-8 @xl:space-y-8 @xl:pt-8">
          {!isEditing && (
            <div>
              <Typography as="dt" variant="label-lg">Username</Typography>
              <Typography as="dd" variant="body-md" className="mt-1 wrap-anywhere">{profile.username || "Not provided"}</Typography>
            </div>
          )}
          <div>
            <Typography as="dt" variant="label-lg">Email</Typography>
            <Typography as="dd" variant="body-md" className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
              <Typography as="span" variant="body-md" className="min-w-0 wrap-anywhere">{profile.email || "Not provided"}</Typography>
              {profile.email && (
                <Typography as="span" variant="label-lg" className={`inline-flex items-center gap-2 ${profile.emailVerifiedAt ? "text-success" : "text-foreground"}`}>
                  {profile.emailVerifiedAt ? (
                    <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <CircleX className="size-4 shrink-0" aria-hidden="true" />
                  )}
                  {profile.emailVerifiedAt ? "Verified" : "Not verified"}
                </Typography>
              )}
            </Typography>
          </div>
        </dl>
      </div>
    </div>
  );
};
