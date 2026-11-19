import { Typography } from "@/components/ui/typography";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { DummyProfile } from "@/types/dummy";
import { CheckCircle2, CircleX, Pencil } from "lucide-react";
import { EditProfile } from "./edit-profile";
import { ProfilePhotoEditor } from "./profile-photo-editor";

type ShowUserProps = {
  profile: DummyProfile;
  onSave: (names: Pick<DummyProfile, "firstName" | "lastName">) => void;
  onSavePhoto: (file: File | null) => Promise<void>;
};

export const ShowUser = ({ profile, onSave, onSavePhoto }: ShowUserProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(" ");

  useEffect(() => {
    if (wasEditing.current && !isEditing) editButtonRef.current?.focus();
    wasEditing.current = isEditing;
  }, [isEditing]);

  return (
    <div className="w-full border-2 bg-card text-card-foreground shadow-[6px_6px_0px_var(--ink)]">
      <div className="flex flex-col gap-6 border-b-2 bg-secondary/15 p-5 sm:flex-row sm:items-center sm:p-8">
        <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-5">
          <ProfilePhotoEditor user={profile} onSavePhoto={onSavePhoto} />
          <div className="min-w-0">
            <Typography as="h2" variant="heading-lg" className="[overflow-wrap:anywhere]">{fullName}</Typography>
            {profile.username && (
              <Typography as="p" variant="body-lg" className="mt-1 [overflow-wrap:anywhere]">@{profile.username}</Typography>
            )}
          </div>
        </div>
        {!isEditing && (
          <Button
            ref={editButtonRef}
            type="button"
            variant="outline"
            className="w-full shrink-0 sm:w-auto"
            onClick={() => setIsEditing(true)}
          >
            <Pencil className="size-4" aria-hidden="true" />
            Edit name
          </Button>
        )}
      </div>
      <div className="p-5 sm:p-8">
        {isEditing ? (
          <EditProfile
            profile={profile}
            onSave={(names) => {
              onSave(names);
              setIsEditing(false);
            }}
            onCancel={() => {
              setIsEditing(false);
            }}
          />
        ) : (
          <dl className="grid gap-6 sm:grid-cols-2 sm:gap-8">
            <div>
              <Typography as="dt" variant="label-lg">First name</Typography>
              <Typography as="dd" variant="body-lg" className="mt-1 [overflow-wrap:anywhere]">{profile.firstName}</Typography>
            </div>
            <div>
              <Typography as="dt" variant="label-lg">Last name</Typography>
              <Typography as="dd" variant="body-lg" className="mt-1 [overflow-wrap:anywhere]">{profile.lastName || "Not provided"}</Typography>
            </div>
          </dl>
        )}
        <dl className="mt-6 space-y-6 border-t pt-6 sm:mt-8 sm:space-y-8 sm:pt-8">
          <div>
            <Typography as="dt" variant="label-lg">Username</Typography>
            <Typography as="dd" variant="body-lg" className="mt-1 [overflow-wrap:anywhere]">{profile.username || "Not provided"}</Typography>
          </div>
          <div>
            <Typography as="dt" variant="label-lg">Email</Typography>
            <Typography as="dd" variant="body-lg" className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
              <Typography as="span" variant="body-lg" className="min-w-0 [overflow-wrap:anywhere]">{profile.email || "Not provided"}</Typography>
              {profile.email && (
                <Typography as="span" variant="label-lg" className={`inline-flex items-center gap-1.5 ${profile.isEmailVerified ? "text-success" : "text-foreground"}`}>
                  {profile.isEmailVerified ? (
                    <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <CircleX className="size-4 shrink-0" aria-hidden="true" />
                  )}
                  {profile.isEmailVerified ? "Verified" : "Not verified"}
                </Typography>
              )}
            </Typography>
          </div>
        </dl>
      </div>
    </div>
  );
};
