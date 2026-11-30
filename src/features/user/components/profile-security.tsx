import { CheckCircle2 } from "lucide-react";
import googleIcon from "@/assets/google.svg";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { useUser } from "@/hooks/use-user";

export function ProfileSecurity() {
  const { data: profile } = useUser();
  if (!profile) return null;

  return (
    <Card>
      <CardHeader>
        <Typography as="h2" variant="heading-lg">Security</Typography>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex flex-col gap-2">
          <Button type="button" variant="outline" disabled aria-describedby="profile-google-status">
            <img src={googleIcon} alt="" className="size-5" />
            Connect Google
          </Button>
          {profile.email ? (
            <Typography as="p" variant="label-lg" id="profile-google-status" className="flex items-center gap-1.5 text-success">
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
              Email on file
            </Typography>
          ) : (
            <Typography as="p" variant="body-sm" id="profile-google-status">
              Google linking is unavailable
            </Typography>
          )}
        </div>
        <Button type="button" variant="outline">Set password</Button>
      </CardContent>
    </Card>
  );
}
