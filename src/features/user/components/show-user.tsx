import { useState } from "react";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import type { DummyProfile } from "@/types/dummy";
import { CheckCircle2, CircleX, Pencil } from "lucide-react";
import { EditProfile } from "./edit-profile";

type ShowUserProps = {
  profile: DummyProfile;
  onSave: (names: Pick<DummyProfile, "firstName" | "lastName">) => void;
};

export const ShowUser = ({ profile, onSave }: ShowUserProps) => {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="w-full max-w-2xl border-2 bg-white px-4 py-2">
      <h1 className="text-2xl font-bold">Profile</h1>
      {!isEditing && (
        <div className="mt-2 flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="icon-xs"
            aria-label="Edit profile name"
            onClick={() => setIsEditing(true)}
          >
            <Pencil aria-hidden="true" />
          </Button>
        </div>
      )}
      <div className="space-y-6 py-5">
        <div className="flex justify-center">
          <UserAvatar user={profile} className="size-26" />
        </div>
        {isEditing ? (
          <EditProfile
            profile={profile}
            onSave={(names) => {
              onSave(names);
              setIsEditing(false);
            }}
            onCancel={() => {
              setIsEditing(false)
            }}
          />
        ) : (
          <dl className="space-y-4 text-center">
            <div>
              <dt className="font-semibold text-md">Username</dt>
              <dd className="">{profile.username || "-"}</dd>
            </div>
            <div>
              <dt className="font-semibold text-md">Email</dt>
              <dd className="flex items-center w-full justify-center gap-4">
                <span>{profile.email || "-"}</span>
                {profile.isEmailVerified ? (
                  <CheckCircle2 className="size-5 text-success" aria-label="Email verified" />
                ) : (
                  <CircleX className="size-5 text-muted-foreground" aria-label="Email not verified" />
                )}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-md">First name</dt>
              <dd>{profile.firstName}</dd>
            </div>
            <div>
              <dt className="font-semibold text-md">Last name</dt>
              <dd>{profile.lastName || "-"}</dd>
            </div>
          </dl>
        )}
      </div>
    </div>
  );
};
