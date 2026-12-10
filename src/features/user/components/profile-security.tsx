import { CheckCircle2 } from "lucide-react";
import googleIcon from "@/assets/google.svg";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { useUser } from "@/hooks/use-user";
import { CiLock } from "react-icons/ci";

export function ProfileSecurity() {
  const { data: profile } = useUser();
  if (!profile) return null;

  return (
    <div className="flex flex-col gap-4">
      <Typography as="h2" variant="heading-lg">Security</Typography>
      <Card>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="flex flex-col gap-2">
            <Button type="button" variant="outline" disabled={profile.email !== null} >
              <img src={googleIcon} alt="" className="flex items-center justify-center size-5" />
              Connect Google
              {profile.email && (
                <Typography as="p" variant="label-lg" id="profile-google-status" className="flex items-center gap-1.5 text-success">
                  <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                </Typography>
              )}
            </Button>

          </div>
          <Button type="button" variant="outline">
            <CiLock />
            Set password
          </Button>
        </CardContent>
      </Card>

    </div>
  );
}
