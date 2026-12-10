import { useEffect, useRef, useState } from "react";
import { loadGoogleIdentity } from "./google-identity";
import { env } from "@/config/env";

type Options = {
  onSuccess: (code: string) => void;
  onError: (error: Error) => void;
};

export function useGoogleLogin({ onSuccess, onError }: Options) {
  const clientRef = useRef<google.accounts.oauth2.CodeClient | null>(null);

  const callbackRef = useRef({ onSuccess, onError });
  const [isReady, setIsReady] = useState(false);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    callbackRef.current = { onSuccess, onError };
  }, [onSuccess, onError]);


  useEffect(() => {
    let disposed = false;

    loadGoogleIdentity()
      .then((oauth2) => {
        if (disposed) return;

        clientRef.current = oauth2.initCodeClient({
          client_id: env.GOOGLE_CLIENT_ID,
          scope: "openid email profile",
          ux_mode: "popup",

          callback: (response) => {
            if (disposed) return;

            setIsPending(false);

            if (response.error || !response.code) {
              callbackRef.current.onError(
                new Error(response.error || "Authorization failed")
              );

              return;
            }

            callbackRef.current.onSuccess(response.code);
          },

          error_callback: (error) => {
            if (disposed) return;

            setIsPending(false);
            if (error.type === "popup_closed") return;

            callbackRef.current.onError(
              new Error(error.type)
            );
          }
        });

        setIsReady(true);
      }).catch((error) => {
        if (disposed) return;
        callbackRef.current.onError(error);
      });

    return () => {
      disposed = true;
      clientRef.current = null;
    };
  }, []);


  // login
  function login() {
    if (!clientRef.current || isPending) return;

    setIsPending(true);

    try {
      clientRef.current.requestCode();
    } catch (err) {
      setIsPending(false);

      callbackRef.current.onError(
        err instanceof Error ? err : new Error("Google authorization failed")
      )
    }
  }

  return { login, isReady, isPending };
}
