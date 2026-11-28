import { useState } from "react";
import { Button } from "./ui/button";
import googleIcon from "@/assets/google.svg"
import { useGoogleLogin } from "@/lib/google-oauth/use-google-login";

type Props = {
  disabled?: boolean;
  isSubmitting?: boolean;
  onSuccess: (code: string) => void;
};

export const GoogleLoginButton = ({ disabled, isSubmitting, onSuccess }: Props) => {
  const [error, setError] = useState<string | null>(null);

  const { login, isReady, isPending } = useGoogleLogin({
    onSuccess: onSuccess,
    onError: (err) => {
      setError(err.message);
    },
  });


  return <div className="w-full">
    <Button type="button" variant={"outline"} className={"w-full"} disabled={disabled || !isReady || isPending} onClick={() => {
      setError(null);
      login();
    }}>
      <img src={googleIcon} alt="" className="size-5" />

      {isSubmitting ? "Signing in…" : isPending ? "Connecting..." : "Login with Google"}
    </Button>

    {error && (
      <p className="mt-2 text-sm text-destructive">{error}</p>
    )}
  </div>
};
