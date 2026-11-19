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
            <h2 className="text-3xl leading-tight font-bold [overflow-wrap:anywhere] sm:text-4xl">{fullName}</h2>
            {profile.username && (
              <p className="mt-1 text-lg [overflow-wrap:anywhere]">@{profile.username}</p>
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
              <dt className="text-base font-semibold">First name</dt>
              <dd className="mt-1 text-xl font-medium [overflow-wrap:anywhere]">{profile.firstName}</dd>
            </div>
            <div>
              <dt className="text-base font-semibold">Last name</dt>
              <dd className="mt-1 text-xl font-medium [overflow-wrap:anywhere]">{profile.lastName || "Not provided"}</dd>
            </div>
          </dl>
        )}
        <dl className="mt-6 space-y-6 border-t pt-6 sm:mt-8 sm:space-y-8 sm:pt-8">
          <div>
            <dt className="text-base font-semibold">Username</dt>
            <dd className="mt-1 text-xl font-medium [overflow-wrap:anywhere]">{profile.username || "Not provided"}</dd>
          </div>
          <div>
            <dt className="text-base font-semibold">Email</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="min-w-0 text-xl font-medium [overflow-wrap:anywhere]">{profile.email || "Not provided"}</span>
              {profile.email && (
                <span className={`inline-flex items-center gap-1.5 text-base font-semibold ${profile.isEmailVerified ? "text-success" : "text-foreground"}`}>
                  {profile.isEmailVerified ? (
                    <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <CircleX className="size-4 shrink-0" aria-hidden="true" />
                  )}
                  {profile.isEmailVerified ? "Verified" : "Not verified"}
                </span>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
};
