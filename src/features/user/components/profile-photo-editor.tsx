import { Typography } from "@/components/ui/typography";
import { useEffect, useId, useRef, useState } from "react";
import { Camera } from "lucide-react";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { queryClient, userQueryKey } from "@/lib/react-query";
import { useAuthStore } from "@/lib/stores/auth.store";
import type { User } from "@/types/entity";

type ProfilePhotoEditorProps = {
  user: User;
};

type SelectedPhoto = { file: File; url: string };

export function ProfilePhotoEditor({ user }: ProfilePhotoEditorProps) {
  const [open, setOpen] = useState(false);
  // undefined keeps the current photo; null stages its removal.
  const [selection, setSelection] = useState<SelectedPhoto | null>();
  const [imageReady, setImageReady] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const savingRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const helpId = useId();
  const errorId = useId();

  useEffect(() => {
    if (!selection) return;

    const image = new Image();
    image.onload = () => setImageReady(true);
    image.onerror = () => {
      setImageReady(false);
      setError("This image could not be opened. Choose another photo.");
    };
    image.src = selection.url;

    return () => {
      image.onload = null;
      image.onerror = null;
      URL.revokeObjectURL(selection.url);
    };
  }, [selection]);

  const resetDraft = () => {
    setSelection(undefined);
    setImageReady(false);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const selectPhoto = (file: File | undefined) => {
    if (!file) return;
    setSelection(undefined);
    setImageReady(false);
    setError("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPEG, PNG, or WebP photo.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Choose a photo that is 5 MiB or smaller.");
      return;
    }

    setSelection({ file, url: URL.createObjectURL(file) });
  };

  const hasChange = selection === null ? Boolean(user.imgUrl) : Boolean(selection && imageReady);
  const savePhoto = async () => {
    if (savingRef.current || !hasChange) return;
    savingRef.current = true;
    setIsSaving(true);
    setError("");

    const { sessionVersion } = useAuthStore.getState();
    try {
      const imgUrl = selection ? await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") resolve(reader.result);
          else reject(new Error("The photo could not be read."));
        };
        reader.onerror = () => reject(new Error("The photo could not be read."));
        reader.onabort = () => reject(new Error("Reading the photo was interrupted."));
        reader.readAsDataURL(selection.file);
      }) : null;
      if (useAuthStore.getState().sessionVersion !== sessionVersion) return;

      queryClient.setQueryData<User | null>(userQueryKey, (profile) =>
        profile?.id === user.id ? { ...profile, imgUrl } : profile,
      );
      setAnnouncement(selection === null ? "Profile photo removed." : "Profile photo updated.");
      setOpen(false);
      resetDraft();
    } catch {
      setError("Your photo could not be saved. Try again.");
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(nextOpen, details) => {
          if (savingRef.current) {
            details.cancel();
            return;
          }
          resetDraft();
          setAnnouncement("");
          setOpen(nextOpen);
        }}
      >
        <DialogTrigger
          type="button"
          aria-label="Change profile photo"
          className="group relative block size-20 shrink-0 cursor-pointer overflow-hidden rounded-full border-0 bg-transparent p-0 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ring sm:size-24"
        >
          <UserAvatar user={user} className="size-full" />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-full bg-black/45 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none pointer-coarse:hidden [@media(hover:none)]:hidden"
          >
            <Camera className="size-7" />
          </span>
        </DialogTrigger>
        <DialogContent showCloseButton={!isSaving}>
          <DialogTitle className="pr-6"><Typography as="span" variant="title-md">Change profile photo</Typography></DialogTitle>
          <DialogDescription className="text-foreground"><Typography as="span" variant="body-sm">Choose a photo and preview how it will appear on your profile.</Typography></DialogDescription>
          <div className="flex justify-center py-2" aria-label="Photo preview">
            <UserAvatar user={{ ...user, imgUrl: selection === undefined ? user.imgUrl : selection?.url ?? null }} className="size-28" />
          </div>
          <div className="min-w-0 space-y-2">
            <Typography as="label" variant="label-lg" htmlFor={inputId} className="block">Choose photo</Typography>
            <Typography as="input" variant="body-md"
              ref={inputRef}
              id={inputId}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={isSaving}
              aria-invalid={Boolean(error)}
              aria-describedby={`${helpId}${error ? ` ${errorId}` : ""}`}
              className="block w-full min-w-0 border-2 p-2 file:mr-3 file:cursor-pointer file:border-0 file:bg-secondary/20 file:px-3 file:py-2 file:font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:opacity-60"
              onChange={(event) => {
                selectPhoto(event.currentTarget.files?.[0]);
                event.currentTarget.value = "";
              }}
            />
            <Typography as="p" variant="body-sm" id={helpId}>JPEG, PNG, or WebP. Maximum 5 MiB.</Typography>
            {selection && !imageReady && !error && <Typography as="p" variant="body-sm" role="status">Checking photo…</Typography>}
            {selection === null && <Typography as="p" variant="body-sm" role="status">Your photo will be replaced with your initial.</Typography>}
            {error && <Typography as="p" variant="body-sm" id={errorId} role="alert" className="text-destructive">{error}</Typography>}
          </div>
          {user.imgUrl && (
            <Button
              type="button"
              variant="ghost"
              disabled={isSaving || selection === null}
              onClick={() => {
                setSelection(null);
                setImageReady(false);
                setError("");
              }}
              className="justify-self-start text-destructive"
            >
              Remove photo
            </Button>
          )}
          <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
            <DialogClose render={<Button type="button" variant="outline" disabled={isSaving} />}>Cancel</DialogClose>
            <Button type="button" disabled={isSaving || !hasChange} onClick={savePhoto}>
              {isSaving ? "Saving…" : "Save changes"}
            </Button>
          </div>
          <p role="status" className="sr-only">{isSaving ? "Saving profile photo." : ""}</p>
        </DialogContent>
      </Dialog>
      <p role="status" className="sr-only">{announcement}</p>
    </>
  );
}
