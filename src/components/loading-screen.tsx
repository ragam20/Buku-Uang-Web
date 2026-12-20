import { Typography } from "@/components/ui/typography";
import { useEffect, useEffectEvent } from "react";

type LoadingScreenProps = {
  message?: string;
  onComplete?: () => void;
};

export function LoadingScreen({ message, onComplete }: LoadingScreenProps) {
  const finish = useEffectEvent(() => onComplete?.());
  useEffect(() => {
    if (!onComplete) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => finish(), reduceMotion ? 0 : 1200);
    return () => window.clearTimeout(timer);
  }, []);

  return <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background px-4 text-center">
    <svg aria-hidden="true" viewBox="14 16 208 208" className="size-28" stroke="var(--ink)" strokeWidth="6" strokeLinejoin="round">
      <path d="M29 24h154c13 0 24 11 24 24v169H59c-17 0-30-13-30-30V24Z" fill="var(--primary)" />
      <path d="M59 52v126c0-13 10-23 23-23h125" fill="var(--background)" />
      <path d="M59 178h148v39H59c-17 0-30-13-30-30v-1" fill="var(--background)" />
      <g className="daybook-lines" fill="none">
        <path pathLength="1" d="M83 70h88" />
        <path pathLength="1" d="M83 98h70" />
        <path pathLength="1" d="M83 126h52" />
      </g>
    </svg>
    <Typography as="p" variant="title-md" role="status" className={message ? undefined : "sr-only"}>
      {message || "Loading"}
    </Typography>
  </main>
}
